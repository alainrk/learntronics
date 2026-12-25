import { tx } from './i18n.js'

/* Circuit simulator. Modified nodal analysis with Newton steps for the parts that bend
   (LED, diode, transistors, op amp) and backward Euler in time for capacitors and inductors.
   Plain numbers in, plain numbers out. No drawing here. */
const LEDV = { red: 2.0, yellow: 2.1, green: 2.2, blue: 3.1, white: 3.1 }
const VT = 0.02585
/* Zener: 5 mA at its own voltage, and the voltage hardly moves from there */
const ZI = 0.005,
  ZN = 0.025
/* Below this supply voltage a chip has no power and its output does nothing */
const MINSUP = { opamp: 3, gate: 1, timer: 1, dff: 1 }
const TRIES = 20 /* solver tries before a low supply counts in the middle of a step */
const PWM = 490 /* how often an Arduino pin repeats its pulses, in Hz */

class Sim {
  /* parts: [{id,type,...}], nets: {id:[net index per pin]}, n: number of nets */
  constructor(parts, nets, n) {
    this.parts = parts
    this.nets = nets
    this.n = n
    this.t = 0
    this.ok = true
    /* Nets joined by parts make one island. Each island needs its own 0 V, or its voltages float. */
    const up = Array.from({ length: n }, (_, k) => k),
      root = (k) => (up[k] === k ? k : root(up[k]))
    for (const p of parts) for (const k of nets[p.id]) up[root(k)] = root(nets[p.id][0])
    const zero = {} /* island: the net that is 0 V */
    /* The 0 V leg is the last one: battery minus, GND, supply minus. With no source, any part will do. */
    for (const want of ['ground', 'battery', 'source', 'pin', null])
      for (const p of parts) if (!want || p.type === want) zero[root(nets[p.id][0])] ??= nets[p.id].at(-1)
    this.refs = Object.values(zero)
    this.branch = {}
    let m = n
    for (const p of parts) if (['battery', 'source', 'opamp', 'pin'].includes(p.type)) this.branch[p.id] = m++
    this.size = m
    this.x = new Float64Array(m)
    this.s = {}
    for (const p of parts)
      this.s[p.id] = { I: new Array(nets[p.id].length).fill(0), v: 0, i: 0, a: 0, b: 0, on: false, h: [] }
  }
  wave(p, t) {
    const f = (t * p.freq) % 1
    const w =
      p.shape === 'square'
        ? f < 0.5
          ? 1
          : -1
        : p.shape === 'triangle'
          ? f < 0.25
            ? 4 * f
            : f < 0.75
              ? 2 - 4 * f
              : 4 * f - 4
          : Math.sin(2 * Math.PI * f)
    return (p.offset || 0) + p.amp * w
  }
  step(dt) {
    this.t += dt
    const N = this.size,
      x = this.x,
      A = [],
      n = this.n
    let done = false
    for (let it = 0; it < 80 && !done; it++) {
      for (let r = 0; r < N; r++) {
        A[r] = A[r] || new Float64Array(N + 1)
        A[r].fill(0)
      }
      for (let r = 0; r < n; r++) A[r][r] = 1e-9
      this.limited = false
      for (const p of this.parts) this.stamp(p, A, dt)
      for (const g of this.refs) {
        A[g].fill(0)
        A[g][g] = 1
      }
      const y = solve(A, N)
      if (!y) {
        this.ok = false
        return
      }
      let d = 0
      for (let r = 0; r < N; r++) {
        d = Math.max(d, Math.abs(y[r] - x[r]) / (1 + Math.abs(y[r])))
        x[r] = y[r]
      }
      done = d < 1e-6 && !this.limited && it > 0
    }
    this.ok = true
    for (const p of this.parts) this.finish(p, dt)
  }
  stamp(p, A, dt) {
    const N = this.size,
      k = this.nets[p.id],
      s = this.s[p.id],
      x = this.x
    const G = (a, b, g) => {
      A[a][a] += g
      A[b][b] += g
      A[a][b] -= g
      A[b][a] -= g
    }
    const J = (a, b, i) => {
      A[a][N] -= i
      A[b][N] += i
    } /* current i flows from a to b inside the part */
    const VS = (a, b, v, r) => {
      const m = this.branch[p.id]
      A[a][m] += 1
      A[b][m] -= 1
      A[m][a] += 1
      A[m][b] -= 1
      A[m][m] -= r
      A[m][N] += v
    }
    switch (p.type) {
      case 'resistor':
      case 'ldr':
        G(k[0], k[1], 1 / Math.max(p.value, 0.01))
        break
      case 'pot': {
        const a = Math.min(0.999, Math.max(0.001, p.pos ?? 0.5))
        G(k[0], k[2], 1 / (p.value * a))
        G(k[2], k[1], 1 / (p.value * (1 - a)))
        break
      }
      case 'button':
      case 'switch':
        if (p.on) G(k[0], k[1], 100)
        break
      case 'battery':
        VS(k[0], k[1], p.value, 0.1)
        break
      case 'source':
        VS(k[0], k[1], this.wave(p, this.t), 10)
        break
      case 'pin': {
        /* A pin of a small computer: 5 V pulses when it is an output, a very weak load when it is an input */
        const pull = p.mode === 'pullup'
        if (p.mode === 'in' || pull) VS(k[0], k[1], pull ? 5 : 0, pull ? 35e3 : 1e8)
        else VS(k[0], k[1], pwmLevel(p, this.t), 30)
        break
      }
      case 'gate':
        G(k[3], k[4], 1e-6)
        if (!this.powered(p, x[k[3]] - x[k[4]])) break
        G(k[2], s.on ? k[3] : k[4], 1 / 40)
        break
      case 'dff':
        G(k[4], k[5], 1e-6)
        if (!this.powered(p, x[k[4]] - x[k[5]])) break
        G(k[2], s.on ? k[4] : k[5], 1 / 40)
        G(k[3], s.on ? k[5] : k[4], 1 / 40)
        break
      case 'timer': {
        /* pins: trigger, threshold, discharge, output, supply, ground */
        G(k[4], k[5], 1 / 15e3)
        if (!this.powered(p, x[k[4]] - x[k[5]])) break
        if (s.on) {
          G(k[3], k[4], 0.1)
          J(k[3], k[4], 0.12)
        } else {
          G(k[3], k[5], 0.1)
          G(k[2], k[5], 0.1)
        }
        break
      }
      case 'zener': {
        const [is, nv] = diodeOf(p),
          vz = p.value || 5.1,
          v = x[k[0]] - x[k[1]]
        s.a = this.lim(v, s.a, nv, is)
        s.b = this.lim(-v - vz, s.b, ZN, ZI)
        const e = Math.exp(s.a / nv),
          z = ZI * Math.exp(s.b / ZN)
        G(k[0], k[1], (is * e) / nv + 1e-12)
        J(k[0], k[1], is * (e - 1) - ((is * e) / nv) * s.a)
        /* the reverse current z flows from the stripe to the plain end */
        G(k[0], k[1], z / ZN)
        J(k[0], k[1], -z + (z / ZN) * (s.b + vz))
        break
      }
      case 'cap':
      case 'ecap': {
        const g = p.value / dt
        G(k[0], k[1], g)
        J(k[0], k[1], -g * s.v)
        break
      }
      case 'inductor': {
        const z = p.value / dt,
          g = 1 / (z + (p.dcr || 1))
        G(k[0], k[1], g)
        J(k[0], k[1], s.i * z * g)
        break
      }
      case 'diode':
      case 'led': {
        const [is, nv] = diodeOf(p)
        s.a = this.lim(x[k[0]] - x[k[1]], s.a, nv, is)
        const e = Math.exp(s.a / nv),
          g = (is * e) / nv + 1e-12,
          i = is * (e - 1)
        G(k[0], k[1], g)
        J(k[0], k[1], i - g * s.a)
        break
      }
      case 'npn':
      case 'pnp': {
        /* pins: base, collector, emitter. A PNP is the same part with every voltage and current turned around. */
        const [b, c, e] = k,
          w = p.type === 'pnp' ? -1 : 1,
          is = 1e-14,
          bf = p.beta || 200,
          br = 4
        s.a = this.lim(w * (x[b] - x[e]), s.a, VT, is)
        s.b = this.lim(w * (x[b] - x[c]), s.b, VT, is)
        const ef = Math.exp(s.a / VT),
          er = Math.exp(s.b / VT),
          F = is * (ef - 1),
          R = is * (er - 1),
          gf = (is * ef) / VT + 1e-12,
          gr = (is * er) / VT + 1e-12
        const Ic = F - R * (1 + 1 / br),
          Ib = F / bf + R / br,
          cf = gf,
          cr = -gr * (1 + 1 / br),
          bF = gf / bf,
          bR = gr / br
        const put = (n, sg, i, df, dr) => {
          A[n][b] += sg * (df + dr)
          A[n][e] -= sg * df
          A[n][c] -= sg * dr
          A[n][N] -= w * sg * (i - df * s.a - dr * s.b)
        }
        put(c, 1, Ic, cf, cr)
        put(b, 1, Ib, bF, bR)
        put(e, -1, Ic + Ib, cf + bF, cr + bR)
        break
      }
      case 'mosfet': {
        /* pins: gate, drain, source */
        let [g, d, q] = k
        if (x[d] < x[q]) [d, q] = [q, d]
        const o = x[g] - x[q] - (p.vth || 2),
          v = x[d] - x[q],
          K = 0.6
        let i = 0,
          gm = 0,
          gd = 1e-9
        if (o > 0) {
          if (v < o) {
            i = K * (o * v - (v * v) / 2)
            gm = K * v
            gd = K * (o - v) + 1e-9
          } else {
            i = (K * o * o) / 2
            gm = K * o
            gd = 1e-6
          }
        }
        const c = i - gm * (x[g] - x[q]) - gd * v
        A[d][g] += gm
        A[d][d] += gd
        A[d][q] -= gm + gd
        A[d][N] -= c
        A[q][g] -= gm
        A[q][d] -= gd
        A[q][q] += gm + gd
        A[q][N] += c
        break
      }
      case 'opamp': {
        /* pins: in-, in+, out, V+, V- */
        const [im, ip, o, vp, vm] = k,
          m = this.branch[p.id]
        G(vp, vm, 8e-5)
        if (!this.powered(p, x[vp] - x[vm])) {
          /* No power: the output gives no current */
          A[o][m] += 1
          A[m][m] += 1
          s.a = 0
          break
        }
        const hi = x[vp] - 1.2,
          lo = x[vm] + 1.2,
          h = Math.max((hi - lo) / 2, 1e-3),
          mid = (x[vp] + x[vm]) / 2,
          Av = 5000
        let d = x[ip] - x[im]
        const mx = (1.2 * h) / Av
        if (
          (Math.abs(d - s.a) > mx && Math.abs(d) < 40 * mx) ||
          (Math.abs(d - s.a) > mx && Math.sign(d) !== Math.sign(s.a))
        ) {
          d = s.a + Math.sign(d - s.a) * mx
          this.limited = true
        }
        s.a = d
        const th = Math.tanh((Av * d) / h),
          gn = Av * (1 - th * th) + 1e-3
        A[o][m] += 1
        A[m][o] += 1
        A[m][m] -= 50
        A[m][ip] -= gn
        A[m][im] += gn
        A[m][N] += mid + h * th - gn * d
        const i = x[m]
        A[i < 0 ? vp : vm][N] += i
        break
      } /* the load current comes from a supply pin */
    }
  }
  /* Has this chip got enough supply voltage? The answer comes from the last step and stays the same
     for the whole step, because the voltages jump around while the solver looks for the answer. */
  powered(p, supply) {
    const s = this.s[p.id],
      low = !(supply >= MINSUP[p.type])
    if (s.t !== this.t) {
      s.t = this.t
      s.tries = 0
      if (s.off != null) s.off = low
    } else {
      s.tries++
      /* The very first step has no last step, so it looks at its own first try.
         After many tries a low supply is real, for example when a switch has just cut it. */
      if (s.off == null) s.off = low
      else if (low && s.tries > TRIES) s.off = true
    }
    /* On that first try an op amp takes nothing from its supply legs yet, so it can be on.
       The other chips would feed a loose leg through their output, so they start off. */
    return s.off == null ? p.type === 'opamp' : !s.off
  }
  lim(v, old, nv, is) {
    const vc = nv * Math.log(nv / (1.414 * is))
    if (v > vc && Math.abs(v - old) > 2 * nv) {
      this.limited = true
      return old > 0
        ? 1 + (v - old) / nv > 0
          ? old + nv * Math.log(1 + (v - old) / nv)
          : vc
        : nv * Math.log(Math.max(v / nv, 1.01))
    }
    return v
  }
  finish(p, dt) {
    const k = this.nets[p.id],
      s = this.s[p.id],
      x = this.x,
      v = x[k[0]] - (k.length > 1 ? x[k[1]] : 0)
    let i = 0
    switch (p.type) {
      case 'resistor':
      case 'ldr':
        i = v / Math.max(p.value, 0.01)
        break
      case 'button':
      case 'switch':
        i = p.on ? v * 100 : 0
        break
      case 'battery':
      case 'source':
      case 'pin':
        i = x[this.branch[p.id]]
        break
      case 'cap':
      case 'ecap':
        i = (p.value / dt) * (v - s.v)
        s.v = v
        break
      case 'inductor': {
        const z = p.value / dt
        i = (v + z * s.i) / (z + (p.dcr || 1))
        s.i = i
        break
      }
      case 'diode':
      case 'led': {
        const [is, nv] = diodeOf(p)
        i = is * (Math.exp(s.a / nv) - 1)
        break
      }
      case 'zener': {
        const [is, nv] = diodeOf(p)
        i = is * (Math.exp(s.a / nv) - 1) - ZI * Math.exp(s.b / ZN)
        break
      }
      case 'gate': {
        /* The answer changes one step later, like the small delay in a real chip */
        const lo = x[k[4]],
          S = x[k[3]] - lo,
          a = level(s, 0, x[k[0]] - lo, S),
          b = level(s, 1, x[k[1]] - lo, S),
          io = s.off ? 0 : (x[k[2]] - x[s.on ? k[3] : k[4]]) / 40,
          q = S * 1e-6
        s.I = [0, 0, io, q - (s.on ? io : 0), -q - (s.on ? 0 : io)]
        s.V = x[k[2]] - lo
        s.P = Math.abs(io) * Math.abs(x[k[2]] - x[s.on ? k[3] : k[4]])
        s.sup = S
        s.on = S > 1 && GATE[p.kind || 'and'](a, b)
        return
      }
      case 'dff': {
        const lo = x[k[5]],
          S = x[k[4]] - lo,
          was = s.h[1],
          d = s.h[0],
          c = level(s, 1, x[k[1]] - lo, S),
          at = (n, on) => (s.off ? 0 : (x[k[n]] - x[on ? k[4] : k[5]]) / 40),
          i1 = at(2, s.on),
          i2 = at(3, !s.on),
          q = S * 1e-6
        s.I = [0, 0, i1, i2, q - (s.on ? i1 : i2), -q - (s.on ? i2 : i1)]
        s.V = x[k[2]] - lo
        s.P = 0
        s.sup = S
        if (c && was === false) s.on = !!d
        level(s, 0, x[k[0]] - lo, S)
        return
      }
      case 'timer': {
        const lo = x[k[5]],
          S = x[k[4]] - lo,
          q = S / 15e3,
          io = s.off ? 0 : s.on ? (x[k[3]] - x[k[4]] + 1.2) / 10 : (x[k[3]] - lo) / 10,
          id = s.off || s.on ? 0 : (x[k[2]] - lo) / 10
        s.I = [0, 0, id, io, q - (s.on ? io : 0), -q - id - (s.on ? 0 : io)]
        s.V = x[k[3]] - lo
        s.P = q * S + Math.abs(io * (s.on ? x[k[4]] - x[k[3]] : s.V))
        s.sup = S
        if (S < 1) s.on = false
        else if (x[k[0]] - lo < S / 3) s.on = true
        else if (x[k[1]] - lo > (2 * S) / 3) s.on = false
        return
      }
      case 'pot': {
        const a = Math.min(0.999, Math.max(0.001, p.pos ?? 0.5)),
          i1 = (x[k[0]] - x[k[2]]) / (p.value * a),
          i2 = (x[k[2]] - x[k[1]]) / (p.value * (1 - a))
        s.I = [i1, -i2, i2 - i1]
        s.V = v
        s.P = i1 * (x[k[0]] - x[k[2]]) + i2 * (x[k[2]] - x[k[1]])
        return
      }
      case 'npn':
      case 'pnp': {
        const w = p.type === 'pnp' ? -1 : 1,
          F = 1e-14 * (Math.exp(s.a / VT) - 1),
          R = 1e-14 * (Math.exp(s.b / VT) - 1),
          Ic = F - R * 1.25,
          Ib = F / (p.beta || 200) + R / 4
        s.I = [w * Ib, w * Ic, w * (-Ic - Ib)]
        s.V = x[k[1]] - x[k[2]]
        s.P = s.V * w * Ic
        return
      }
      case 'mosfet': {
        const sw = x[k[1]] < x[k[2]],
          o = x[k[0]] - Math.min(x[k[1]], x[k[2]]) - (p.vth || 2),
          q = Math.abs(x[k[1]] - x[k[2]])
        let j = o > 0 ? (q < o ? 0.6 * (o * q - (q * q) / 2) : 0.3 * o * o) : 0
        if (sw) j = -j
        s.I = [0, j, -j]
        s.V = x[k[1]] - x[k[2]]
        s.P = Math.abs(s.V * j)
        return
      }
      case 'opamp': {
        const m = x[this.branch[p.id]],
          q = (x[k[3]] - x[k[4]]) * 8e-5
        s.I = [0, 0, m, q + (m < 0 ? -m : 0), -q - (m > 0 ? m : 0)]
        s.V = x[k[2]]
        s.P = 0
        s.sup = x[k[3]] - x[k[4]]
        return
      }
      case 'ground':
        s.I = [0]
        s.V = 0
        s.P = 0
        return
    }
    s.I = [i, -i]
    s.V = v
    s.P = v * i
  }
  volt(net) {
    return this.x[net]
  }
}
const GATE = {
  and: (a, b) => a && b,
  or: (a, b) => a || b,
  nand: (a, b) => !(a && b),
  nor: (a, b) => !(a || b),
  xor: (a, b) => a !== b,
}
/* Reads input n as 1 or 0 and remembers it. In the middle it keeps its last answer. */
function level(s, n, v, supply) {
  if (v > 0.6 * supply) s.h[n] = true
  else if (v < 0.4 * supply || s.h[n] == null) s.h[n] = false
  return s.h[n]
}
/* `value` of a pin is its average voltage. Between 0 and 5 V it is made of fast 5 V pulses. */
const isPwm = (p) => p.type === 'pin' && (!p.mode || p.mode === 'out') && p.value > 0 && p.value < 5
const pwmLevel = (p, t) => ((t * PWM) % 1 < (p.value ?? 5) / 5 ? 5 : 0)
function diodeOf(p) {
  return p.type === 'led' ? [0.015 * Math.exp(-(LEDV[p.color] || 2) / 0.026), 0.026] : [1e-9, 0.0436]
}
function solve(A, N) {
  for (let c = 0; c < N; c++) {
    let b = c
    for (let r = c + 1; r < N; r++) if (Math.abs(A[r][c]) > Math.abs(A[b][c])) b = r
    if (Math.abs(A[b][c]) < 1e-15) return null
    if (b !== c) {
      const t = A[b]
      A[b] = A[c]
      A[c] = t
    }
    const pr = A[c]
    for (let r = c + 1; r < N; r++) {
      const f = A[r][c] / pr[c]
      if (f) for (let j = c; j <= N; j++) A[r][j] -= f * pr[j]
    }
  }
  const y = new Float64Array(N)
  for (let r = N - 1; r >= 0; r--) {
    let s = A[r][N]
    for (let j = r + 1; j < N; j++) s -= A[r][j] * y[j]
    y[r] = s / A[r][r]
  }
  return y
}

/* Is this part being treated badly? Uses values averaged over about a quarter second. */
function health(p, q) {
  const mA = Math.round(q.i * 1000)
  if (q.sup < MINSUP[p.type])
    return tx(
      'This chip has no power. Connect its supply + leg to the plus of a battery and its supply − leg to the minus.',
    )
  switch (p.type) {
    case 'led':
      if (q.i > 0.03) return tx('This LED is getting %1 mA. A real one would burn out. Add more resistance.', mA)
      break
    case 'resistor':
      if (q.p > 0.25)
        return tx(
          'This resistor is getting %1 W. It is made for 0.25 W, so it would get very hot. Use a bigger resistance.',
          q.p.toFixed(2),
        )
      break
    case 'battery':
      if (q.i > 1)
        return tx(
          'Short circuit. The battery is pushing %1 A through almost no resistance. A real battery would get dangerously hot. Add resistance to the loop.',
          q.i.toFixed(q.i < 10 ? 1 : 0),
        )
      break
    case 'diode':
      if (q.i > 1) return tx('This diode is getting %1 A. It is made for 1 A. Add more resistance.', q.i.toFixed(1))
      break
    case 'zener':
      if (q.p > 0.5)
        return tx(
          'This Zener diode is getting %1 W. It is made for 0.5 W. Use a bigger resistor before it.',
          q.p.toFixed(1),
        )
      break
    case 'pin':
      if (q.i > 0.02)
        return tx(
          'This pin is giving %1 mA. A pin is made for 20 mA, and more can break the board. Add resistance, or use a transistor.',
          mA,
        )
      break
    case 'gate':
    case 'dff':
      if (q.i > 0.025) return tx('This chip is giving %1 mA. It is made for 25 mA at most. Add more resistance.', mA)
      break
    case 'timer':
      if (q.i > 0.2) return tx('This 555 is handling %1 mA. It is made for 200 mA. Add more resistance.', mA)
      break
    case 'npn':
    case 'pnp':
      if (q.p > 0.5)
        return tx('This transistor is getting %1 W. It is made for 0.5 W, so it would overheat.', q.p.toFixed(1))
      break
    case 'ecap':
      if (q.v < -0.8)
        return tx('This capacitor is the wrong way round. A real one can burst. Turn it so + faces the higher voltage.')
      break
    case 'pot':
      if (q.p > 0.25)
        return tx(
          'This potentiometer is getting %1 W. It is made for 0.25 W. Add a resistor in series.',
          q.p.toFixed(2),
        )
      break
  }
  return ''
}

/* 0.0047 -> "4.7 m" + unit. Text in this app always uses this one function. */
function fmt(v, unit, digits = 3) {
  if (!isFinite(v)) return '0 ' + unit
  const a = Math.abs(v)
  if (a < 1e-12 || (unit === 'V' && a < 5e-4) || (unit === 'A' && a < 5e-8) || (unit === 'W' && a < 5e-7))
    return '0 ' + unit
  const P = [
    [1e6, 'M'],
    [1e3, 'k'],
    [1, ''],
    [1e-3, 'm'],
    [1e-6, 'µ'],
    [1e-9, 'n'],
    [1e-12, 'p'],
  ]
  for (const [m, s] of P)
    if (a >= m * 0.9995) {
      const q = v / m,
        b = Math.abs(q)
      return (
        (b >= 99.95 ? q.toFixed(0) : b >= 9.995 ? q.toFixed(Math.max(0, digits - 2)) : q.toFixed(digits - 1))
          .replace(/^(-?\d+)\.0+$/, '$1')
          .replace(/(\.\d*?)0+$/, '$1') +
        ' ' +
        s +
        unit
      )
    }
  return '0 ' + unit
}
/* "4.7k", "4k7", "10u", "0.1 µF" -> number, or NaN */
function parseVal(t) {
  t = String(t)
    .trim()
    // "100,000" has commas between thousands. In "4,7k" and "0,125" the comma is a decimal point.
    .replace(/^-?[1-9]\d{0,2}(,\d{3})+(?![\d,])/, (n) => n.replaceAll(',', ''))
    .replace(',', '.')
    .replace(/ohms?|[ΩΩ]|hz|[vafhw]$/gi, '')
    .trim()
  let m = t.match(/^(\d+)([kKMmuµnpR])(\d+)$/)
  if (m) t = m[1] + '.' + m[3] + m[2]
  m = t.match(/^(-?\d*\.?\d+(?:e-?\d+)?)\s*([kKMmuµμnpR]?)$/)
  if (!m) return NaN
  return +m[1] * ({ k: 1e3, K: 1e3, M: 1e6, m: 1e-3, u: 1e-6, µ: 1e-6, μ: 1e-6, n: 1e-9, p: 1e-12 }[m[2]] || 1)
}

export { PWM, isPwm, GATE, Sim, solve, health, fmt, parseVal }

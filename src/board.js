import { tx } from './i18n.js'
import { LEAD, LEADSYM, PARTNAME, PIN, bench, boxOf, symWrap, symbol } from './parts.js'
import { PWM, Sim, fmt, health, isPwm, solve } from './sim.js'

/* Board: draws one circuit in bench or schematic view and keeps it live.
   doc = {parts:[{id,type,x,y,rot,...values}], wires:[{id,p:[[x,y],...],col,broken}], bench?:{pos,wires,breadboard}}
   A lesson circuit can carry its own bench layout. A sandbox circuit uses one layout for both views. */
const G = 20
const rotate = ([x, y], r) => (r === 90 ? [-y, x] : r === 180 ? [-x, -y] : r === 270 ? [y, -x] : [x, y])
const pinsAt = (p, pos) =>
  PIN[p.type].map((q) => {
    const [a, b] = rotate(q, pos[2] || 0)
    return [pos[0] + a, pos[1] + b]
  })
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const live = new Set()
let flowMode = 'auto'
const setFlow = (v) => {
  flowMode = v
} /* auto | dots | arrows */
const useArrows = () => flowMode === 'arrows' || (flowMode === 'auto' && motion.matches)

function geometry(parts, posOf, wires) {
  const pts = [],
    at = new Map(),
    up = []
  const pt = (x, y) => {
    const k = x + ',' + y
    if (!at.has(k)) {
      at.set(k, pts.length)
      up.push(pts.length)
      pts.push([x, y])
    }
    return at.get(k)
  }
  const find = (i) => {
      while (up[i] !== i) i = up[i] = up[up[i]]
      return i
    },
    join = (a, b) => {
      up[find(a)] = find(b)
    }
  const pins = {}
  for (const p of parts) pins[p.id] = pinsAt(p, posOf(p)).map((q) => pt(...q))
  for (const w of wires) w.p.forEach((q) => pt(...q))
  const edges = []
  wires.forEach((w, wi) => {
    if (w.curve) {
      if (!w.broken) {
        const a = pt(...w.p[0]),
          b = pt(...w.p[w.p.length - 1])
        edges.push({ a, b, wi, curve: true, len: 1 })
        join(a, b)
      }
      return
    }
    let cut = -1
    if (w.broken) {
      let L = -1
      for (let i = 1; i < w.p.length; i++) {
        const l = Math.hypot(w.p[i][0] - w.p[i - 1][0], w.p[i][1] - w.p[i - 1][1])
        if (l > L) {
          L = l
          cut = i
        }
      }
    }
    for (let i = 1; i < w.p.length; i++) {
      const [p, q] = [w.p[i - 1], w.p[i]],
        dx = q[0] - p[0],
        dy = q[1] - p[1],
        L = Math.hypot(dx, dy)
      if (!L) continue
      const on = pts
        .map((r, j) => {
          const t = ((r[0] - p[0]) * dx + (r[1] - p[1]) * dy) / (L * L)
          return { j, t, d: Math.abs((r[0] - p[0]) * dy - (r[1] - p[1]) * dx) / L }
        })
        .filter((o) => o.d < 0.5 && o.t >= 0 && o.t <= 1)
        .sort((a, b) => a.t - b.t)
      for (let k = 1; k < on.length; k++) {
        if (i === cut && on[k - 1].t < 0.5 && on[k].t >= 0.5) continue
        edges.push({ a: on[k - 1].j, b: on[k].j, wi, len: L * (on[k].t - on[k - 1].t) })
        join(on[k - 1].j, on[k].j)
      }
    }
  })
  const gr = parts.filter((p) => p.type === 'ground').map((p) => pins[p.id][0])
  for (let i = 1; i < gr.length; i++) {
    edges.push({ a: gr[0], b: gr[i], wi: -1, len: 1 })
    join(gr[0], gr[i])
  }
  const ids = new Map(),
    net = pts.map((_, i) => {
      const r = find(i)
      if (!ids.has(r)) ids.set(r, ids.size)
      return ids.get(r)
    })
  return { pts, edges, pins, net, nets: ids.size, at }
}
/* Give wires a colour: red for plus, black for minus, others in turn */
function colourWires(doc) {
  doc.wires.forEach(
    (w, i) => (w.col = w.col || ['red', 'yellow', 'green', 'blue', 'orange', 'black', 'yellow', 'black'][i % 8]),
  )
  const g = geometry(doc.parts, (p) => [p.x, p.y, p.rot || 0], doc.wires),
    B = doc.parts.find((p) => p.type === 'battery')
  if (B)
    doc.wires.forEach((w) => {
      const k = g.net[g.at.get(w.p[0].join(','))]
      if (k === g.net[g.pins[B.id][0]]) w.col = 'red'
      else if (k === g.net[g.pins[B.id][1]]) w.col = 'black'
      else if (w.col === 'red' || w.col === 'black') w.col = 'green'
    })
  return doc
}
/* Share out the current in each wire: treat every wire piece as the same tiny resistance. */
function wireCurrents(g, sim, parts) {
  const n = g.pts.length
  if (!n || !g.edges.length) return
  const A = Array.from({ length: n }, () => new Float64Array(n + 1))
  for (let i = 0; i < n; i++) A[i][i] = 1e-7
  for (const e of g.edges) {
    const c = 100 / Math.max(e.len, 1)
    A[e.a][e.a] += c
    A[e.b][e.b] += c
    A[e.a][e.b] -= c
    A[e.b][e.a] -= c
  }
  for (const p of parts)
    if (p.type !== 'ground')
      g.pins[p.id].forEach((k, i) => {
        A[k][n] -= sim.s[p.id].I[i] || 0
      })
  const y = solve(A, n)
  if (!y) return
  for (const e of g.edges) e.i = ((y[e.a] - y[e.b]) * 100) / Math.max(e.len, 1)
}
const pathOf = (p, curve) => {
  if (curve) {
    const [a, b] = [p[0], p[p.length - 1]],
      m = p.length > 2 ? p[1] : [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 30]
    return `M${a}Q${m} ${b}`
  }
  return 'M' + p.map((q) => q.join(' ')).join('L')
}
const volts = (v) => (Math.abs(v) < 0.05 ? 0 : v).toFixed(1).replace('-', '−') + ' V'
const amps = (i) => {
  i = Math.abs(i)
  return i < 5e-7
    ? '0 mA'
    : i < 1e-3
      ? (i * 1e6).toFixed(0) + ' µA'
      : i < 0.00995
        ? (i * 1e3).toFixed(1) + ' mA'
        : i < 0.9995
          ? (i * 1e3).toFixed(0) + ' mA'
          : i.toFixed(1) + ' A'
}
const watts = (p) => {
  p = Math.abs(p)
  return p < 5e-7
    ? '0 mW'
    : p < 0.001
      ? (p * 1e6).toFixed(0) + ' µW'
      : p < 0.9995
        ? (p * 1e3).toFixed(p < 0.01 ? 1 : 0) + ' mW'
        : p.toFixed(1) + ' W'
}
const valueText = (p) =>
  (
    ({
      battery: () => fmt(p.value, 'V'),
      resistor: () => fmt(p.value, 'Ω'),
      ldr: () => fmt(p.value, 'Ω'),
      pot: () => fmt(p.value, 'Ω'),
      cap: () => fmt(p.value, 'F'),
      ecap: () => fmt(p.value, 'F'),
      inductor: () => fmt(p.value, 'H'),
      led: () => tx('%1 LED', tx(p.color)),
      source: () => fmt(p.freq, 'Hz'),
      zener: () => fmt(p.value, 'V'),
      gate: () => (p.kind || 'and').toUpperCase(),
    })[p.type] || (() => '')
  )()
const DOT = (v) => Math.min(260, 330 * Math.sqrt(Math.abs(v))) /* px per second */
/* How many steps to simulate for a span of seconds with a wave of f Hz. The limit keeps the page quick.
   coarse: too few steps for each wave, so the readings are wrong. Pulses of pins only add steps:
   their readings are averages, so they never count as coarse. */
const stepPlan = (span, f, least = 24, fastest = f) => {
  const n = Math.min(300, Math.max(least, Math.ceil(span * fastest * 48)))
  return { n, coarse: n / (span * f) < 30 }
}

class Board {
  constructor(host, doc, opt = {}) {
    this.host = host
    this.doc = doc
    this.opt = opt
    this.view = opt.view || 'bench'
    this.running = true
    this.speed = opt.speed || 1
    this.showV = !!opt.showV
    this.labels = opt.labels !== false
    this.q = {}
    this.phase = new Map()
    this.probes = opt.probes || []
    this.sel = null
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    this.svg.setAttribute('class', 'board')
    host.append(this.svg)
    this.uid = 'b' + (Board.n = (Board.n || 0) + 1)
    this.box = opt.box || [0, 0, 600, 400]
    this.svg.addEventListener('pointerdown', (e) => this.touch(e, true))
    addEventListener('pointerup', (this.up = (e) => this.touch(e, false)))
    this.svg.addEventListener('keydown', (e) => {
      if (!opt.edit && (e.key === 'Enter' || e.key === ' ')) {
        const g = e.target.closest('[data-id]')
        if (g) {
          e.preventDefault()
          if (!e.repeat) this.flip(g.dataset.id)
        }
      }
    })
    this.build()
    live.add(this)
  }
  pos(p) {
    const b = this.view === 'bench' && this.doc.bench
    return b ? b.pos[p.id] : [p.x, p.y, p.rot || 0]
  }
  get wires() {
    return this.view === 'bench' && this.doc.bench ? this.doc.bench.wires : this.doc.wires
  }
  part(id) {
    return this.doc.parts.find((p) => p.id === id)
  }
  touch(e, down) {
    if (this.opt.edit) return
    if (!down) {
      if (this.held) {
        this.held.on = false
        this.held = null
        this.draw()
      }
      return
    }
    const g = e.target.closest?.('[data-id]')
    if (!g) return
    const p = this.part(g.dataset.id)
    if (p.type === 'button') {
      p.on = true
      this.held = p
      this.draw()
    } else this.flip(p.id)
  }
  flip(id) {
    const p = this.part(id)
    if (p && (p.type === 'switch' || p.type === 'button')) {
      p.on = !p.on
      this.draw()
      this.opt.onflip?.(p)
    }
  }
  /* Call after the shape of the circuit changes */
  build() {
    const d = this.doc,
      own = geometry(d.parts, (p) => [p.x, p.y, p.rot || 0], d.wires),
      old = this.sim
    this.own = own
    const nets = {}
    for (const p of d.parts) nets[p.id] = own.pins[p.id].map((i) => own.net[i])
    this.sim = new Sim(d.parts, nets, Math.max(1, own.nets))
    if (old && this.opt.edit) {
      this.sim.t = old.t
      for (const p of d.parts) if (old.s[p.id]) Object.assign(this.sim.s[p.id], { v: old.s[p.id].v, i: old.s[p.id].i })
    }
    this.step(1e-4)
    this.draw()
  }
  setView(v) {
    this.view = v
    this.draw()
  }
  /* Call after a value, a selection or the view changes */
  draw() {
    const d = this.doc,
      b = this.view === 'bench',
      bb = b && d.bench?.breadboard,
      [X, Y, W, H] = this.box,
      u = this.uid,
      E = this.opt.edit,
      f =
        this.svg.contains(document.activeElement) &&
        document.activeElement.closest('[data-id],[data-wire],[data-head],[data-end]'),
      focused =
        f &&
        (f.dataset.end
          ? `[data-end="${f.dataset.end}"]`
          : f.dataset.head
            ? `[data-head="${f.dataset.head}"]`
            : f.dataset.id
              ? `[data-id="${f.dataset.id}"]`
              : `[data-wire="${f.dataset.wire}"]`)
    this.g =
      b && d.bench
        ? geometry(d.parts, (p) => this.pos(p), this.wires)
        : (this.own = geometry(d.parts, (p) => this.pos(p), this.wires))
    const g = this.g
    this.svg.setAttribute('viewBox', this.box.join(' '))
    this.svg.classList.toggle('bench', b)
    this.svg.setAttribute('role', 'group')
    this.svg.setAttribute(
      'aria-label',
      (this.opt.label || tx('Circuit')) + ', ' + (b ? tx('bench view') : tx('schematic view')),
    )
    const wirePart = (w, i) => {
      const sel = this.sel === w.id,
        c = b ? w.col || 'black' : '',
        d = pathOf(w.p, w.curve)
      if (w.strip) return `<path class="strip" d="${d}"/>`
      let body
      if (w.broken) {
        let k = 1,
          L = -1
        for (let j = 1; j < w.p.length; j++) {
          const l = Math.hypot(w.p[j][0] - w.p[j - 1][0], w.p[j][1] - w.p[j - 1][1])
          if (l > L) {
            L = l
            k = j
          }
        }
        const a = w.p[k - 1],
          z = w.p[k],
          m = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2],
          ux = (z[0] - a[0]) / L,
          uy = (z[1] - a[1]) / L,
          p1 = [m[0] - ux * 15, m[1] - uy * 15],
          p2 = [m[0] + ux * 15, m[1] + uy * 15]
        const fray = (p, s) =>
          `<path class="fray" d="M${p}l${ux * 7 * s} ${uy * 7 * s}M${p}l${ux * 6 * s - uy * 4} ${uy * 6 * s + ux * 4}M${p}l${ux * 6 * s + uy * 4} ${uy * 6 * s - ux * 4}"/>`
        const D = pathOf([...w.p.slice(0, k), p1]) + pathOf([p2, ...w.p.slice(k)])
        body = `<path class="w-edge" d="${D}"/><path class="w-core j-${c}" d="${D}"/>${fray(p1, 1)}${fray(p2, -1)}<g class="badge bad" transform="translate(${m[0]} ${m[1]})"><circle r="8"/><path d="M-3 -3l6 6M3 -3l-6 6"/></g>`
      } else
        body = `<path class="w-edge" d="${d}"/><path class="w-core j-${c}" data-w="${i}" d="${d}"/>${b && !w.curve ? '' : ''}${b ? `<path class="w-shine" d="${d}"/>` : ''}`
      return `<g class="wire ${sel ? 'sel' : ''}" data-wire="${w.id}" ${E ? `tabindex="0" role="button" aria-label="${tx('Wire')}${w.broken ? ', ' + tx('broken') : ''}${sel ? ', ' + tx('selected') : ''}"` : ''}><path class="w-hit" d="${d}"/><path class="w-halo" d="${d}"/>${body}</g>`
    }
    const parts = d.parts.map((p) => {
      const [x, y, r = 0] = this.pos(p),
        a = b ? bench(p) : symbol(p),
        w = b ? (z) => z : symWrap,
        [bx, by, bw, bh] = boxOf(p.type),
        tog = !E && (p.type === 'switch' || p.type === 'button'),
        L = (b ? LEAD : LEADSYM)[p.type] || 0
      const name = PARTNAME[p.type] + (valueText(p) ? ' ' + valueText(p) : '')
      return {
        under: `<g transform="translate(${x} ${y}) rotate(${r})">${w(a.u)}${L > 8 ? `<path class="flow" data-p="${p.id}" d="M-40 0H${-40 + L - 4}"/><path class="flow" data-p="${p.id}" d="M${44 - L} 0H40"/>` : ''}</g>`,
        over: `<g class="part ${this.sel === p.id ? 'sel' : ''} ${tog || E ? 'act' : ''}" data-id="${p.id}" transform="translate(${x} ${y})" ${tog ? `tabindex="0" role="switch" aria-checked="${!!p.on}" aria-label="${name}"` : E ? `tabindex="0" role="button" aria-label="${name}${this.sel === p.id ? ', ' + tx('selected') : ''}"` : ''}><g transform="rotate(${r})"><rect class="p-box" x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="8"/>${w(a.o)}</g><g class="badge hot-badge" transform="translate(${r === 90 || r === 270 ? 26 : 24} ${r === 90 || r === 270 ? -26 : -30})"><path d="M0 -11L12 10H-12Z"/><path d="M0 -4V3M0 6.5v.1"/></g></g>`,
      }
    })
    const lab = this.labels
      ? d.parts
          .map((p) => {
            const t = valueText(p)
            if (!t || (b && p.type === 'battery')) return ''
            const [x, y, r = 0] = this.pos(p),
              v = r === 90 || r === 270
            const off = b
              ? p.type === 'led' || p.type === 'cap'
                ? 22
                : p.type === 'source'
                  ? 46
                  : 34
              : p.type === 'led'
                ? 34
                : p.type === 'battery'
                  ? 42
                  : p.type === 'gate'
                    ? 62
                    : p.type === 'source'
                      ? 40
                      : p.type === 'ldr'
                        ? 42
                        : 32
            return v && !b && p.type === 'led'
              ? `<text class="lbl" text-anchor="end" x="${x - 26}" y="${y + 5}">${t}</text>`
              : v
                ? `<text class="lbl" x="${x + (b ? { led: 58, source: 46, cap: 36 }[p.type] || 30 : p.type === 'source' ? 30 : 30)}" y="${y + 5}">${t}</text>`
                : `<text class="lbl" text-anchor="middle" x="${x}" y="${y + (p.type === 'led' && b && r === 180 ? 64 : off)}">${t}</text>`
          })
          .join('')
      : ''
    const flows = g.edges
      .map((e, i) => {
        if (e.wi < 0) return ''
        const w = this.wires[e.wi],
          D = e.curve ? pathOf(w.p, 1) : `M${g.pts[e.a]}L${g.pts[e.b]}`
        return `<path class="flow" data-e="${i}" d="${D}"/>`
      })
      .join('')
    /* dots mark where wires meet */
    const deg = {}
    for (const e of g.edges)
      if (e.wi >= 0 && !e.curve && !this.wires[e.wi].strip) {
        deg[e.a] = (deg[e.a] || 0) + 1
        deg[e.b] = (deg[e.b] || 0) + 1
      }
    for (const id in g.pins) for (const k of g.pins[id]) deg[k] = (deg[k] || 0) + 1
    const joints = Object.entries(deg)
      .filter(([k, n]) => n > 2)
      .map(([k]) => `<circle class="joint" cx="${g.pts[k][0]}" cy="${g.pts[k][1]}" r="4.5"/>`)
      .join('')
    const loose = E
      ? d.parts
          .flatMap((p) => (p.type === 'opamp' && 0 ? [] : g.pins[p.id].map((k) => [k, deg[k]])))
          .map(
            ([k, n]) =>
              `<circle class="pin ${n < 2 ? 'loose' : ''}" data-pin="${g.pts[k]}" cx="${g.pts[k][0]}" cy="${g.pts[k][1]}" r="${n < 2 ? 6 : 5}"/>`,
          )
          .join('')
      : ''
    /* The chosen probe is on top, so it can always be reached */
    const probes = [...this.probes]
      .sort((a, b) => !!a.on - !!b.on)
      .map(
        (q) =>
          q.at &&
          `<g class="probe pr-${q.ch} ${q.on ? 'on' : ''}" transform="translate(${q.at})" ${E ? `data-head="${q.ch}" tabindex="0" role="button" aria-label="${tx('Probe %1. Open the oscilloscope', q.ch)}"` : ''}><path class="pr-lead" d="M16 -34C40 -60 60 -40 74 -70"/><path class="pr-body" d="M-3 -4L3 1L22 -28L12 -35Z"/><path class="pr-tip" d="M0 0L6 -9"/><circle class="pr-tag" cx="20" cy="-36" r="11"/><text x="20" y="-31.5" text-anchor="middle">${q.ch}</text>${E ? '<circle class="pr-hit" cx="18" cy="-32" r="22"/>' : ''}</g>`,
      )
      .join('')
    this.svg.innerHTML = `<defs><pattern id="${u}g" width="${G}" height="${G}" patternUnits="userSpaceOnUse">${b ? '<path class="mg" d="M0 0H20M0 0V20"/>' : '<circle class="sg" r="1.3" cx="0" cy="0"/><circle class="sg" r="1.3" cx="20" cy="0"/><circle class="sg" r="1.3" cx="0" cy="20"/><circle class="sg" r="1.3" cx="20" cy="20"/>'}</pattern>${b ? `<pattern id="${u}h" width="100" height="100" patternUnits="userSpaceOnUse"><path class="mg2" d="M0 0H100M0 0V100"/></pattern>` : ''}</defs>
      <rect class="ground-rect" x="${X - 3000}" y="${Y - 3000}" width="${W + 6000}" height="${H + 6000}"/><rect x="${X - 3000}" y="${Y - 3000}" width="${W + 6000}" height="${H + 6000}" fill="url(#${u}g)"/>${b ? `<rect x="${X - 3000}" y="${Y - 3000}" width="${W + 6000}" height="${H + 6000}" fill="url(#${u}h)"/>` : ''}
      ${bb ? breadboard(bb) : ''}<g>${b ? '' : this.wires.map(wirePart).join('')}${
        b
          ? this.wires
              .filter((w) => w.strip)
              .map(wirePart)
              .join('')
          : ''
      }</g>
      <g>${parts.map((p) => p.under).join('')}</g><g class="flows">${
        b
          ? this.wires
              .filter((w) => !w.strip)
              .map((w) => wirePart(w, this.wires.indexOf(w)))
              .join('')
          : ''
      }${flows}</g>${joints}<g>${parts.map((p) => p.over).join('')}</g><g class="arrows"></g>${loose}${lab}<g class="vs"></g>${probes}${this.opt.overlay?.(this) || ''}`
    /* The old elements are gone, so put the focus back on the same part or wire */
    if (focused) this.svg.querySelector(focused)?.focus({ preventScroll: true })
    this.eEls = [...this.svg.querySelectorAll('[data-e]')].map((el) => ({ el, e: g.edges[el.dataset.e] }))
    this.pEls = [...this.svg.querySelectorAll('.flow[data-p]')].map((el) => ({ el, id: el.dataset.p }))
    this.wEls = [...this.svg.querySelectorAll('.w-core[data-w]')].map((el) => ({ el, w: this.wires[el.dataset.w] }))
    this.spots = null
    this.lights = [...this.svg.querySelectorAll('.part')].map((el) => ({
      el,
      p: this.part(el.dataset.id),
      glow: el.querySelector('.glow'),
      core: el.querySelector('.core'),
    }))
    this.paint(0)
  }
  netV(pt) {
    const { at, edges, pts } = this.own
    let k = at.get(pt.join(','))
    /* A point in the middle of a wire */
    if (k == null)
      k = edges.find((e) => {
        if (e.wi < 0 || e.curve) return false
        const [a, b] = [pts[e.a], pts[e.b]],
          far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
        return far(a, pt) + far(pt, b) - far(a, b) < 0.01
      })?.a
    return k == null ? null : this.sim.volt(this.own.net[k])
  }
  /* advance real seconds */
  step(dt) {
    const P = this.doc.parts,
      pulses = P.some(isPwm),
      logic = P.some((p) => ['gate', 'timer', 'dff'].includes(p.type)),
      dyn = pulses || logic || P.some((p) => ['cap', 'ecap', 'inductor', 'source'].includes(p.type)),
      span = dt * this.speed
    let n = 1,
      coarse = false
    if (dyn) {
      const f = Math.max(1, ...P.filter((p) => p.type === 'source').map((p) => p.freq))
      ;({ n, coarse } = stepPlan(span, f, logic ? 60 : 24, pulses ? Math.max(f, PWM) : f))
    }
    /* Change only after 20 frames that agree, so one late frame does not flash a warning */
    this.agree = coarse === !!this.coarse ? 0 : (this.agree || 0) + 1
    if (this.agree >= 20) this.coarse = coarse
    const h = Math.max(span / n, 1e-9)
    /* With fast pulses one moment says little, so take the average of all steps */
    const sum = pulses && P.map(() => ({ i: 0, p: 0, v: 0 }))
    for (let i = 0; i < n; i++) {
      this.sim.step(h)
      if (sum)
        P.forEach((p, j) => {
          const s = this.sim.s[p.id]
          sum[j].i += (p.type === 'led' ? Math.max(0, s.I[0]) : Math.max(...s.I.map(Math.abs))) / n
          sum[j].p += Math.abs(s.P || 0) / n
          sum[j].v += (s.V || 0) / n
        })
      if (this.onsample) this.onsample(this.sim)
    }
    const k = dt ? Math.min(1, dt * 8) : 1
    P.forEach((p, n) => {
      const s = this.sim.s[p.id],
        m = sum?.[n],
        q = this.q[p.id] || (this.q[p.id] = { i: 0, p: 0, v: 0 }),
        i = Math.max(...s.I.map(Math.abs))
      const j = p.type === 'led' ? Math.max(0, s.I[0]) : i,
        kk = dyn ? k : 1
      q.i += ((m ? m.i : j) - q.i) * kk
      q.p += ((m ? m.p : Math.abs(s.P || 0)) - q.p) * kk
      q.v += ((m ? m.v : s.V || 0) - q.v) * kk
      q.sup = s.sup
      q.warn = health(p, q)
    })
    this.warns = P.filter((p) => this.q[p.id].warn)
      .sort((a, b) => (b.type === 'led') - (a.type === 'led'))
      .map((p) => ({ p, text: this.q[p.id].warn }))
  }
  /* what the learner sees right now */
  /* one free place per net for its voltage label, away from other labels */
  voltSpots() {
    const g = this.g,
      out = [],
      busy = [...this.svg.querySelectorAll('.lbl,.pr-tag')].map((t) => {
        const r = t.getBBox(),
          m = t.closest('.probe')?.transform.baseVal[0]?.matrix || { e: 0, f: 0 }
        return [r.x + r.width / 2 + m.e, r.y + r.height / 2 + m.f, r.width / 2]
      }),
      nets = new Set(g.net)
    for (const k of nets) {
      const n = this.net4(k)
      if (n < 0) continue
      let best = null
      for (const e of g.edges
        .filter((e) => e.wi >= 0 && g.net[e.a] === k && !this.wires[e.wi].strip)
        .sort((a, b) => (b.curve || 0) - (a.curve || 0) || b.len - a.len))
        for (const t of [0.5, 0.3, 0.7]) {
          let x = g.pts[e.a][0] * (1 - t) + g.pts[e.b][0] * t,
            y = g.pts[e.a][1] * (1 - t) + g.pts[e.b][1] * t
          if (e.curve) {
            const m = this.wires[e.wi].p[1]
            x = (x + m[0]) / 2
            y = (y + m[1]) / 2
          }
          const c = busy.filter((b) => Math.abs(b[0] - x) < b[2] + 34 && Math.abs(b[1] - y) < 20).length
          if (!best || c < best[2]) best = [x, y, c]
        }
      if (best) {
        out.push([n, best[0], best[1]])
        busy.push([best[0], best[1], 30])
      }
    }
    return out
  }
  net4(k) {
    for (const p of this.doc.parts) {
      const i = this.g.pins[p.id].findIndex((q) => this.g.net[q] === k)
      if (i >= 0) return this.sim.nets[p.id][i]
    }
    return -1
  }
  paint(dt) {
    if (!this.g) return
    const g = this.g,
      sim = this.sim,
      arrows = useArrows()
    wireCurrents(g, sim, this.doc.parts)
    this.svg.classList.toggle('arrow-mode', arrows)
    const go = (el, i, key) => {
      const a = Math.abs(i)
      el.style.visibility = a < 2e-6 || arrows ? 'hidden' : 'visible'
      if (a < 2e-6 || arrows) return
      const o = ((this.phase.get(key) || 0) - Math.sign(i) * DOT(a) * dt) % 20
      this.phase.set(key, o)
      el.style.strokeDashoffset = o
    }
    for (const { el, e } of this.eEls) go(el, e.i || 0, 'e' + e.a + '-' + e.b)
    for (const { el, id } of this.pEls) go(el, sim.s[id].I[0], 'p' + id)
    for (const { el, p, glow, core } of this.lights) {
      const q = this.q[p.id] || {}
      el.classList.toggle('hot', !!q.warn)
      if (p.type === 'led') {
        const b = Math.min(1, Math.sqrt(q.i / 0.02))
        glow?.setAttribute('opacity', (b * 0.95).toFixed(2))
        core?.setAttribute('opacity', (b * 0.95).toFixed(2))
      }
    }
    /* voltage colours always come with a number */
    const vs = this.svg.querySelector('.vs')
    const key = this.showV + '|' + arrows
    if (this.showV) {
      const V = [...sim.x].slice(0, sim.n),
        hi = Math.max(...V, 1),
        lo = Math.min(...V, 0),
        spots = (this.spots = this.spots || this.voltSpots())
      const mix = (v) =>
        `color-mix(in oklab,var(--volt-high) ${Math.round(((v - lo) / (hi - lo)) * 100)}%,var(--volt-low))`
      for (const { el, w } of this.wEls) {
        const k = g.at.get(w.p[0].join(',')),
          n = this.net4(g.net[k])
        el.style.stroke = n < 0 ? '' : mix(sim.volt(n))
      }
      vs.innerHTML = spots
        .map(
          ([n, x, y]) => `<text class="volt" text-anchor="middle" x="${x}" y="${y + 5}">${volts(sim.volt(n))}</text>`,
        )
        .join('')
    } else if (this.vKey !== key) {
      vs.innerHTML = ''
      for (const { el } of this.wEls) el.style.stroke = ''
    }
    this.vKey = key
    const ar = this.svg.querySelector('.arrows')
    if (arrows) {
      const best = {}
      for (const e of g.edges) if (e.wi >= 0 && (!best[e.wi] || e.len > best[e.wi].len)) best[e.wi] = e
      ar.innerHTML = Object.values(best)
        .filter((e) => Math.abs(e.i) > 2e-6 && !this.wires[e.wi].strip)
        .map((e) => {
          let [a, b] = [g.pts[e.a], g.pts[e.b]],
            x = (a[0] + b[0]) / 2,
            y = (a[1] + b[1]) / 2,
            t = Math.atan2(b[1] - a[1], b[0] - a[0])
          if (e.curve) {
            const m = this.wires[e.wi].p[1]
            x = (x + m[0]) / 2
            y = (y + m[1]) / 2
          }
          if (e.i < 0) t += Math.PI
          const vert = Math.abs(b[0] - a[0]) < Math.abs(b[1] - a[1])
          return `<path class="arr" d="M-9 -8L9 0L-9 8Z" transform="translate(${x} ${y}) rotate(${(t * 180) / Math.PI})"/>${e.len > 50 || e.curve ? `<text class="arr-t" x="${x + (vert ? 14 : 0)}" y="${y + (vert ? 5 : -13)}" text-anchor="${vert ? 'start' : 'middle'}">${amps(e.i)}</text>` : ''}`
        })
        .join('')
    } else if (ar.firstChild) ar.innerHTML = ''
    this.opt.onframe?.(this)
  }
  /* Run ahead so a page opens with a settled picture */
  settle(sec = 0.6) {
    const f = Math.max(0, ...this.doc.parts.filter((p) => p.type === 'source').map((p) => p.freq)),
      total = f ? Math.min(sec, 150 / f) : sec,
      span = f ? Math.min(total / 30, 5 / f) : total / 30
    for (let t = 0; t < total; t += span) this.step(span / this.speed)
    this.paint(0)
  }
  stop() {
    live.delete(this)
    removeEventListener('pointerup', this.up)
  }
}
function breadboard({ x, y, cols }) {
  const w = (cols - 1) * G,
    rows = [0, 1, 2, 3, 4, 6, 7, 8, 9, 10]
  return `<g><rect x="${x - 34}" y="${y - 28}" width="${w + 68}" height="260" rx="10" fill="#07231d" opacity=".35"/><rect x="${x - 36}" y="${y - 34}" width="${w + 72}" height="262" rx="9" fill="#f4f1e8"/><rect x="${x - 36}" y="${y + 218}" width="${w + 72}" height="10" rx="5" fill="#cfc9b8"/><rect x="${x - 36}" y="${y + 92}" width="${w + 72}" height="16" fill="#ddd8c9"/>
  ${rows.map((r, i) => `<text class="bb-t" x="${x - 23}" y="${y + r * G + 4}" text-anchor="middle">${'abcdefghij'[i]}</text>` + Array.from({ length: cols }, (_, c) => `<rect x="${x + c * G - 3}" y="${y + r * G - 3}" width="6" height="6" rx="1" fill="#6b6758"/>`).join('')).join('')}
  ${Array.from({ length: cols }, (_, c) => (c % 5 === 0 || c === cols - 1 ? `<text class="bb-t" x="${x + c * G}" y="${y - 16}" text-anchor="middle">${c + 1}</text>` : '')).join('')}</g>`
}
let last = performance.now()
requestAnimationFrame(function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  for (const b of [...live]) {
    if (!b.svg.isConnected) {
      b.stop()
      continue
    }
    if (document.hidden) continue
    const r = b.svg.getBoundingClientRect()
    if (r.bottom < -50 || r.top > innerHeight + 50) continue
    if (b.running) b.step(dt || 0.016)
    b.paint(b.running ? dt : 0)
  }
  requestAnimationFrame(loop)
})

export { G, colourWires, pinsAt, motion, flowMode, setFlow, geometry, pathOf, volts, amps, watts, stepPlan, Board }

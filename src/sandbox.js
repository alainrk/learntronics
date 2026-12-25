import { DEFAULTS, LEDC, PARTNAME, PIN, PINNAME, icon, partSvg } from './parts.js'
import { $, $$, E12LIST, clone, el, esc, store, toast, valueSlider, viewSwitch } from './ui.js'
import { Board, G, amps, geometry, pathOf, pinsAt, volts, watts } from './board.js'
import { EXAMPLES, GROUPS } from './content.js'
import { GATE, fmt } from './sim.js'
import { tx } from './i18n.js'
import { TRY, TRYSPEED } from './pages.js'

const SPEEDS = [
  [1, tx('Real time')],
  [0.1, tx('10 times slower')],
  [0.01, tx('100 times slower')],
  [0.001, tx('1000 times slower')],
]
const PREFIX = {
  battery: 'B',
  resistor: 'R',
  led: 'L',
  diode: 'D',
  cap: 'C',
  ecap: 'C',
  inductor: 'L',
  button: 'S',
  switch: 'S',
  pot: 'P',
  npn: 'Q',
  mosfet: 'M',
  opamp: 'U',
  source: 'V',
  ground: 'G',
  ldr: 'R',
  pnp: 'Q',
  zener: 'D',
  gate: 'U',
  timer: 'U',
  dff: 'U',
  pin: 'N',
}
const FIELDS = {
  battery: [['value', tx('Voltage'), 'V', 0.5, 24]],
  resistor: [['value', tx('Resistance'), 'Ω', 1, 1e7]],
  ldr: [['value', tx('Resistance (more in the dark)'), 'Ω', 100, 1e6]],
  pot: [['value', tx('Full resistance'), 'Ω', 100, 1e6]],
  cap: [['value', tx('Capacitance'), 'F', 1e-12, 1e-5]],
  ecap: [['value', tx('Capacitance'), 'F', 1e-7, 1e-2]],
  inductor: [['value', tx('Inductance'), 'H', 1e-6, 10]],
  zener: [['value', tx('Zener voltage'), 'V', 2.4, 24]],
  pin: [['value', tx('Average voltage (fast pulses in between)'), 'V', 0, 5]],
  source: [
    ['amp', tx('Height of the wave'), 'V', 0.001, 20],
    ['freq', tx('Frequency'), 'Hz', 0.1, 2e4],
  ],
}

/* Waves per second in a list of [time, volts]. Null when fewer than two waves start in it.
   A wave starts when the voltage goes from the low third to the high third. */
function waveRate(pts) {
  const vs = pts.map((p) => p[1]),
    lo = Math.min(...vs),
    hi = Math.max(...vs),
    starts = []
  if (!(hi - lo > 0.02)) return null
  let low = false
  for (const [t, v] of pts) {
    if (v < lo + (hi - lo) / 3) low = true
    else if (low && v > hi - (hi - lo) / 3) {
      low = false
      starts.push(t)
    }
  }
  return starts.length > 1 ? (starts.length - 1) / (starts[starts.length - 1] - starts[0]) : null
}

function sandboxPage(main, arg) {
  document.body.classList.add('full')
  main.innerHTML = `<h1 class="sr">${tx('Sandbox')}</h1><div class="sb">
  <div class="sb-bar"><span class="name" id="sbName"></span>
    <button class="btn sb-tog" id="togDraw" type="button" aria-expanded="false">${icon('drawer')}${tx('Parts')}</button>
    <div class="grp" role="toolbar" aria-label="${tx('Tools')}">
      ${[
        ['select', tx('Select and move (V)'), 'select'],
        ['wire', tx('Draw a wire (W)'), 'wire'],
        ['rotate', tx('Rotate a part (R)'), 'rotate'],
        ['delete', tx('Delete (Del)'), 'trash'],
      ]
        .map(
          (t) =>
            `<button class="btn icon" type="button" data-tool="${t[0]}" aria-pressed="false" aria-label="${t[1]}" title="${t[1]}">${icon(t[2])}</button>`,
        )
        .join('')}
      <button class="btn icon" type="button" id="undo" aria-label="${tx('Undo (Ctrl Z)')}" title="${tx('Undo (Ctrl Z)')}">${icon('undo')}</button><button class="btn icon" type="button" id="redo" aria-label="${tx('Redo (Ctrl Y)')}" title="${tx('Redo (Ctrl Y)')}">${icon('redo')}</button></div>
    <div class="grp"><button class="btn main" type="button" id="run" style="min-width:112px"></button><label class="sr" for="speed">${tx('Simulation speed')}</label><select class="field" id="speed">${SPEEDS.map((s) => `<option value="${s[0]}">${s[1]}</option>`).join('')}</select></div>
    <div class="grp" id="sbView"><button class="btn" type="button" id="volt" aria-pressed="false" aria-label="${tx('Show voltage')}" title="${tx('Show voltage')}"><b aria-hidden="true">${tx('Volts')}</b></button><button class="btn icon" type="button" id="scopeB" aria-pressed="true" aria-label="${tx('Oscilloscope')}" title="${tx('Oscilloscope')}">${icon('scope')}</button><button class="btn" type="button" id="files">${icon('folder')}${tx('Circuits')}</button></div>
  </div>
  <div class="sb-stage"><div class="sb-draw" id="draw"><label class="sr" for="pq">${tx('Search parts')}</label><input class="field" id="pq" type="search" placeholder="${tx('Search parts')}" autocomplete="off"><div id="bins"></div></div>
  <div class="sb-mid"><div class="sb-warn" id="warn" role="status" aria-live="polite"></div><div class="sb-can" id="can"><div class="zoom"><button class="btn icon" type="button" id="zo" aria-label="${tx('Zoom out')}">${icon('minus')}</button><button class="btn icon" type="button" id="zi" aria-label="${tx('Zoom in')}">${icon('plus')}</button><button class="btn icon" type="button" id="zf" aria-label="${tx('Fit the circuit in the window')}">${icon('fit')}</button></div></div>
    <section class="scope" id="scope" aria-label="${tx('Oscilloscope')}"></section></div>
  <aside class="sb-insp" id="insp" aria-label="${tx('Selected part')}"></aside></div></div><dialog id="dlg" aria-labelledby="dlgT"></dialog>`
  const can = $('#can'),
    insp = $('#insp'),
    warn = $('#warn'),
    cover = $('.zoom', can)
  let doc = { parts: [], wires: [] },
    name = '',
    tool = 'select',
    undo = [],
    redo = [],
    speed = 1,
    view = store.get('sbView', 'bench'),
    b,
    drag = null,
    neu = null,
    cursor = null,
    probes = [],
    pick = null, // the probe that the person works with, 'A' or 'B'
    win = 1, // stretches the time of the oscilloscope
    perSq = 0, // volts per square, 0 is automatic
    saved = true,
    slot = null, // the saved circuit that this bench belongs to
    note = '',
    box = [0, 0, 600, 400]

  /* Loading and saving */
  function load(d, o = {}) {
    doc = clone(d)
    doc.wires.forEach(colour)
    name = o.name || tx('New circuit')
    note = o.note || ''
    slot = o.slot || null
    speed = o.speed || 1
    probes = ['A', 'B'].map((ch, i) => ({ ch, at: o.probes?.[i] || null }))
    pick = null
    win = 1
    perSq = 0
    undo = []
    redo = []
    saved = true
    $('#speed').value = speed
    b?.stop()
    b?.svg.remove()
    b = new Board(can, doc, {
      edit: true,
      view,
      box,
      label: tx('Your circuit'),
      speed,
      probes,
      showV: $('#volt').getAttribute('aria-pressed') === 'true',
      overlay,
      onframe: frame,
    })
    b.onsample = sample
    can.prepend(b.svg)
    trace.length = 0
    for (let i = 0; i < 150 && doc.parts.length; i++) b.step(1 / 60)
    select(null)
    fit()
    title()
    scopeHead()
  }
  const bench = () => ({ doc, name, note, speed, saved, slot, probes: probes.map((p) => p.at) })
  const persist = () => store.set('current', bench())
  /* Opening another circuit never throws work away: unsaved work is kept in the list */
  const keep = (c = bench()) => {
    if (c.saved !== false || !c.doc?.parts?.length) return
    const all = store.get('circuits', {}),
      mark = tx('Not saved:') + ' ',
      name = c.name || tx('New circuit'),
      base = name.startsWith(mark) ? name.replace(/ \(\d+\)$/, '') : mark + name
    let n = base
    for (let i = 2; Object.hasOwn(all, n); i++) n = `${base} (${i})`
    all[n] = { doc: c.doc, note: c.note, speed: c.speed, probes: c.probes }
    if (store.set('circuits', all)) toast(tx('Your last circuit is kept as “%1”.', n))
  }
  const title = () => {
    $('#sbName').innerHTML = `${esc(name)}<small>${saved ? tx('Saved') : tx('Not saved yet')}</small>`
  }
  const colour = (w) => {
    if (w.col) return
    const g = geometry(doc.parts, (p) => [p.x, p.y, p.rot || 0], doc.wires),
      k = g.net[g.at.get(w.p[0].join(','))],
      P = doc.parts
    w.col = P.some((p) => p.type === 'ground' && g.net[g.pins[p.id][0]] === k)
      ? 'black'
      : P.some((p) => p.type === 'battery' && g.net[g.pins[p.id][0]] === k)
        ? 'red'
        : P.some((p) => p.type === 'battery' && g.net[g.pins[p.id][1]] === k)
          ? 'black'
          : ['yellow', 'blue', 'green', 'orange'][k % 4]
  }
  const snap = () => JSON.stringify(doc)
  const push = (s) => {
    undo.push(s || snap())
    if (undo.length > 80) undo.shift()
    redo = []
    saved = false
    title()
    persist()
  }
  const restore = (from, to) => {
    if (!from.length) return
    to.push(snap())
    const d = JSON.parse(from.pop())
    doc.parts = d.parts
    doc.wires = d.wires
    if (!find(b.sel)) b.sel = null
    saved = false
    title()
    changed()
    panel()
  }
  const find = (id) => doc.parts.find((p) => p.id === id) || doc.wires.find((w) => w.id === id)
  const isWire = (o) => !!o?.p && !o.type
  function changed() {
    const f = document.activeElement?.closest?.('.board [data-id],.board [data-wire]'),
      k = f && (f.dataset.id || f.dataset.wire)
    b.build()
    if (k) focusOn(k)
    $('#undo').disabled = !undo.length
    $('#redo').disabled = !redo.length
    hint()
    persist()
  }
  const focusOn = (k) => b.svg.querySelector(`[data-id="${k}"],[data-wire="${k}"]`)?.focus({ preventScroll: true })
  function hint() {
    $('.hint', can)?.remove()
    if (!doc.parts.length)
      can.append(
        el(
          `<div class="hint"><h3>${tx('Your bench is empty')}</h3><p>${tx('Drag a battery from the parts list to start, or open an example.')}</p><button class="btn main" type="button" data-ex="led">${tx('Start with an LED')}</button><button class="btn" type="button" data-open>${tx('See all examples')}</button></div>`,
        ),
      )
  }

  /* Panel for the selected part */
  let live = []
  function select(id) {
    b.sel = id
    if (pick) pickProbe(null)
    b.draw()
    panel()
  }
  function panel() {
    const o = find(b.sel)
    live = []
    insp.classList.toggle('none', !o)
    if (!o) {
      insp.innerHTML = `<h2 style="font-size:var(--text-xl)">${esc(name)}</h2><p>${esc(note || tx('Drag parts from the drawer. Drag from a leg to draw a wire.'))}</p><div><h3 style="margin-bottom:8px">${tx('How it works')}</h3><ul><li>${tx('Select a part to change its value.')}</li><li>${tx('Click a button or switch to use it.')}</li><li>${tx('Red dashed circles are legs that are not connected.')}</li></ul></div>`
      return
    }
    if (isWire(o)) {
      insp.innerHTML = `<h2 style="font-size:var(--text-xl)">${tx('Wire')}</h2><dl class="reads"><div class="lead"><dt>${tx('Current')}</dt><dd></dd></div><div><dt>${tx('Voltage')}</dt><dd></dd></div></dl><fieldset class="sw"><legend>${tx('Colour')}</legend>${['red', 'black', 'yellow', 'blue', 'green', 'orange'].map((c) => `<label style="background:var(--jump-${c})"><input type="radio" name="wc" value="${c}" ${o.col === c ? 'checked' : ''} aria-label="${tx(c)}"></label>`).join('')}</fieldset><p>${tx('Drag the round handles to make the wire longer or shorter.')}</p><div class="acts"><button class="btn" type="button" data-a="break">${icon('cut')}${o.broken ? tx('Mend the wire') : tx('Break the wire')}</button><button class="btn bad" type="button" data-a="del">${icon('trash')}${tx('Delete')}</button></div>`
      const d = $$('dd', insp)
      live = [
        () => {
          const wi = doc.wires.indexOf(o)
          d[0].textContent = amps(Math.max(0, ...b.g.edges.filter((e) => e.wi === wi).map((e) => Math.abs(e.i || 0))))
        },
        () => {
          const v = b.netV(o.p[0])
          d[1].textContent = v == null ? tx('none') : volts(v)
        },
      ]
      $('.sw', insp).onchange = (e) => {
        push()
        o.col = e.target.value
        changed()
      }
      return
    }
    insp.innerHTML = `<div class="insp-h">${partSvg(o, 'bench', 84)}<div><h2>${PARTNAME[o.type]}</h2><span class="val">${o.id}</span></div></div><div id="flds" style="display:grid;gap:12px"></div>${o.type === 'ground' ? `<p>${tx('This point is 0 V. Every other voltage is measured from here.')}</p>` : `<dl class="reads"><div class="lead"><dt>${tx('Current')}</dt><dd></dd></div><div><dt>${['opamp', 'gate', 'timer', 'dff'].includes(o.type) ? tx('Output voltage') : tx('Voltage across it')}</dt><dd></dd></div><div><dt>${tx('Power')}</dt><dd></dd></div></dl>`}<div class="acts"><button class="btn" type="button" data-a="rot">${icon('rotate')}${tx('Rotate')}</button><button class="btn bad" type="button" data-a="del">${icon('trash')}${tx('Delete')}</button></div>${PINNAME[o.type] && o.type !== 'ground' ? `<div><b>${tx('Connect to the oscilloscope')}</b><div class="acts" style="margin-top:8px">${PIN[o.type].map((_, i) => `<button class="btn" type="button" data-probe="${i}">${icon('probe')}${PINNAME[o.type][i]}</button>`).join('')}</div></div>` : ''}<a href="#part-${o.type}">${tx('Read about this part')}</a>`
    const F = $('#flds', insp)
    for (const [k, l, u, mn, mx] of FIELDS[o.type] || []) {
      const lg = mx / mn > 100
      const lst = lg
        ? u === 'F' || u === 'H'
          ? Array.from({ length: 44 }, (_, i) => [1, 2.2, 4.7][i % 3] * 10 ** (-12 + Math.floor(i / 3)))
          : u === 'Hz'
            ? Array.from({ length: 18 }, (_, i) => [1, 2, 5][i % 3] * 10 ** (-1 + Math.floor(i / 3)))
            : u === 'V'
              ? Array.from({ length: 14 }, (_, i) => [1, 2, 5][i % 3] * 10 ** (-3 + Math.floor(i / 3)))
              : E12LIST
        : null
      let armed = false
      const s = valueSlider({
        label: l,
        unit: u,
        min: mn,
        max: mx,
        step: 0.5,
        list: lst,
        value: o[k],
        on: (v) => {
          if (!armed) {
            push()
            armed = true
            setTimeout(() => (armed = false), 700)
          }
          o[k] = v
          b.draw()
          persist()
          $('#undo').disabled = false
        },
      })
      F.append(s)
    }
    if (o.type === 'pot') {
      const s = el(
          `<div><label for="potp"><b>${tx('Turn the knob')}</b></label><input type="range" id="potp" min="0" max="1" step=".01" value="${o.pos}"></div>`,
        ),
        r = $('input', s),
        p = () => r.style.setProperty('--p', r.value * 100 + '%')
      p()
      let armed = false
      r.oninput = () => {
        if (!armed) {
          push()
          armed = true
          setTimeout(() => (armed = false), 700)
        }
        o.pos = +r.value
        p()
        b.draw()
        persist()
        $('#undo').disabled = false
      }
      F.append(s)
    }
    if (['led', 'source', 'gate'].includes(o.type)) {
      const [k, title, opts] = {
        led: ['color', tx('Colour'), Object.keys(LEDC)],
        source: ['shape', tx('Shape of the wave'), ['sine', 'square', 'triangle']],
        gate: ['kind', tx('Kind of gate'), Object.keys(GATE)],
      }[o.type]
      const s = el(
        `<label><b>${title}</b><select class="field" id="opt">${opts.map((x) => `<option value="${x}" ${o[k] === x ? 'selected' : ''}>${o.type === 'gate' ? x.toUpperCase() : tx(x)}</option>`).join('')}</select></label>`,
      )
      $('select', s).onchange = (e) => {
        push()
        o[k] = e.target.value
        changed()
        panel()
      }
      F.append(s)
    }
    if (o.type === 'switch' || o.type === 'button') {
      const s = el(
        `<label class="onoff"><input type="checkbox" id="swc" ${o.on ? 'checked' : ''}><span>${o.type === 'button' ? tx('Hold the button down') : tx('Switch on')}</span></label>`,
      )
      $('input', s).onchange = (e) => {
        o.on = e.target.checked
        b.draw()
      }
      F.append(s)
    }
    const d = $$('.reads dd', insp)
    if (d.length)
      live = [
        () => {
          const q = b.q[o.id]
          if (!q) return
          const t = [amps(q.i), volts(q.v), watts(q.p)]
          t.forEach((x, i) => {
            if (d[i].textContent !== x) d[i].textContent = x
          })
        },
      ]
  }
  insp.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a,
      o = find(b.sel),
      pr = e.target.closest('[data-probe]')
    if (pr) {
      const at = pinsAt(o, [o.x, o.y, o.rot || 0])[+pr.dataset.probe],
        free = probes.find((p) => !p.at) || (probes.push(probes.shift()), probes[1])
      free.at = at
      probes.sort((x, y) => (x.ch < y.ch ? -1 : 1))
      trace.length = 0
      scope(true)
      b.draw()
      scopeHead()
      persist()
      toast(tx('Probe %1 is connected.', free.ch))
    }
    if (a === 'del') remove(o.id)
    if (a === 'rot') turn(o.id)
    if (a === 'break') {
      push()
      o.broken = !o.broken
      changed()
      panel()
    }
  })

  /* Editing */
  function remove(id) {
    push()
    doc.parts = b.doc.parts = doc.parts.filter((p) => p.id !== id)
    doc.wires = b.doc.wires = doc.wires.filter((w) => w.id !== id)
    b.sel = null
    changed()
    panel()
    toast(tx('Deleted. Press Undo to get it back.'))
  }
  function turn(id) {
    const p = doc.parts.find((p) => p.id === id)
    if (!p) return
    push()
    p.rot = ((p.rot || 0) + 90) % 360
    changed()
  }
  const newId = (pre) => {
    let n = 1
    while (find(pre + n)) n++
    return pre + n
  }
  function add(type, x, y) {
    push()
    const id = newId(PREFIX[type])
    doc.parts.push({ id, type, ...clone(DEFAULTS[type]), x, y, rot: 0 })
    changed()
    select(id)
    focusOn(id)
  }
  const tidy = (p) =>
    p
      .filter((q, i) => !i || q[0] !== p[i - 1][0] || q[1] !== p[i - 1][1])
      .filter(
        (q, i, a) =>
          !i ||
          i === a.length - 1 ||
          !((a[i - 1][0] === q[0] && q[0] === a[i + 1][0]) || (a[i - 1][1] === q[1] && q[1] === a[i + 1][1])),
      )
  const corner = (a, c, flip) =>
    a[0] === c[0] || a[1] === c[1] ? [a, c] : flip ? [a, [a[0], c[1]], c] : [a, [c[0], a[1]], c]
  function addWire(p) {
    p = tidy(p)
    if (p.length < 2) return
    push()
    const w = { id: newId('W'), p }
    doc.wires.push(w)
    colour(w)
    changed()
    select(w.id)
  }
  function moveTo(id, x, y, from) {
    const old = JSON.parse(from),
      p0 = old.parts.find((p) => p.id === id),
      p = doc.parts.find((p) => p.id === id)
    if (p.x === x && p.y === y) return
    p.x = x
    p.y = y
    const a = pinsAt(p0, [p0.x, p0.y, p0.rot || 0]).map(String),
      z = pinsAt(p, [x, y, p.rot || 0])
    old.wires.forEach((w0) => {
      const w = doc.wires.find((w) => w.id === w0.id)
      let q = clone(w0.p)
      const s = a.indexOf(String(q[0])),
        t = a.indexOf(String(q[q.length - 1]))
      if (s < 0 && t < 0) return
      if (s >= 0 && t >= 0) q = q.map((r) => [r[0] + x - p0.x, r[1] + y - p0.y])
      else if (s >= 0) q = [...corner(z[s], q[0], Math.abs(q[1][0] - q[0][0]) > 0), ...q.slice(1)]
      else
        q = [...q.slice(0, -1), ...corner(q[q.length - 1], z[t], Math.abs(q[q.length - 2][1] - q[q.length - 1][1]) > 0)]
      w.p = tidy(q)
      if (w.p.length < 2) w.p = [z[0], z[0]]
    })
    for (const pr of probes)
      if (pr.at && pr.from) {
        const i = a.indexOf(String(pr.from))
        if (i >= 0) pr.at = z[i]
        else {
          /* A probe on a wire stays on that wire when the wire moves */
          const w0 = old.wires.find((w) => nearest(pr.from, [w])?.d < 0.5),
            w = w0 && doc.wires.find((w) => w.id === w0.id)
          if (w) pr.at = nearest(pr.from, [w]).at
        }
      }
    changed()
  }
  /* Moves one end of a wire (0 is the first, 1 the last). p0 is its shape before the move */
  function moveEnd(w, end, to, p0) {
    let q = clone(p0)
    if (end) q.reverse()
    q = tidy(tidy([...corner(to, q[0], q[1][1] === q[0][1]), ...q.slice(1)]))
    if (q.length < 2 || String(q[0]) === String(q[q.length - 1])) return
    if (end) q.reverse()
    if (String(q) === String(w.p)) return
    const on = probes.filter((pr) => pr.at && nearest(pr.at, [w]).d < 0.5)
    w.p = q
    b.build()
    for (const pr of on) if (b.netV(pr.at) == null) pr.at = nearest(pr.at, [w]).at
    changed()
  }
  /* The handles of the selected wire. On a leg they sit a little inside, so the leg can still start a new wire */
  function handles(board) {
    const w = find(board.sel)
    if (tool !== 'select' || !isWire(w)) return ''
    const pins = legs().map(String)
    return [0, 1]
      .map((end) => {
        const [p, q] = end ? [w.p[w.p.length - 1], w.p[w.p.length - 2]] : w.p,
          L = Math.hypot(q[0] - p[0], q[1] - p[1]),
          k = L && pins.includes(String(p)) ? Math.min(20, L * 0.35) / L : 0
        return `<g class="w-end" data-end="${end}" tabindex="0" role="button" aria-label="${end ? tx('Last end of the wire. Arrow keys move it') : tx('First end of the wire. Arrow keys move it')}" transform="translate(${p[0] + k * (q[0] - p[0])} ${p[1] + k * (q[1] - p[1])})"><circle class="hit" r="14"/><circle class="dot" r="8"/></g>`
      })
      .join('')
  }
  /* The closest point on some wires, on the grid */
  function nearest(q, wires) {
    let best = null
    for (const w of wires)
      for (let i = 1; i < w.p.length; i++) {
        const [r, s] = [w.p[i - 1], w.p[i]],
          L = (s[0] - r[0]) ** 2 + (s[1] - r[1]) ** 2,
          t = L ? Math.max(0, Math.min(1, ((q[0] - r[0]) * (s[0] - r[0]) + (q[1] - r[1]) * (s[1] - r[1])) / L)) : 0,
          at = [r[0] + t * (s[0] - r[0]), r[1] + t * (s[1] - r[1])].map((v) => +v.toFixed(3)),
          d = Math.hypot(at[0] - q[0], at[1] - q[1])
        if (!best || d < best.d) best = { at, d }
      }
    return best
  }
  const legs = () => doc.parts.flatMap((p) => pinsAt(p, [p.x, p.y, p.rot || 0]))
  /* Puts a probe on the closest leg or wire. False when there is none near */
  function dropProbe(pr, q) {
    const near = legs()
        .map((at) => ({ at, d: Math.hypot(at[0] - q[0], at[1] - q[1]) }))
        .concat(nearest(q, doc.wires) || [])
        .sort((x, y) => x.d - y.d)[0],
      ok = near?.d <= 30 && b.netV(near.at) != null
    if (ok) pr.at = near.at
    return ok
  }
  function moved(pr) {
    trace.length = 0
    b.draw()
    scopeHead()
    persist()
  }
  /* Arrow keys: jump to the next leg or wire corner in that direction */
  function hop(pr, dir) {
    const next = legs()
      .concat(doc.wires.flatMap((w) => w.p))
      .map((at) => {
        const x = at[0] - pr.at[0],
          y = at[1] - pr.at[1],
          along = (x * dir[0] + y * dir[1]) / G,
          side = Math.abs(x * dir[1] - y * dir[0]) / G
        return { at, along, cost: along + 2 * side }
      })
      .filter((o) => o.along > 0)
      .sort((x, y) => x.cost - y.cost)[0]
    if (!next) return
    pr.at = [...next.at]
    moved(pr)
  }
  /* Pointer */
  const at = (e) => {
      const m = b.svg.getScreenCTM().inverse(),
        p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m)
      return [p.x, p.y]
    },
    sn = (v) => Math.round(v / G) * G,
    grid = (p) => [sn(p[0]), sn(p[1])]
  can.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.board') || e.button) return
    const head = e.target.closest('[data-head]')?.dataset.head
    if (head) {
      const pr = probes.find((p) => p.ch === head),
        p = at(e)
      if (tool === 'delete') return takeOff(head)
      can.setPointerCapture(e.pointerId)
      drag = { probe: pr, from: pr.at, o: [pr.at[0] - p[0], pr.at[1] - p[1]], down: [e.clientX, e.clientY] }
      return
    }
    const end = e.target.closest('[data-end]')?.dataset.end
    if (end) {
      const w = find(b.sel),
        p = at(e),
        q = w.p[+end ? w.p.length - 1 : 0]
      can.setPointerCapture(e.pointerId)
      drag = { wire: w, end: +end, p0: clone(w.p), o: [q[0] - p[0], q[1] - p[1]], from: snap() }
      return
    }
    const pin = e.target.closest('[data-pin]'),
      pt = e.target.closest('[data-id]'),
      wr = e.target.closest('[data-wire]'),
      p = at(e)
    if (tool === 'wire' || (pin && tool === 'select')) {
      const q = pin ? pin.dataset.pin.split(',').map(Number) : grid(p)
      if (neu && tool === 'wire') {
        finish(q)
        return
      }
      neu = { from: q, to: q, down: p }
      can.setPointerCapture(e.pointerId)
      b.draw()
      return
    }
    const id = pt?.dataset.id || wr?.dataset.wire
    if (tool === 'delete') {
      if (id) remove(id)
      return
    }
    if (tool === 'rotate') {
      if (pt) turn(id)
      return
    }
    can.setPointerCapture(e.pointerId)
    if (pt) {
      const o = find(id)
      for (const r of probes) r.from = r.at
      drag = { id, o: [o.x - p[0], o.y - p[1]], from: snap(), moved: false }
      if (o.type === 'button') {
        o.on = true
        drag.hold = true
      }
      select(id)
      return
    }
    if (wr) {
      select(id)
      focusOn(id)
      return
    }
    drag = { pan: [e.clientX, e.clientY], box: [...b.box] }
  })
  can.addEventListener('pointermove', (e) => {
    if (neu) {
      neu.to = grid(at(e))
      neu.moved = neu.moved || String(neu.to) !== String(neu.from)
      b.draw()
      return
    }
    if (!drag) return
    if (drag.wire) {
      const p = at(e)
      moveEnd(drag.wire, drag.end, grid([p[0] + drag.o[0], p[1] + drag.o[1]]), drag.p0)
      return
    }
    if (drag.probe) {
      if (!drag.moved && Math.hypot(e.clientX - drag.down[0], e.clientY - drag.down[1]) < 5) return
      const p = at(e)
      drag.moved = true
      drag.probe.at = [p[0] + drag.o[0], p[1] + drag.o[1]]
      b.draw()
      return
    }
    if (drag.pan) {
      const r = b.svg.getBoundingClientRect(),
        k = Math.max(drag.box[2] / r.width, drag.box[3] / r.height),
        dx = e.clientX - drag.pan[0],
        dy = e.clientY - drag.pan[1]
      if (!drag.moved && Math.hypot(dx, dy) < 4) return
      drag.moved = true
      box = b.box = [drag.box[0] - dx * k, drag.box[1] - dy * k, drag.box[2], drag.box[3]]
      b.svg.setAttribute('viewBox', box.join(' '))
      return
    }
    const p = at(e),
      x = sn(p[0] + drag.o[0]),
      y = sn(p[1] + drag.o[1]),
      o = find(drag.id)
    if (x !== o.x || y !== o.y) {
      drag.moved = true
      moveTo(drag.id, x, y, drag.from)
    }
  })
  can.addEventListener('pointerup', (e) => {
    if (neu) {
      if (neu.moved && tool !== 'wire') finish(grid(at(e)))
      else if (neu.moved && Math.hypot(...at(e).map((v, i) => v - neu.down[i])) > 12) finish(grid(at(e)))
      else if (tool !== 'wire') {
        neu = null
        b.draw()
      }
      return
    }
    if (!drag) return
    if (drag.wire) {
      const { wire, end, p0, from } = drag
      drag = null
      if (String(wire.p) !== String(p0)) push(from)
      $('#undo').disabled = !undo.length
      $('#redo').disabled = !redo.length
      focusEnd(end)
      return
    }
    if (drag.probe) {
      const { probe, from, moved: went } = drag
      drag = null
      if (went) {
        if (!dropProbe(probe, grid(probe.at))) {
          probe.at = from
          toast(tx('Put the probe on a wire or on a leg.'))
        }
        moved(probe)
      }
      pickProbe(probe.ch)
      focusHead(probe.ch)
      return
    }
    const o = find(drag.id)
    if (drag.pan && !drag.moved) select(null)
    if (o) {
      if (drag.moved) push(drag.from)
      else if (o.type === 'switch') {
        o.on = !o.on
      }
      if (drag.hold) o.on = false
      b.draw()
      panel()
      focusOn(o.id)
      $('#undo').disabled = !undo.length
    }
    drag = null
  })
  can.addEventListener('pointercancel', () => {
    if (drag?.wire) {
      drag.wire.p = drag.p0
      drag = null
      changed()
    }
    if (!drag?.probe) return
    drag.probe.at = drag.from
    drag = null
    b.draw()
  })
  const focusEnd = (end) => b.svg.querySelector(`[data-end="${end}"]`)?.focus({ preventScroll: true })
  const finish = (q) => {
    const f = neu.from
    neu = null
    if (String(q) !== String(f)) addWire(corner(f, q))
    else b.draw()
  }
  function overlay(board) {
    let s = handles(board)
    if (neu)
      s += `<path class="w-new" d="${pathOf(corner(neu.from, neu.to))}"/><circle class="cur" r="9" cx="${neu.to[0]}" cy="${neu.to[1]}"/>`
    if (cursor && tool === 'wire')
      s += `<g class="cur"><path d="M${cursor[0] - 14} ${cursor[1]}h28M${cursor[0]} ${cursor[1] - 14}v28"/><circle r="9" cx="${cursor[0]}" cy="${cursor[1]}"/></g>`
    return s
  }
  can.addEventListener(
    'wheel',
    (e) => {
      if (!e.target.closest('.board')) return
      e.preventDefault()
      zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1, at(e))
    },
    { passive: false },
  )
  function zoom(k, c) {
    const [x, y, w, h] = box
    c = c || [x + w / 2, y + h / 2]
    k = Math.max(200 / w, Math.min(2400 / w, k))
    box = b.box = [c[0] - (c[0] - x) * k, c[1] - (c[1] - y) * k, w * k, h * k]
    b.svg.setAttribute('viewBox', box.join(' '))
  }
  function fit() {
    const q = doc.parts
      .flatMap((p) => [
        [p.x - 60, p.y - 60],
        [p.x + 130, p.y + 60],
      ])
      .concat(doc.wires.flatMap((w) => w.p))
    if (!q.length) box = [0, 0, 600, 400]
    else {
      const X = q.map((r) => r[0]),
        Y = q.map((r) => r[1]),
        a = Math.min(...X) - 10,
        c = Math.min(...Y) - 10
      box = [a, c, Math.max(420, Math.max(...X) + 10 - a), Math.max(300, Math.max(...Y) + 30 - c)]
    }
    b.box = box
    b.draw()
  }
  $('#zi').onclick = () => zoom(0.8)
  $('#zo').onclick = () => zoom(1.25)
  $('#zf').onclick = fit
  /* Keyboard */
  const keys = (e) => {
    if (!can.isConnected) {
      removeEventListener('keydown', keys)
      return
    }
    if (e.target.matches('input,select,textarea') || $('#dlg').open) return
    const k = e.key.toLowerCase(),
      o = find(b.sel),
      f = document.activeElement?.closest?.('.board [data-id],.board [data-wire]')
    if ((e.ctrlKey || e.metaKey) && k === 'z') {
      e.preventDefault()
      e.shiftKey ? restore(redo, undo) : restore(undo, redo)
      return
    }
    if ((e.ctrlKey || e.metaKey) && k === 'y') {
      e.preventDefault()
      restore(redo, undo)
      return
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const head = document.activeElement?.closest?.('.board [data-head]')?.dataset.head
    const dir = { arrowleft: [-G, 0], arrowright: [G, 0], arrowup: [0, -G], arrowdown: [0, G] }[k]
    const end = document.activeElement?.closest?.('.board [data-end]')?.dataset.end
    if (end && dir && isWire(o)) {
      e.preventDefault()
      const q = o.p[+end ? o.p.length - 1 : 0],
        s = snap()
      moveEnd(o, +end, [q[0] + dir[0], q[1] + dir[1]], clone(o.p))
      if (snap() !== s) push(s)
      $('#undo').disabled = !undo.length
      $('#redo').disabled = !redo.length
      return
    }
    if (head && (dir || ['enter', ' ', 'delete', 'backspace'].includes(k))) {
      e.preventDefault()
      if (dir)
        hop(
          probes.find((p) => p.ch === head),
          dir,
        )
      else if (k === 'enter' || k === ' ') pickProbe(head)
      else takeOff(head)
      return
    }
    if (tool === 'wire' && (dir || k === 'enter') && !e.target.closest('button')) {
      e.preventDefault()
      cursor =
        cursor ||
        (o && !isWire(o) ? pinsAt(o, [o.x, o.y, o.rot || 0])[0] : [sn(box[0] + box[2] / 2), sn(box[1] + box[3] / 2)])
      if (dir) cursor = [cursor[0] + dir[0], cursor[1] + dir[1]]
      else if (neu) {
        const q = cursor
        finish(q)
        setTool('wire')
        cursor = q
      } else neu = { from: cursor, to: cursor, down: cursor }
      if (neu) neu.to = cursor
      b.draw()
      return
    }
    if (k === 'escape') {
      if (neu) {
        neu = null
        b.draw()
      } else if (tool !== 'select') setTool('select')
      else {
        select(null)
        if (head) focusHead(head)
      }
      $('#draw').classList.remove('open')
      return
    }
    if ((k === 'enter' || k === ' ') && f) {
      e.preventDefault()
      const id = f.dataset.id || f.dataset.wire
      if (b.sel === id && o && (o.type === 'switch' || o.type === 'button')) o.on = !o.on
      select(id)
      focusOn(id)
      return
    }
    if (dir && f && o && !isWire(o)) {
      e.preventDefault()
      for (const r of probes) r.from = r.at
      const s = snap()
      moveTo(o.id, o.x + dir[0], o.y + dir[1], s)
      push(s)
      $('#undo').disabled = false
      return
    }
    if (e.target.closest('button') && !f) return
    if ((k === 'delete' || k === 'backspace') && o) {
      e.preventDefault()
      remove(o.id)
    } else if (k === 'r' && o && !isWire(o)) {
      turn(o.id)
    } else if (k === 'w') setTool('wire')
    else if (k === 'v') setTool('select')
  }
  addEventListener('keydown', keys)
  function setTool(t) {
    tool = t
    neu = null
    cursor = null
    can.dataset.tool = t
    $$('[data-tool]', main).forEach((x) => x.matches('button') && x.setAttribute('aria-pressed', x.dataset.tool === t))
    b?.draw()
  }
  $$('button[data-tool]', main).forEach(
    (x) =>
      (x.onclick = () => {
        const t = x.dataset.tool,
          o = find(b.sel)
        if (t === 'delete' && o) return remove(o.id)
        if (t === 'rotate' && o && !isWire(o)) return turn(o.id)
        setTool(t)
        toast(
          {
            select: tx('Select: drag parts to move them.'),
            wire: tx('Wire: click where it starts, then where it ends. Arrow keys and Enter work too.'),
            rotate: tx('Rotate: click a part.'),
            delete: tx('Delete: click a part or a wire.'),
          }[t],
        )
      }),
  )
  $('#undo').onclick = () => restore(undo, redo)
  $('#redo').onclick = () => restore(redo, undo)

  /* Parts drawer: drag, click or press Enter */
  function bins() {
    const q = $('#pq').value.trim().toLowerCase()
    const h = GROUPS.map(([g, l]) => [
      g,
      l.filter((t) => PARTNAME[t].toLowerCase().includes(q) || g.toLowerCase().includes(q)),
    ])
      .filter((x) => x[1].length)
      .map(
        ([g, l]) =>
          `<h3>${g}</h3><div class="bin">${l.map((t) => `<button type="button" data-add="${t}">${partSvg({ type: t }, 'bench', 90)}${PARTNAME[t]}</button>`).join('')}</div>`,
      )
      .join('')
    $('#bins').innerHTML = h || `<p class="empty">${tx('No part called “%1”. Try a shorter word.', esc(q))}</p>`
  }
  bins()
  $('#pq').oninput = bins
  let ghost = null
  const middle = () => {
    let x = sn(box[0] + box[2] / 2),
      y = sn(box[1] + box[3] / 2)
    while (doc.parts.some((p) => Math.abs(p.x - x) < 60 && Math.abs(p.y - y) < 60)) {
      y += 80
      if (y > box[1] + box[3]) {
        y = sn(box[1] + 60)
        x += 100
      }
    }
    return [x, y]
  }
  $('#bins').addEventListener('pointerdown', (e) => {
    const t = e.target.closest('[data-add]')
    if (!t) return
    ghost = { type: t.dataset.add, x: e.clientX, y: e.clientY }
  })
  const gm = (e) => {
    if (!can.isConnected) {
      removeEventListener('pointermove', gm)
      removeEventListener('pointerup', gu)
      return
    }
    if (!ghost) return
    if (!ghost.el && Math.hypot(e.clientX - ghost.x, e.clientY - ghost.y) > 8) {
      ghost.el = el(
        `<div style="position:fixed;z-index:99;pointer-events:none;translate:-50% -50%">${partSvg({ type: ghost.type }, view, 120)}</div>`,
      )
      document.body.append(ghost.el)
      if (innerWidth <= 1100) $('#draw').classList.remove('open')
    }
    if (ghost.el) {
      ghost.el.style.left = e.clientX + 'px'
      ghost.el.style.top = e.clientY + 'px'
    }
  }
  const gu = (e) => {
    if (!ghost) return
    const g = ghost
    setTimeout(() => (ghost = null))
    if (!g.el) return
    g.el.remove()
    const r = can.getBoundingClientRect()
    if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom)
      add(g.type, ...grid(at(e)))
  }
  addEventListener('pointermove', gm)
  addEventListener('pointerup', gu)
  $('#bins').addEventListener('click', (e) => {
    const t = e.target.closest('[data-add]')
    if (t && !ghost?.el) {
      add(t.dataset.add, ...middle())
      if (innerWidth <= 1100) {
        $('#draw').classList.remove('open')
      }
    }
  })
  $('#togDraw').onclick = () => {
    const o = $('#draw').classList.toggle('open')
    $('#togDraw').setAttribute('aria-expanded', o)
  }

  /* Run, speed, view */
  const runB = () => {
    $('#run').innerHTML = b.running ? icon('pause') + tx('Pause') : icon('play') + tx('Run')
  }
  $('#run').onclick = () => {
    b.running = !b.running
    runB()
  }
  $('#speed').onchange = (e) => {
    speed = b.speed = +e.target.value
    trace.length = 0
    scopeHead()
  }
  $('#sbView').prepend(
    viewSwitch(view, (v) => {
      view = v
      store.set('sbView', v)
      b.setView(v)
    }),
  )
  $('#volt').onclick = (e) => {
    b.showV = !b.showV
    e.currentTarget.setAttribute('aria-pressed', b.showV)
    b.paint(0)
  }

  /* Oscilloscope */
  const trace = []
  let scopeOn = store.get('scope', innerWidth > 700),
    wtxt = ''
  const T = () => 2.5 * speed * win
  function sample(s) {
    const l = trace[trace.length - 1]
    if (l && s.t - l[0] < T() / 500 && s.t >= l[0]) return
    if (l && s.t < l[0]) trace.length = 0
    trace.push([s.t, ...probes.map((p) => (p.at ? b.netV(p.at) : null))])
    while (trace.length && trace[0][0] < s.t - T()) trace.shift()
  }
  function scope(on) {
    scopeOn = on
    store.set('scope', on)
    $('#scope').hidden = !on
    $('#scopeB').setAttribute('aria-pressed', on)
  }
  $('#scopeB').onclick = () => scope(!scopeOn)
  const focusHead = (ch) => b.svg.querySelector(`[data-head="${ch}"]`)?.focus({ preventScroll: true })
  /* Working with a probe: the oscilloscope opens with its controls */
  function pickProbe(ch) {
    pick = ch
    if (ch) {
      scopeOn = true
      b.sel = null
      panel()
    }
    scopeHead()
    b.draw()
  }
  function takeOff(ch) {
    probes.find((p) => p.ch === ch).at = null
    if (pick === ch) pick = null
    b.draw()
    scopeHead()
    persist()
  }
  /* A first place for a probe: a leg that is not on 0 V and has no other probe */
  function putOn(ch) {
    const taken = probes.map((p) => String(p.at)),
      free = legs().filter((q) => !taken.includes(String(q))),
      at = free.find((q) => Math.abs(b.netV(q) || 0) > 0.05) || free[0]
    if (!at) return toast(tx('Put a part on the bench first.'))
    const pr = probes.find((p) => p.ch === ch)
    pr.at = at
    moved(pr)
    pickProbe(ch)
    focusHead(ch)
  }
  let sc = {}
  function scopeHead() {
    const f = document.activeElement?.closest?.('#scope')
      ? document.activeElement.id || document.activeElement.dataset.pick
      : null
    for (const p of probes) p.on = p.ch === pick
    const chip = (p) =>
      `<span class="ch ${p.ch.toLowerCase()}"><button type="button" data-pick="${p.ch}" aria-pressed="${p.ch === pick}" aria-label="${tx('Work with probe %1', p.ch)}" title="${tx('Work with probe %1', p.ch)}"><b>${p.ch}</b></button>${p.at ? `<span>${tx('highest')} <span class="val" data-m="${p.ch}"></span></span><button class="btn quiet icon" style="margin:0" type="button" data-un="${p.ch}" aria-label="${tx('Take probe %1 off', p.ch)}">${icon('x')}</button>` : `<span>${tx('not connected')}</span>`}</span>`
    const times = [0.2, 0.4, 1, 2, 4],
      levels = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20]
    const work = pick
      ? `<div class="scope-w"><label>${tx('Time per square')}<select class="field" id="scT">${times.map((x) => `<option value="${x}" ${x === win ? 'selected' : ''}>${fmt(0.25 * speed * x, 's')}</option>`).join('')}</select></label><label>${tx('Volts per square')}<select class="field" id="scV"><option value="0">${tx('Automatic')}</option>${levels.map((x) => `<option value="${x}" ${x === perSq ? 'selected' : ''}>${fmt(x, 'V')}</option>`).join('')}</select></label><dl>${[
          ['now', tx('Probe %1 now', pick)],
          ['low', tx('Lowest')],
          ['high', tx('Highest')],
          ['freq', tx('Waves per second')],
        ]
          .map(([k, l]) => `<div><dt>${l}</dt><dd class="val" data-r="${k}"></dd></div>`)
          .join('')}</dl><p>${tx('Drag the head of the probe to another wire or leg.')}</p></div>`
      : ''
    $('#scope').classList.toggle('work', !!pick)
    $('#scope').innerHTML =
      `<div class="scope-h"><h2>${tx('Oscilloscope')}</h2>${probes.map(chip).join('')}<span class="val" id="scale"></span><button class="btn quiet icon" type="button" id="scX" aria-label="${tx('Close the oscilloscope')}">${icon('down')}</button></div>${work}${probes.some((p) => p.at) ? `<svg class="tr" role="img" aria-label="${tx('Voltage over time for each probe')}"></svg>` : `<p style="padding:8px 14px 20px;margin:0">${tx('Click A or B to put a probe on the circuit and see how the voltage moves.')}</p>`}`
    sc = {
      svg: $('#scope .tr'),
      scale: $('#scale'),
      m: Object.fromEntries($$('#scope [data-m]').map((x) => [x.dataset.m, x])),
      r: Object.fromEntries($$('#scope [data-r]').map((x) => [x.dataset.r, x])),
    }
    $('#scX').onclick = () => {
      if (pick) pickProbe(null)
      scope(false)
    }
    $$('#scope [data-un]').forEach((x) => (x.onclick = () => takeOff(x.dataset.un)))
    $$('#scope [data-pick]').forEach(
      (x) =>
        (x.onclick = () => {
          const ch = x.dataset.pick
          if (!probes.find((p) => p.ch === ch).at) putOn(ch)
          else pickProbe(pick === ch ? null : ch)
        }),
    )
    if (pick) {
      $('#scT').onchange = (e) => {
        win = +e.target.value
        trace.length = 0
      }
      $('#scV').onchange = (e) => (perSq = +e.target.value)
    }
    if (f) (document.getElementById(f) || $(`#scope [data-pick="${f}"]`))?.focus({ preventScroll: true })
    scope(scopeOn)
  }
  let tick = 0
  function frame(b) {
    if (++tick % 3 === 0) live.forEach((f) => f())
    const fast =
      b.coarse && b.running
        ? `<div class="msg warn">${icon('warn')}<div>${tx('This signal is too fast for this speed. Pick a slower speed next to Pause to see it properly.')}</div></div>`
        : ''
    const parts = (b.warns || [])
      .slice(0, 2)
      .map((w) => `<div class="msg warn">${icon('warn')}<div><b>${w.p.id}:</b> ${w.text}</div></div>`)
      .join('')
    const t = fast + parts
    if (t !== wtxt) {
      wtxt = t
      warn.innerHTML = t
    }
    if (!scopeOn || !sc.svg || tick % 2) return
    const w = sc.svg.clientWidth,
      h = sc.svg.clientHeight,
      all = trace.flatMap((r) => [r[1], r[2]]).filter((v) => v != null),
      mx = Math.max(0.05, ...all),
      mn = Math.min(0, ...all),
      need = Math.max(mx / 3.4, -mn / (mn < -0.02 ? 3.4 : 99)),
      div = perSq || [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20].find((d) => d >= need * 0.999) || 20,
      half = mn < -0.02,
      sq = half ? h / 8 : h / 5,
      zero = half ? h / 2 : h - sq * 0.7,
      y = (v) => zero - (v / div) * sq * (half ? 1 : 1.0),
      t1 = b.sim.t,
      x = (t) => w - ((t1 - t) / T()) * w
    let g = ''
    for (let i = 0; i <= 10; i++) g += `<path class="gl" d="M${(i * w) / 10} 0V${h}"/>`
    for (let v = zero % sq; v < h; v += sq) g += `<path class="gl" d="M0 ${v}H${w}"/>`
    probes.forEach((p, i) => {
      if (!p.at) return
      const pts = trace.filter((r) => r[i + 1] != null)
      if (pts.length > 1) {
        g += `<path class="t${p.ch.toLowerCase()}" d="M${pts.map((r) => x(r[0]).toFixed(1) + ' ' + y(r[i + 1]).toFixed(1)).join('L')}"/>`
        const l = pts[pts.length - 1]
        g += `<text class="l${p.ch.toLowerCase()}" x="${w - 18}" y="${Math.max(14, Math.min(h - 4, y(l[i + 1]) - 8 + (i ? 22 : 0)))}">${p.ch}</text>`
      }
      if (sc.m[p.ch] && pts.length) sc.m[p.ch].textContent = volts(Math.max(...pts.map((r) => r[i + 1])))
    })
    if (pick) {
      const i = probes.findIndex((p) => p.ch === pick) + 1,
        pts = trace.filter((r) => r[i] != null),
        vs = pts.map((r) => r[i]),
        hz = b.coarse ? null : waveRate(pts.map((r) => [r[0], r[i]]))
      const show = vs.length
        ? {
            now: volts(vs[vs.length - 1]),
            low: volts(Math.min(...vs)),
            high: volts(Math.max(...vs)),
            freq: hz ? fmt(hz, 'Hz', 2) : tx('none seen'),
          }
        : {}
      for (const k in sc.r) {
        const x = show[k] || tx('none seen')
        if (sc.r[k].textContent !== x) sc.r[k].textContent = x
      }
    }
    sc.svg.innerHTML = g + `<path class="zero" d="M0 ${zero}H${w}"/><text x="6" y="${zero - 5}">0 V</text>`
    const st = tx('%1 and %2 per square', fmt(T() / 10, 's'), fmt(div, 'V'))
    if (sc.scale.textContent !== st) sc.scale.textContent = st
  }

  /* Circuits: examples and saved */
  const dlg = $('#dlg')
  function openDlg() {
    const mine = store.get('circuits', {})
    dlg.innerHTML = `<div class="dlg-h"><h2 id="dlgT">${tx('Circuits')}</h2><button class="btn quiet icon" type="button" data-close aria-label="${tx('Close')}">${icon('x')}</button></div><div class="dlg-b"><form class="save-row"><label for="cn">${tx('Save this circuit as')}<input class="field" id="cn" value="${esc(name)}" maxlength="50" autocomplete="off"></label><button class="btn main">${icon('save')}${tx('Save')}</button></form><div id="sv" role="status"></div>
    <div><h3 style="margin-bottom:10px">${tx('Your circuits')}</h3>${
      Object.keys(mine).length
        ? `<ul class="mine">${Object.keys(mine)
            .map(
              (k) =>
                `<li><button class="btn" type="button" data-mine="${esc(k)}">${esc(k)}</button><button class="btn icon bad" type="button" data-rm="${esc(k)}" aria-label="${tx('Delete')} ${esc(k)}">${icon('trash')}</button></li>`,
            )
            .join('')}</ul>`
        : `<div class="empty-box">${tx('Nothing saved yet. Circuits you save stay in this browser, on this computer.')}</div>`
    }</div>
    <div><h3 style="margin-bottom:10px">${tx('Examples')}</h3><div class="exs"><button type="button" data-new><b>${tx('Empty bench')}</b>${tx('Start from nothing.')}</button>${Object.entries(
      EXAMPLES,
    )
      .map(([k, x]) => `<button type="button" data-ex="${k}"><b>${x.name}</b>${x.note}</button>`)
      .join('')}</div></div></div>`
    if (!dlg.open) dlg.showModal()
    let asked = null
    $('form', dlg).onsubmit = (e) => {
      e.preventDefault()
      const n = $('#cn').value.trim() || tx('My circuit'),
        all = store.get('circuits', {})
      if (Object.hasOwn(all, n) && n !== slot && n !== asked) {
        asked = n
        $('#sv').innerHTML =
          `<div class="msg warn">${icon('warn')}<div><b>${tx('A circuit called “%1” already exists.', esc(n))}</b> ${tx('Save again to replace it, or type another name.')}</div></div>`
        return
      }
      all[n] = { doc, note, speed, probes: probes.map((p) => p.at) }
      if (store.set('circuits', all)) {
        name = slot = n
        saved = true
        title()
        persist()
        dlg.close()
        toast(tx('Saved “%1” in this browser.', n))
      } else
        $('#sv').innerHTML =
          `<div class="msg err">${icon('x')}<div><b>${tx('We could not save.')}</b> ${tx('This browser is blocking storage. Turn off private mode, or keep this page open.')}</div></div>`
    }
  }
  $('#files').onclick = openDlg
  main.addEventListener('click', mc)
  function mc(e) {
    if (!can.isConnected) {
      main.removeEventListener('click', mc)
      return
    }
    const c = e.target.closest('button')
    if (!c) return
    const d = c.dataset
    if ('open' in d) openDlg()
    if ('close' in d) dlg.close()
    if (d.ex) {
      const x = EXAMPLES[d.ex]
      keep()
      load(x.doc, x)
      changed()
      dlg.close()
      runB()
    }
    if ('new' in d) {
      keep()
      load({ parts: [], wires: [] })
      changed()
      dlg.close()
    }
    if (d.mine) {
      const x = store.get('circuits', {})[d.mine]
      keep()
      load(x.doc, { ...x, name: d.mine, slot: d.mine })
      changed()
      dlg.close()
    }
    if (d.rm) {
      const a = store.get('circuits', {})
      delete a[d.rm]
      store.set('circuits', a)
      openDlg()
    }
  }
  setTool('select')
  const cur = store.get('current', null)
  // A link with an example takes over the bench, so keep unsaved work first
  const example = arg && (EXAMPLES[arg] || PIN[arg])
  if (example && cur) keep(cur)
  if (arg && EXAMPLES[arg]) load(EXAMPLES[arg].doc, EXAMPLES[arg])
  else if (arg && PIN[arg]) {
    const s = TRY[arg]
    load(s ? s : EXAMPLES.led.doc, {
      name: tx('Try it: %1', PARTNAME[arg]),
      note: tx('Change the value and see what happens.'),
      speed: TRYSPEED?.[arg],
    })
  } else if (cur?.doc) {
    load(cur.doc, cur)
    saved = cur.saved !== false
    title()
  } else load(EXAMPLES.smooth.doc, EXAMPLES.smooth)
  if (example) changed()
  $('#undo').disabled = $('#redo').disabled = true
  hint()
  runB()
  if (!arg && !cur && innerWidth > 1100) select('L1')
  return () => {
    b.stop()
    removeEventListener('keydown', keys)
    removeEventListener('pointermove', gm)
    removeEventListener('pointerup', gu)
    main.removeEventListener('click', mc)
    document.body.classList.remove('full')
  }
}

export { sandboxPage, waveRate }

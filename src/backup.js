import { GATE } from './sim.js'
import { LEDC, PIN } from './parts.js'
import { tx } from './i18n.js'

/* Progress as a file, so people can move it to another browser or keep a copy.
   A file can come from anybody. So nothing is copied from it as it is: every value is checked first. */
const APP = 'ohmero',
  OLD_APP = 'learntronics', // the first name of the site, so older files still load
  VERSION = 1

/* What is allowed in a saved circuit */
const NUMBERS = {
  value: [0, 1e9],
  pos: [0, 1],
  amp: [0, 1e3],
  freq: [0, 1e6],
  offset: [-1e3, 1e3],
  beta: [1, 1e4],
  vth: [0, 100],
  dcr: [0, 1e6],
  n: [0, 99],
}
const CHOICES = {
  color: Object.keys(LEDC),
  shape: ['sine', 'square', 'triangle'],
  kind: Object.keys(GATE),
  mode: ['in', 'out', 'pullup'],
}
const COLOURS = ['red', 'yellow', 'green', 'blue', 'orange', 'black']
const ID = /^[A-Za-z]\w{0,15}$/
const object = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {})
const place = (n) => Number.isFinite(n) && Math.abs(n) < 1e5
const point = (p) => Array.isArray(p) && p.length === 2 && p.every(place)
const line = (t, max) =>
  String(typeof t === 'string' ? t : '')
    .trim()
    .slice(0, max)

function cleanPart(p) {
  if (!ID.test(p?.id) || !Object.hasOwn(PIN, p.type) || !place(p.x) || !place(p.y)) return null
  const out = { id: p.id, type: p.type, x: p.x, y: p.y }
  if ([90, 180, 270].includes(p.rot)) out.rot = p.rot
  for (const [k, [min, max]] of Object.entries(NUMBERS))
    if (Number.isFinite(p[k])) out[k] = Math.min(max, Math.max(min, p[k]))
  for (const [k, list] of Object.entries(CHOICES)) if (list.includes(p[k])) out[k] = p[k]
  if (typeof p.on === 'boolean') out.on = p.on
  return out
}
function cleanWire(w) {
  if (!ID.test(w?.id) || !Array.isArray(w.p) || w.p.length < 2 || w.p.length > 100 || !w.p.every(point)) return null
  const out = { id: w.id, p: w.p.map(([x, y]) => [x, y]) }
  if (COLOURS.includes(w.col)) out.col = w.col
  if (w.broken === true) out.broken = true
  return out
}
/* A safe copy of a saved circuit, or null when it is damaged */
function cleanCircuit(c) {
  const { parts, wires } = object(c?.doc)
  if (!Array.isArray(parts) || !Array.isArray(wires) || parts.length > 200 || wires.length > 600) return null
  const doc = { parts: parts.map(cleanPart), wires: wires.map(cleanWire) },
    all = [...doc.parts, ...doc.wires]
  if (all.includes(null) || new Set(all.map((x) => x.id)).size < all.length) return null
  return {
    doc,
    note: line(c.note, 500),
    speed: [1, 0.1, 0.01, 0.001].includes(c.speed) ? c.speed : 1,
    probes: [0, 1].map((i) => (point(c.probes?.[i]) ? [...c.probes[i]] : null)),
  }
}

/* The file, as text */
function pack(store, projects, now = new Date()) {
  const ticks = {}
  for (const k of projects) {
    const t = store.get('proj.' + k, [])
    if (Array.isArray(t) && t.some(Boolean)) ticks[k] = Array.from(t, Boolean)
  }
  return JSON.stringify(
    {
      app: APP,
      version: VERSION,
      saved: now.toISOString(),
      done: Object.entries(object(store.get('done', {})))
        .filter((x) => x[1])
        .map((x) => x[0]),
      last: store.get('last', null),
      projects: ticks,
      circuits: object(store.get('circuits', {})),
      bench: store.get('current', null),
    },
    null,
    1,
  )
}

/* Text of a file -> checked progress. Throws an error with a message for the person. */
function unpack(text, projects, lessons) {
  let f
  try {
    f = JSON.parse(text)
  } catch {
    throw new Error(tx('This file is damaged, or it is not a progress file.'))
  }
  if (![APP, OLD_APP].includes(f?.app) || !Number.isInteger(f.version))
    throw new Error(tx('This is not a progress file. Its name usually starts with “ohmero-progress”.'))
  if (f.version > VERSION)
    throw new Error(tx('This file comes from a newer version of Ohmero. Reload this page and try again.'))
  const out = { done: [], last: null, projects: {}, circuits: [], bench: null, damaged: 0 }
  if (Array.isArray(f.done)) out.done = lessons.filter((s) => f.done.includes(s))
  if (lessons.includes(f.last)) out.last = f.last
  for (const k of projects) {
    const t = object(f.projects)[k]
    if (Array.isArray(t)) out.projects[k] = Array.from(t.slice(0, 50), (x) => x === true)
  }
  for (const [name, c] of Object.entries(object(f.circuits))) {
    const n = line(name, 80),
      ok = n && n !== '__proto__' && cleanCircuit(c)
    if (ok) out.circuits.push([n, ok])
    else out.damaged++
  }
  if (f.bench?.doc?.parts?.length) {
    const c = cleanCircuit(f.bench)
    if (c) out.bench = { ...c, name: line(f.bench.name, 80) || tx('New circuit'), saved: f.bench.saved !== false }
    else out.damaged++
  }
  return out
}

/* Adds checked progress to what is here. Nothing that is here gets lost.
   Returns what is new, or null when the browser did not save it. */
function merge(store, data) {
  const added = { lessons: 0, steps: 0, circuits: 0 },
    writes = {}
  const done = { ...object(store.get('done', {})) }
  for (const s of data.done)
    if (done[s] !== true) {
      done[s] = true
      added.lessons++
    }
  writes.done = done
  for (const [k, t] of Object.entries(data.projects)) {
    const mine = store.get('proj.' + k, []),
      here = Array.isArray(mine) ? mine : []
    const both = Array.from({ length: Math.max(t.length, here.length) }, (_, i) => !!here[i] || !!t[i])
    added.steps += both.filter((x, i) => x && !here[i]).length
    writes['proj.' + k] = both
  }
  const circuits = { ...object(store.get('circuits', {})) }
  /* A circuit with a name that is taken gets a number. The same circuit is not added twice. */
  const put = (name, c) => {
    const text = JSON.stringify(c)
    let n = name
    for (let i = 2; Object.hasOwn(circuits, n); i++) {
      if (JSON.stringify(cleanCircuit(circuits[n])) === text) return n
      n = `${name} (${i})`
    }
    circuits[n] = c
    added.circuits++
    return n
  }
  for (const [name, c] of data.circuits) put(name, c)
  if (data.bench) {
    const { name, saved, ...c } = data.bench
    if (!store.get('current', null)?.doc?.parts?.length) writes.current = { ...c, name, saved, slot: null }
    else if (!saved) put(name.startsWith(tx('Not saved:')) ? name : tx('Not saved:') + ' ' + name, c)
  }
  writes.circuits = circuits
  if (data.last && !store.get('last', null)) writes.last = data.last
  writes.seen = 1

  /* All or nothing: when the storage is full, put everything back */
  const before = Object.keys(writes).map((k) => [k, store.get(k, null)])
  for (const [k, v] of Object.entries(writes))
    if (!store.set(k, v)) {
      for (const [b, old] of before) store.set(b, old)
      return null
    }
  return added
}

export { cleanCircuit, merge, pack, unpack }

import { geometry } from '../../src/board.js'
import { Sim } from '../../src/sim.js'

/** Runs a drawn circuit. `set` changes values first, like { 'R.value': 100 }. */
export function run(doc, set = {}, steps = 600) {
  doc = structuredClone(doc)
  for (const [key, value] of Object.entries(set)) {
    const [id, name] = key.split('.')
    doc.parts.find((p) => p.id === id)[name] = value
  }
  const g = geometry(doc.parts, (p) => [p.x, p.y, p.rot || 0], doc.wires)
  const nets = Object.fromEntries(doc.parts.map((p) => [p.id, g.pins[p.id].map((i) => g.net[i])]))
  const sim = new Sim(doc.parts, nets, g.nets)
  const fastest = Math.max(1, ...doc.parts.map((p) => p.freq || 0))
  const peak = {}
  for (let i = 0; i < steps; i++) {
    sim.step(1 / fastest / 60)
    for (const p of doc.parts) {
      const pin = p.type === 'npn' || p.type === 'mosfet' ? 1 : 0
      peak[p.id] = Math.max(peak[p.id] || 0, Math.abs(sim.s[p.id].I[pin]))
    }
  }
  return { sim, g, doc, peak, mA: (id) => peak[id] * 1000 }
}

/** Fails when a leg of a part touches nothing. */
export function looseLegs({ g }) {
  const joined = new Set(g.edges.flatMap((e) => [e.a, e.b]))
  const seen = {}
  for (const pins of Object.values(g.pins)) for (const q of pins) seen[q] = (seen[q] || 0) + 1
  return Object.entries(g.pins).flatMap(([id, pins]) =>
    pins.flatMap((q, i) => (joined.has(q) || seen[q] > 1 ? [] : [`${id} leg ${i}`])),
  )
}

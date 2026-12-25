import { describe, expect, it } from 'vitest'
import { cleanCircuit, merge, pack, unpack } from '../../src/backup.js'
import { CIR, EXAMPLES, PROJECTS } from '../../src/content.js'
import { CIRCUITS } from '../../src/lessons/circuits.js'

const PROJ = Object.keys(PROJECTS),
  ALL = ['safety', 'ohms-law', 'first-led']
/** Works like the real store, but forgets everything afterwards. `full` is a key that cannot be saved. */
function memory(data = {}, full) {
  const m = new Map(Object.entries(data).map(([k, v]) => [k, JSON.stringify(v)]))
  return {
    get: (k, d) => JSON.parse(m.get(k) ?? 'null') ?? d,
    set: (k, v) => k !== full && !!m.set(k, JSON.stringify(v)),
    all: () => Object.fromEntries([...m].map(([k, v]) => [k, JSON.parse(v)])),
  }
}
const led = { doc: EXAMPLES.led.doc, note: 'mine', speed: 1, probes: [null, [120, 100]] }
const move = (from, to) => merge(to, unpack(pack(from, PROJ), PROJ, ALL))
const file = (x) => JSON.stringify({ app: 'ohmero', version: 1, ...x })

describe('moving progress', () => {
  it('still loads files saved under the old name', () => {
    const old = JSON.stringify({ app: 'learntronics', version: 1, done: ['safety'] })
    expect(unpack(old, PROJ, ALL).done).toEqual(['safety'])
  })
  it('brings everything to an empty browser', () => {
    const from = memory({
      done: { 'ohms-law': true, 'first-led': false, safety: true },
      last: 'ohms-law',
      'proj.night': [true, null, true],
      circuits: { 'My lamp': led },
      current: { ...led, name: 'Test', saved: false, slot: null },
    })
    const to = memory()
    expect(move(from, to)).toEqual({ lessons: 2, steps: 2, circuits: 1 })
    expect(to.get('done')).toEqual({ 'ohms-law': true, safety: true })
    expect(to.get('last')).toBe('ohms-law')
    expect(to.get('proj.night')).toEqual([true, false, true])
    expect(to.get('circuits')['My lamp']).toEqual(cleanCircuit(led))
    expect(to.get('current')).toMatchObject({ name: 'Test', saved: false })
  })
  it('keeps what is already there, and loading twice adds nothing', () => {
    const other = { ...led, note: 'other' }
    const from = memory({
      done: { safety: true },
      last: 'safety',
      'proj.night': [false, true],
      circuits: { Lamp: led },
      current: { ...led, name: 'Lamp', saved: false },
    })
    const to = memory({
      done: { 'ohms-law': true },
      last: 'ohms-law',
      'proj.night': [true],
      circuits: { Lamp: other },
      current: { ...other, name: 'Bench' },
    })
    expect(move(from, to)).toEqual({ lessons: 1, steps: 1, circuits: 2 })
    expect(to.get('done')).toEqual({ 'ohms-law': true, safety: true })
    expect(to.get('last')).toBe('ohms-law')
    expect(to.get('proj.night')).toEqual([true, true])
    expect(Object.keys(to.get('circuits'))).toEqual(['Lamp', 'Lamp (2)', 'Not saved: Lamp'])
    expect(to.get('circuits').Lamp.note).toBe('other')
    expect(to.get('current').name).toBe('Bench')
    expect(move(from, to)).toEqual({ lessons: 0, steps: 0, circuits: 0 })
  })
  it('changes nothing when the browser is full', () => {
    const to = memory({ done: { safety: true } }, 'circuits')
    expect(move(memory({ done: { 'ohms-law': true } }), to)).toBe(null)
    expect(to.get('done')).toEqual({ safety: true })
  })
  it('can move every circuit of the app without changing it', () => {
    const docs = [...Object.values(CIR), ...Object.values(EXAMPLES).map((x) => x.doc)]
    docs.push(...Object.values(CIRCUITS).map((c) => ({ parts: c.doc.parts, wires: c.doc.wires })))
    for (const { parts, wires } of docs) {
      const c = cleanCircuit({ doc: { parts, wires } })
      expect(c?.doc.wires).toEqual(wires)
      expect(c.doc.parts.map((p) => ({ rot: 0, ...p }))).toEqual(parts.map((p) => ({ rot: 0, ...p })))
    }
  })
})

describe('files we cannot trust', () => {
  it.each([
    ['not json', /damaged/],
    ['{"done":[]}', /not a progress file/],
    ['null', /not a progress file/],
    [file({ version: 2 }), /newer version/],
  ])('refuses %s', (text, message) => expect(() => unpack(text, PROJ, ALL)).toThrow(message))
  it('leaves out circuits with anything odd in them', () => {
    const evil = '"><img src=x onerror=alert(1)>'
    const part = { id: 'R1', type: 'resistor', x: 0, y: 0, value: 1 }
    const bad = [
      { parts: [{ ...part, id: evil }], wires: [] },
      { parts: [{ ...part, type: 'constructor' }], wires: [] },
      { parts: [{ ...part, x: evil }], wires: [] },
      { parts: [part, part], wires: [] },
      {
        parts: [],
        wires: [
          {
            id: 'w1',
            p: [
              [0, evil],
              [0, 0],
            ],
          },
        ],
      },
      { parts: 'x' },
    ]
    const d = unpack(file({ circuits: Object.fromEntries(bad.map((doc, i) => ['c' + i, { doc }])) }), PROJ, ALL)
    expect(d.circuits).toEqual([])
    expect(d.damaged).toBe(bad.length)
    const odd = { doc: { parts: [{ ...part, color: evil, on: evil, extra: evil }], wires: [] }, speed: evil }
    expect(JSON.stringify(cleanCircuit(odd))).not.toContain('<img')
  })
  it('survives wrong kinds of values everywhere', () => {
    for (const x of [null, 1, 'x', [], [null], { a: 1 }, true]) {
      const to = memory({ done: { safety: true } })
      merge(to, unpack(file({ done: x, last: x, projects: x, circuits: x, bench: x }), PROJ, ALL))
      expect(to.get('done').safety).toBe(true)
    }
    expect(unpack(file({ done: ['__proto__', '<b>', 'not-a-lesson', 'ohms-law'] }), PROJ, ALL).done).toEqual([
      'ohms-law',
    ])
  })
})

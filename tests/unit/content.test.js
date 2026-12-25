import { describe, expect, it } from 'vitest'
import { geometry } from '../../src/board.js'
import { CIR, EXAMPLES, FUZZ, GLOSSARY, MODULES, OHM, PARTS, PROJECTS } from '../../src/content.js'
import { COURSE } from '../../src/curriculum.js'
import { CIRCUITS } from '../../src/lessons/circuits.js'
import { LESSONS } from '../../src/lessons/index.js'
import { bands, capCode, PIN } from '../../src/parts.js'
import { health } from '../../src/sim.js'
import { looseLegs, run } from './helpers.js'

const slugs = COURSE.flatMap((m) => m.lessons.map((l) => l.slug))
const words = new Set(GLOSSARY.map((g) => g[0].toLowerCase()))
const blocksOf = (kind) =>
  Object.entries(LESSONS).flatMap(([slug, l]) => l.blocks.filter((b) => kind in b).map((b) => [slug, b]))

describe('lessons', () => {
  it('have unique names that are in the plan', () => {
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of Object.keys(LESSONS)) expect(slugs).toContain(slug)
  })
  it('only link to words that are in the glossary', () => {
    for (const [slug, lesson] of Object.entries(LESSONS))
      for (const [, word] of JSON.stringify(lesson).matchAll(/"[^"]*?\{([a-z][^}|"]*)/gi))
        expect(words.has(word.toLowerCase()), `${slug}: {${word}}`).toBe(true)
  })
  it.each(blocksOf('check'))('%s: the quick check has one right answer', (_, b) => {
    expect(b.answers).toHaveLength(3)
    expect(b.answers.filter((a) => a[2])).toHaveLength(1)
  })
  it.each(blocksOf('challenge'))('%s: the challenge starts unsolved and can be solved', (_, b) => {
    const mA = (...changes) => {
      const set = Object.fromEntries(
        changes.flatMap((c) =>
          Object.entries(c).flatMap(([id, v]) => Object.entries(v).map(([k, x]) => [`${id}.${k}`, x])),
        ),
      )
      return run(CIRCUITS[b.circuit].doc, set).mA(b.goal.part)
    }
    const good = (x) => x >= b.goal.min && x <= b.goal.max
    expect(good(mA(b.start || {}))).toBe(false)
    expect(good(mA(b.start || {}, b.solution))).toBe(true)
  })
})

describe('circuits', () => {
  const all = [
    ...Object.entries(CIR),
    ['fuzz', FUZZ],
    ...Object.entries(EXAMPLES).map(([k, x]) => [k, x.doc]),
    ...Object.entries(CIRCUITS).map(([k, x]) => [`lesson ${k}`, x.doc]),
  ]
  it.each(all)('%s has no loose leg and can be solved', (_, doc) => {
    const r = run(doc, {}, 60)
    expect(r.sim.ok && [...r.sim.x].every(Number.isFinite)).toBe(true)
    expect(looseLegs(r)).toEqual([])
  })
  it('the breadboard and the schematic of the lesson circuit are the same circuit', () => {
    const nets = (pos, wires) => {
      const g = geometry(OHM.parts, pos, wires)
      const groups = {}
      for (const p of OHM.parts) g.pins[p.id].forEach((k, i) => (groups[g.net[k]] ??= []).push(p.id + i))
      return Object.values(groups)
        .map((x) => x.sort().join())
        .sort()
    }
    expect(nets((p) => OHM.bench.pos[p.id], OHM.bench.wires)).toEqual(nets((p) => [p.x, p.y, p.rot || 0], OHM.wires))
  })
  it('the switch in the loop lesson controls the light', () => {
    expect(run(CIRCUITS.loop.doc).mA('D')).toBeLessThan(0.001)
    expect(run(CIRCUITS.loop.doc, { 'S.on': true }).mA('D')).toBeCloseTo(14.9, 0)
  })
  it('a 100 ohm resistor gives the LED warning', () => {
    expect(health({ type: 'led' }, { i: run(OHM, { 'R.value': 100 }).peak.D })).toBe(
      'This LED is getting 70 mA. A real one would burn out. Add more resistance.',
    )
  })
  it('the night light, plant sensor and op amp do their job', () => {
    expect(run(CIR.night, { 'S1.value': 1000 }).mA('L1')).toBeLessThan(0.05)
    expect(run(CIR.night, { 'S1.value': 1e5 }).mA('L1')).toBeGreaterThan(10)
    expect(run(CIR.plant, { 'S1.value': 1e4 }).mA('L1')).toBeGreaterThan(10)
    expect(run(CIR.plant, { 'S1.value': 1e6 }).mA('L1')).toBeLessThan(0.05)
    expect(run(CIR.amp).mA('R3')).toBeCloseTo(5, 0)
  })
  it('capacitors pass fast signals and coils pass slow ones', () => {
    expect(run(CIR.cap, { 'V1.freq': 1e4 }).peak.C1).toBeGreaterThan(5 * run(CIR.cap, { 'V1.freq': 100 }).peak.C1)
    expect(run(CIR.coil, { 'V1.freq': 100 }).peak.L1).toBeGreaterThan(5 * run(CIR.coil, { 'V1.freq': 2e4 }).peak.L1)
  })
})

describe('parts and projects', () => {
  it('every pin is on the grid and every part has a page', () => {
    for (const pins of Object.values(PIN)) for (const q of pins) expect(q.every((n) => n % 20 === 0)).toBe(true)
    expect(Object.keys(PARTS).sort()).toEqual(Object.keys(PIN).sort())
  })
  it('every project needs lessons that exist', () => {
    for (const p of Object.values(PROJECTS))
      for (const at of p.need) expect(MODULES[at[0] - 1][2][at[1] - 1]).toBeTruthy()
  })
  it('colour bands and capacitor codes are right', () => {
    expect(bands(4700)).toEqual([4, 7, 2])
    expect(String(capCode(1e-7))).toBe('104')
  })
})

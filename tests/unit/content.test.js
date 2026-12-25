import { describe, expect, it } from 'vitest'
import { geometry, volts } from '../../src/board.js'
import { CIR, EXAMPLES, FUZZ, GLOSSARY, MODULES, OHM, PARTS, PROJECTS } from '../../src/content.js'
import { COURSE } from '../../src/curriculum.js'
import { CIRCUITS } from '../../src/lessons/circuits.js'
import { LESSONS } from '../../src/lessons/index.js'
import { bands, capCode, PIN } from '../../src/parts.js'
import { health } from '../../src/sim.js'
import { rich } from '../../src/ui.js'
import { looseLegs, run } from './helpers.js'

const slugs = COURSE.flatMap((m) => m.lessons.map((l) => l.slug))
const words = new Set(GLOSSARY.map((g) => g[0].toLowerCase()))
const blocksOf = (kind) =>
  Object.entries(LESSONS).flatMap(([slug, l]) => l.blocks.filter((b) => kind in b).map((b) => [slug, b]))

/* Every text in a lesson as [where, text]. "where" is the kind of block and the path, like "check.answers.0.1". */
const textsIn = (x, at) =>
  typeof x === 'string'
    ? [[at, x]]
    : x && typeof x === 'object'
      ? Object.entries(x).flatMap(([k, v]) => textsIn(v, `${at}.${k}`))
      : []
const textsOf = ({ blocks, ...rest }) => [
  ...textsIn(rest, 'lesson'),
  ...blocks.flatMap((b) => textsIn(b, Object.keys(b)[0])),
]
/* Programs have their own { }. They are shown as they are. */
const isProgram = (at) => /^(show\.show|code\.(code|answer))$/.test(at)
/* The texts that lesson.js sends through rich(). The first row of a table is the header, and that is plain. */
const isRich = (at) =>
  /^(p\.p|careful\.careful|list\.list\.\d+|steps\.steps\.\d+|table\.table\.[1-9]\d*\.\d+)$/.test(at)
const linksIn = (text) => [...text.matchAll(/\{([^}|]+)/g)].map((m) => m[1])
const lessonTexts = Object.entries(LESSONS).flatMap(([slug, l]) =>
  textsOf(l)
    .filter(([at]) => !isProgram(at))
    .map(([at, text]) => [slug, at, text]),
)

describe('lessons', () => {
  it('have unique names that are in the plan', () => {
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of Object.keys(LESSONS)) expect(slugs).toContain(slug)
  })
  it('only link to words that are in the glossary', () => {
    for (const [slug, at, text] of lessonTexts)
      for (const word of linksIn(text)) expect(words.has(word.toLowerCase()), `${slug} ${at}: {${word}}`).toBe(true)
  })
  it('the link finder sees every link in a text', () => {
    expect(linksIn('a {battery} b {nope|x} c')).toEqual(['battery', 'nope'])
  })
  it('never show raw { }, ` or ** to the learner', () => {
    /* A sign inside `x` is there on purpose, like the } in the first program lesson */
    const shown = (at, text) => (isRich(at) ? rich(text).replace(/<span class="val">.*?<\/span>/g, '') : text)
    expect(lessonTexts.filter(([, at, text]) => /[{}`]|\*\*/.test(shown(at, text)))).toEqual([])
  })
  it.each(blocksOf('check'))('%s: the quick check has one right answer', (_, b) => {
    expect(b.answers).toHaveLength(3)
    expect(b.answers.filter((a) => a[2])).toHaveLength(1)
  })
  it.each(['ohms-law', 'breadboard'])('%s: the real build uses a switch with three legs side by side', (slug) => {
    const { parts, steps } = LESSONS[slug].blocks.find((b) => b.build),
      text = steps.join(' ')
    expect(text).not.toMatch(/columns 3 and 7/)
    expect(text).toMatch(/row h, in columns 3, 4 and 5/)
    expect(text).toMatch(/jumper wire in row f, from column 4 to column 7/)
    expect(text).toMatch(/towards column 5.*off.*towards column 3/)
    expect(parts.map((p) => p[2]).join()).toMatch(/three legs.*jumper/i)
  })
  it.each(blocksOf('challenge'))('%s: the challenge starts unsolved and can be solved', (_, b) => {
    const reading = (...changes) => {
      const set = Object.fromEntries(
        changes.flatMap((c) =>
          Object.entries(c).flatMap(([id, v]) => Object.entries(v).map(([k, x]) => [`${id}.${k}`, x])),
        ),
      )
      const r = run(CIRCUITS[b.circuit].doc, set)
      return b.goal.show === 'volts' ? Math.abs(r.sim.s[b.goal.part].V) : r.mA(b.goal.part)
    }
    const good = (x) => x >= b.goal.min && x <= b.goal.max
    expect(good(reading(b.start || {}))).toBe(false)
    expect(good(reading(b.start || {}, b.solution))).toBe(true)
  })
  it.each(blocksOf('sums'))('%s: the sums stay true wherever the learner puts the controls', (slug, { sums }) => {
    const { live, controls } = LESSONS[slug].blocks.find((b) => b.live)
    const { doc, power } = CIRCUITS[live]
    const ohms = controls.find((c) => c.part === 'R')
    /* 1.8 and 2.9 can be typed. They sit just below what a red and a blue LED need. */
    const battery = [1.8, 2.9, ...Array.from({ length: 25 }, (_, i) => i / 2)]
    for (const on of power ? [true, false] : [true])
      for (const B of battery)
        for (const R of [ohms.min, 100, 470, 1000, ohms.max]) {
          const r = run(doc, { 'B.value': B, 'R.value': R, ...(power && { [`${power}.on`]: on }) }, 5)
          const q = Object.fromEntries(
            Object.entries(r.sim.s).map(([id, s]) => [id, { v: s.V, i: Math.abs(s.I[0]), p: Math.abs(s.P) }]),
          )
          const board = { q, part: (id) => r.doc.parts.find((p) => p.id === id) }
          for (const { fn } of sums) {
            const text = fn(board),
              at = `${B} V, ${R} ohm, switch ${on}: ${text}`
            /* A subtraction must end in what the resistor really gets */
            if (text.includes(' − ')) expect(text.endsWith(`= ${volts(q.R.v)}`), at).toBe(true)
            /* Zero volts cannot give a current or a power */
            if (/^0\.0 V [÷×]/.test(text)) expect(text, at).toMatch(/= 0 m[AW]$/)
          }
        }
  })
  it("the Ohm's law sums say the resistor gets nothing when the switch is off", () => {
    const { sums } = LESSONS['ohms-law'].blocks.find((b) => b.sums)
    const off = { q: { B: { v: 9 }, D: { v: 0 }, R: { v: 0, i: 0 } }, part: () => ({ on: false, value: 470 }) }
    expect(sums.map((s) => s.fn(off))).toEqual([
      'The switch is off, so the resistor gets 0 V',
      'The switch is off, so 0 mA',
    ])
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
  it('the plant sensor is safe when its two pins touch', () => {
    const { sim } = run(CIR.plant, { 'S1.value': 0.01 })
    expect(Math.abs(sim.s.Q1.I[0])).toBeLessThan(0.005)
    expect(Math.abs(sim.s.B1.I[0])).toBeLessThan(0.05)
  })
  it('a bigger top resistor makes the night light wait for a darker room', () => {
    // The lowest sensor value (the brightest room) that lights the LED.
    const turnOn = (ohms) => {
      let r = 1000
      while (r < 1e6 && run(CIR.night, { 'R1.value': ohms, 'S1.value': r }).mA('L1') < 1) r *= 1.1
      return r
    }
    expect(turnOn(2.2e5)).toBeGreaterThan(2 * turnOn(4.7e4))
    const steps = JSON.stringify(PROJECTS.night)
    expect(steps).toMatch(/too early[^.]*bigger/)
    expect(steps).toMatch(/too late[^.]*smaller/)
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
  it('the USB lamp has a charger, and its LEDs fit the voltage of the cell', () => {
    const { parts, steps, careful } = PROJECTS.lamp
    expect(parts.map((p) => p[2]).join()).toMatch(/charger/i)
    expect(steps.join()).toMatch(/charger module/i)
    expect(careful).toMatch(/5 V/)
    expect(CIR.lamp.parts.find((p) => p.id === 'B1').value).toBeLessThanOrEqual(4.2)
    for (const led of ['L1', 'L2']) {
      expect(run(CIR.lamp, { 'B1.value': 4.2 }).mA(led)).toBeLessThan(20)
      expect(run(CIR.lamp, { 'B1.value': 3.7 }).mA(led)).toBeGreaterThan(5)
    }
    const slider = LESSONS['from-idea'].blocks.find((b) => b.live === 'lamp').controls.find((c) => c.part === 'B1')
    expect(slider.max).toBeLessThanOrEqual(4.2)
  })
  it('colour bands and capacitor codes are right', () => {
    expect(bands(4700)).toEqual([4, 7, 2])
    expect(String(capCode(1e-7))).toBe('104')
  })
})

describe('lesson set', () => {
  it('has every planned lesson', () => {
    expect(slugs.filter((s) => !LESSONS[s])).toEqual([])
    expect(Object.keys(LESSONS).filter((s) => !slugs.includes(s))).toEqual([])
  })
  it('puts scope probes on a wire or a leg', () => {
    const bad = []
    for (const [slug, l] of Object.entries(LESSONS))
      for (const b of l.blocks.filter((x) => x.scope)) {
        const { doc } = CIRCUITS[b.live]
        const { at } = geometry(doc.parts, (p) => [p.x, p.y, p.rot || 0], doc.wires)
        for (const [name, point] of b.scope.probes) if (!at.has(point.join(','))) bad.push(`${slug}: ${name}`)
      }
    expect(bad).toEqual([])
  })
})

import { describe, expect, it } from 'vitest'
import { fmt, health, parseVal, Sim } from '../../src/sim.js'

/** nets: { id: [net per pin] }. The minus of the battery is always net 0. */
function solve(parts, nets, count, seconds = 0.01, dt = 1e-4) {
  const sim = new Sim(parts, nets, count)
  for (let i = 0; i < Math.round(seconds / dt); i++) sim.step(dt)
  expect(sim.ok).toBe(true)
  return sim
}
const battery = (value, id = 'B') => ({ id, type: 'battery', value })
const r = (id, value) => ({ id, type: 'resistor', value })

describe('the simulator agrees with maths done by hand', () => {
  it('splits voltage in a divider', () => {
    const s = solve([battery(9), r('R1', 10e3), r('R2', 5e3)], { B: [1, 0], R1: [1, 2], R2: [2, 0] }, 3)
    expect(s.volt(2)).toBeCloseTo(3, 3)
    expect(s.s.R1.I[0]).toBeCloseTo(0.6e-3, 6)
  })
  it('charges a capacitor to 63.2% in one RC', () => {
    const parts = [battery(10), r('R', 10e3), { id: 'C', type: 'cap', value: 100e-6 }]
    const s = solve(parts, { B: [1, 0], R: [1, 2], C: [2, 0] }, 3, 1)
    expect(s.volt(2)).toBeCloseTo(10 * (1 - Math.exp(-1)), 2)
  })
  it('ramps the current in a coil to 63.2% in one L/R', () => {
    const parts = [battery(10), r('R', 98.9), { id: 'L', type: 'inductor', value: 0.1 }]
    const s = solve(parts, { B: [1, 0], R: [1, 2], L: [2, 0] }, 3, 1e-3, 1e-6)
    expect(s.s.L.I[0]).toBeCloseTo(0.1 * (1 - Math.exp(-1)), 3)
  })
  it('drops about 2 V over a red LED and blocks it backwards', () => {
    const parts = [battery(9), r('R', 470), { id: 'D', type: 'led', color: 'red' }]
    const on = solve(parts, { B: [1, 0], R: [1, 2], D: [2, 0] }, 3)
    expect(on.volt(2)).toBeCloseTo(2, 1)
    expect(on.s.D.I[0]).toBeCloseTo(14.9e-3, 3)
    const off = solve(parts, { B: [1, 0], R: [1, 2], D: [0, 2] }, 3)
    expect(Math.abs(off.s.D.I[0])).toBeLessThan(1e-6)
  })
  it('multiplies base current by the gain, and works as a closed switch when pushed hard', () => {
    const q = { id: 'Q', type: 'npn', beta: 100 }
    const nets = { B: [1, 0], RB: [1, 2], RC: [1, 3], Q: [2, 3, 0] }
    const amp = solve([battery(9), r('RB', 1e6), r('RC', 1e3), q], nets, 4)
    const [ib, ic, ie] = amp.s.Q.I
    expect(ic / ib).toBeCloseTo(100, 0)
    expect(ib + ic + ie).toBeCloseTo(0, 9)
    expect(solve([battery(9), r('RB', 10e3), r('RC', 1e3), q], nets, 4).volt(3)).toBeLessThan(0.2)
  })
  it('a PNP is an NPN turned around', () => {
    const q = { id: 'Q', type: 'pnp', beta: 100 }
    const s = solve([battery(9), r('RB', 1e6), r('RC', 1e3), q], { B: [1, 0], RB: [2, 0], RC: [3, 0], Q: [2, 3, 1] }, 4)
    const [ib, ic, ie] = s.s.Q.I
    expect(ic / ib).toBeCloseTo(100, 0)
    expect(ib).toBeLessThan(0)
    expect(ib + ic + ie).toBeCloseTo(0, 9)
  })
  it('a Zener diode holds its voltage backwards and acts like a diode forwards', () => {
    const at = (v, nets) =>
      solve(
        [battery(v), r('R', 470), { id: 'Z', type: 'zener', value: 5.1 }],
        { B: [1, 0], R: [1, 2], Z: nets },
        3,
      ).volt(2)
    expect(at(9, [0, 2])).toBeCloseTo(5.1, 1)
    expect(at(12, [0, 2])).toBeCloseTo(5.1, 1)
    expect(at(4, [0, 2])).toBeCloseTo(4, 2)
    expect(at(9, [2, 0])).toBeCloseTo(0.7, 1)
  })
  it('gates follow their truth table', () => {
    const table = { and: '0001', or: '0111', nand: '1110', nor: '1000', xor: '0110' }
    for (const [kind, want] of Object.entries(table)) {
      const got = [0, 5].flatMap((a) =>
        [0, 5].map((b) => {
          const parts = [battery(5), battery(a, 'A'), battery(b, 'C'), { id: 'U', type: 'gate', kind }]
          return +(solve(parts, { B: [1, 0], A: [2, 0], C: [3, 0], U: [2, 3, 4, 1, 0] }, 5).volt(4) > 2.5)
        }),
      )
      expect(got.join(''), kind).toBe(want)
    }
  })
  it('a 555 blinks at 1.44 / ((R1 + 2 R2) C)', () => {
    const parts = [
      battery(9),
      r('R1', 1e4),
      r('R2', 68e3),
      { id: 'C', type: 'cap', value: 1e-6 },
      { id: 'U', type: 'timer' },
    ]
    const sim = new Sim(parts, { B: [1, 0], R1: [1, 2], R2: [2, 3], C: [3, 0], U: [3, 3, 2, 4, 1, 0] }, 5)
    let edges = 0
    for (let i = 0, was = true; i < 40000; i++) {
      sim.step(5e-5)
      const on = sim.volt(4) > 4
      if (on && !was) edges++
      was = on
    }
    expect(edges / 2).toBeCloseTo(1.44 / (146e3 * 1e-6), 0)
  })
  describe('a chip without power', () => {
    /* The supply legs come last. Nets: 0 battery minus, 1 battery plus, 2 output, 3 and up are loose legs. */
    const chips = {
      opamp: (vp, vm) => [0, 1, 2, vp, vm],
      gate: (vp, vm) => [1, 1, 2, vp, vm],
      timer: (vp, vm) => [0, 0, 5, 2, vp, vm],
      dff: (vp, vm) => [1, 1, 2, 5, vp, vm],
    }
    const supplies = { 'both loose': [3, 4], 'no plus': [3, 0], 'no minus': [1, 4], reversed: [0, 1] }
    const run = (type, vp, vm, loadTo = 0) =>
      solve([battery(9), r('R', 1e3), { id: 'U', type }], { B: [1, 0], R: [2, loadTo], U: chips[type](vp, vm) }, 6)
    for (const type in chips) {
      for (const how in supplies)
        for (const loadTo of [0, 1])
          it(`${type}, ${how}, load to net ${loadTo}: real numbers, quiet output and a hint`, () => {
            const s = run(type, ...supplies[how], loadTo)
            const u = s.s.U
            expect([...s.x, ...u.I, u.V, u.P].every(Number.isFinite)).toBe(true)
            expect(Math.abs(s.s.R.I[0])).toBeLessThan(1e-6)
            expect(health({ type }, { i: 0, sup: u.sup })).toMatch(/no power/)
          })
      it(`${type} with power gives no hint and drives its output`, () => {
        const s = run(type, 1, 0)
        expect(s.volt(2)).toBeGreaterThan(type === 'dff' ? -1 : 7)
        expect(health({ type }, { i: 0, sup: s.s.U.sup })).toBe('')
      })
    }
    it('opamp with power stays on when its output is shorted to minus', () => {
      const s = solve([battery(9), { id: 'U', type: 'opamp' }], { B: [1, 0], U: [2, 1, 0, 1, 0] }, 3)
      expect(s.volt(1)).toBeCloseTo(8.98, 2)
      expect(s.s.U.I[2]).toBeCloseTo(-7.8 / 50, 2)
    })
    it('opamp survives when a switch cuts its supply', () => {
      for (const cut of ['S1', 'S2']) {
        const parts = [battery(9), r('R', 1e3), { id: 'U', type: 'opamp' }]
        for (const id of ['S1', 'S2']) parts.push({ id, type: 'switch', on: true })
        const nets = { B: [1, 0], R: [2, 0], U: [0, 1, 2, 3, 4], S1: [1, 3], S2: [4, 0] }
        const s = new Sim(parts, nets, 5)
        for (let i = 0; i < 50; i++) s.step(1e-4)
        expect(s.volt(2)).toBeGreaterThan(7)
        parts.find((p) => p.id === cut).on = false
        for (let i = 0; i < 50; i++) s.step(1e-4)
        expect([...s.x].every(Number.isFinite)).toBe(true)
        expect(health({ type: 'opamp' }, { sup: s.s.U.sup })).toMatch(/no power/)
      }
    })
  })
  it('switches a MOSFET with its gate', () => {
    const at = (gate) =>
      solve(
        [battery(9), battery(gate, 'G'), r('R', 1e3), { id: 'M', type: 'mosfet' }],
        { B: [1, 0], G: [2, 0], R: [1, 3], M: [2, 3, 0] },
        4,
      ).volt(3)
    expect(at(0)).toBeCloseTo(9, 2)
    expect(at(5)).toBeLessThan(0.05)
  })
  it('shares current between branches', () => {
    const s = solve([battery(9), r('R1', 1e3), r('R2', 1e3)], { B: [1, 0], R1: [1, 0], R2: [1, 0] }, 2)
    expect(-s.s.B.I[0]).toBeCloseTo(0.018, 4)
  })
  it('gives each separate circuit its own 0 V', () => {
    const near = (sim, want) => want.forEach((v, net) => expect(sim.volt(net), `net ${net}`).toBeCloseTo(v, 1))
    const nets = { B: [1, 0], R1: [1, 0], B2: [3, 2], R2: [3, 2] }
    near(solve([battery(9), r('R1', 1e3), battery(5, 'B2'), r('R2', 500)], nets, 4), [0, 9, 0, 5])
    /* a loose ground symbol must not shift the battery */
    near(
      solve([{ id: 'G', type: 'ground' }, battery(9), r('R1', 1e3)], { G: [2], B: [1, 0], R1: [1, 0] }, 3),
      [0, 9, 0],
    )
    /* a pin on its own uses its GND. In one circuit, the battery minus wins. */
    const pin = { id: 'P', type: 'pin', value: 5 }
    near(solve([battery(9), pin, r('R1', 1e4)], { B: [1, 0], P: [3, 2], R1: [3, 2] }, 4), [0, 9, 0, 5])
    near(solve([pin, battery(9), r('R1', 1e4)], { P: [2, 1], B: [1, 0], R1: [2, 0] }, 3), [0, 9, 14])
    /* chips in a circuit of their own, listed before the battery that feeds them */
    for (const [type, legs, load] of [
      ['gate', [2, 2, 4, 3, 2], 5],
      ['dff', [2, 2, 4, 5, 3, 2], 0],
      ['timer', [2, 2, 5, 4, 3, 2], 5],
    ]) {
      const parts = [battery(9), r('R1', 1e3), { id: 'U', type, kind: 'nand' }, battery(5, 'B2'), r('R2', 1e4)]
      const sim = solve(parts, { B: [1, 0], R1: [1, 0], U: legs, B2: [3, 2], R2: [4, 2] }, 6)
      near(sim, [0, 9, 0, 5])
      expect(Math.abs(sim.volt(4) - load), type).toBeLessThan(1.5)
    }
  })
  it('a charged capacitor with no battery reads from its minus leg', () => {
    const parts = [battery(9), r('R1', 1e3), { id: 'C', type: 'ecap', value: 1e-3 }]
    const sim = new Sim(parts, { B: [1, 0], R1: [1, 0], C: [3, 2] }, 4)
    sim.s.C.v = 6
    sim.step(1e-4)
    expect(sim.volt(2)).toBeCloseTo(0, 3)
    expect(sim.volt(3)).toBeCloseTo(6, 3)
  })
  it('turns 9 V over 100 ohm into 0.81 W of heat and warns about it', () => {
    const s = solve([battery(9), r('R', 100)], { B: [1, 0], R: [1, 0] }, 2)
    expect(s.s.R.P).toBeCloseTo(0.81, 2)
    expect(health({ type: 'resistor' }, { p: s.s.R.P })).toMatch(/very hot/)
  })
})

it('reads and writes values the same way', () => {
  for (const [text, value] of [
    ['4.7k', 4700],
    ['4k7', 4700],
    ['10 µF', 1e-5],
    ['470 Ω', 470],
    ['1M', 1e6],
    ['4,7k', 4700],
    ['9V', 9],
    ['1,000', 1000],
    ['100,000', 1e5],
    ['1,000,000 Ω', 1e6],
    ['12,500.5', 12500.5],
    ['100,000 pF', 1e-7],
    ['0,125', 0.125],
    ['1,50', 1.5],
    ['1,2345', 1.2345],
  ])
    expect(parseVal(text)).toBeCloseTo(value, 9)
  expect(parseVal('4.7 cats')).toBeNaN()
  expect(parseVal('1,000,00')).toBeNaN()
  expect(fmt(4700, 'Ω')).toBe('4.7 kΩ')
  expect(fmt(1e-5, 'F')).toBe('10 µF')
})

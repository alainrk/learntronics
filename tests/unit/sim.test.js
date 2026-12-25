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
  ])
    expect(parseVal(text)).toBeCloseTo(value, 9)
  expect(parseVal('4.7 cats')).toBeNaN()
  expect(fmt(4700, 'Ω')).toBe('4.7 kΩ')
  expect(fmt(1e-5, 'F')).toBe('10 µF')
})

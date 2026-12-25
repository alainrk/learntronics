import { describe, expect, it } from 'vitest'
import { Board, stepPlan } from '../../src/board.js'
import { Sim } from '../../src/sim.js'

/** A board that is never drawn: a source or a pin with a resistor across it. */
function board(part, speed = 1) {
  const parts = [part, { id: 'R', type: 'resistor', value: 1000 }]
  const sim = new Sim(parts, { [part.id]: [1, 0], R: [1, 0] }, 2)
  return Object.assign(Object.create(Board.prototype), { doc: { parts }, sim, speed, q: {}, running: true })
}
const play = (b, frames = 60, dt = 1 / 60) => {
  for (let i = 0; i < frames; i++) b.step(dt)
  return !!b.coarse
}
const source = (freq) => ({ id: 'V', type: 'source', amp: 2, freq })

describe('signals that are too fast for the chosen speed', () => {
  it('have too few steps for each wave', () => {
    expect(stepPlan(1 / 60, 2e4).coarse).toBe(true)
    expect(stepPlan((1 / 60) * 0.001, 2e4).coarse).toBe(false)
    expect(stepPlan(1 / 60, 2).coarse).toBe(false)
  })
  it('never use more than 300 steps in a frame', () => {
    expect(stepPlan(1 / 60, 2e4).n).toBe(300)
    expect(stepPlan(1 / 60, 2).n).toBe(24)
    expect(stepPlan(1 / 60, 2, 60).n).toBe(60)
  })
  it('are noticed by the board, and forgotten at a slower speed', () => {
    const b = board(source(2e4))
    expect(play(b)).toBe(true)
    b.speed = 0.001
    expect(play(b)).toBe(false)
  })
  it('are not reported for a pulsing pin alone', () => {
    const b = board({ id: 'P', type: 'pin', value: 2.5 })
    expect(play(b)).toBe(false)
    expect(play(b, 60, 0.05)).toBe(false)
  })
  it('are not reported after one late frame', () => {
    const b = board(source(400))
    play(b)
    b.step(0.05)
    expect(!!b.coarse).toBe(false)
  })
})

import { expect, it } from 'vitest'
import '../fake-browser.js'

const { waveRate } = await import('../../src/sandbox.js')
const wave = (f, seconds, fn) =>
  Array.from({ length: 501 }, (_, i) => [(i / 500) * seconds, fn((i / 500) * seconds * f)])

it('counts waves per second', () => {
  expect(waveRate(wave(4, 2.5, (x) => Math.sin(2 * Math.PI * x)))).toBeCloseTo(4, 1)
  expect(waveRate(wave(50, 0.1, (x) => (x % 1 < 0.5 ? 0 : 5)))).toBeCloseTo(50, 0)
})
it('gives nothing for a flat line, one wave or no samples', () => {
  expect(waveRate(wave(4, 1, () => 9))).toBe(null)
  expect(waveRate(wave(1, 1, (x) => Math.sin(2 * Math.PI * x)))).toBe(null)
  expect(waveRate([])).toBe(null)
})

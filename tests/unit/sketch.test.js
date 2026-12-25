import { describe, expect, it } from 'vitest'
import { CIRCUITS } from '../../src/lessons/circuits.js'
import { LESSONS } from '../../src/lessons/index.js'
import { Sketch } from '../../src/sketch.js'

/** Runs a program for some seconds. Returns what it wrote to each pin, with the time. */
function run(code, { seconds = 5, volts = () => 0 } = {}) {
  const log = []
  let text = ''
  const s = new Sketch(code, {
    mode() {},
    write: (pin, level) => log.push([Math.round(s.wake), pin, level]),
    read: volts,
    print: (t) => (text += t),
  })
  for (let t = 0; t < seconds * 1000; t += 10) s.tick(10)
  return { log, text }
}
const program = (setup, loop = '') => `void setup() {\n${setup}\n}\nvoid loop() {\n${loop}\n}`
const print = (code) => run(program(code), { seconds: 0.1 }).text

describe('programs', () => {
  it('blink switches once per second', () => {
    const { log } = run(
      program('pinMode(13, OUTPUT);', 'digitalWrite(13, HIGH); delay(1000); digitalWrite(13, LOW); delay(1000);'),
    )
    expect(log.map((x) => x[2])).toEqual([1, 0, 1, 0, 1])
    expect(log[3][0]).toBeCloseTo(3000, -1)
  })
  it('does whole number maths like a real Arduino', () => {
    expect(print('Serial.println(5 / 2);')).toBe('2\n')
    expect(print('Serial.println(5 / 2.0);')).toBe('2.50\n')
    expect(print('int x = 7.9; x += 1; Serial.println(x);')).toBe('8\n')
    expect(print('Serial.println(map(512, 0, 1023, 0, 255));')).toBe('127\n')
    expect(print('Serial.println(2 + 3 * 4 == 14 && !false);')).toBe('1\n')
  })
  it('knows functions, lists and loops', () => {
    const code = 'int pins[] = {3, 5, 6};\nint twice(int x) { return x * 2; }\n'
    expect(
      run(code + program('for (int i = 0; i < 3; i++) { if (i == 1) continue; Serial.print(twice(pins[i])); }')).text,
    ).toBe('612')
  })
  it('only dims on the pins that can', () => {
    expect(run(program('analogWrite(9, 51); analogWrite(8, 51);')).log.map((x) => x[2])).toEqual([0.2, 0])
  })
  it('does not freeze on an endless loop', () => {
    const start = Date.now()
    run(program('', 'while (true) {}'), { seconds: 1 })
    expect(Date.now() - start).toBeLessThan(2000)
  })
  it.each([
    ['int x = 1', /Line 2: a semicolon/],
    ['digitalwrite(1, 1);', /Line 2: there is no command called "digitalwrite"/],
    ['y = 2;', /Line 2: there is nothing called "y"/],
    ['pinMode(13);', /pinMode needs 2 values/],
    ['if (true) {', /closing }/],
    ['const int a = 1; a = 2;', /const/],
  ])('explains the mistake in: %s', (line, message) => expect(() => new Sketch(program(line), {})).toThrow(message))
  it('explains mistakes that only show while it runs', () => {
    expect(() => print('int a[] = {1, 2}; Serial.println(a[2]);')).toThrow(/from 0 to 1/)
    expect(() => print('int z = 0; Serial.println(1 / z);')).toThrow(/divide by zero/)
  })
})

describe('programs in lessons', () => {
  const all = Object.entries(LESSONS).flatMap(([slug, l]) =>
    l.blocks
      .filter((b) => b.code)
      .flatMap((b) => [[slug, b, b.code], ...(b.answer ? [[slug + ' answer', b, b.answer]] : [])]),
  )
  it.each(all)('%s runs and uses pins that are in its circuit', (_, b, code) => {
    const pins = CIRCUITS[b.circuit].doc.parts.filter((p) => p.type === 'pin').map((p) => p.n)
    const seen = new Set()
    const { log } = run(code, { volts: (n) => (seen.add(n), 2) })
    for (const n of [...seen, ...log.map((x) => x[1])]) expect(pins).toContain(n)
  })
  it('the knob exercises give the right result', () => {
    const [on, dim] = ['inputs', 'pwm'].map((s) => LESSONS[s].blocks.find((b) => b.answer).answer)
    expect(run(on, { volts: () => 4 }).log[0][2]).toBe(1)
    expect(run(on, { volts: () => 1 }).log[0][2]).toBe(0)
    expect(run(dim, { volts: () => 2.5 }).log[0][2]).toBeCloseTo(0.5, 1)
  })
})

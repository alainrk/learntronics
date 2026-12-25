# Circuits

## Data

```js
{
  parts: [
    { id: 'B1', type: 'battery', value: 9, x: 120, y: 200, rot: 90 },
    { id: 'R1', type: 'resistor', value: 470, x: 240, y: 100 },
    { id: 'L1', type: 'led', color: 'red', x: 360, y: 200, rot: 90 }
  ],
  wires: [ { id: 'w1', p: [[120,160],[120,100],[200,100]], col: 'red' } ]
}
```

- `x`, `y` is the middle of the part, in steps of 20. `rot` is 0, 90, 180 or 270.
- Values are in base units: ohm, volt, farad, henry, hertz.
- A wire is a list of points. `broken: true` cuts it in the middle of its longest piece.
- Two things are joined when a leg or a wire point lies on the other wire. Wires that only cross are not joined.
- A lesson can add `bench: {pos, wires, breadboard}` for a second layout on a breadboard. Both layouts must join the same legs. A test checks this.

## Parts

| type | Values | Legs, in order |
| --- | --- | --- |
| `battery` | `value` | plus, minus |
| `source` | `amp` `freq` `shape` (sine, square, triangle) | signal, return |
| `ground` | | ground |
| `resistor`, `ldr` | `value` | both the same |
| `pot` | `value` `pos` (0 to 1) | end, end, wiper |
| `cap` | `value` | both the same |
| `ecap` | `value` | plus, minus |
| `inductor` | `value` | both the same |
| `led` | `color` (red, yellow, green, blue, white) | anode, cathode |
| `diode` | | anode, cathode |
| `button`, `switch` | `on` | both the same |
| `npn` | `beta` (200) | base, collector, emitter |
| `mosfet` | `vth` (2 V) | gate, drain, source |
| `pnp` | `beta` (200) | base, collector, emitter |
| `zener` | `value` (5.1 V) | anode, cathode |
| `gate` | `kind` (and, or, nand, nor, xor) | input A, input B, output, supply plus, supply minus |
| `dff` | | data, clock, output Q, output not Q, supply plus, supply minus |
| `timer` (555) | | trigger, threshold, discharge, output, supply plus, supply minus |
| `pin` (Arduino pin) | `n` (number) `mode` (in, out, pullup) `value` (volts) | pin, ground |
| `opamp` | | input minus, input plus, output, supply plus, supply minus |

The light sensor (`ldr`) was not in the brief. The night light project needs it.

## Simulator (`sim.js`)

`new Sim(parts, nets, netCount)`, then `step(seconds)`. Read `sim.volt(net)` and `sim.s[id]`, which has `I` (current into each leg), `V` and `P`.

It solves the whole circuit at each step (modified nodal analysis, Newton steps for curved parts, backward Euler for time). It is made for teaching and has these limits:

- The op amp has no speed limit and stops 1.2 V from each supply.
- Chips change their output one step late. Gates switch at half the supply voltage. A chip with a slow input can differ from a real one.
- A pin that dims pulses at 490 Hz. The readings are then averages.
- LEDs, diodes and transistors have typical values, not those of one product.
- Parts do not warm up or break. `health()` only gives the warning.
- Fast signals need slow speed. In real time, very high frequencies are drawn with too few steps.
- Coils and capacitors lose a little energy because of the time method, so a ringing circuit fades faster than in real life.

Limits used for warnings: LED 30 mA, resistor and potentiometer 0.25 W, battery 1 A, diode 1 A, NPN 0.5 W, electrolytic capacitor more than 0.8 V the wrong way.

## Drawing (`board.js`)

`new Board(element, doc, options)`. Options: `view`, `box` (the visible area), `label`, `edit`, `speed`, `showV`, `probes`, `onframe`.

- Call `draw()` after a value or the selection changes. Call `build()` after parts or wires change. Call `stop()` when the screen closes.
- One loop runs all boards and skips those that are off screen.
- Current in each wire piece is worked out by treating all pieces as the same small resistance. This decides where the dots go. It does not change the circuit.

## Add a part

1. `parts.js`: legs in `PIN`, drawing in `bench()`, symbol in `symbol()`, then `LEAD`, `LEADSYM`, `DEFAULTS`, `PARTNAME`, and `BOX` if it is large.
2. `sim.js`: `stamp()` and `finish()`, and `health()` if it can be overloaded.
3. `sandbox.js`: `PREFIX` and `FIELDS`.
4. `content.js`: `GROUPS` and a page in `PARTS`.
5. `pnpm test`

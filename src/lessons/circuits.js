import { colourWires } from '../board.js'
import { txAll } from '../i18n.js'
import { CIR, FUZZ, OHM } from '../content.js'
import { W, ladder } from '../layout.js'

const battery = (value, id = 'B') => ({ id, type: 'battery', value }),
  R = (id, value) => ({ id, type: 'resistor', value }),
  led = (id = 'D', color = 'red') => ({ id, type: 'led', color }),
  wave = (amp, freq, shape = 'sine', more) => ({ id: 'V', type: 'source', amp, freq, shape, ...more }),
  pin = (n, id = 'P' + n) => ({ id, type: 'pin', n, mode: 'in', value: 0 }),
  clone = (o, set = {}) => {
    const d = structuredClone(o)
    for (const p of d.parts) Object.assign(p, set[p.id])
    return d
  }

/* Two signals in, one wire out: an op amp that compares a light sensor with a knob */
const COMPARE = {
  parts: [
    { ...battery(9), x: 60, y: 240, rot: 90 },
    { ...R('R1', 1e4), x: 160, y: 140, rot: 90 },
    { id: 'S', type: 'ldr', value: 1e4, x: 160, y: 300, rot: 90 },
    { id: 'P', type: 'pot', value: 1e4, pos: 0.7, x: 260, y: 160, rot: 270 },
    { id: 'U', type: 'opamp', x: 380, y: 220 },
    { ...R('R2', 470), x: 480, y: 220 },
    { ...led(), x: 560, y: 300, rot: 90 },
  ],
  wires: [
    W('w1', [60, 200], [60, 60], [380, 60], [380, 180]),
    W('w2', [160, 60], [160, 100]),
    W('w3', [160, 180], [160, 240], [160, 260]),
    W('w4', [160, 240], [340, 240]),
    W('w5', [160, 340], [160, 400]),
    W('w6', [260, 60], [260, 120]),
    W('w7', [260, 200], [260, 400]),
    W('w8', [300, 160], [320, 160], [320, 200], [340, 200]),
    W('w9', [380, 260], [380, 400]),
    W('w10', [420, 220], [440, 220]),
    W('w11', [520, 220], [560, 220], [560, 260]),
    W('w12', [560, 340], [560, 400], [60, 400], [60, 280]),
  ],
}
const AMPLIFIER = {
  parts: [
    { ...wave(0.1, 1000), x: 60, y: 280, rot: 90 },
    { id: 'C1', type: 'cap', value: 1e-6, x: 140, y: 220 },
    { ...R('R1', 47e3), x: 220, y: 140, rot: 90 },
    { ...R('R2', 1e4), x: 220, y: 300, rot: 90 },
    { id: 'Q', type: 'npn', x: 300, y: 220 },
    { ...R('RC', 4700), x: 320, y: 120, rot: 90 },
    { ...R('RE', 1000), x: 320, y: 320, rot: 90 },
    { id: 'C2', type: 'cap', value: 1e-6, x: 420, y: 180 },
    { ...R('RL', 1e5), x: 500, y: 280, rot: 90 },
    { ...battery(9), x: 600, y: 220, rot: 90 },
  ],
  wires: [
    W('w1', [600, 180], [600, 60], [220, 60], [220, 100]),
    W('w2', [320, 60], [320, 80]),
    W('w3', [60, 240], [60, 220], [100, 220]),
    W('w4', [180, 220], [220, 220], [260, 220]),
    W('w5', [220, 180], [220, 260]),
    W('w6', [320, 160], [320, 180], [380, 180]),
    W('w7', [320, 260], [320, 280]),
    W('w8', [460, 180], [500, 180], [500, 240]),
    W('w9', [220, 340], [220, 400]),
    W('w10', [320, 360], [320, 400]),
    W('w11', [500, 320], [500, 400]),
    W('w12', [600, 260], [600, 400], [60, 400], [60, 320]),
  ],
}
const BRIDGE = {
  parts: [
    { ...wave(8, 50), x: 80, y: 220, rot: 90 },
    { id: 'D1', type: 'diode', x: 200, y: 140, rot: 270 },
    { id: 'D2', type: 'diode', x: 300, y: 140, rot: 270 },
    { id: 'D3', type: 'diode', x: 200, y: 300, rot: 270 },
    { id: 'D4', type: 'diode', x: 300, y: 300, rot: 270 },
    { id: 'C', type: 'ecap', value: 1e-4, x: 400, y: 220, rot: 90 },
    { ...R('R', 1000), x: 500, y: 220, rot: 90 },
    { id: 'G', type: 'ground', x: 400, y: 360 },
  ],
  wires: [
    W('w1', [80, 180], [200, 180]),
    W('w2', [200, 180], [200, 260]),
    W('w3', [80, 260], [140, 260], [140, 220], [300, 220]),
    W('w4', [300, 180], [300, 260]),
    W('w5', [200, 100], [200, 80], [500, 80], [500, 180]),
    W('w6', [300, 100], [300, 80]),
    W('w7', [400, 80], [400, 180]),
    W('w8', [200, 340], [200, 360], [500, 360], [500, 260]),
    W('w9', [300, 340], [300, 360]),
    W('w10', [400, 260], [400, 360]),
  ],
}
const COIL = {
  parts: [
    { ...battery(9), x: 80, y: 220, rot: 90 },
    { id: 'S', type: 'switch', on: false, x: 180, y: 220 },
    { ...R('R', 1000), x: 280, y: 220 },
    { id: 'Q', type: 'npn', x: 380, y: 220 },
    { id: 'K', type: 'inductor', value: 0.1, dcr: 120, x: 400, y: 120, rot: 90 },
    { id: 'D', type: 'diode', x: 500, y: 120, rot: 270 },
  ],
  wires: [
    W('w1', [80, 180], [80, 60], [500, 60], [500, 80]),
    W('w2', [120, 60], [120, 220], [140, 220]),
    W('w3', [220, 220], [240, 220]),
    W('w4', [320, 220], [340, 220]),
    W('w5', [400, 60], [400, 80]),
    W('w6', [400, 160], [400, 180], [500, 180], [500, 160]),
    W('w7', [400, 260], [400, 320], [80, 320], [80, 260]),
  ],
}
const COUNTER = {
  parts: [
    { ...battery(5), x: 60, y: 240, rot: 90 },
    { id: 'S', type: 'button', on: false, x: 160, y: 220 },
    { ...R('R0', 1e4), x: 200, y: 340, rot: 90 },
    { id: 'U1', type: 'dff', x: 280, y: 200 },
    { id: 'U2', type: 'dff', x: 520, y: 200 },
    { ...R('R1', 470), x: 360, y: 300, rot: 90 },
    { ...led('D1', 'green'), x: 360, y: 400, rot: 90 },
    { ...R('R2', 470), x: 600, y: 300, rot: 90 },
    { ...led('D2', 'green'), x: 600, y: 400, rot: 90 },
  ],
  wires: [
    W('w1', [60, 200], [60, 60], [520, 60], [520, 160]),
    W('w2', [280, 60], [280, 160]),
    W('w3', [120, 60], [120, 220]),
    W('w4', [200, 220], [240, 220]),
    W('w5', [200, 220], [200, 300]),
    W('w6', [320, 220], [320, 280], [220, 280], [220, 180], [240, 180]),
    W('w7', [320, 220], [480, 220]),
    W('w8', [560, 220], [560, 280], [460, 280], [460, 180], [480, 180]),
    W('w9', [320, 180], [360, 180], [360, 260]),
    W('w10', [560, 180], [600, 180], [600, 260]),
    W('w11', [360, 340], [360, 360]),
    W('w12', [600, 340], [600, 360]),
    W('w13', [200, 380], [200, 460]),
    W('w14', [280, 240], [280, 460]),
    W('w15', [520, 240], [520, 460]),
    W('w16', [360, 440], [360, 460]),
    W('w17', [600, 440], [600, 460], [60, 460], [60, 280]),
  ],
}
/* An Arduino pin that drives an NPN, which drives a load from its own 9 V battery */
const LOAD = {
  parts: [
    { ...pin(9), x: 100, y: 220, rot: 90 },
    { ...R('R', 1000), x: 220, y: 160 },
    { id: 'Q', type: 'npn', x: 320, y: 160 },
    { ...led('D', 'white'), x: 340, y: 60, rot: 90 },
    { ...R('RL', 270), x: 420, y: 0 },
    { ...battery(9), x: 520, y: 140, rot: 90 },
  ],
  wires: [
    W('w1', [100, 180], [100, 160], [180, 160]),
    W('w2', [260, 160], [280, 160]),
    W('w3', [340, 100], [340, 120]),
    W('w4', [340, 20], [340, 0], [380, 0]),
    W('w5', [460, 0], [520, 0], [520, 100]),
    W('w6', [340, 200], [340, 300]),
    W('w7', [100, 260], [100, 300], [520, 300], [520, 180]),
  ],
}

/**
 * Circuits used in lessons. `label` describes the circuit to screen readers.
 * `power` is the switch that gets an on/off control. `box` is the visible area.
 */
export const CIRCUITS = txAll({
  /* Battery, switch, resistor and LED on a breadboard */
  board: {
    label: '9 volt battery, switch, resistor and red LED in one loop',
    doc: OHM,
    box: [50, 12, 500, 376],
    power: 'S',
  },
  /* The same loop, but with plain wires that are easy to follow */
  loop: {
    label: 'Battery, switch, resistor and LED joined in one loop',
    power: 'S',
    doc: {
      parts: [
        { id: 'B', type: 'battery', value: 9, x: 120, y: 200, rot: 90 },
        { id: 'S', type: 'switch', on: false, x: 200, y: 80 },
        { id: 'R', type: 'resistor', value: 470, x: 340, y: 80 },
        { id: 'D', type: 'led', color: 'red', x: 440, y: 200, rot: 90 },
      ],
      wires: [
        { ...W('w1', [120, 160], [120, 80], [160, 80]), col: 'red' },
        { ...W('w2', [240, 80], [300, 80]), col: 'yellow' },
        { ...W('w3', [380, 80], [440, 80], [440, 160]), col: 'yellow' },
        W('w4', [440, 240], [440, 320], [120, 320], [120, 240]),
      ],
    },
  },
  push: {
    label: 'Battery and resistor in one loop',
    doc: {
      parts: [
        { id: 'B', type: 'battery', value: 3, x: 120, y: 200, rot: 90 },
        { id: 'R', type: 'resistor', value: 1000, x: 260, y: 80 },
      ],
      wires: [
        { ...W('w1', [120, 160], [120, 80], [220, 80]), col: 'red' },
        W('w2', [300, 80], [400, 80], [400, 300], [120, 300], [120, 240]),
      ],
    },
  },

  /* Part 1 */
  blue: {
    label: '9 volt battery, resistor and blue LED in one loop',
    doc: ladder(battery(9), [{ top: R('R', 1000) }, { down: [led('D', 'blue')] }]),
  },
  heat: { label: 'Battery and resistor', doc: ladder(battery(5), [{ down: [R('R', 220)] }]) },

  /* Working together */
  series: {
    label: 'Battery with two resistors, one after the other',
    doc: ladder(battery(9), [{ down: [R('R1', 1000), R('R2', 2000)] }]),
  },
  parallel: {
    label: 'Battery with two resistors side by side',
    doc: ladder(battery(9), [{ down: [R('R1', 1000)] }, { down: [R('R2', 2000)] }]),
  },
  divider: {
    label: 'Voltage divider with a load on its middle point',
    doc: ladder(battery(9), [{ top: R('R1', 1000) }, { down: [R('R2', 1000)] }, { down: [R('RL', 1e5)] }]),
  },
  sensor: {
    label: 'Battery, resistor and light sensor in series',
    doc: ladder(battery(5), [{ down: [R('R', 1e4), { id: 'S', type: 'ldr', value: 1e4 }] }]),
  },
  night: { label: 'Night light: sensor, transistor and LED', doc: CIR.night },
  two: {
    label: 'Battery with two LEDs side by side, each with its own resistor',
    doc: ladder(battery(9), [{ down: [R('R1', 470), led('D1')] }, { down: [R('R2', 1000), led('D2', 'green')] }]),
  },

  /* Storing energy */
  fade: { label: 'Button, capacitor and LED that fades out', doc: CIR.fade },
  charge: {
    label: 'Battery, button and resistor that fill a capacitor, with a second resistor that empties it',
    doc: ladder(battery(9), [
      { top: { id: 'S', type: 'switch', on: false } },
      { top: R('R', 1e4) },
      { down: [{ id: 'C', type: 'ecap', value: 1e-4 }] },
      { down: [R('RL', 1e5)] },
    ]),
    power: 'S',
  },
  smooth: { label: 'Source, diode, capacitor, resistor and LED', doc: CIR.smooth },
  ramp: {
    label: 'Battery, switch, resistor and coil, with a diode across the coil',
    doc: ladder(battery(9), [
      { top: { id: 'S', type: 'switch', on: false } },
      { top: R('R', 330) },
      { down: [{ id: 'L', type: 'inductor', value: 10, dcr: 20 }] },
      { down: [{ id: 'D', type: 'diode', rot: 270 }] },
    ]),
    power: 'S',
  },

  /* One way and switches */
  guard: {
    label: 'Battery, diode, resistor and LED in one loop',
    doc: ladder(battery(9), [{ top: { id: 'G', type: 'diode' } }, { top: R('R', 470) }, { down: [led()] }]),
  },
  zener: { label: 'Battery, resistor, Zener diode and load', doc: CIR.zener },
  npn: { label: 'Switch, base resistor, NPN transistor and LED', doc: CIR.npn, power: 'S1' },
  pnp: { label: 'Switch, base resistor, PNP transistor and LED', doc: CIR.pnp, power: 'S1' },
  mosfet: { label: 'Knob, MOSFET and LED', doc: CIR.mos },
  coil: { label: 'Transistor that switches a relay coil, with a diode across the coil', doc: COIL, power: 'S' },

  /* Signals */
  wave: { label: 'Signal source and resistor', doc: ladder(wave(3, 2), [{ down: [R('R', 1000)] }]) },
  tone: { label: 'Signal source and resistor', doc: ladder(wave(3, 1000), [{ down: [R('R', 1000)] }]) },
  mystery: {
    label: 'Signal source and resistor',
    doc: ladder(wave(2, 2500, 'square'), [{ down: [R('R', 1000)] }]),
  },
  acCap: { label: 'Signal source, resistor and capacitor', doc: CIR.cap },
  acCoil: { label: 'Signal source, resistor and coil', doc: CIR.coil },
  lowpass: {
    label: 'Signal source, resistor, and capacitor to ground',
    doc: ladder(wave(2, 1000), [{ top: R('R', 1000) }, { down: [{ id: 'C', type: 'cap', value: 1e-7 }] }]),
  },
  highpass: {
    label: 'Signal source, capacitor, and resistor to ground',
    doc: ladder(wave(2, 1000), [{ top: { id: 'C', type: 'cap', value: 1e-7 } }, { down: [R('R', 1000)] }]),
  },

  /* Power */
  weak: {
    label: 'Battery with its own inner resistance, and a load',
    doc: ladder(battery(9), [{ top: R('RI', 2) }, { down: [R('RL', 100)] }]),
  },
  bridge: { label: 'AC source, four diodes, capacitor and load', doc: BRIDGE },
  buck: {
    label: 'Fast switch, coil, capacitor and load',
    doc: ladder(wave(4.5, 2e4, 'square', { offset: 4.5 }), [
      { top: { id: 'L', type: 'inductor', value: 0.01, dcr: 1 } },
      { down: [{ id: 'C', type: 'cap', value: 1e-6 }] },
      { down: [R('R', 1000)] },
    ]),
  },

  /* Amplifying */
  amplifier: { label: 'One-transistor amplifier', doc: AMPLIFIER },
  gain: { label: 'Op amp that makes a wave bigger', doc: CIR.amp },
  compare: { label: 'Op amp that compares a light sensor with a knob', doc: COMPARE },

  /* Digital */
  gate: { label: 'Logic gate with two switches and an LED', doc: CIR.gate },
  nand: { label: 'NAND gate with two switches and an LED', doc: clone(CIR.gate, { U1: { kind: 'nand' } }) },
  xor: { label: 'XOR gate with two switches and an LED', doc: clone(CIR.gate, { U1: { kind: 'xor' } }) },
  blinker: { label: '555 timer that blinks an LED', doc: CIR.timer },
  memory: { label: 'Flip-flop with a switch, a button and two LEDs', doc: CIR.dff },
  counter: { label: 'Two flip-flops that count button presses on two LEDs', doc: COUNTER },

  /* Gadgets. The pins are numbered like on an Arduino Uno. */
  blink: {
    label: 'Arduino pin 13, resistor and LED',
    doc: ladder(pin(13, 'P'), [{ top: R('R', 330) }, { down: [led()] }]),
  },
  dimmer: {
    label: 'Arduino pin 9, resistor and LED',
    doc: ladder(pin(9, 'P'), [{ top: R('R', 330) }, { down: [led('D', 'yellow')] }]),
  },
  press: {
    label: 'Button on Arduino pin 2, LED on pin 13',
    doc: {
      parts: [
        { ...pin(2), x: 100, y: 180, rot: 90 },
        { id: 'S', type: 'button', on: false, x: 220, y: 180, rot: 90 },
        { ...pin(13), x: 340, y: 180, rot: 90 },
        { ...R('R', 330), x: 420, y: 100 },
        { ...led(), x: 500, y: 180, rot: 90 },
      ],
      wires: [
        W('w1', [100, 140], [100, 100], [220, 100], [220, 140]),
        W('w2', [340, 140], [340, 100], [380, 100]),
        W('w3', [460, 100], [500, 100], [500, 140]),
        W('w4', [100, 220], [100, 260], [500, 260], [500, 220]),
        W('w5', [220, 220], [220, 260]),
        W('w6', [340, 220], [340, 260]),
      ],
    },
  },
  knob: {
    label: 'Knob on Arduino input A0, LED on pin 9',
    doc: {
      parts: [
        { ...battery(5), x: 80, y: 180, rot: 90 },
        { id: 'K', type: 'pot', value: 1e4, pos: 0.3, x: 200, y: 180, rot: 270 },
        { ...pin(14, 'A'), x: 300, y: 220, rot: 90 },
        { ...pin(9), x: 420, y: 220, rot: 90 },
        { ...R('R', 330), x: 500, y: 140 },
        { ...led('D', 'yellow'), x: 580, y: 220, rot: 90 },
      ],
      wires: [
        W('w1', [80, 140], [80, 80], [200, 80], [200, 140]),
        W('w2', [240, 180], [300, 180]),
        W('w3', [420, 180], [420, 140], [460, 140]),
        W('w4', [540, 140], [580, 140], [580, 180]),
        W('w5', [80, 220], [80, 300], [580, 300], [580, 260]),
        W('w6', [200, 220], [200, 300]),
        W('w7', [300, 260], [300, 300]),
        W('w8', [420, 260], [420, 300]),
      ],
    },
  },
  load: { label: 'Arduino pin 9, transistor, and a bright LED on its own battery', doc: LOAD },

  /* Sound */
  guitar: { label: 'Signal source and resistor', doc: ladder(wave(0.1, 220), [{ down: [R('R', 1e4)] }]) },
  fuzz: { label: 'Op amp with so much gain that the wave is cut flat', doc: FUZZ },
  clip: {
    label: 'Signal source, resistor and two diodes in opposite directions',
    doc: ladder(wave(3, 440), [
      { top: R('R', 2200) },
      { down: [{ id: 'D1', type: 'diode' }] },
      { down: [{ id: 'D2', type: 'diode', rot: 270 }] },
    ]),
  },
  toneOsc: {
    label: '555 timer that makes a tone',
    doc: clone(CIR.timer, { C1: { type: 'cap', value: 1e-8 }, R2: { value: 1e5 } }),
  },
  synth: {
    label: 'Square wave, filter and volume knob',
    doc: ladder(wave(2, 440, 'square'), [
      { top: R('R', 4700) },
      { down: [{ id: 'C', type: 'cap', value: 1e-7 }] },
      { down: [R('RL', 1e5)] },
    ]),
  },
  hum: {
    label: 'Bumpy supply, resistor and capacitor',
    doc: ladder(wave(0.5, 100, 'triangle', { offset: 8 }), [
      { top: R('R', 100) },
      { down: [{ id: 'C', type: 'ecap', value: 4.7e-6 }] },
      { down: [R('RL', 4700)] },
    ]),
  },

  /* Repair */
  fault: {
    label: 'Battery, switch, resistor and LED with a hidden fault',
    doc: ladder(battery(9), [{ top: { id: 'S', type: 'switch', on: true } }, { top: R('R', 1e6) }, { down: [led()] }]),
    power: 'S',
  },

  /* PCB */
  lamp: { label: 'Lamp board: two white LEDs, each with its own resistor', doc: CIR.lamp, power: 'S1' },
})
for (const c of Object.values(CIRCUITS))
  if (!c.doc.bench && c.doc.wires.every((w) => !w.col)) colourWires((c.doc = structuredClone(c.doc)))

import { COURSE } from './curriculum.js'
import { amps } from './board.js'
import { tx, txAll } from './i18n.js'
import { W, chipTester, ladder } from './layout.js'

/* All words and data shown in the app */
/* [word, what it means] */
const WORDS = [
  ['Alternating current', 'Current that keeps changing direction, back and forth. Short name: AC.'],
  ['Ampere', 'The unit for current. Short sign: A. Small circuits use mA, one thousandth of an ampere.'],
  ['Amplifier', 'A circuit that makes a small signal bigger.'],
  ['Anode', 'The side where current goes into an LED or diode. On an LED it is the long leg.'],
  ['Base', 'The control leg of an NPN transistor. A small current here lets a big current flow.'],
  ['Battery', 'A part that pushes current around a circuit using stored chemical energy.'],
  ['Breadboard', 'A board with holes that lets you join parts without solder.'],
  ['Capacitor', 'A part that stores a little electric charge and gives it back quickly.'],
  ['Cathode', 'The side where current leaves an LED or diode. On an LED it is the short leg.'],
  ['Circuit', 'A closed path that current can flow around.'],
  ['Closed', 'A switch is closed when it joins the path, so current can flow.'],
  ['Current', 'How much electric charge flows past a point each second. Measured in amperes (A).'],
  ['Diode', 'A part that lets current flow one way only.'],
  ['Direct current', 'Current that always flows the same way, like from a battery. Short name: DC.'],
  ['Electrolytic capacitor', 'A capacitor that stores a lot, but must be put in the right way round.'],
  ['Farad', 'The unit for how much a capacitor stores. Short sign: F. Most parts are in µF, nF or pF.'],
  ['Frequency', 'How many times a signal repeats each second. Measured in hertz (Hz).'],
  ['Gain', 'How many times bigger the output of an amplifier is than its input.'],
  ['Ground', 'The point in a circuit that we call 0 V. All other voltages are measured from it.'],
  ['Henry', 'The unit for how strong an inductor is. Short sign: H.'],
  ['Inductor', 'A coil of wire that resists quick changes in current.'],
  ['Jumper wire', 'A short wire with pins on the ends, for joining points on a breadboard.'],
  ['LED', 'A light-emitting diode: a part that glows when a small current flows through it one way.'],
  ['Load', 'The part of a circuit that uses the power, such as a lamp or a motor.'],
  ['Mains', 'The electricity from the wall sockets in a building. It can kill.'],
  ['MOSFET', 'A transistor that is controlled by voltage. Good for switching motors and LED strips.'],
  ['Multimeter', 'A tool that measures voltage, current and resistance.'],
  ['Ohm', 'The unit for resistance. Short sign: Ω.'],
  ["Ohm's law", 'Voltage = current × resistance.'],
  ['Op amp', 'A chip that compares two voltages and makes the difference much bigger.'],
  ['Open', 'A switch is open when it breaks the path, so no current can flow.'],
  ['Oscilloscope', 'A tool that draws how a voltage changes over time.'],
  ['Parallel', 'Parts are in parallel when current can choose between them.'],
  ['PCB', 'A printed circuit board: a flat board with copper lines in place of wires.'],
  ['Polarity', 'Which side is plus and which side is minus.'],
  ['Potentiometer', 'A resistor with a knob. Turning it changes the resistance.'],
  ['Power', 'How fast a part turns electric energy into heat, light or movement. Measured in watts (W).'],
  ['Resistance', 'How hard it is for current to flow. Measured in ohms (Ω).'],
  ['Resistor', 'A part that limits how much current can flow.'],
  ['Schematic', 'A drawing of a circuit that uses simple symbols in place of real parts.'],
  ['Series', 'Parts are in series when the same current must go through them one after the other.'],
  ['Short circuit', 'A path with almost no resistance. Far too much current flows, and things get hot.'],
  ['Signal', 'A voltage that changes over time and carries information, such as sound.'],
  ['Solder', 'Soft metal that melts and joins parts to a board.'],
  ['Transistor', 'A part that lets a small signal control a big current.'],
  ['Volt', 'The unit for voltage. Short sign: V.'],
  ['Voltage', 'The push between two points that makes current flow. Measured in volts (V).'],
  ['Voltage divider', 'Two resistors in series that make a smaller voltage from a bigger one.'],
  ['Watt', 'The unit for power. Short sign: W.'],
  ['ADC', 'The part of a microcontroller that turns a voltage into a number. Short for analog to digital converter.'],
  ['Amplitude', 'How high a wave goes, measured from its middle.'],
  ['Bit', 'One digit that is either 0 or 1.'],
  ['Capacitance', 'How much charge a capacitor stores for each volt. Measured in farads (F).'],
  ['Charge', 'The amount of electricity. Current is charge on the move.'],
  ['Clipping', 'Cutting off the top and bottom of a wave, because the output cannot go any higher or lower.'],
  ['Clock', 'A steady signal that tells digital chips when to act.'],
  ['Comparator', 'A circuit that says which of two voltages is higher.'],
  ['Data sheet', 'The document from the maker that tells what a part can do and what it cannot take.'],
  ['Decibel', 'A way to compare two sizes with small numbers. Short sign: dB.'],
  ['Decoupling capacitor', 'A small capacitor next to a chip that keeps its supply voltage steady.'],
  ['Feedback', 'Sending part of the output back to the input.'],
  ['Filter', 'A circuit that lets some frequencies pass and holds others back.'],
  ['Flip-flop', 'A circuit that remembers one bit.'],
  ['Footprint', 'The shape of copper on a board where one part is soldered.'],
  ['Fuse', 'A part that breaks the circuit when too much current flows.'],
  ['Gerber', 'The kind of file that a board factory needs to make your board.'],
  ['Heat sink', 'A piece of metal that helps a part lose its heat.'],
  ['I2C', 'A way to connect many modules with two shared wires.'],
  ['Impedance', 'How hard it is for a changing current to flow. Measured in ohms (Ω), like resistance.'],
  ['Logic gate', 'A circuit whose output is 1 or 0, depending on its inputs.'],
  ['Microcontroller', 'A tiny computer in one chip, with pins that your program controls.'],
  ['Noise', 'Unwanted changes in a signal.'],
  ['Oscillator', 'A circuit that makes a repeating signal by itself.'],
  ['Period', 'How long one full repeat of a signal takes.'],
  ['PNP transistor', 'A transistor that turns on when its base is pulled lower than its emitter.'],
  ['Pull-down resistor', 'A resistor that keeps an input at 0 V until something else drives it.'],
  ['Pull-up resistor', 'A resistor that keeps an input high until something else pulls it down.'],
  ['PWM', 'Switching something on and off very fast to give it part of the power. Short for pulse width modulation.'],
  ['Rectifier', 'A circuit that turns AC into DC with diodes.'],
  ['Regulator', 'A part that keeps its output voltage steady.'],
  ['Relay', 'A switch that is moved by an electromagnet.'],
  ['Serial', 'Sending data one bit after another.'],
  ['SPI', 'A fast way to connect modules with four wires.'],
  ['Transformer', 'Two coils on one core. It changes an AC voltage into a higher or lower one.'],
  ['Via', 'A small copper-lined hole that joins two layers of a board.'],
  ['Zener diode', 'A diode that holds a steady voltage when current flows through it backwards.'],
]
/* [word, what it means, English word]. Lesson links use the English word. */
const GLOSSARY = WORDS.map(([word, text]) => [tx(word), tx(text), word])
/* Course data in the shape the pages use. The source is curriculum.js. */
const CORE = COURSE.filter((m) => m.kind === 'core').length,
  SIDE = COURSE.filter((m) => m.kind === 'track')
/* [name, about, lesson titles]. The first CORE are the path, then come the tracks. */
const MODULES = COURSE.map((m) => [m.title, m.about, m.lessons.map((l) => l.title)])
/* [name, about, wire colour, lesson titles, project] */
const TRACKS = SIDE.map((m) => [m.title, m.about, m.wire, m.lessons.map((l) => l.title), m.projectPage])
const STATE = { done: tx('Done'), now: tx('In progress'), todo: tx('Not started'), soon: tx('Being written') }
/* Module and lesson number (from 1) to slug, and back */
const MODKEY = (m, l) => COURSE[m - 1].lessons[l - 1].slug
const moduleName = (m) => (m <= CORE ? tx('Module %1', m) : tx('Track: %1', MODULES[m - 1][0]))
const placeOf = (slug) => {
  for (let m = 1; m <= COURSE.length; m++) {
    const l = COURSE[m - 1].lessons.findIndex((x) => x.slug === slug)
    if (l >= 0) return [m, l + 1]
  }
  return null
}

/* The lesson circuit has a schematic layout and its own breadboard layout */
const OHM = {
  parts: [
    { id: 'B', type: 'battery', value: 9, x: 120, y: 200, rot: 90 },
    { id: 'S', type: 'switch', on: true, x: 200, y: 80 },
    { id: 'R', type: 'resistor', value: 470, x: 340, y: 80 },
    { id: 'D', type: 'led', color: 'red', x: 440, y: 200, rot: 90 },
  ],
  wires: [
    {
      id: 'w1',
      p: [
        [120, 160],
        [120, 80],
        [160, 80],
      ],
    },
    {
      id: 'w2',
      p: [
        [240, 80],
        [300, 80],
      ],
    },
    {
      id: 'w3',
      p: [
        [380, 80],
        [440, 80],
        [440, 160],
      ],
    },
    {
      id: 'w4',
      p: [
        [440, 240],
        [440, 320],
        [120, 320],
        [120, 240],
      ],
    },
  ],
  bench: {
    breadboard: { x: 120, y: 60, cols: 17 },
    pos: { B: [280, 320, 0], S: [200, 220, 0], R: [280, 220, 0], D: [360, 220, 0] },
    wires: [
      {
        id: 'a',
        strip: true,
        p: [
          [160, 180],
          [160, 260],
        ],
      },
      {
        id: 'b',
        strip: true,
        p: [
          [240, 180],
          [240, 260],
        ],
      },
      {
        id: 'c',
        strip: true,
        p: [
          [320, 180],
          [320, 260],
        ],
      },
      {
        id: 'd',
        strip: true,
        p: [
          [400, 180],
          [400, 260],
        ],
      },
      {
        id: 'p',
        curve: true,
        col: 'red',
        p: [
          [240, 320],
          [170, 350],
          [160, 260],
        ],
      },
      {
        id: 'n',
        curve: true,
        col: 'black',
        p: [
          [320, 320],
          [390, 350],
          [400, 260],
        ],
      },
    ],
  },
}

/* Sandbox examples */
const EXAMPLES = txAll({
  smooth: {
    name: 'Smooth a bumpy signal',
    note: 'A diode lets only the top half through. The capacitor fills the gaps.',
    speed: 1,
    probes: [
      [100, 120],
      [260, 120],
    ],
    doc: {
      parts: [
        { id: 'V1', type: 'source', amp: 6, freq: 2, shape: 'sine', x: 100, y: 200, rot: 90 },
        { id: 'D1', type: 'diode', x: 180, y: 120 },
        { id: 'C1', type: 'ecap', value: 2.2e-4, x: 260, y: 200, rot: 90 },
        { id: 'R1', type: 'resistor', value: 330, x: 340, y: 120 },
        { id: 'L1', type: 'led', color: 'red', x: 420, y: 200, rot: 90 },
        { id: 'G1', type: 'ground', x: 180, y: 280 },
      ],
      wires: [
        W('w1', [100, 160], [100, 120], [140, 120]),
        W('w2', [220, 120], [300, 120]),
        W('w3', [260, 120], [260, 160]),
        W('w4', [380, 120], [420, 120], [420, 160]),
        W('w5', [100, 240], [100, 280], [420, 280], [420, 240]),
        W('w6', [260, 240], [260, 280]),
      ],
    },
  },
  led: {
    name: 'LED and resistor',
    note: 'The circuit from the first lessons.',
    speed: 1,
    doc: {
      parts: [
        { id: 'B1', type: 'battery', value: 9, x: 120, y: 200, rot: 90 },
        { id: 'R1', type: 'resistor', value: 470, x: 240, y: 100 },
        { id: 'L1', type: 'led', color: 'red', x: 360, y: 200, rot: 90 },
      ],
      wires: [
        W('w1', [120, 160], [120, 100], [200, 100]),
        W('w2', [280, 100], [360, 100], [360, 160]),
        W('w3', [360, 240], [360, 300], [120, 300], [120, 240]),
      ],
    },
  },
  dim: {
    name: 'Dim an LED with a knob',
    note: 'Pick the potentiometer and turn it.',
    speed: 1,
    doc: {
      parts: [
        { id: 'B1', type: 'battery', value: 9, x: 100, y: 200, rot: 90 },
        { id: 'P1', type: 'pot', value: 1e4, pos: 0.15, x: 200, y: 100 },
        { id: 'R1', type: 'resistor', value: 330, x: 340, y: 100 },
        { id: 'L1', type: 'led', color: 'green', x: 440, y: 200, rot: 90 },
      ],
      wires: [
        W('w1', [100, 160], [100, 100], [160, 100]),
        W('w2', [240, 100], [300, 100]),
        W('w5', [200, 140], [260, 140], [260, 100]),
        W('w3', [380, 100], [440, 100], [440, 160]),
        W('w4', [440, 240], [440, 300], [100, 300], [100, 240]),
      ],
    },
  },
  fade: {
    name: 'A light that fades out',
    note: 'Press the button, then let go and watch the capacitor empty.',
    speed: 1,
    probes: [[300, 100], null],
    doc: {
      parts: [
        { id: 'B1', type: 'battery', value: 9, x: 80, y: 200, rot: 90 },
        { id: 'S1', type: 'button', on: false, x: 160, y: 100 },
        { id: 'R1', type: 'resistor', value: 220, x: 260, y: 100 },
        { id: 'C1', type: 'ecap', value: 1e-3, x: 320, y: 200, rot: 90 },
        { id: 'R2', type: 'resistor', value: 1000, x: 400, y: 100 },
        { id: 'L1', type: 'led', color: 'yellow', x: 480, y: 200, rot: 90 },
      ],
      wires: [
        W('w1', [80, 160], [80, 100], [120, 100]),
        W('w2', [200, 100], [220, 100]),
        W('w3', [300, 100], [360, 100]),
        W('w4', [320, 100], [320, 160]),
        W('w5', [440, 100], [480, 100], [480, 160]),
        W('w6', [480, 240], [480, 300], [80, 300], [80, 240]),
        W('w7', [320, 240], [320, 300]),
      ],
    },
  },
  npn: {
    name: 'Transistor as a switch',
    note: 'A tiny current into the base turns on a bigger one.',
    speed: 1,
    doc: {
      parts: [
        { id: 'B1', type: 'battery', value: 9, x: 80, y: 220, rot: 90 },
        { id: 'S1', type: 'switch', on: true, x: 180, y: 220 },
        { id: 'R1', type: 'resistor', value: 1e4, x: 280, y: 220 },
        { id: 'Q1', type: 'npn', x: 380, y: 220 },
        { id: 'L1', type: 'led', color: 'blue', x: 400, y: 120, rot: 90 },
        { id: 'R2', type: 'resistor', value: 330, x: 320, y: 60 },
      ],
      wires: [
        W('w1', [80, 180], [80, 60], [280, 60]),
        W('w2', [120, 60], [120, 220], [140, 220]),
        W('w3', [220, 220], [240, 220]),
        W('w4', [320, 220], [340, 220]),
        W('w5', [360, 60], [400, 60], [400, 80]),
        W('w6', [400, 160], [400, 180]),
        W('w7', [400, 260], [400, 320], [80, 320], [80, 260]),
      ],
    },
  },
  amp: {
    name: 'Op amp: ten times bigger',
    note: 'Runs 100 times slower than real life, so you can see the wave.',
    speed: 0.01,
    probes: [
      [100, 180],
      [400, 160],
    ],
    doc: {
      parts: [
        { id: 'V1', type: 'source', amp: 0.5, freq: 100, shape: 'sine', x: 100, y: 240, rot: 90 },
        { id: 'R1', type: 'resistor', value: 1000, x: 180, y: 140 },
        { id: 'R2', type: 'resistor', value: 9000, x: 300, y: 60 },
        { id: 'U1', type: 'opamp', x: 300, y: 160 },
        { id: 'R3', type: 'resistor', value: 1000, x: 400, y: 240, rot: 90 },
        { id: 'B1', type: 'battery', value: 9, x: 500, y: 180, rot: 90 },
        { id: 'B2', type: 'battery', value: 9, x: 500, y: 300, rot: 90 },
        { id: 'G1', type: 'ground', x: 200, y: 320 },
      ],
      wires: [
        W('w1', [100, 200], [100, 180], [260, 180]),
        W('w2', [220, 140], [260, 140]),
        W('w3', [220, 140], [220, 60], [260, 60]),
        W('w4', [340, 60], [400, 60], [400, 160]),
        W('w5', [340, 160], [400, 160], [400, 200]),
        W('w6', [400, 280], [400, 320]),
        W('w7', [100, 280], [100, 320], [440, 320], [440, 240], [500, 240]),
        W('w8', [500, 220], [500, 260]),
        W('w9', [140, 140], [140, 320]),
        W('w10', [300, 120], [300, 100], [500, 100], [500, 140]),
        W('w11', [300, 200], [300, 380], [500, 380], [500, 340]),
      ],
    },
  },
  hot: {
    name: 'Find the fault: too much current',
    note: 'Something here gets too much current. Fix it.',
    speed: 1,
    doc: {
      parts: [
        { id: 'B1', type: 'battery', value: 9, x: 120, y: 200, rot: 90 },
        { id: 'R1', type: 'resistor', value: 100, x: 240, y: 100 },
        { id: 'L1', type: 'led', color: 'red', x: 360, y: 200, rot: 90 },
      ],
      wires: [
        W('w1', [120, 160], [120, 100], [200, 100]),
        W('w2', [280, 100], [360, 100], [360, 160]),
        W('w3', [360, 240], [360, 300], [120, 300], [120, 240]),
      ],
    },
  },
  cut: {
    name: 'Find the fault: the LED stays dark',
    note: 'One wire is broken. Select it and mend it.',
    speed: 1,
    doc: {
      parts: [
        { id: 'B1', type: 'battery', value: 9, x: 120, y: 200, rot: 90 },
        { id: 'R1', type: 'resistor', value: 470, x: 240, y: 100 },
        { id: 'L1', type: 'led', color: 'red', x: 360, y: 200, rot: 90 },
      ],
      wires: [
        W('w1', [120, 160], [120, 100], [200, 100]),
        W('w2', [280, 100], [360, 100], [360, 160]),
        { ...W('w3', [360, 240], [360, 300], [120, 300], [120, 240]), broken: true },
      ],
    },
  },
})
const GROUPS = [
  [tx('Power sources'), ['battery', 'source', 'ground']],
  [tx('LEDs and diodes'), ['led', 'diode', 'zener']],
  [tx('Resistors, capacitors and coils'), ['resistor', 'pot', 'ldr', 'cap', 'ecap', 'inductor']],
  [tx('Switches'), ['button', 'switch']],
  [tx('Transistors and op amps'), ['npn', 'pnp', 'mosfet', 'opamp']],
  [tx('Digital'), ['gate', 'dff', 'timer', 'pin']],
]

/* More small circuits, used by part pages and projects */
const LOOP = (mid, extra = {}) => ({
  parts: [
    { id: 'B1', type: 'battery', value: 9, x: 100, y: 200, rot: 90 },
    mid,
    { id: 'R1', type: 'resistor', value: 470, x: 320, y: 100 },
    { id: 'L1', type: 'led', color: 'red', x: 420, y: 200, rot: 90 },
  ],
  wires: [
    W('w1', [100, 160], [100, 100], [160, 100]),
    W('w2', [240, 100], [280, 100]),
    W('w3', [360, 100], [420, 100], [420, 160]),
    W('w4', [420, 240], [420, 300], [100, 300], [100, 240]),
  ],
  ...extra,
})
const ACLOOP = (p) => ({
  parts: [
    { id: 'V1', type: 'source', amp: 2, freq: 1000, shape: 'sine', x: 100, y: 200, rot: 90 },
    { id: 'R1', type: 'resistor', value: p.type === 'cap' ? 1000 : 100, x: 220, y: 100 },
    { ...p, x: 340, y: 200, rot: 90 },
  ],
  wires: [
    W('w1', [100, 160], [100, 100], [180, 100]),
    W('w2', [260, 100], [340, 100], [340, 160]),
    W('w3', [340, 240], [340, 300], [100, 300], [100, 240]),
  ],
})
/* A sensor and a resistor share the battery. Their middle point drives a transistor. */
// base: ohms of a resistor in front of the transistor base. Leave it out for a plain wire.
const SENSE = (top, bot, led, base) => ({
  parts: [
    { id: 'B1', type: 'battery', value: 9, x: 80, y: 220, rot: 90 },
    { ...top, x: 200, y: 140, rot: 90 },
    { ...bot, x: 200, y: 300, rot: 90 },
    { id: 'Q1', type: 'npn', x: 320, y: 220 },
    { id: 'L1', type: 'led', color: led, x: 340, y: 140, rot: 90 },
    { id: 'R2', type: 'resistor', value: 330, x: 280, y: 60 },
    ...(base ? [{ id: 'R3', type: 'resistor', value: base, x: 240, y: 220 }] : []),
  ],
  wires: [
    W('w1', [80, 180], [80, 60], [240, 60]),
    W('w2', [200, 60], [200, 100]),
    W('w3', [320, 60], [340, 60], [340, 100]),
    W('w4', [200, 180], [200, 260]),
    ...(base ? [] : [W('w5', [200, 220], [280, 220])]),
    W('w6', [340, 260], [340, 380], [80, 380], [80, 260]),
    W('w7', [200, 340], [200, 380]),
  ],
})
const CIR = {
  led: EXAMPLES.led.doc,
  smooth: EXAMPLES.smooth.doc,
  fade: EXAMPLES.fade.doc,
  dim: EXAMPLES.dim.doc,
  npn: EXAMPLES.npn.doc,
  amp: EXAMPLES.amp.doc,
  sw: LOOP({ id: 'S1', type: 'switch', on: true, x: 200, y: 100 }),
  btn: LOOP({ id: 'S1', type: 'button', on: false, x: 200, y: 100 }),
  cap: ACLOOP({ id: 'C1', type: 'cap', value: 1e-7 }),
  coil: ACLOOP({ id: 'L1', type: 'inductor', value: 0.01 }),
  night: SENSE({ id: 'R1', type: 'resistor', value: 1e5 }, { id: 'S1', type: 'ldr', value: 1e5 }, 'yellow'),
  plant: SENSE(
    { id: 'S1', type: 'resistor', value: 2.2e4 },
    { id: 'R1', type: 'resistor', value: 2.2e4 },
    'green',
    1e4,
  ),
  mos: {
    parts: [
      { id: 'B1', type: 'battery', value: 9, x: 80, y: 220, rot: 90 },
      { id: 'P1', type: 'pot', value: 1e4, pos: 0.5, x: 200, y: 220, rot: 270 },
      { id: 'M1', type: 'mosfet', x: 340, y: 220 },
      { id: 'L1', type: 'led', color: 'white', x: 360, y: 140, rot: 90 },
      { id: 'R1', type: 'resistor', value: 330, x: 300, y: 60 },
    ],
    wires: [
      W('w1', [80, 180], [80, 60], [260, 60]),
      W('w2', [200, 60], [200, 180]),
      W('w3', [340, 60], [360, 60], [360, 100]),
      W('w4', [240, 220], [300, 220]),
      W('w5', [360, 260], [360, 340], [80, 340], [80, 260]),
      W('w6', [200, 260], [200, 340]),
    ],
  },
  lamp: {
    parts: [
      { id: 'B1', type: 'battery', value: 3.7, x: 80, y: 200, rot: 90 },
      { id: 'S1', type: 'switch', on: true, x: 160, y: 80 },
      { id: 'R1', type: 'resistor', value: 68, x: 280, y: 140 },
      { id: 'L1', type: 'led', color: 'white', x: 360, y: 200, rot: 90 },
      { id: 'R2', type: 'resistor', value: 68, x: 400, y: 80 },
      { id: 'L2', type: 'led', color: 'white', x: 480, y: 200, rot: 90 },
    ],
    wires: [
      W('w1', [80, 160], [80, 80], [120, 80]),
      W('w2', [200, 80], [360, 80]),
      W('w3', [220, 80], [220, 140], [240, 140]),
      W('w4', [320, 140], [360, 140], [360, 160]),
      W('w5', [440, 80], [480, 80], [480, 160]),
      W('w6', [480, 240], [480, 300], [80, 300], [80, 240]),
      W('w7', [360, 240], [360, 300]),
    ],
  },
}
const CLOCK = {
  parts: [
    { id: 'B1', type: 'battery', value: 9, x: 80, y: 220, rot: 90 },
    { id: 'R1', type: 'resistor', value: 1e4, x: 220, y: 120, rot: 90 },
    { id: 'R2', type: 'resistor', value: 6.8e4, x: 220, y: 260, rot: 90 },
    { id: 'C1', type: 'ecap', value: 1e-5, x: 220, y: 380, rot: 90 },
    { id: 'U1', type: 'timer', x: 360, y: 220 },
    { id: 'R3', type: 'resistor', value: 470, x: 460, y: 220 },
    { id: 'L1', type: 'led', color: 'red', x: 540, y: 320, rot: 90 },
  ],
  wires: [
    W('w1', [80, 180], [80, 60], [360, 60], [360, 180]),
    W('w2', [220, 60], [220, 80]),
    W('w3', [220, 160], [220, 220], [320, 220]),
    W('w4', [220, 300], [220, 320], [280, 320], [280, 240], [320, 240]),
    W('w5', [320, 200], [280, 200], [280, 240]),
    W('w6', [220, 320], [220, 340]),
    W('w7', [220, 420], [220, 440]),
    W('w8', [360, 260], [360, 440]),
    W('w9', [400, 220], [420, 220]),
    W('w10', [500, 220], [540, 220], [540, 280]),
    W('w11', [540, 360], [540, 440], [80, 440], [80, 260]),
  ],
}
Object.assign(CIR, {
  zener: ladder({ id: 'B1', type: 'battery', value: 9 }, [
    { top: { id: 'R1', type: 'resistor', value: 470 } },
    { down: [{ id: 'D1', type: 'zener', value: 5.1, rot: 270 }] },
    { down: [{ id: 'R2', type: 'resistor', value: 4700 }] },
  ]),
  pnp: {
    parts: [
      { id: 'B1', type: 'battery', value: 9, x: 80, y: 220, rot: 90 },
      { id: 'S1', type: 'switch', on: true, x: 160, y: 260, rot: 90 },
      { id: 'R1', type: 'resistor', value: 1e4, x: 220, y: 140 },
      { id: 'Q1', type: 'pnp', x: 320, y: 140 },
      { id: 'L1', type: 'led', color: 'green', x: 340, y: 240, rot: 90 },
      { id: 'R2', type: 'resistor', value: 470, x: 340, y: 340, rot: 90 },
    ],
    wires: [
      W('w1', [80, 180], [80, 60], [340, 60], [340, 100]),
      W('w2', [260, 140], [280, 140]),
      W('w3', [180, 140], [160, 140], [160, 220]),
      W('w4', [160, 300], [160, 400]),
      W('w5', [340, 180], [340, 200]),
      W('w6', [340, 280], [340, 300]),
      W('w7', [340, 380], [340, 400], [80, 400], [80, 260]),
    ],
  },
  gate: chipTester({ type: 'gate', kind: 'and' }, [{ type: 'switch' }, { type: 'switch' }]),
  dff: chipTester({ type: 'dff' }, [{ type: 'switch' }, { type: 'button' }], true),
  timer: CLOCK,
  pin: ladder({ id: 'P1', type: 'pin', n: 9, value: 2.5 }, [
    { top: { id: 'R1', type: 'resistor', value: 330 } },
    { down: [{ id: 'L1', type: 'led', color: 'blue' }] },
  ]),
})
const FUZZ = clone0(CIR.amp)
FUZZ.parts.find((p) => p.id === 'R2').value = 1e5
function clone0(o) {
  return JSON.parse(JSON.stringify(o))
}

const mAof = (id) => (b) => amps(b.q[id].i)
/* line: one line for the drawer. does, marks, fails: short paragraphs. vals: [value, what for]. live: circuit and control */
const PARTS = txAll({
  battery: {
    line: 'Pushes current around the circuit.',
    does: 'A battery holds chemicals that push current out of the plus side and pull it back in at the minus side. The push is the voltage. The rest of the circuit sets how much current flows.',
    marks:
      'Look for the voltage, such as 9 V or 1.5 V, and for the plus and minus signs. On a 9 V battery the small round contact is plus and the bigger one is minus.',
    fails:
      'It slowly gets weaker. A flat battery can look fine until you connect something, so measure it while it is working. If you join plus and minus with a wire, it gets hot very fast.',
    vals: [
      ['1.5 V', 'AA and AAA cells'],
      ['3 V', 'Coin cells and small gadgets'],
      ['5 V', 'USB power'],
      ['9 V', 'The battery used in this course'],
    ],
    live: {
      doc: 'led',
      tip: 'Raise the voltage and watch the current rise.',
      controls: [{ part: 'B1', label: 'Battery voltage', unit: 'V', min: 0, max: 12, step: 0.5 }],
      reads: [['Current', 'L1']],
    },
  },
  resistor: {
    line: 'Limits how much current can flow.',
    does: 'A resistor makes it harder for current to flow, and turns some energy into heat. You use it to protect other parts, such as LEDs, and to set voltages. It works the same both ways round.',
    marks:
      'Coloured bands show the value. The first two bands are digits. The third says how many zeros to add. The gold band at the end means the real value is within 5 percent.',
    fails:
      'Too much power makes it brown or black, and then it often stops passing current at all. A normal small resistor can take 0.25 W.',
    vals: [
      ['220 Ω to 1 kΩ', 'In series with an LED'],
      ['10 kΩ', 'Holding an input at a steady level'],
      ['100 kΩ to 1 MΩ', 'Very small currents, such as in sensors'],
    ],
    live: {
      doc: 'led',
      tip: 'Add resistance and the LED gets dimmer.',
      controls: [{ part: 'R1', label: 'Resistor', unit: 'Ω', min: 47, max: 1e5, list: E12L() }],
      reads: [['Current', 'L1']],
    },
  },
  led: {
    line: 'Glows when current flows through it one way.',
    does: 'An LED is a diode that gives light. It needs a small current, usually 5 to 20 mA. It keeps about 2 V for itself, or about 3 V for blue and white. It always needs a resistor in series, because it does not limit its own current.',
    marks:
      'The long leg is plus (the anode). The short leg is minus (the cathode). The plastic rim is also flat on the minus side.',
    fails:
      'Too much current burns it out in seconds, often with a small pop and a bad smell. Put in the wrong way round it stays dark, but at low voltage it is not harmed.',
    vals: [
      ['2.0 V', 'Red'],
      ['2.1 to 2.2 V', 'Yellow and older green'],
      ['3.1 V', 'Blue and white'],
      ['20 mA', 'The most a normal 5 mm LED should get all day'],
    ],
    live: {
      doc: 'led',
      tip: 'Find the value where the LED gets 10 mA.',
      controls: [{ part: 'R1', label: 'Resistor', unit: 'Ω', min: 47, max: 1e4, list: E12L() }],
      reads: [['LED current', 'L1']],
    },
  },
  diode: {
    line: 'Lets current through one way only.',
    does: 'Current flows from the plain end to the striped end, and not back. It keeps about 0.7 V for itself. Use it to protect a circuit from a battery put in the wrong way, or to turn AC into DC.',
    marks:
      'The stripe marks the end where current comes out (the cathode). The type is printed in tiny letters, such as 1N4007 or 1N4148.',
    fails:
      'Too much current usually makes it a plain wire, so it lets current through both ways. Sometimes it breaks open instead. Test it with the diode setting on a multimeter.',
    vals: [
      ['1N4148', 'Small, fast signals, up to 0.2 A'],
      ['1N4007', 'Power, up to 1 A'],
      ['1N5819', 'Power with less voltage lost, up to 1 A'],
    ],
    live: {
      doc: 'smooth',
      tip: 'The source pushes both ways. After the diode, only one way is left.',
      controls: [{ part: 'V1', key: 'amp', label: 'Height of the wave', unit: 'V', min: 1, max: 10, step: 0.5 }],
      reads: [['Diode current', 'D1']],
    },
  },
  cap: {
    line: 'Stores a tiny charge and lets fast changes pass.',
    does: 'A ceramic capacitor stores a very small charge. Steady current cannot pass through it, but fast changes can. A common job is to sit next to a chip and keep its supply voltage steady. It works both ways round.',
    marks:
      'Three digits give the value in pF. The first two are digits and the third is how many zeros to add. So 104 is 100,000 pF, which is 100 nF.',
    fails: 'It can crack if the board bends. A cracked one can join its two legs together and cause a short circuit.',
    vals: [
      ['22 pF', 'Next to a crystal'],
      ['100 nF (104)', 'Next to every chip'],
      ['1 µF', 'Small supplies'],
    ],
    live: {
      doc: 'cap',
      speed: 0.001,
      tip: 'Raise the frequency and more current gets through.',
      controls: [{ part: 'V1', key: 'freq', label: 'Frequency', unit: 'Hz', min: 100, max: 2e4, list: E12L() }],
      reads: [['Current', 'C1']],
    },
  },
  ecap: {
    line: 'Stores much more charge. Has a plus and a minus side.',
    does: 'An electrolytic capacitor stores enough charge to smooth out bumps in a supply, or to keep an LED glowing for a moment. It has a plus side and a minus side, and it must go in the right way round.',
    marks:
      'The value and the highest voltage are printed on the can, such as 220 µF 16 V. The stripe with minus signs marks the minus leg. The long leg is plus.',
    fails:
      'It dries out with age, and heat makes this faster. A bulging top or brown liquid means it must be changed. Put in the wrong way round, it can burst.',
    vals: [
      ['10 µF', 'Between two parts of an audio circuit'],
      ['100 to 1000 µF', 'Smoothing a supply'],
      ['16 V or 25 V', 'Choose a voltage well above your battery'],
    ],
    live: {
      doc: 'fade',
      tip: 'Hold the button on the bench, then let go. The light fades as the capacitor empties.',
      controls: [
        {
          part: 'C1',
          label: 'Capacitor',
          unit: 'F',
          min: 1e-4,
          max: 1e-2,
          list: [1e-4, 2.2e-4, 4.7e-4, 1e-3, 2.2e-3, 4.7e-3, 1e-2],
        },
      ],
      reads: [['LED current', 'L1']],
    },
  },
  inductor: {
    line: 'A coil that resists quick changes in current.',
    does: 'An inductor is a coil of wire, often around a dark core. A steady current passes easily. When the current tries to change fast, the coil pushes back. You find it in power supplies and radio circuits.',
    marks:
      'Small ones have colour bands like a resistor, but the value is in µH. Bigger ones have a number: 101 means 100 µH.',
    fails:
      'Too much current makes it hot and can melt the thin wire. Then no current passes. When you switch one off quickly, it can make a voltage spike that harms other parts.',
    vals: [
      ['10 to 100 µH', 'Switching supplies'],
      ['1 mH and more', 'Filters for sound'],
    ],
    live: {
      doc: 'coil',
      speed: 0.001,
      tip: 'Raise the frequency and less current gets through. This is the opposite of a capacitor.',
      controls: [{ part: 'V1', key: 'freq', label: 'Frequency', unit: 'Hz', min: 100, max: 2e4, list: E12L() }],
      reads: [['Current', 'L1']],
    },
  },
  button: {
    line: 'Joins the path only while you press it.',
    does: 'A push button closes the circuit while your finger is on it. When you let go, a small spring opens it again.',
    marks:
      'The common square type has four legs, but they are joined in two pairs. The two legs on the same long side are already joined inside. Use two legs from opposite corners to be sure.',
    fails:
      'Dirt makes it miss some presses. One press can also count as several, because the metal bounces. Chips need a small trick to ignore that.',
    vals: [['12 V, 50 mA', 'A normal small button. Do not switch a motor with it.']],
    live: { doc: 'btn', tip: 'Press the button on the bench and keep it down.', reads: [['LED current', 'L1']] },
  },
  switch: {
    line: 'Joins or breaks the path, and stays there.',
    does: 'A slide switch stays where you put it. In one position current can flow, and in the other it cannot. Most have three legs, so you can also choose between two paths.',
    marks: 'The middle leg is shared. Slide towards one end and the middle joins the leg at that end.',
    fails: 'The contacts wear out or get dirty. Then the light flickers when you touch the switch.',
    vals: [['0.3 A', 'A normal small slide switch']],
    live: { doc: 'sw', tip: 'Click the switch on the bench.', power: 'S1', reads: [['LED current', 'L1']] },
  },
  pot: {
    line: 'A resistor you can change by turning a knob.',
    does: 'A potentiometer is a resistor with a third leg that slides along it. Turn the knob to choose the point. Use it for volume, brightness or tuning. Use the two outer legs and the middle one to get any voltage in between.',
    marks:
      'The number is the full resistance: 10K means 10 kΩ, and 103 means the same. A letter A means it is made for sound volume, and B means it changes evenly.',
    fails:
      'Dust makes a crackling sound when you turn it. Turning it to zero with an LED and no resistor burns out the LED, and sometimes the potentiometer too.',
    vals: [
      ['10 kΩ', 'Most uses'],
      ['100 kΩ, type A', 'Volume in audio circuits'],
    ],
    live: {
      doc: 'dim',
      tip: 'Turn the knob. The fixed resistor keeps the LED safe.',
      controls: [{ part: 'P1', key: 'pos', label: 'Knob position', unit: '', min: 0, max: 1, step: 0.01 }],
      reads: [['LED current', 'L1']],
    },
  },
  ldr: {
    line: 'Its resistance drops when light falls on it.',
    does: 'A light sensor is a resistor that reacts to light. In the dark it has a high resistance, and in bright light a low one. With a normal resistor it makes a voltage that follows the light.',
    marks: 'There is usually no print. You know it by the wavy line on its face. It works both ways round.',
    fails:
      'It rarely fails, but it is slow. It needs part of a second to notice a change. Water on the legs gives wrong values.',
    vals: [
      ['About 1 kΩ', 'Bright room or sun'],
      ['About 10 kΩ', 'Evening light'],
      ['100 kΩ and more', 'Dark'],
    ],
    live: {
      doc: 'night',
      tip: 'More resistance means a darker room. The transistor turns the light on.',
      controls: [{ part: 'S1', label: 'Sensor resistance', unit: 'Ω', min: 1e3, max: 4.7e5, list: E12L() }],
      reads: [['LED current', 'L1']],
    },
  },
  npn: {
    line: 'A small current switches a bigger one.',
    does: 'Send a tiny current into the base, and a current up to about 200 times bigger can flow from collector to emitter. Use it as a switch or as an amplifier. The base always needs its own resistor.',
    marks:
      'The type is printed on the flat side, such as 2N3904 or BC547. The order of the legs is not the same for each type, so check the data sheet.',
    fails:
      'Too much current or heat breaks it, and you cannot see it from outside. After that it is often always on or always off. Test it with the diode setting on a multimeter.',
    vals: [
      ['2N3904', 'Small jobs, up to 0.2 A'],
      ['BC547', 'Small jobs, up to 0.1 A'],
      ['1 kΩ to 10 kΩ', 'A good base resistor for switching'],
    ],
    live: {
      doc: 'npn',
      tip: 'Compare the two currents. The small base current controls the LED current.',
      power: 'S1',
      reads: [
        ['LED current', 'L1'],
        ['Base current', 'R1'],
      ],
    },
  },
  mosfet: {
    line: 'A voltage switches a big current.',
    does: 'A MOSFET works like a transistor switch, but its control leg (the gate) needs only voltage and almost no current. It wastes very little power, so it is good for motors and LED strips.',
    marks:
      'The type is printed on the front, such as IRLZ44N. An L in the name often means it works from the 5 V of a small computer. Check the data sheet.',
    fails:
      'A spark from your finger can break the gate. Touch something metal and grounded before you pick it up. A broken one is often always on.',
    vals: [
      ['IRLZ44N', 'Big loads, works from 5 V'],
      ['2N7000', 'Small loads, up to 0.2 A'],
      ['100 kΩ', 'From gate to ground, so it stays off at the start'],
    ],
    live: {
      doc: 'mos',
      tip: 'Turn the knob to raise the gate voltage. Near 2 V the LED comes on.',
      controls: [{ part: 'P1', key: 'pos', label: 'Knob position', unit: '', min: 0, max: 1, step: 0.01, flip: true }],
      reads: [['LED current', 'L1']],
    },
  },
  pnp: {
    line: 'Switches the plus side of a load.',
    does: 'A PNP is the mirror image of an NPN. It sits between plus and the load. Pull its base down towards ground through a resistor, and current flows from emitter to collector. Leave the base at the plus voltage, and it is off.',
    marks:
      'The type is printed on the flat side, such as 2N3906 or BC557. In the drawing the arrow points in, towards the base. The order of the legs is not the same for each type, so check the data sheet.',
    fails:
      'It fails like an NPN: too much current or heat, and then it is always on or always off. If it never turns off, check that the base really gets up to the plus voltage.',
    vals: [
      ['2N3906', 'Small jobs, up to 0.2 A'],
      ['BC557', 'Small jobs, up to 0.1 A'],
      ['1 kΩ to 10 kΩ', 'A good base resistor for switching'],
    ],
    live: {
      doc: 'pnp',
      tip: 'The switch pulls the base down, and the light comes on.',
      power: 'S1',
      reads: [
        ['LED current', 'L1'],
        ['Base current', 'R1'],
      ],
    },
  },
  zener: {
    line: 'Holds a steady voltage.',
    does: 'A Zener diode works like a normal diode in one direction. In the other direction it blocks until its own voltage is reached, and then it lets current through and holds that voltage. You use it in that direction, always with a resistor before it.',
    marks:
      'The dark stripe is the cathode, and here it goes to plus. The voltage is in the name: 1N4733A is 5.1 V, and BZX55C5V1 has 5V1 in it, which also means 5.1 V.',
    fails:
      'Too much heat usually makes it a plain wire, so the output falls to 0 V. That happens when the resistor before it is too small.',
    vals: [
      ['3.3 V', 'Limiting a signal for a 3.3 V chip'],
      ['5.1 V', 'A simple steady voltage'],
      ['0.5 W', 'What a normal small one can take'],
    ],
    live: {
      doc: 'zener',
      tip: 'Change the battery from 7 V to 12 V and press Show voltage. The top of the Zener diode hardly moves.',
      controls: [{ part: 'B1', label: 'Battery voltage', unit: 'V', min: 0, max: 12, step: 0.5 }],
      reads: [
        ['Zener current', 'D1'],
        ['Load current', 'R2'],
      ],
    },
  },
  gate: {
    line: 'Gives 1 or 0, depending on two inputs.',
    does: 'A logic gate gives a high or a low voltage, depending on its inputs. AND needs both inputs high. OR needs one or both. NAND and NOR give the opposite. XOR needs exactly one input high.',
    marks:
      'The number on the chip tells the kind: 74HC08 is AND, 74HC32 is OR, 74HC00 is NAND, 74HC02 is NOR and 74HC86 is XOR. One chip holds four gates.',
    fails:
      'An input that is not connected can read as 1 or 0 at random. Tie every unused input to plus or to ground. More than 7 V destroys the 74HC types.',
    vals: [
      ['2 V to 6 V', 'Supply for the 74HC types'],
      ['About 5 mA', 'A good output current. 25 mA is the limit'],
      ['10 kΩ', 'From an input to ground, when a switch drives it'],
    ],
    live: {
      doc: 'gate',
      tip: 'Click the two switches on the bench. The LED only lights when both are on.',
      reads: [['LED current', 'L1']],
    },
  },
  dff: {
    line: 'Remembers one bit.',
    does: 'A flip-flop reads its data input only when the clock input goes from low to high. It keeps that value on its output Q until the next clock. The second output is always the opposite.',
    marks:
      'The common type is 74HC74, with two flip-flops in one chip. The small triangle in the drawing marks the clock input. The real chip also has set and clear legs, which you tie to plus when you do not use them.',
    fails:
      'A button on the clock input can count several times, because the metal bounces. Loose inputs give random results.',
    vals: [
      ['74HC74', 'Two of them in one chip'],
      ['2 V to 6 V', 'Supply for the 74HC types'],
    ],
    live: {
      doc: 'dff',
      tip: 'Set the upper switch, then press the button. The outputs change only when you press.',
      reads: [
        ['Red LED (Q)', 'L1'],
        ['Green LED (not Q)', 'L2'],
      ],
    },
  },
  timer: {
    line: 'Makes a steady blink or a tone.',
    does: 'A 555 watches the voltage of a capacitor. Below one third of the supply it turns its output on. Above two thirds it turns the output off and empties the capacitor. This repeats, and the resistors and the capacitor set the speed.',
    marks:
      'NE555 is the classic type. Names such as TLC555 or LMC555 are newer ones that use less power and also run from 3 V. The dot marks leg 1.',
    fails:
      'If it does not blink, check that the reset leg (4) goes to plus. The classic type pulls short bursts of current, so put a 100 nF capacitor next to it.',
    vals: [
      ['4.5 V to 16 V', 'Supply for the classic NE555'],
      ['200 mA', 'The most its output can handle'],
      ['1 kΩ to 1 MΩ', 'Good resistor values for the timing'],
    ],
    live: {
      doc: 'timer',
      tip: 'Make R2 smaller and it blinks faster.',
      controls: [{ part: 'R2', label: 'R2, sets the speed', unit: 'Ω', min: 1e4, max: 2.2e5, list: E12L() }],
      reads: [['LED current', 'L1']],
    },
  },
  pin: {
    line: 'A leg of a small computer that your program controls.',
    does: 'As an output, a pin gives 5 V or 0 V. It can also switch between them about 500 times each second, and then an LED looks dimmer. As an input, it only measures the voltage and takes almost no current.',
    marks:
      'On an Arduino Uno the digital pins are 0 to 13, and the analog inputs are A0 to A5. A small wave ~ next to a number means the pin can dim.',
    fails:
      'Too much current damages the pin for good. So does a voltage above its supply. Many boards, such as the ESP32, use 3.3 V and not 5 V.',
    vals: [
      ['20 mA', 'The most you should take from one Arduino Uno pin'],
      ['5 V', 'Arduino Uno'],
      ['3.3 V', 'ESP32 and most newer boards'],
    ],
    live: {
      doc: 'pin',
      tip: 'Lower the average voltage. The pulses get shorter and the LED gets dimmer.',
      controls: [{ part: 'P1', label: 'Average voltage', unit: 'V', min: 0, max: 5, step: 0.1 }],
      reads: [['LED current', 'L1']],
    },
  },
  opamp: {
    line: 'Makes the difference between two voltages much bigger.',
    does: 'An op amp has two inputs and one output. It moves its output until both inputs are at the same voltage. With two resistors you decide how many times bigger the signal gets. It needs its own supply.',
    marks:
      'The name is printed on top, such as TL071 or LM358. A half circle or a dot marks the end with leg 1. Count the legs from there, against the clock.',
    fails:
      'A supply connected the wrong way round destroys it quickly. If the output is stuck near the supply voltage, check first that a feedback resistor is not missing.',
    vals: [
      ['TL071', 'Audio'],
      ['LM358', 'Runs well from one battery'],
      ['NE5532', 'Drives headphones'],
    ],
    live: {
      doc: 'amp',
      speed: 0.01,
      tip: 'The gain is 1 plus R2 divided by R1. With 9 kΩ and 1 kΩ that is 10.',
      controls: [
        {
          part: 'R2',
          label: 'R2, sets the gain',
          unit: 'Ω',
          min: 1e3,
          max: 47e3,
          list: [1000, 2200, 4700, 9000, 15000, 22000, 47000],
        },
      ],
      reads: [['Load current', 'R3']],
    },
  },
  source: {
    line: 'Makes a voltage that goes up and down.',
    does: 'A signal source gives you a wave to test with. You choose the shape, the height and how often it repeats. On your real desk this can be a signal generator, or the headphone output of an old phone at low volume.',
    marks: 'The red socket is the signal and the black socket is the return. Read the frequency in Hz on the screen.',
    fails: 'If you see nothing, check the cable first and then the height setting. Do not push a voltage back into it.',
    vals: [
      ['1 kHz', 'A clear test tone'],
      ['20 Hz to 20 kHz', 'What people can hear'],
    ],
    live: {
      doc: 'smooth',
      tip: 'Change how high the wave goes.',
      controls: [{ part: 'V1', key: 'amp', label: 'Height of the wave', unit: 'V', min: 1, max: 10, step: 0.5 }],
      reads: [['Source current', 'V1']],
    },
  },
  ground: {
    line: 'The point we call 0 V.',
    does: 'Ground is the point that you choose as 0 V. All other voltages are measured from there. In most battery circuits it is the minus side of the battery.',
    marks:
      'Look for GND, 0 V, a minus sign or a black wire. In a drawing, all ground symbols are the same point, even with no line between them.',
    fails:
      'Two circuits that work together need the same ground. If you do not join them, they do not work and the readings are wrong.',
    vals: [['0 V', 'Always']],
    live: { doc: 'smooth', tip: 'Press Show voltage. The black wire is 0 V.', reads: [['Current', 'R1']] },
  },
})
function E12L() {
  const o = []
  for (let d = 0; d < 6; d++) for (const e of [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]) o.push(e * 10 ** d)
  return o
}

/* Projects */
const PROJECTS = txAll({
  night: {
    name: 'Night light',
    line: 'A small lamp that turns itself on when the room gets dark.',
    diff: 1,
    time: '1 hour',
    cost: 'Low',
    need: [placeOf('voltage-divider'), placeOf('npn-switch')],
    how: 'The light sensor and a resistor share the battery voltage. In the dark, the sensor has more resistance and gets more of that voltage. At about 0.7 V the transistor switches the LED on.',
    doc: 'night',
    tip: 'Slide to make the room darker.',
    controls: [{ part: 'S1', label: 'Sensor (more is darker)', unit: 'Ω', min: 1e3, max: 4.7e5, list: E12L() }],
    reads: [['LED current', 'L1']],
    parts: [
      ['ldr', {}, 'Light sensor (LDR)'],
      ['npn', {}, 'NPN transistor, 2N3904'],
      ['resistor', { value: 1e5 }, '100 kΩ resistor'],
      ['resistor', { value: 330 }, '330 Ω resistor'],
      ['led', { color: 'yellow' }, 'Yellow or warm white LED'],
      ['battery', {}, '9 V battery and clip'],
      ['switch', {}, 'Slide switch, to save the battery'],
    ],
    steps: [
      'Build the circuit on a breadboard. Leave the battery out for now.',
      'Check the transistor legs with its data sheet.',
      'Connect the battery. Cover the sensor with your hand. The LED should come on.',
      'If it comes on too early, while the room is still light, use a bigger resistor than 100 kΩ. If it comes on too late, use a smaller one.',
      'Put the sensor where the light of the LED does not reach it. If not, the lamp will flicker.',
      'Move the parts to a small box and close it.',
    ],
  },
  plant: {
    name: 'Plant water sensor',
    line: 'A green light says the soil is wet enough.',
    diff: 1,
    time: '1 to 2 hours',
    cost: 'Low',
    need: [placeOf('voltage-divider'), placeOf('npn-switch')],
    how: 'Wet soil lets a little current pass between two metal pins. That current feeds the transistor, and the LED glows. When the soil dries, its resistance rises and the light goes out. A 10 kΩ resistor protects the transistor if the pins touch.',
    doc: 'plant',
    tip: 'Slide to let the soil dry out.',
    controls: [{ part: 'S1', label: 'Soil (more is drier)', unit: 'Ω', min: 1e3, max: 1e6, list: E12L() }],
    reads: [['LED current', 'L1']],
    parts: [
      ['npn', {}, 'NPN transistor, 2N3904'],
      ['resistor', { value: 2.2e4 }, '22 kΩ resistor'],
      ['resistor', { value: 1e4 }, '10 kΩ resistor, for the base'],
      ['resistor', { value: 330 }, '330 Ω resistor'],
      ['led', { color: 'green' }, 'Green LED'],
      ['button', {}, 'Push button'],
      ['battery', {}, '9 V battery and clip'],
    ],
    steps: [
      'Take two steel nails or a ready-made soil probe.',
      'Build the circuit. The two pins go where the soil resistor is in the drawing. Do not leave out the 10 kΩ resistor at the base.',
      'Put the pins in wet soil, about 3 cm apart. The LED should glow.',
      'Let the soil dry for some days and see when the light goes out.',
      'Change the 22 kΩ resistor to move that point.',
      'Add the push button, so current flows only when you test. This keeps the pins from rusting.',
    ],
  },
  phones: {
    name: 'Headphone amplifier',
    line: 'Makes a quiet signal loud enough for headphones.',
    diff: 2,
    time: '4 hours',
    cost: 'Medium',
    need: [placeOf('frequency'), placeOf('op-amp-rules'), placeOf('gain')],
    how: 'An op amp makes the signal bigger. Two resistors decide how much. The supply sets the highest voltage it can reach.',
    doc: 'amp',
    speed: 0.01,
    tip: 'A bigger R2 gives more gain.',
    controls: [
      {
        part: 'R2',
        label: 'R2, sets the gain',
        unit: 'Ω',
        min: 1e3,
        max: 47e3,
        list: [1000, 2200, 4700, 9000, 15000, 22000, 47000],
      },
    ],
    reads: [['Load current', 'R3']],
    parts: [
      ['opamp', {}, 'NE5532 op amp (two in one chip)'],
      ['resistor', { value: 1000 }, '1 kΩ resistor, 2 pieces'],
      ['resistor', { value: 2200 }, '2.2 kΩ resistor, 2 pieces'],
      ['cap', {}, '100 nF capacitor, 2 pieces'],
      ['ecap', { value: 2.2e-4 }, '220 µF capacitor, 2 pieces'],
      ['pot', {}, '10 kΩ volume knob, two channels'],
      ['battery', {}, '9 V battery, 2 pieces'],
    ],
    steps: [
      'Build one channel first and test it with a 1 kHz tone.',
      'Put a 100 nF capacitor right next to the supply legs of the chip.',
      'Measure the output with no signal. It must be close to 0 V before you connect anything.',
      'Build the second channel in the same way.',
      'Turn the volume fully down. Then plug in cheap headphones and turn it up slowly.',
      'Keep the wires short and put it in a metal box to keep out hum.',
    ],
  },
  fuzz: {
    name: 'Fuzz pedal',
    line: 'Turns a clean guitar into a thick, buzzing sound.',
    diff: 2,
    time: '1 weekend',
    cost: 'Medium',
    need: [placeOf('npn-switch'), placeOf('filters'), placeOf('gain')],
    how: 'The gain is so high that the output hits its limits. The top and the bottom of the wave are cut flat. Your ear hears that as fuzz.',
    doc: 'fuzz',
    speed: 0.01,
    tip: 'Raise the input until the wave is cut flat. The load current stops growing.',
    controls: [{ part: 'V1', key: 'amp', label: 'How hard you play', unit: 'V', min: 0.01, max: 0.5, step: 0.01 }],
    reads: [['Load current', 'R3']],
    parts: [
      ['opamp', {}, 'TL071 op amp'],
      ['diode', {}, '1N4148 diode, 2 pieces'],
      ['resistor', { value: 1e5 }, '100 kΩ resistor'],
      ['resistor', { value: 1000 }, '1 kΩ resistor, 2 pieces'],
      ['ecap', {}, '10 µF capacitor, 2 pieces'],
      ['pot', { value: 1e5 }, '100 kΩ knob, 2 pieces: fuzz and volume'],
      ['battery', {}, '9 V battery and clip'],
    ],
    steps: [
      'Build it on a breadboard and test it with a small amplifier at low volume.',
      'Try other diodes. An LED in place of each one gives a softer sound.',
      'When you like the sound, draw the final schematic.',
      'Solder it on strip board.',
      'Drill the metal box for two sockets, two knobs and one foot switch.',
      'Join the metal box to ground. This keeps out hum.',
    ],
  },
  lamp: {
    name: 'USB battery lamp board',
    line: 'A small lamp on your own circuit board, charged by USB.',
    diff: 3,
    time: '2 weekends',
    cost: 'High',
    need: [placeOf('power-and-heat'), placeOf('switching-regulators'), placeOf('lithium')],
    how: 'Each LED has its own resistor, so all of them get the same current. A ready-made charger module fills the cell from USB. The LEDs run from the cell, not from USB.',
    doc: 'lamp',
    tip: 'Change one resistor. Only that LED changes. Then lower the cell voltage. The light gets dimmer as the cell gets empty.',
    power: 'S1',
    controls: [
      { part: 'B1', label: 'Cell voltage (4.2 full, 3.0 empty)', unit: 'V', min: 3, max: 4.2, step: 0.1 },
      { part: 'R1', label: 'Resistor for the first LED', unit: 'Ω', min: 47, max: 1e4, list: E12L() },
    ],
    reads: [
      ['First LED', 'L1'],
      ['Second LED', 'L2'],
    ],
    parts: [
      ['led', { color: 'white' }, 'White LED, 6 pieces'],
      ['resistor', { value: 68 }, '68 Ω resistor, 6 pieces'],
      ['mosfet', {}, 'Small MOSFET'],
      ['cap', {}, '100 nF capacitor, 3 pieces'],
      ['switch', {}, 'Slide switch'],
      ['battery', { value: 3.7 }, 'Lithium cell with a built-in protection board'],
      [null, {}, 'Lithium charger module with battery protection, for one 3.7 V cell, with a USB socket on it'],
    ],
    steps: [
      'Test the LED part on a breadboard with a bench supply set to 3.7 V, or with three rechargeable AA cells (3.6 V). Do not use 5 V from USB. That is too much for these resistors.',
      'Check that the charging current of the module fits your cell. A common limit is half of the capacity: 500 mA for a 1000 mAh cell.',
      'Draw the schematic on your computer. USB goes only into the charger module. The cell goes only to the battery pads of the module (B+ and B-). The LEDs get their power only from its output pads (OUT+ and OUT-).',
      'Place the parts. Put the charger module on the edge, so that you can reach its USB socket.',
      'Draw the copper lines. Make the supply lines wide.',
      'Print the board on paper, full size, and lay your real parts on it. Then order it. The board often takes one or two weeks to arrive.',
      'Solder the smallest parts first. Check for short circuits. Do the first test with a bench supply set to 3.7 V and a current limit of 100 mA, not with the cell.',
      'Connect the cell last, only to B+ and B-. Check plus and minus twice before you do it.',
    ],
    careful:
      'Never connect USB 5 V straight to the cell. It can catch fire. Only charge it through the charger module. Only use a lithium cell with a protection board. Never solder on the cell itself, and never charge it while you sleep.',
  },
})

export {
  GLOSSARY,
  MODULES,
  TRACKS,
  STATE,
  MODKEY,
  CORE,
  moduleName,
  placeOf,
  OHM,
  W,
  EXAMPLES,
  GROUPS,
  CIR,
  FUZZ,
  mAof,
  PARTS,
  E12L,
  PROJECTS,
}

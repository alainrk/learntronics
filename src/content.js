import { COURSE } from './curriculum.js'
import { amps } from './board.js'

/* All words and data shown in the app */
const GLOSSARY = [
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
  ['Diode', 'A one-way street for current.'],
  ['Direct current', 'Current that always flows the same way, like from a battery. Short name: DC.'],
  ['Electrolytic capacitor', 'A capacitor that stores a lot, but must be put in the right way round.'],
  ['Farad', 'The unit for how much a capacitor stores. Short sign: F. Most parts are in µF, nF or pF.'],
  ['Frequency', 'How many times a signal repeats each second. Measured in hertz (Hz).'],
  ['Gain', 'How many times bigger the output of an amplifier is than its input.'],
  ['Ground', 'The point in a circuit that we call 0 V. All other voltages are measured from it.'],
  ['Henry', 'The unit for how strong an inductor is. Short sign: H.'],
  ['Inductor', 'A coil of wire that does not like current to change quickly.'],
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
  ['Voltage', 'How hard electricity is pushed between two points. Measured in volts (V).'],
  ['Voltage divider', 'Two resistors in series that make a smaller voltage from a bigger one.'],
  ['Watt', 'The unit for power. Short sign: W.'],
]
/* Course data in the shape the pages use. The source is curriculum.js. */
const CORE = COURSE.filter((m) => m.kind === 'core'),
  SIDE = COURSE.filter((m) => m.kind === 'track')
/* [name, about, lesson titles] */
const MODULES = CORE.map((m) => [m.title, m.about, m.lessons.map((l) => l.title)])
/* [name, about, wire colour, lesson titles, project] */
const TRACKS = SIDE.map((m) => [m.title, m.about, m.wire, m.lessons.map((l) => l.title), m.projectPage])
const STATE = { done: 'Done', now: 'In progress', todo: 'Not started', soon: 'Being written' }
/* Module and lesson number (from 1) to slug, and back */
const MODKEY = (m, l) => CORE[m - 1].lessons[l - 1].slug
const placeOf = (slug) => {
  for (let m = 1; m <= CORE.length; m++) {
    const l = CORE[m - 1].lessons.findIndex((x) => x.slug === slug)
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
const W = (id, ...p) => ({ id, p })
const EXAMPLES = {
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
    note: 'Something here would burn. Can you fix it?',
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
}
const GROUPS = [
  ['Power', ['battery', 'source', 'ground']],
  ['Light and one-way', ['led', 'diode']],
  ['Everyday parts', ['resistor', 'pot', 'ldr', 'cap', 'ecap', 'inductor']],
  ['Switches', ['button', 'switch']],
  ['Transistors and chips', ['npn', 'mosfet', 'opamp']],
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
const SENSE = (top, bot, led) => ({
  parts: [
    { id: 'B1', type: 'battery', value: 9, x: 80, y: 220, rot: 90 },
    { ...top, x: 200, y: 140, rot: 90 },
    { ...bot, x: 200, y: 300, rot: 90 },
    { id: 'Q1', type: 'npn', x: 320, y: 220 },
    { id: 'L1', type: 'led', color: led, x: 340, y: 140, rot: 90 },
    { id: 'R2', type: 'resistor', value: 330, x: 280, y: 60 },
  ],
  wires: [
    W('w1', [80, 180], [80, 60], [240, 60]),
    W('w2', [200, 60], [200, 100]),
    W('w3', [320, 60], [340, 60], [340, 100]),
    W('w4', [200, 180], [200, 260]),
    W('w5', [200, 220], [280, 220]),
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
  plant: SENSE({ id: 'S1', type: 'resistor', value: 2.2e4 }, { id: 'R1', type: 'resistor', value: 2.2e4 }, 'green'),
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
      { id: 'B1', type: 'battery', value: 5, x: 80, y: 200, rot: 90 },
      { id: 'S1', type: 'switch', on: true, x: 160, y: 80 },
      { id: 'R1', type: 'resistor', value: 100, x: 280, y: 140 },
      { id: 'L1', type: 'led', color: 'white', x: 360, y: 200, rot: 90 },
      { id: 'R2', type: 'resistor', value: 100, x: 400, y: 80 },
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
const FUZZ = clone0(CIR.amp)
FUZZ.parts.find((p) => p.id === 'R2').value = 1e5
function clone0(o) {
  return JSON.parse(JSON.stringify(o))
}

const mAof = (id) => (b) => amps(b.q[id].i)
/* line: one line for the drawer. does, marks, fails: short paragraphs. vals: [value, what for]. live: circuit and control */
const PARTS = {
  battery: {
    line: 'Pushes current around the circuit.',
    does: 'A battery holds chemicals that push current out of the plus side and pull it back in at the minus side. The push is the voltage. A battery does not decide how much current flows. The rest of the circuit decides that.',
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
    does: 'A diode is a one-way street. Current flows from the plain end to the striped end, and not back. It keeps about 0.7 V for itself. Use it to protect a circuit from a battery put in the wrong way, or to turn AC into DC.',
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
    does: 'A ceramic capacitor stores a very small charge. Steady current cannot pass through it, but fast changes can. A common job is to sit next to a chip and keep its supply calm. It works both ways round.',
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
      'Too much current or heat kills it without a sign. After that it is often always on or always off. Test it with the diode setting on a multimeter.',
    vals: [
      ['2N3904', 'Small jobs, up to 0.2 A'],
      ['BC547', 'Small jobs, up to 0.1 A'],
      ['1 kΩ to 10 kΩ', 'A good base resistor for switching'],
    ],
    live: {
      doc: 'npn',
      tip: 'Compare the two currents. The small one controls the big one.',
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
  opamp: {
    line: 'Makes the difference between two voltages much bigger.',
    does: 'An op amp has two inputs and one output. It moves its output until both inputs are at the same voltage. With two resistors you decide how many times bigger the signal gets. It needs its own supply.',
    marks:
      'The name is printed on top, such as TL071 or LM358. A half circle or a dot marks the end with leg 1. Count the legs from there, against the clock.',
    fails:
      'A supply connected the wrong way round kills it quickly. If the output is stuck near the supply voltage, check first that a feedback resistor is not missing.',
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
    does: 'Ground is not a part you buy. It is the point that you choose as 0 V. All other voltages are measured from there. In most battery circuits it is the minus side of the battery.',
    marks:
      'Look for GND, 0 V, a minus sign or a black wire. In a drawing, all ground symbols are the same point, even with no line between them.',
    fails: 'Two circuits that work together need the same ground. If you forget to join them, nothing makes sense.',
    vals: [['0 V', 'Always']],
    live: { doc: 'smooth', tip: 'Press Show voltage. The black wire is 0 V.', reads: [['Current', 'R1']] },
  },
}
function E12L() {
  const o = []
  for (let d = 0; d < 6; d++) for (const e of [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]) o.push(e * 10 ** d)
  return o
}

/* Projects */
const PROJECTS = {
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
      'If it comes on too early, use a smaller resistor than 100 kΩ. If it comes on too late, use a bigger one.',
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
    how: 'Wet soil lets a little current pass between two metal pins. That current feeds the transistor, and the LED glows. When the soil dries, its resistance rises and the light goes out.',
    doc: 'plant',
    tip: 'Slide to let the soil dry out.',
    controls: [{ part: 'S1', label: 'Soil (more is drier)', unit: 'Ω', min: 1e3, max: 1e6, list: E12L() }],
    reads: [['LED current', 'L1']],
    parts: [
      ['npn', {}, 'NPN transistor, 2N3904'],
      ['resistor', { value: 2.2e4 }, '22 kΩ resistor'],
      ['resistor', { value: 330 }, '330 Ω resistor'],
      ['led', { color: 'green' }, 'Green LED'],
      ['button', {}, 'Push button'],
      ['battery', {}, '9 V battery and clip'],
    ],
    steps: [
      'Take two steel nails or a ready-made soil probe.',
      'Build the circuit. The two pins go where the soil resistor is in the drawing.',
      'Put the pins in wet soil, about 3 cm apart. The LED should glow.',
      'Let the soil dry for some days and see when the light goes out.',
      'Change the 22 kΩ resistor to move that point.',
      'Add the push button, so current flows only when you test. This keeps the pins from rusting.',
    ],
  },
  phones: {
    name: 'Headphone amplifier',
    line: 'Makes a quiet signal loud and clean enough for headphones.',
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
      'When you like the sound, draw your own final schematic.',
      'Solder it on strip board.',
      'Drill the metal box for two sockets, two knobs and one foot switch.',
      'Join the metal box to ground. This keeps out hum.',
    ],
  },
  lamp: {
    name: 'USB battery lamp board',
    line: 'Your first own circuit board: a small lamp you charge by USB.',
    diff: 3,
    time: '2 weekends',
    cost: 'High',
    need: [placeOf('power-and-heat'), placeOf('switching-regulators'), placeOf('lithium')],
    how: 'Each LED has its own resistor, so all of them get the same current. A ready-made charging chip looks after the battery.',
    doc: 'lamp',
    tip: 'Change one resistor. Only that LED changes.',
    power: 'S1',
    controls: [{ part: 'R1', label: 'Resistor for the first LED', unit: 'Ω', min: 47, max: 1e4, list: E12L() }],
    reads: [
      ['First LED', 'L1'],
      ['Second LED', 'L2'],
    ],
    parts: [
      ['led', { color: 'white' }, 'White LED, 6 pieces'],
      ['resistor', { value: 100 }, '100 Ω resistor, 6 pieces'],
      ['mosfet', {}, 'Small MOSFET'],
      ['cap', {}, '100 nF capacitor, 3 pieces'],
      ['switch', {}, 'Slide switch'],
      ['battery', { value: 3.7 }, 'Lithium cell with a built-in protection board'],
    ],
    steps: [
      'Test the LED part on a breadboard with 5 V from USB.',
      'Draw the schematic on your computer.',
      'Place the parts. Put the USB socket on the edge.',
      'Draw the copper lines. Make the supply lines wide.',
      'Print the board on paper, full size, and lay your real parts on it. Then order it. The board often takes one or two weeks to arrive.',
      'Solder the smallest parts first. Check for short circuits before you connect the battery.',
    ],
    careful:
      'Only use a lithium cell with a protection board. Never solder on the cell itself, and never charge it while you sleep.',
  },
}

export {
  GLOSSARY,
  MODULES,
  TRACKS,
  STATE,
  MODKEY,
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

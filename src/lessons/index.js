import { volts } from '../board.js'
import core1, { currentSum } from './core-1.js'
import core2 from './core-2.js'
import digital from './digital.js'
import gadgets from './gadgets.js'
import sound from './sound.js'
import repair from './repair.js'
import pcb from './pcb.js'

/**
 * Lessons by slug. Each one is a list of blocks, and the first key says what kind it is.
 * lesson.js has one function per kind.
 *
 * In text: {word} or {word|shown text} opens the glossary, `9 V` is a value, **x** is strong.
 */
const MAINS_RULE = 'Never open anything that plugs into the wall while you follow this course.'

export const LESSONS = {
  'stay-safe': {
    minutes: 4,
    blocks: [
      {
        p: 'Electronics is a safe hobby when you follow a few rules. This course uses small batteries and USB power. They push far too weakly to hurt you through dry skin.',
      },
      {
        p: 'The simulator is safer still. Nothing in it can burn or break for real, so make every mistake you like there.',
      },
      {
        careful:
          'Never open or connect anything that plugs into the wall. {Mains} electricity can kill you. Some devices, such as microwave ovens, old TVs and power supplies, stay dangerous even after you unplug them.',
      },
      { h: 'The rules' },
      {
        steps: [
          '**Low voltage only.** Use batteries, or a `5 V` USB supply from a brand you trust.',
          '**Never join plus straight to minus.** This is called a {short circuit}. The wire and the battery can get hot enough to burn you.',
          '**Disconnect the power before you change anything.** This protects you and the parts.',
          '**If something is hot, smells or smokes,** disconnect it if you can do so safely, and stay back until it is cool.',
          '**Treat lithium batteries with respect.** Do not bend, pierce or short them, and only charge them with a charger made for them. If one swells, stop using it.',
        ],
      },
      { key: 'Batteries and USB: yes. Wall sockets: never.' },
      {
        check: 'Your phone charger stopped working. Is it a good first repair project?',
        answers: [
          [
            'Yes, if I unplug it first.',
            'Not quite. Parts inside can hold a dangerous charge for a while, and a bad repair can put mains voltage on the phone.',
          ],
          [
            'No, it works on mains power.',
            'Right. Recycle it and buy a good one. Start with things that run on batteries.',
            true,
          ],
          ['Yes, 5 V is safe.', 'Not quite. The 5 V side is safe, but the other side is connected to the wall.'],
        ],
      },
    ],
  },

  'the-loop': {
    minutes: 6,
    blocks: [
      { p: 'Turn the switch on and watch what happens.' },
      { live: 'loop', reads: [{ label: 'Current', show: 'amps', part: 'D', lead: 1 }] },
      {
        p: 'The light comes on, and the dots start to move everywhere at once. Turn the switch off and everything stops, also in the wires far from the switch.',
      },
      { h: 'Why it all stops' },
      {
        p: 'Electricity does not run out of the {battery} like water from a tap. It goes **around**: out of one side of the battery, through every part, and back into the other side. A closed path like this is called a {circuit}.',
      },
      { p: 'Think of a bicycle chain. It moves only as a whole. Cut one link and all of it stops.' },
      {
        list: [
          'A {closed} switch completes the path, so current flows. This is "on".',
          'An {open} switch leaves a gap, so nothing flows. This is "off".',
        ],
      },
      {
        p: 'The small striped part in this loop is a {resistor}. It protects the light. You will see how in two lessons.',
      },
      { key: 'No complete loop, no current.' },
      {
        check: 'You connect a light to only the plus side of a battery. What happens?',
        answers: [
          ['It glows weakly.', 'Not quite. There is no way back to the battery, so nothing flows at all.'],
          ['Nothing.', 'Yes. Without a path back to the minus side there is no loop.', true],
          ['It glows for a moment.', 'Not quite. The light needs a steady flow, and that needs a complete loop.'],
        ],
      },
      { h: 'When something does not work' },
      {
        p: 'Most beginner circuits fail because the loop is broken somewhere: a loose wire, a wrong hole, an empty battery. So the first question is always the same: **can I follow a path with my finger from plus all the way back to minus?**',
      },
      { careful: MAINS_RULE },
      {
        build: 'Optional. About 10 minutes.',
        parts: [
          ['battery', {}, '9 V battery and a battery clip'],
          ['resistor', { value: 470 }, '470 Ω resistor: yellow, violet, brown, gold'],
          ['led', { color: 'red' }, 'Red LED, 5 mm'],
          [null, null, 'Two wires with crocodile clips'],
        ],
        steps: [
          'Clip one end of the resistor to the red wire of the battery clip.',
          'Clip the other end of the resistor to the long leg of the LED.',
          'Touch the black wire to the short leg. The LED glows.',
          'Take the wire away. You just made a switch.',
        ],
      },
    ],
  },

  'voltage-and-current': {
    minutes: 8,
    blocks: [
      { p: 'Move the slider. Watch the dots and both numbers.' },
      {
        live: 'push',
        controls: [{ part: 'B', label: 'Battery voltage', unit: 'V', min: 0, max: 12, step: 0.5 }],
        reads: [
          { label: 'Current', show: 'amps', part: 'R', lead: 1 },
          { label: 'Battery', show: 'volts', part: 'B' },
        ],
      },
      {
        p: 'A stronger battery makes the dots move faster. You changed one thing, the push, and another thing followed, the flow.',
      },
      { h: 'Two different things' },
      {
        p: '**{Voltage} is the push.** It is measured in volts (V). It always compares two points, like height: a shelf is 1 metre high compared to the floor. A `9 V` battery has 9 volts between its two ends.',
      },
      {
        p: '**{Current} is the flow.** It is measured in amperes (A), or amps for short. It says how much charge passes each second.',
      },
      { pencil: '1000 mA = 1 A. Small circuits use mA.' },
      {
        p: 'Picture water in a pipe. Voltage is like the pressure, and current is like the water that moves. With a closed tap you have pressure but no flow. In the same way, a battery on a shelf has voltage but gives no current.',
      },
      { key: 'Voltage is across. Current is through.' },
      { h: 'Some numbers to get a feeling' },
      {
        table: [
          ['Thing', 'Voltage', 'Current'],
          ['Small LED', 'about `2 V`', '10 to `20 mA`'],
          ['Phone on a basic charger', '`5 V`', '1 to `2 A`'],
          ['AA battery', '`1.5 V`', 'depends on what you connect'],
        ],
      },
      {
        p: 'Look at the last line. A battery does not decide the current by itself. The circuit you connect to it matters just as much.',
      },
      { h: 'Now you try' },
      {
        challenge: 'Change the battery voltage so that about 5 mA flows.',
        circuit: 'push',
        goal: { part: 'R', label: 'Current', min: 4.8, max: 5.2, top: 12 },
        controls: [{ part: 'B', label: 'Battery voltage', unit: 'V', min: 0, max: 12, step: 0.5 }],
        solution: { B: { value: 5 } },
      },
      {
        check: 'A 9 V battery lies on your desk, connected to nothing. What does it have?',
        answers: [
          ['Voltage, but no current.', 'Yes. The push is there, but there is no loop to flow in.', true],
          [
            'Current, but no voltage.',
            'Not quite. It is the other way around. Current needs a loop, and there is none.',
          ],
          [
            'Neither, until I connect it.',
            'Not quite. The voltage is always there between its two ends. That is why a meter can test a loose battery.',
          ],
        ],
      },
    ],
  },

  resistance: {
    minutes: 8,
    blocks: [
      { p: 'This time the battery stays the same. Change the resistor and watch the LED.' },
      {
        live: 'board',
        controls: [{ part: 'R', label: 'Resistor', unit: 'Ω', min: 47, max: 1e5 }],
        reads: [{ label: 'Current', show: 'amps', part: 'D', lead: 1 }],
      },
      {
        p: 'More {resistance} means less current, so the LED gets dimmer. Less resistance means more current. Go too low and you will see a warning.',
      },
      { h: 'What a resistor does' },
      {
        p: 'Everything holds current back a little. Copper wire hardly does. Plastic does it so well that almost nothing gets through. A {resistor} sits in between, with a value you choose. It is measured in ohms (Ω).',
      },
      { pencil: '1 kΩ = 1000 Ω. 1 MΩ = 1,000,000 Ω.' },
      {
        p: 'Resistors come in standard values, such as `220 Ω`, `330 Ω`, `470 Ω` and `1 kΩ`. That is why these odd numbers keep coming back. You pick the closest one, because small differences rarely matter.',
      },
      { p: 'A resistor has no plus or minus side. You can put it in either way around.' },
      { h: 'Before or after the LED?' },
      {
        p: 'People often think that the resistor must come before the LED to protect it. It does not matter. In a single loop the current is the same everywhere, so a resistor holds back the whole loop from any place in it.',
      },
      { key: 'Same push, more resistance: less current.' },
      { h: 'Now you try' },
      {
        challenge: 'The LED is too dim. Make it brighter without harming it: get between 10 and 20 mA.',
        circuit: 'board',
        start: { R: { value: 2200 } },
        goal: { part: 'D', label: 'LED current', min: 10, max: 20, top: 40 },
        controls: [{ part: 'R', label: 'Resistor', unit: 'Ω', min: 47, max: 1e4 }],
        solution: { R: { value: 470 } },
      },
      {
        check: 'You move the resistor to the other side of the LED, in the same loop. What changes?',
        answers: [
          [
            'The LED burns out.',
            'Not quite. The resistor still limits the current of the whole loop, wherever it sits.',
          ],
          ['The LED gets brighter.', 'Not quite. The total resistance did not change, so the current is the same.'],
          ['Nothing.', 'Yes. One loop has one current, and it is the same everywhere.', true],
        ],
      },
      { p: 'Next, one small formula puts numbers on all this, so you will not have to guess the resistor.' },
    ],
  },

  'ohms-law': {
    minutes: 10,
    heading: "Ohm's law: the one formula you will use every day",
    blocks: [
      {
        p: 'Push harder and more current flows. Add resistance and less current flows. That is the whole idea. The formula only puts numbers on it.',
      },
      { p: 'Try it first. Move the two sliders and watch the dots.' },
      {
        live: 'board',
        controls: [
          { part: 'B', label: 'Battery voltage', unit: 'V', min: 0, max: 12, step: 0.5 },
          { part: 'R', label: 'Resistor', unit: 'Ω', min: 47, max: 1e4 },
        ],
        reads: [
          { label: 'Current', show: 'amps', part: 'R', lead: 1 },
          { label: 'Battery', show: 'volts', part: 'B' },
          { label: 'Across the resistor', show: 'volts', part: 'R' },
          { label: 'Across the LED', show: 'volts', part: 'D' },
        ],
      },
      { h: 'What you just saw' },
      {
        p: 'The {battery} pushes. We call that push {voltage}. The dots are {current}: faster dots mean more current. The {resistor} makes it harder to flow, and that is {resistance}.',
      },
      { pencil: '15 mA is 0.015 A. Divide by 1000.' },
      { p: 'When you raised the voltage, the dots sped up. When you raised the resistance, they slowed down.' },
      { key: 'Voltage = current × resistance.' },
      { h: 'Put your numbers in' },
      {
        p: 'The LED keeps about `2 V` for itself. The resistor gets what is left. These numbers come from the circuit above, so they change when you change it.',
      },
      {
        sums: [
          {
            label: 'Battery minus LED is the voltage across the resistor',
            fn: (b) =>
              b.part('S').on
                ? `${volts(b.q.B.v)} − ${volts(b.q.D.v)} = ${volts(b.q.R.v)}`
                : 'The switch is off, so the resistor gets 0 V',
          },
          {
            label: 'That voltage divided by the resistance is the current',
            fn: (b) => (b.part('S').on ? currentSum(b) : 'The switch is off, so 0 mA'),
          },
        ],
      },
      { h: 'Now you try' },
      {
        challenge: 'Change the resistor so the LED gets between 5 and 10 mA.',
        circuit: 'board',
        goal: { part: 'D', label: 'LED current', min: 5, max: 10, top: 20 },
        controls: [{ part: 'R', label: 'Resistor', unit: 'Ω', min: 47, max: 1e4 }],
        solution: { R: { value: 1000 } },
      },
      {
        check: 'You double the resistance and keep the same voltage. What happens to the current?',
        answers: [
          [
            'It doubles.',
            'Not quite. More resistance makes it harder to flow, so the current goes down. Try it in the circuit at the top: double the resistor and read the current.',
          ],
          [
            'It halves.',
            'Yes. Same push, twice as hard to flow, so half the current. An LED bends this rule a little, because it keeps about 2 V for itself.',
            true,
          ],
          [
            'It stays the same.',
            'Not quite. The voltage stays the same here, but the current depends on both. Try it in the circuit at the top: double the resistor and read the current.',
          ],
        ],
      },
      { careful: MAINS_RULE },
      {
        build: 'Optional. About 15 minutes, with parts that cost very little.',
        parts: [
          ['battery', {}, '9 V battery and a battery clip'],
          ['switch', {}, 'Slide switch that fits a breadboard, with three legs in a row'],
          [null, null, 'One short jumper wire'],
          ['resistor', { value: 470 }, '470 Ω resistor: yellow, violet, brown, gold'],
          ['led', { color: 'red' }, 'Red LED, 5 mm'],
          ['breadboard', {}, 'Small breadboard, 17 columns'],
        ],
        steps: [
          'Look at the bench view above. Copy it, but the switch is different. The drawing shows it wider than a real one.',
          'Push the three legs of the switch into row h, in columns 3, 4 and 5. Slide it towards column 5. That is off.',
          'Put the jumper wire in row f, from column 4 to column 7. It joins the middle leg to the resistor.',
          'Put the resistor in row h, in columns 7 and 11. It works either way round.',
          'Put the LED in row h, in columns 11 and 15. The long leg goes in column 11.',
          'Clip on the battery. In row j, red goes to column 3 and black to column 15.',
          'Slide the switch towards column 3. That is on. The LED glows. If it stays dark, turn the LED around.',
        ],
      },
    ],
  },
  ...core1,
  ...core2,
  ...digital,
  ...gadgets,
  ...sound,
  ...repair,
  ...pcb,
}

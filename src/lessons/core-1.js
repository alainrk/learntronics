import { amps, volts, watts } from '../board.js'
import { fmt } from '../sim.js'

/* Modules 1 (the last two lessons) to 4 */
const OHMS = (part, label, min = 47, max = 1e5) => ({ part, label, unit: 'Ω', min, max })
const VOLTS = (part, label, min = 0, max = 12) => ({ part, label, unit: 'V', min, max, step: 0.5 })
const I = (part, label = 'Current', lead) => ({ label, show: 'amps', part, lead })
const V = (part, label, lead) => ({ label, show: 'volts', part, lead })

/* Just below the LED voltage, the resistor gets so little that it shows as 0.0 V while a tiny current still flows */
export const currentSum = (b) =>
  volts(b.q.R.v) === volts(0) && amps(b.q.R.i) !== amps(0)
    ? 'Almost no voltage is left, so almost no current'
    : `${volts(b.q.R.v)} ÷ ${fmt(b.part('R').value, 'Ω')} = ${amps(b.q.R.i)}`

export default {
  'first-led': {
    minutes: 8,
    blocks: [
      {
        p: 'You have used an LED since the first lesson. Now you will choose its resistor yourself, for any LED and any battery.',
      },
      { h: 'An LED does not limit itself' },
      {
        p: 'A {resistor} follows a simple rule: twice the push, twice the flow. An {LED} does not. Below its own voltage almost nothing flows. Just above it, the current rises very steeply. So a tiny bit too much voltage means far too much current.',
      },
      {
        p: 'That is why an LED always needs a resistor in {series}. The LED takes its own voltage, and the resistor takes the rest and sets the current.',
      },
      {
        table: [
          ['LED colour', 'Keeps about'],
          ['Red', '`2.0 V`'],
          ['Yellow, older green', '`2.1` to `2.2 V`'],
          ['Blue, white', '`3.1 V`'],
        ],
      },
      { h: 'Three steps to the resistor' },
      {
        steps: [
          'Battery voltage minus LED voltage. This is what the resistor gets.',
          'Choose a current. `10 mA` is bright enough for almost everything.',
          'Divide the voltage by the current in amps. That is the resistance.',
        ],
      },
      { pencil: '10 mA = 0.01 A' },
      {
        p: 'Example: a red LED on `9 V`. The resistor gets `9 − 2 = 7 V`. Then `7 ÷ 0.01 = 700 Ω`. Nobody sells exactly that, so take the next bigger standard value, `820 Ω`, or go a little lower with `680 Ω`. Both are fine.',
      },
      {
        live: 'blue',
        controls: [OHMS('R', 'Resistor', 47, 1e4), VOLTS('B', 'Battery voltage')],
        reads: [I('D', 'LED current', 1), V('R', 'Across the resistor'), V('D', 'Across the LED')],
      },
      {
        sums: [
          { label: 'What the resistor gets', fn: (b) => `${volts(b.q.B.v)} − ${volts(b.q.D.v)} = ${volts(b.q.R.v)}` },
          {
            label: 'The current that gives',
            fn: currentSum,
          },
        ],
      },
      { key: 'Resistor = (battery − LED voltage) ÷ current.' },
      {
        challenge:
          'This LED is blue and the battery gives 9 V. Do the sum first, then set the resistor for about 10 mA.',
        circuit: 'blue',
        start: { R: { value: 4700 } },
        goal: { part: 'D', label: 'LED current', min: 8.5, max: 11.5, top: 20 },
        controls: [OHMS('R', 'Resistor', 47, 1e4)],
        solution: { R: { value: 560 } },
      },
      {
        check: 'You connect a blue LED and a resistor to a 3 V battery. What do you expect?',
        answers: [
          [
            'It is very dim or dark.',
            'Yes. A blue LED wants about 3.1 V for itself, so there is nothing left to push current through the resistor.',
            true,
          ],
          [
            'It burns out.',
            'Not quite. The battery cannot even give the voltage that the LED wants, so hardly any current flows.',
          ],
          [
            'It is as bright as a red one.',
            'Not quite. A red LED only needs about 2 V, so it does light on 3 V. A blue one needs more.',
          ],
        ],
      },
      {
        careful:
          'Never connect an LED straight to a `9 V` battery to test it. It can burn out in less than a second, and small pieces can fly off.',
      },
    ],
  },

  'power-and-heat': {
    minutes: 8,
    blocks: [
      {
        p: 'Every part that takes voltage and passes current turns energy into something: light, movement or heat. How fast it does that is called {power}.',
      },
      { key: 'Power = voltage × current.' },
      { pencil: 'Watts = volts × amps' },
      {
        live: 'heat',
        controls: [VOLTS('B', 'Battery voltage'), OHMS('R', 'Resistor', 10, 1e4)],
        reads: [{ label: 'Power', show: 'watts', part: 'R', lead: 1 }, V('R', 'Across the resistor'), I('R')],
      },
      {
        sums: [
          {
            label: 'Voltage times current is the power',
            fn: (b) => `${volts(b.q.R.v)} × ${amps(b.q.R.i)} = ${watts(b.q.R.p)}`,
          },
        ],
      },
      {
        p: 'Now double the voltage and look at the power. It does not double. It becomes **four times** as big, because the current doubles too.',
      },
      { h: 'What a part can take' },
      {
        p: 'Every part has a limit. A normal small resistor is made for `0.25 W`. Above that it gets very hot, turns brown, and in the end it fails.',
      },
      {
        table: [
          ['Thing', 'Power'],
          ['LED at 10 mA', 'about `0.02 W`'],
          ['Small resistor, at most', '`0.25 W`'],
          ['Basic phone charger', '`5` to `10 W`'],
          ['Hair dryer', 'about `2000 W`'],
        ],
      },
      {
        p: 'Do not run a part at its limit all day. A good habit is to stay below **half** of it. Then a `0.25 W` resistor stays cool enough to touch.',
      },
      { h: 'When something is hot' },
      {
        list: [
          '**Use a bigger resistance.** Less current means less heat.',
          '**Use a bigger part.** Resistors for `1 W` or `5 W` exist, and they are larger.',
          '**Help the heat to leave.** Chips can get a {heat sink}, a piece of metal with fins.',
        ],
      },
      {
        challenge:
          'The battery gives 9 V. Find the smallest resistor on the slider that needs less than half of 0.25 W. Aim for 11 to 13.9 mA.',
        circuit: 'heat',
        start: { B: { value: 9 }, R: { value: 220 } },
        goal: { part: 'R', label: 'Current', min: 11, max: 13.9, top: 50 },
        controls: [OHMS('R', 'Resistor', 10, 1e4)],
        solution: { R: { value: 680 } },
      },
      {
        check: 'A resistor gets 5 V and passes 100 mA. It is made for 0.25 W. Is that all right?',
        answers: [
          [
            'Yes, 5 V is a low voltage.',
            'Not quite. Low voltage is safe for you, but the part cares about power: 5 × 0.1 = 0.5 W.',
          ],
          ['No, it gets twice what it can take.', 'Right. 5 V × 0.1 A = 0.5 W, and the part is made for 0.25 W.', true],
          [
            'Yes, 100 mA is a small current.',
            'Not quite. You need both numbers: 5 × 0.1 = 0.5 W, which is too much here.',
          ],
        ],
      },
      {
        careful:
          'A resistor that gets too much power can burn your finger long before it looks bad. If something smells hot, disconnect the battery first and look later.',
      },
      {
        p: 'That was the first part of the course. You can now choose a resistor, work out a current and tell if a part will get too hot.',
      },
    ],
  },

  /* ---------------------------------------------------------------- Module 2 */
  series: {
    minutes: 7,
    blocks: [
      { p: 'Two resistors, one after the other. There is only one path, so all the current goes through both.' },
      {
        live: 'series',
        controls: [OHMS('R1', 'Upper resistor', 100, 1e4), OHMS('R2', 'Lower resistor', 100, 1e4)],
        reads: [I('R1', 'Current', 1), V('R1', 'Across the upper one'), V('R2', 'Across the lower one')],
      },
      {
        p: 'Change one of them and watch the two voltages. They always add up to the `9 V` of the battery. The bigger resistor gets the bigger share.',
      },
      { h: 'Two rules for a chain' },
      {
        list: [
          '**The current is the same everywhere** in the chain.',
          '**The voltages add up** to the voltage of the battery.',
        ],
      },
      {
        p: 'For the current, the battery only sees the total. In {series}, resistances simply add up: `1 kΩ` and `2 kΩ` act like one resistor of `3 kΩ`. So the current is `9 V ÷ 3000 Ω = 3 mA`.',
      },
      { key: 'In series: same current, shared voltage.' },
      { h: 'Where you meet this' },
      {
        p: 'Batteries in series add up too. That is why a remote control with two cells of `1.5 V` runs on `3 V`. And an LED with its resistor is a series circuit, as you know.',
      },
      {
        challenge: 'Change the lower resistor so that 1.8 to 2.2 mA flows.',
        circuit: 'series',
        goal: { part: 'R1', label: 'Current', min: 1.8, max: 2.2, top: 5 },
        controls: [OHMS('R2', 'Lower resistor', 100, 1e4)],
        solution: { R2: { value: 3300 } },
      },
      {
        check: 'An old string of 10 lamps is wired in series. One lamp burns out and its wire breaks. What happens?',
        answers: [
          [
            'Only that lamp goes dark.',
            'Not quite. In series there is one path. When it breaks anywhere, no current flows at all.',
          ],
          ['All lamps go dark.', 'Yes. One gap stops the whole chain, just like an open switch.', true],
          ['The others get brighter.', 'Not quite. With a gap in the only path, nothing flows.'],
        ],
      },
    ],
  },
  parallel: {
    minutes: 7,
    blocks: [
      { p: 'Now the same two resistors side by side. Each has its own path from plus to minus.' },
      {
        live: 'parallel',
        controls: [OHMS('R1', 'Left resistor', 100, 1e4), OHMS('R2', 'Right resistor', 100, 1e4)],
        reads: [I('B', 'From the battery', 1), I('R1', 'Left'), I('R2', 'Right')],
      },
      {
        p: 'Change the left one. The current in the right one does not move. Both get the full `9 V`, so each takes the current it wants. The battery has to deliver the sum.',
      },
      { h: 'Two rules for branches' },
      {
        list: [
          '**The voltage is the same** across every branch.',
          '**The currents add up.** The path with less resistance gets more.',
        ],
      },
      {
        p: 'One more path makes it easier for current to flow, so the total resistance goes **down**. Two equal resistors in {parallel} act like one with half the value.',
      },
      { pencil: 'Two of 1 kΩ side by side = 500 Ω' },
      { key: 'In parallel: same voltage, shared current.' },
      { h: 'Two LEDs on one battery' },
      {
        live: 'two',
        controls: [
          OHMS('R1', 'Resistor for the red LED', 220, 1e4),
          OHMS('R2', 'Resistor for the green LED', 220, 1e4),
        ],
        reads: [I('D1', 'Red LED'), I('D2', 'Green LED')],
      },
      {
        p: 'Each LED has its own resistor, so you can set each one alone. Do not put two LEDs side by side behind **one** resistor. The one that needs a little less voltage takes most of the current.',
      },
      {
        check: 'You plug more and more lamps into the same battery, all in parallel. What happens to the battery?',
        answers: [
          [
            'Nothing, each lamp gets less.',
            'Not quite. Each lamp still gets the full voltage and takes its own current.',
          ],
          [
            'It must deliver more and more current.',
            'Yes. The currents add up, so the battery empties faster and can get warm.',
            true,
          ],
          [
            'It must deliver a higher voltage.',
            'Not quite. The voltage stays the same in parallel. The current is what grows.',
          ],
        ],
      },
    ],
  },
  'voltage-divider': {
    minutes: 9,
    blocks: [
      {
        p: 'Two resistors in series share the voltage. Take a wire from the point between them, and you have a smaller voltage. This is a {voltage divider}, one of the most used circuits there is.',
      },
      {
        live: 'divider',
        controls: [
          OHMS('R1', 'Upper resistor', 100, 1e5),
          OHMS('R2', 'Lower resistor', 100, 1e5),
          OHMS('RL', 'Load', 100, 1e5),
        ],
        reads: [V('R2', 'Middle point', 1), I('R1', 'Current from the battery')],
      },
      {
        p: 'With two equal resistors the middle point is at about half. In general, the lower resistor gets its share of the total:',
      },
      { key: 'Output = battery × lower ÷ (upper + lower).' },
      { h: 'The trap: something that takes current' },
      {
        p: 'Now move the third slider, the {load}, down to `1 kΩ`. The voltage falls from `4.5 V` to `3 V`. The load is a second path next to the lower resistor, so together they are only `500 Ω`, and the shares change.',
      },
      {
        p: 'A divider is therefore good for **telling** a voltage to something that takes almost no current, such as a chip input. It is bad for **powering** something. For that you will use a {regulator} later in the course.',
      },
      { pencil: 'Rule: the load should be at least 10 times the lower resistor' },
      {
        challenge: 'Make 3 V for a chip input from the 9 V battery. Change only the lower resistor.',
        circuit: 'divider',
        goal: { part: 'R2', show: 'volts', label: 'Middle point', min: 2.8, max: 3.2, top: 9 },
        controls: [OHMS('R2', 'Lower resistor', 100, 1e4)],
        solution: { R2: { value: 470 } },
      },
      {
        check: 'Can you run a small motor from 3 V that you made with a divider from 9 V?',
        answers: [
          ['Yes, 3 V is 3 V.', 'Not quite. As soon as the motor takes current, the voltage falls and the motor stops.'],
          [
            'No, the motor takes too much current.',
            'Right. The motor is a heavy load, so the voltage of the divider collapses.',
            true,
          ],
          [
            'Yes, if the resistors are very big.',
            'Not quite. Bigger resistors make it worse, because even less current can get through.',
          ],
        ],
      },
    ],
  },
  'knobs-and-sensors': {
    minutes: 8,
    blocks: [
      {
        p: 'Swap one resistor of a divider for a part that changes with the world. Now the middle point tells you about light, heat or the position of a knob.',
      },
      {
        live: 'sensor',
        controls: [OHMS('S', 'Light sensor (more is darker)', 1e3, 1e5), OHMS('R', 'Fixed resistor', 1e3, 1e5)],
        reads: [V('S', 'Middle point', 1), V('R', 'Across the fixed resistor')],
      },
      {
        p: 'In the dark the light sensor has a high resistance, so it gets a big share and the middle point goes up. In bright light it goes down.',
      },
      { h: 'Useful parts that change' },
      {
        table: [
          ['Part', 'What changes its resistance'],
          ['Light sensor (LDR)', 'Light. More light, less resistance'],
          ['Thermistor (NTC)', 'Heat. Warmer, less resistance'],
          ['{Potentiometer}', 'Your hand'],
          ['Soil probe', 'Water. Wetter, less resistance'],
        ],
      },
      {
        p: 'A {potentiometer} is a complete divider in one part: the two outer legs are the ends, and the middle leg slides between them. Connect the outer legs to plus and minus, and the middle leg gives any voltage in between.',
      },
      { h: 'Choosing the fixed resistor' },
      {
        p: 'The middle point moves most when the fixed resistor is about as big as the sensor in the situation you care about. If the sensor is `10 kΩ` in the evening, and you want to notice the evening, use `10 kΩ`.',
      },
      { key: 'A sensor plus a resistor turns the world into a voltage.' },
      {
        challenge:
          'It is evening and the sensor is at 22 kΩ. Choose the fixed resistor so the middle point is at about half of the 5 V.',
        circuit: 'sensor',
        start: { S: { value: 22e3 }, R: { value: 1000 } },
        goal: { part: 'S', show: 'volts', label: 'Middle point', min: 2.3, max: 2.7, top: 5 },
        controls: [OHMS('R', 'Fixed resistor', 1e3, 1e5)],
        solution: { R: { value: 22e3 } },
      },
      {
        check: 'You swap the places of the light sensor and the fixed resistor. What changes?',
        answers: [
          ['Nothing.', 'Not quite. The shares are now the other way around.'],
          [
            'The middle point goes up with light, not down.',
            'Yes. Now the sensor is on top. With more light it takes a smaller share, so the fixed resistor below gets more.',
            true,
          ],
          ['It stops working.', 'Not quite. It works just as well, but in the opposite direction.'],
        ],
      },
    ],
  },
  'read-schematics': {
    minutes: 8,
    blocks: [
      {
        p: 'A photo of a circuit shows where things are. A {schematic} shows **what is joined to what**. That is what you need to understand it, to build it and to repair it.',
      },
      { p: 'Switch the circuit below between Bench and Schematic, and find each part in both.' },
      { live: 'npn', view: 'schematic', reads: [I('L1', 'LED current', 1)] },
      { h: 'How to read one' },
      {
        steps: [
          '**Find the supply.** Plus is usually at the top and minus or {ground} at the bottom.',
          '**Follow the current** from top to bottom, one path at a time.',
          '**Find the signal.** It usually goes from left to right: input on the left, output on the right.',
          '**Name the small groups.** An LED with a resistor, a divider, a transistor switch. Most drawings are made of groups you know.',
        ],
      },
      { h: 'Rules that confuse beginners' },
      {
        list: [
          'Lines that **cross without a dot** are not joined. With a dot, they are.',
          'The length and the bends of a line mean nothing. A line is one point, however long it is.',
          'All {ground} symbols are the same point, even with no line between them. The same goes for two lines with the same name, such as `5V`.',
          'The position of a part in the drawing says nothing about its place on the real board.',
        ],
      },
      { h: 'Letters and numbers' },
      {
        table: [
          ['Letter', 'Part'],
          ['R', 'Resistor'],
          ['C', 'Capacitor'],
          ['L', 'Inductor. Here in the app also LED'],
          ['D', 'Diode or LED'],
          ['Q', 'Transistor'],
          ['U or IC', 'Chip'],
          ['S or SW', 'Switch'],
        ],
      },
      { pencil: '4k7 means 4.7 kΩ. A dot is easy to miss on paper.' },
      { key: 'A schematic shows connections, not places.' },
      {
        check: 'Two lines cross in a drawing and there is no dot. What does it mean?',
        answers: [
          ['They are joined.', 'Not quite. Without a dot, one line just passes over the other.'],
          ['They are not joined.', 'Right. Only a dot, or a line that ends on another, means joined.', true],
          ['The drawing has a mistake.', 'Not quite. Crossing lines are normal in bigger drawings.'],
        ],
      },
    ],
  },
  breadboard: {
    minutes: 8,
    blocks: [
      {
        p: 'A {breadboard} lets you build a circuit in minutes and take it apart again. No heat, no {solder}. The only secret is which holes are joined inside.',
      },
      { live: 'board', reads: [I('D', 'LED current', 1)] },
      { h: 'What is joined' },
      {
        list: [
          '**In the middle part,** the five holes of a short column are one point. In the picture above, `a` to `e` in column 3 are joined, and `f` to `j` in column 3 are joined.',
          '**The gap in the middle** separates the two halves. A chip sits across it, so each leg gets its own column.',
          '**The long rows at the edges** (not in our picture) are for plus and minus. On many boards these rows are broken in the middle, so check with a meter.',
        ],
      },
      { key: 'Two legs in the same short column are joined.' },
      { h: 'The most common mistakes' },
      {
        steps: [
          '**Both legs of a part in the same column.** Then the board joins them, and the part does nothing.',
          '**One hole off.** Count the columns twice.',
          '**A leg that does not go in all the way.** Push until you feel the spring.',
          '**No wire between the two halves,** or between the two pieces of a long row.',
        ],
      },
      {
        careful:
          'Always connect the battery last, and take it off before you move anything. Check first that plus and minus are not in the same column.',
      },
      {
        check: 'A resistor has both legs in column 5, holes a and c. What does it do?',
        answers: [
          [
            'It limits the current as usual.',
            'Not quite. Holes a and c in the same column are already joined, so current goes around the resistor.',
          ],
          [
            'Nothing, the board joins its two legs.',
            'Yes. Current takes the metal strip inside the board and skips the resistor.',
            true,
          ],
          ['It gets hot.', 'Not quite. There is no voltage between its legs, so nothing flows through it.'],
        ],
      },
      {
        build: 'Optional. About 15 minutes. The same circuit as in the picture, with one extra wire.',
        parts: [
          ['battery', {}, '9 V battery and a battery clip'],
          ['switch', {}, 'Slide switch that fits a breadboard, with three legs in a row'],
          [null, null, 'One short jumper wire'],
          ['resistor', { value: 470 }, '470 Ω resistor: yellow, violet, brown, gold'],
          ['led', { color: 'red' }, 'Red LED, 5 mm'],
          ['breadboard', {}, 'Small breadboard, 17 columns'],
        ],
        steps: [
          'The drawing shows the switch wider than a real one. Push its three legs into row h, in columns 3, 4 and 5. Slide it towards column 5. That is off.',
          'Put the jumper wire in row f, from column 4 to column 7. It joins the middle leg to the resistor.',
          'Put the resistor in row h, in columns 7 and 11.',
          'Put the LED in row h, in columns 11 and 15, with the long leg in column 11.',
          'Follow the path with your finger from column 3 to column 15.',
          'Clip on the battery in row j: red to column 3, black to column 15. Slide the switch towards column 3. That is on, and the LED glows.',
        ],
      },
    ],
  },
  multimeter: {
    minutes: 9,
    blocks: [
      {
        p: 'A {multimeter} is your eyes. It shows voltage, current and resistance, and it can beep when two points are joined. A simple one is all you need for this course.',
      },
      { h: 'Where the two probes go' },
      {
        p: 'The black probe always goes in the socket marked `COM`. The red one goes in the socket marked `V Ω`, and only moves when you measure current.',
      },
      {
        table: [
          ['You want', 'Set to', 'How'],
          ['Voltage', '`V` with a straight line (DC)', 'Touch **two points** of a working circuit'],
          ['Resistance', '`Ω`', 'Power **off**, and the part out of the circuit'],
          ['Is it joined?', 'Beep symbol', 'Power **off**, touch both ends'],
          ['Current', '`A` or `mA`', '**Break the loop** and put the meter in the gap'],
        ],
      },
      { h: 'Try it on this circuit' },
      { p: 'Think first: what would a meter show across each part? Then compare with the readings.' },
      {
        live: 'loop',
        reads: [
          V('B', 'Across the battery'),
          V('S', 'Across the switch'),
          V('R', 'Across the resistor'),
          V('D', 'Across the LED'),
        ],
      },
      {
        p: 'Look at the switch. When it is **off**, the full voltage of about `8 V` or more is across it, and nothing is left for the resistor. When it is **on**, it shows `0 V`. That is how you find a bad contact: a closed switch must show almost no voltage.',
      },
      { key: 'Voltage: across two points. Current: in the loop.' },
      {
        careful:
          'In the current setting the meter is almost a plain wire. If you touch plus and minus of a battery with it, you make a {short circuit}, and the fuse in the meter blows. Move the red probe back to `V Ω` right after every current measurement.',
      },
      { careful: 'Do not measure {mains}. Cheap meters are not safe for it, whatever is printed on them.' },
      {
        check: 'You want to know the voltage across an LED that is glowing. What do you do?',
        answers: [
          [
            'Take the LED out and measure it.',
            'Not quite. Without current the LED has no voltage across it. Measure while it is working.',
          ],
          [
            'Touch its two legs while the circuit runs.',
            'Right. Voltage is always measured across a part, with the power on.',
            true,
          ],
          ['Cut the wire and put the meter in the gap.', 'Not quite. That is how you measure current.'],
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- Module 3 */
  capacitors: {
    minutes: 8,
    blocks: [
      { p: 'Press the button in the circuit and hold it for a moment. Then let go. The light does not stop at once.' },
      {
        live: 'fade',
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
        reads: [I('L1', 'LED current', 1), V('C1', 'Across the capacitor')],
        scope: { seconds: 5, range: [0, 10], step: 2, probes: [['Capacitor', [320, 100]]] },
      },
      {
        p: 'The {capacitor} filled up while you held the button. When you let go, it gave its {charge} back through the LED.',
      },
      { h: 'A small bucket' },
      {
        p: 'Inside are two metal plates, very close together but not touching. Charge collects on them, and the voltage rises like the water level in a bucket. A bigger capacitor is a wider bucket: it needs more charge for the same level.',
      },
      {
        p: 'The size is called {capacitance} and is measured in farads (F). One farad is huge, so real values are tiny:',
      },
      {
        table: [
          ['Written', 'Name', 'Example'],
          ['`µF`', 'one millionth of a farad', '`100 µF` smooths a supply'],
          ['`nF`', '1000 times smaller', '`100 nF` sits next to every chip'],
          ['`pF`', '1000 times smaller again', '`22 pF` next to a crystal'],
        ],
      },
      { h: 'What it does to current' },
      {
        p: 'Current flows only while the level is **changing**. When the capacitor is full, nothing flows any more. So for steady voltage it is like a gap, and for quick changes it is like a wire. Keep this in mind: it explains filters, supplies and sound circuits.',
      },
      { key: 'A capacitor holds back changes in voltage.' },
      {
        careful:
          'Big {electrolytic capacitor|electrolytic capacitors} have a plus and a minus side. The wrong way round, one can burst. Choose one made for clearly more voltage than you use, for example `16 V` in a `9 V` circuit.',
      },
      {
        check: 'A capacitor has been connected to a 9 V battery for a while. How much current flows?',
        answers: [
          [
            'Almost none.',
            'Yes. It is full, its voltage is the same as the battery, and nothing pushes any more.',
            true,
          ],
          ['A lot, it has no resistance.', 'Not quite. That is true only in the first moment, while it fills up.'],
          [
            'The same as at the start.',
            'Not quite. The current gets smaller while the capacitor fills, until it stops.',
          ],
        ],
      },
    ],
  },
  'rc-time': {
    minutes: 9,
    heading: 'How long does it take? RC time',
    blocks: [
      {
        p: 'A resistor in front of a capacitor is like a thin pipe into a bucket. It decides how fast the bucket fills. Turn the switch on and watch the line.',
      },
      {
        live: 'charge',
        controls: [
          OHMS('R', 'Resistor', 1e3, 1e5),
          {
            part: 'C',
            label: 'Capacitor',
            unit: 'F',
            min: 1e-5,
            max: 1e-3,
            list: [1e-5, 2.2e-5, 4.7e-5, 1e-4, 2.2e-4, 4.7e-4, 1e-3],
          },
        ],
        reads: [V('C', 'Across the capacitor', 1), I('R', 'Current in')],
        scope: { seconds: 5, range: [0, 10], step: 2, probes: [['Capacitor', [380, 80]]] },
      },
      { p: 'It rises fast at first and then slower and slower. When it is almost full, there is little push left.' },
      { h: 'One simple number' },
      {
        p: 'Multiply the resistance by the capacitance, and you get a time in seconds. It is called the **time constant**.',
      },
      { key: 'Time = resistance × capacitance.' },
      { pencil: '10 kΩ × 100 µF = 1 second' },
      {
        p: 'After one time constant the capacitor has made about **63 percent** of the way. After five it is as good as full. Emptying works the same way: after one time constant about 37 percent is left.',
      },
      {
        table: [
          ['After', 'Full'],
          ['1 × RC', '63 %'],
          ['2 × RC', '86 %'],
          ['3 × RC', '95 %'],
          ['5 × RC', 'more than 99 %'],
        ],
      },
      {
        p: 'The second resistor in the circuit empties the capacitor when you turn the switch off. It is `100 kΩ`, so with `100 µF` that takes much longer: a time constant of `10 seconds`.',
      },
      { h: 'Use it' },
      {
        list: [
          'A light that fades out.',
          'A delay before something starts.',
          'Hiding the bounce of a push button from a chip.',
          'The timing of a blinker, which you will build with the 555 timer.',
        ],
      },
      {
        check: 'You have 1 MΩ and need a time constant of 1 second. Which capacitor?',
        answers: [
          ['1 µF', 'Yes. 1,000,000 × 0.000001 = 1.', true],
          ['100 µF', 'Not quite. 1,000,000 × 0.0001 = 100 seconds.'],
          ['1 nF', 'Not quite. 1,000,000 × 0.000000001 = 0.001 seconds.'],
        ],
      },
    ],
  },
  smoothing: {
    minutes: 8,
    blocks: [
      {
        p: 'Capacitors have two jobs in almost every device you own: they fill the gaps in a bumpy supply, and they give chips a tiny store of energy right where they need it.',
      },
      { h: 'Smoothing' },
      {
        live: 'smooth',
        controls: [
          {
            part: 'C1',
            label: 'Capacitor',
            unit: 'F',
            min: 1e-6,
            max: 2.2e-3,
            list: [1e-6, 1e-5, 4.7e-5, 1e-4, 2.2e-4, 4.7e-4, 1e-3, 2.2e-3],
          },
        ],
        reads: [I('L1', 'LED current', 1)],
        scope: {
          seconds: 2,
          range: [-8, 8],
          step: 4,
          probes: [
            ['Before the diode', [100, 120]],
            ['After the diode', [260, 120]],
          ],
        },
      },
      {
        p: 'Start with the smallest capacitor. The LED flashes, because only the bumps get through the {diode}. Now make the capacitor bigger. It fills at each bump and feeds the LED in between. The small waves that are left are called **ripple**.',
      },
      { h: 'Decoupling' },
      {
        p: 'A chip switches many tiny parts at the same moment, and then it wants a gulp of current **right now**. The supply is some centimetres of wire away, and even a short wire slows down a very fast change. So the voltage at the chip dips, and the chip may make mistakes.',
      },
      {
        p: 'The cure costs a cent: a `100 nF` ceramic capacitor directly next to the supply legs of each chip. It is called a {decoupling capacitor}.',
      },
      { key: 'Every chip gets 100 nF, as close to its supply legs as possible.' },
      {
        p: 'Boards usually have both kinds: a big one of `10` to `100 µF` where the supply comes in, for slow and heavy changes, and a small one next to each chip for the fast ones.',
      },
      {
        check: 'Your circuit works, but the chip resets from time to time when a motor starts. What do you try first?',
        answers: [
          [
            'A resistor in the supply wire of the chip.',
            'Not quite. That makes the dips worse, because the chip gets its current even slower.',
          ],
          [
            'Capacitors: 100 nF at the chip and a bigger one near the motor.',
            'Yes. They carry the chip and the motor through the short dips.',
            true,
          ],
          ['A higher supply voltage.', 'Not quite. That can destroy the chip, and the dips stay.'],
        ],
      },
    ],
  },
  inductors: {
    minutes: 8,
    blocks: [
      {
        p: 'An {inductor} is just a coil of wire. When current flows, it builds a magnetic field around itself. That field holds energy, and it does not like to change.',
      },
      {
        live: 'ramp',
        speed: 0.1,
        controls: [{ part: 'L', label: 'Coil', unit: 'H', min: 1, max: 10, list: [1, 2.2, 4.7, 10] }],
        reads: [I('L', 'Coil current', 1), V('L', 'Across the coil')],
        scope: { seconds: 0.4, range: [-2, 10], step: 2, probes: [['Coil', [380, 80]]] },
      },
      {
        p: 'Time runs 10 times slower here, and the coil is very large, so you can see what happens. Turn the switch on. The current does not jump: it rises slowly, while the voltage across the coil falls. Turn it off, and the current goes on for a moment through the diode.',
      },
      { h: 'Like a heavy wheel' },
      {
        p: 'A heavy wheel is hard to start and hard to stop. A coil does the same with current. The size is called inductance and is measured in henry (H).',
      },
      {
        table: [
          ['', 'Capacitor', 'Inductor'],
          ['Stores energy in', 'charge on plates', 'a magnetic field'],
          ['Holds back changes in', 'voltage', 'current'],
          ['Steady current', 'stops', 'passes'],
          ['Fast changes', 'pass', 'are held back'],
        ],
      },
      { key: 'A coil holds back changes in current.' },
      { h: 'The dangerous moment' },
      {
        p: 'What if you open the switch and there is **no** path for the current to go on? The coil forces its way. The voltage jumps to a hundred volts or more for an instant, enough for a small spark, and enough to kill a transistor. The diode in the circuit gives the current a path, and the spike is gone.',
      },
      {
        careful:
          'Do not hold the bare ends of a relay, motor or transformer coil while you disconnect a battery from it. The spike can give you an unpleasant shock.',
      },
      {
        check: 'Why is there a diode next to almost every relay coil?',
        answers: [
          [
            'To protect the coil from too much current.',
            'Not quite. The coil limits its own current. The diode protects the part that switches the coil.',
          ],
          [
            'To give the coil current a path when it is switched off.',
            'Right. Without that path the voltage jumps very high and can kill the transistor.',
            true,
          ],
          ['To make the relay switch faster.', 'Not quite. It even makes the relay let go a little later.'],
        ],
      },
    ],
  },
  transformers: {
    minutes: 7,
    blocks: [
      {
        p: 'Put two coils on the same iron core. Send a changing current through the first, and a voltage appears on the second, with no wire between them. That is a {transformer}.',
      },
      { h: 'How it can work without contact' },
      {
        steps: [
          'The changing current in the first coil makes a changing magnetic field.',
          'The iron core leads that field through the second coil.',
          'A changing field pushes current in any coil around it.',
        ],
      },
      {
        p: 'The word to notice is **changing**. A steady current from a battery makes a steady field, and then nothing arrives on the other side. A transformer only works with AC, or with a current that is switched on and off.',
      },
      { h: 'The number of turns decides' },
      {
        table: [
          ['First coil', 'Second coil', 'Voltage'],
          ['1000 turns', '100 turns', '10 times lower'],
          ['100 turns', '100 turns', 'the same'],
          ['100 turns', '1000 turns', '10 times higher'],
        ],
      },
      {
        p: 'You do not get energy for free. When the voltage is 10 times lower, up to 10 times more current can flow. {Power} in and power out stay the same, except for a little heat.',
      },
      { key: 'Voltage follows the number of turns. Power stays the same.' },
      { h: 'Where you find them' },
      {
        list: [
          'In phone chargers. A tiny one that runs at a very high speed also keeps you apart from the {mains}.',
          'In power stations and on poles in the street.',
          'In guitar amplifiers and microphones.',
          'In wireless chargers: one coil in the plate, the other in the phone.',
        ],
      },
      {
        careful:
          'Do not experiment with mains transformers. One side carries voltage that can kill, and a small one can also make a dangerous voltage when it is used backwards.',
      },
      {
        check:
          'You connect a 9 V battery to one side of a transformer and leave it there. What do you measure on the other side?',
        answers: [
          ['A steady voltage.', 'Not quite. A steady current makes a steady field, and that pushes nothing.'],
          [
            'Nothing, after a short jump at the start.',
            'Yes. Only the moment of connecting is a change. After that there is no voltage.',
            true,
          ],
          ['9 V AC.', 'Not quite. A transformer cannot make AC out of a steady voltage.'],
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- Module 4 */
  diodes: {
    minutes: 8,
    blocks: [
      {
        p: 'A {diode} lets current through in one direction only. Drag the battery slider below zero. That is the same as putting the battery in backwards.',
      },
      {
        live: 'guard',
        controls: [VOLTS('B', 'Battery voltage', -9, 12)],
        reads: [I('D', 'LED current', 1), V('G', 'Across the diode'), V('D', 'Across the LED')],
      },
      {
        p: 'Backwards, nothing flows, and the parts behind the diode are safe. Forwards, the diode keeps about `0.7 V` for itself. That is the price of a normal diode.',
      },
      { h: 'Read the stripe' },
      {
        p: 'The stripe on the body is the {cathode}, the side where current comes **out**. In the symbol the stripe is the bar, and the triangle points the way current flows.',
      },
      { h: 'Three kinds to know' },
      {
        table: [
          ['Type', 'Voltage it keeps', 'Good for'],
          ['`1N4148`', 'about `0.7 V`', 'Small, fast signals'],
          ['`1N4007`', '`0.7` to `1 V`', 'Power, up to `1 A`'],
          ['`1N5819` (Schottky)', '`0.2` to `0.6 V`', 'Power with less loss'],
        ],
      },
      { key: 'Current goes in at the plain end and out at the stripe.' },
      { h: 'Protection against a battery put in backwards' },
      {
        p: 'Put a diode in the plus wire, as in the circuit above. It costs `0.7 V`, but a battery put in backwards does no harm. With a Schottky diode you lose less. That matters with a `3 V` battery, where `0.7 V` is almost a quarter.',
      },
      {
        check: 'The protection diode is in the circuit and the battery gives 9 V. How much is left for the rest?',
        answers: [
          ['9 V', 'Not quite. The diode keeps some for itself while current flows.'],
          ['About 8.3 V', 'Yes. 9 V minus about 0.7 V.', true],
          ['0.7 V', 'Not quite. That is what the diode takes, not what is left.'],
        ],
      },
    ],
  },
  zeners: {
    minutes: 8,
    blocks: [
      {
        p: 'Push hard enough against any diode in the blocking direction, and at some voltage it gives way. A {Zener diode} is made to do that at an exact voltage, again and again, without harm.',
      },
      {
        live: 'zener',
        controls: [VOLTS('B1', 'Battery voltage', 0, 12), OHMS('R2', 'Load', 100, 1e5)],
        reads: [V('R2', 'Output', 1), I('D1', 'Zener current'), I('R2', 'Load current')],
      },
      {
        p: 'Move the battery between `7 V` and `12 V`. The output stays at about `5.1 V`. The Zener diode takes exactly as much current as it needs, so that the resistor before it eats up the rest.',
      },
      {
        p: 'Below about `6 V` it stops working: then there is nothing extra to eat up, and the output follows the battery.',
      },
      { h: 'Note the direction' },
      {
        p: 'A Zener diode sits **backwards** compared to a normal diode: the stripe goes to plus. The other way round it acts like a normal diode and holds only about `0.7 V`.',
      },
      { h: 'Its limits' },
      {
        list: [
          'It always needs a resistor before it. Without one it burns.',
          'It wastes current all the time, also when nothing is connected.',
          'Set the load to `100 Ω` and look: the load takes everything, nothing is left for the Zener diode, and the voltage falls.',
        ],
      },
      { key: 'A resistor and a Zener diode make a simple fixed voltage for small currents.' },
      {
        p: 'Today you will mostly use a small {regulator} chip to power things. Zener diodes are still great for protecting an input: they cut off any voltage above their own.',
      },
      {
        challenge:
          'The battery is weak and gives only 7 V, and the load is 1 kΩ. Change the first resistor so the output is above 5 V again.',
        circuit: 'zener',
        start: { B1: { value: 7 }, R1: { value: 2200 }, R2: { value: 1000 } },
        goal: { part: 'R2', show: 'volts', label: 'Output', min: 5, max: 5.3, top: 9 },
        controls: [OHMS('R1', 'First resistor', 100, 1e4)],
        solution: { R1: { value: 220 } },
      },
      {
        check: 'Nothing is connected to the output of a Zener circuit. Does it use the battery?',
        answers: [
          ['No, there is no load.', 'Not quite. The path through the resistor and the Zener diode is still there.'],
          [
            'Yes, through the Zener diode.',
            'Right. It even gets more current then, because the load takes none.',
            true,
          ],
          ['Only at the start.', 'Not quite. The current flows all the time.'],
        ],
      },
    ],
  },
  'npn-switch': {
    minutes: 10,
    blocks: [
      {
        p: 'A {transistor} lets something weak control something strong. This is the idea that made computers possible.',
      },
      {
        live: 'npn',
        controls: [OHMS('R1', 'Base resistor', 1e3, 1e6)],
        reads: [I('L1', 'LED current', 1), I('R1', 'Base current')],
      },
      {
        p: 'The switch only carries a tiny current into the {base}. The transistor answers with a much bigger current from the collector to the emitter, and the LED lights.',
      },
      { h: 'Three legs' },
      {
        list: [
          '**Base:** the control. A small current goes in here.',
          '**Collector:** the big current comes in here, from the load.',
          '**Emitter:** both currents leave here, to ground.',
        ],
      },
      {
        p: 'Between base and emitter there is a diode inside. So the base sits at about `0.7 V` when it is on, and it always needs its **own resistor**, just like an LED.',
      },
      { h: 'Fully on' },
      {
        p: 'A transistor can pass about 100 to 200 times its base current. For a switch, do not count on that. Give the base about **one tenth** of the load current. Then the transistor is fully open, keeps very little voltage and stays cool.',
      },
      {
        p: 'Example: the load takes `50 mA`, so the base should get `5 mA`. From a `5 V` signal, `5 − 0.7 = 4.3 V` is left for the resistor. `4.3 ÷ 0.005 = 860 Ω`, so take `820 Ω` or `1 kΩ`.',
      },
      { key: 'Small current into the base, big current through the collector.' },
      { h: 'Where the load goes' },
      {
        p: 'With an NPN, the load sits between plus and the collector, and the emitter goes to ground. If you put the load below the emitter, the transistor cannot open fully.',
      },
      {
        challenge: 'The base resistor is so big that the LED is dim. Bring the LED current above 15 mA.',
        circuit: 'npn',
        start: { R1: { value: 1e6 } },
        goal: { part: 'L1', label: 'LED current', min: 15, max: 20, top: 25 },
        controls: [OHMS('R1', 'Base resistor', 1e3, 1e6)],
        solution: { R1: { value: 1e4 } },
      },
      {
        check: 'You connect the base straight to 5 V, with no resistor. What happens?',
        answers: [
          [
            'The transistor just switches on.',
            'Not quite. It does, but only for a moment. There is a diode between base and emitter, and nothing limits its current.',
          ],
          [
            'Far too much current goes into the base and it breaks.',
            'Yes. The base needs its own resistor, for the same reason as an LED.',
            true,
          ],
          ['Nothing.', 'Not quite. 5 V is far above the 0.7 V that the base needs.'],
        ],
      },
    ],
  },
  pnp: {
    minutes: 8,
    heading: 'PNP: switching from the top',
    blocks: [
      {
        p: 'An NPN switches the minus side of a load. Sometimes you want to switch the **plus** side. That is the job of a {PNP transistor|PNP}.',
      },
      {
        live: 'pnp',
        controls: [OHMS('R1', 'Base resistor', 1e3, 1e5)],
        reads: [I('L1', 'LED current', 1), I('R1', 'Base current'), V('Q1', 'Across the transistor')],
      },
      {
        p: 'Everything is mirrored. The emitter is at the top, at plus. The load hangs below, from the collector to ground. To turn it on, you pull the base **down**, and a small current flows **out** of it.',
      },
      {
        table: [
          ['', 'NPN', 'PNP'],
          ['Emitter goes to', 'ground', 'plus'],
          ['Load sits', 'above it', 'below it'],
          ['Turns on when the base is', 'pulled up', 'pulled down'],
          ['Arrow in the symbol', 'points out', 'points in'],
        ],
      },
      { pencil: 'PNP: the arrow Points iN' },
      { h: 'Turning it off' },
      {
        p: 'It turns off when the base is as high as the emitter. Leave the base open, and noise can turn it on a little. So put a resistor of about `10 kΩ` between base and emitter to hold it off.',
      },
      { h: 'The trap with small computers' },
      {
        p: 'A chip that runs on `5 V` cannot turn off a PNP that sits at `9 V`. Its highest output, `5 V`, still looks "low" compared to `9 V`. The usual answer is two transistors: the chip drives an NPN, and the NPN pulls down the base of the PNP.',
      },
      { key: 'NPN switches the ground side. PNP switches the plus side.' },
      {
        check:
          'You want a chip to turn an LED strip on and off, and you do not care which side is switched. What is simplest?',
        answers: [
          [
            'An NPN or MOSFET on the ground side.',
            'Yes. A low voltage from the chip is enough, whatever voltage the strip uses.',
            true,
          ],
          [
            'A PNP on the plus side.',
            'Not quite. It works, but if the strip has a higher voltage than the chip, you need a second transistor to turn it off.',
          ],
          ['Two PNPs.', 'Not quite. One transistor on the ground side does the job.'],
        ],
      },
    ],
  },
  mosfets: {
    minutes: 9,
    heading: 'MOSFETs: switching with voltage',
    blocks: [
      {
        p: 'A {MOSFET} does the same job as an NPN, but its control leg takes almost no current. It only wants a voltage. Turn the knob slowly.',
      },
      {
        live: 'mosfet',
        controls: [{ part: 'P1', key: 'pos', label: 'Knob position', unit: '', min: 0, max: 1, step: 0.01 }],
        reads: [I('L1', 'LED current', 1), V('M1', 'Across the MOSFET')],
      },
      {
        p: 'Nothing happens until the gate reaches about `2 V`. Just above that, the MOSFET opens wide, and almost no voltage is left across it. Little voltage times current means little {power}, so it stays cool even with big currents.',
      },
      { h: 'Three legs' },
      {
        list: [
          '**Gate:** the control. It is insulated, so no steady current flows in.',
          '**Drain:** the load is connected here.',
          '**Source:** goes to ground.',
        ],
      },
      { h: 'Choosing one' },
      {
        p: 'The data sheet gives a threshold voltage. That is where it **starts** to open, not where it is fully open. Look for the resistance when it is on, called `RDS(on)`, and check that it is given for the gate voltage you have.',
      },
      {
        table: [
          ['Your signal', 'You need'],
          ['`5 V`', 'A "logic level" type, such as `IRLZ44N`'],
          ['`3.3 V`', 'A type with `RDS(on)` given at `2.5 V` or `3.3 V`, such as `AO3400`'],
          ['`10 V` or more', 'Almost any type, such as `IRFZ44N`'],
        ],
      },
      { h: 'Two resistors to add' },
      {
        list: [
          '**About `100 kΩ` from gate to source.** The gate is like a small capacitor. If nothing drives it, it keeps its last state or picks up noise. This resistor holds it off.',
          '**About `100 Ω` between the chip and the gate.** It calms the short gulp of current when the gate fills.',
        ],
      },
      { key: 'NPN: controlled by current. MOSFET: controlled by voltage.' },
      {
        careful:
          'A spark from your finger can break the gate, and you do not see it. Touch something metal that is grounded before you pick one up.',
      },
      {
        check: 'A MOSFET gets very hot while it switches a motor from a 3.3 V chip. What is the most likely reason?',
        answers: [
          [
            'The gate voltage is too low to open it fully.',
            'Yes. Half open means more voltage across it, and that turns into heat. Choose a type that is made for 3.3 V.',
            true,
          ],
          ['The gate takes too much current.', 'Not quite. The gate takes almost no steady current.'],
          ['MOSFETs always get hot.', 'Not quite. One that is fully open wastes very little power.'],
        ],
      },
    ],
  },
  'relays-and-motors': {
    minutes: 9,
    blocks: [
      {
        p: 'A {relay} is a switch that is moved by a magnet. A small current in its coil pulls a contact, and the contact can switch something completely separate. Motors have coils inside too, and both bring the same problem.',
      },
      {
        live: 'coil',
        speed: 0.01,
        reads: [I('K', 'Coil current', 1), V('Q', 'At the collector')],
        scope: { seconds: 0.02, range: [0, 12], step: 2, probes: [['Collector', [400, 180]]] },
      },
      {
        p: 'Turn the switch on and off, and watch the line at the moment you turn it off. The coil wants its current to go on, so it pushes the collector **above** the `9 V` of the battery. The diode opens at about `0.7 V` more, and the current runs in a circle through coil and diode until it is gone.',
      },
      {
        p: 'Without the diode there is no such circle. The voltage would climb to a hundred volts or more, and the transistor would die, today or after a week.',
      },
      { key: 'Every coil that is switched needs a diode across it.' },
      { h: 'Which way round?' },
      {
        p: 'The stripe goes to **plus**. In normal use the diode blocks and does nothing. It only works in the moment after switching off. The other way round it is a {short circuit}.',
      },
      { h: 'Relay or transistor?' },
      {
        table: [
          ['', 'Relay', 'MOSFET'],
          ['Speed', 'slow, you hear it click', 'very fast, can dim'],
          ['Life', 'wears out', 'almost endless'],
          ['Separation', 'the two sides do not touch', 'shares its ground'],
          ['Coil current', '`30` to `80 mA` all the time', 'none'],
        ],
      },
      { h: 'Motors take more than you think' },
      {
        p: 'When a motor starts, or when it is blocked, it takes 5 to 10 times its normal current. Choose the transistor and the supply for that, and put a big capacitor near the motor. For both directions you need four transistors in an H shape. Buy that as a ready-made chip, called a motor driver.',
      },
      {
        careful:
          'Many relays are sold for switching {mains}. Do not do that in this course. Use them for low voltages only.',
      },
      {
        check: 'You put the diode across the relay coil the wrong way round and switch on. What happens?',
        answers: [
          [
            'The relay works, but without protection.',
            'Not quite. The diode now points from plus to the transistor, so it conducts right away.',
          ],
          [
            'The diode makes a short circuit past the coil.',
            'Yes. Current goes through the diode instead of the coil, and the diode or the transistor burns.',
            true,
          ],
          ['Nothing changes, diodes work both ways.', 'Not quite. The direction is the whole point of a diode.'],
        ],
      },
    ],
  },
}

/* Track: Digital logic */
const OHMS = (part, label, min = 47, max = 1e5) => ({ part, label, unit: 'Ω', min, max })
const I = (part, label = 'Current', lead) => ({ label, show: 'amps', part, lead })
const V = (part, label, lead) => ({ label, show: 'volts', part, lead })

export default {
  'ones-and-zeros': {
    minutes: 7,
    heading: 'Ones, zeros and voltage levels',
    blocks: [
      {
        p: 'Digital chips know only two states. We call them 1 and 0, or high and low. In the wire they are just voltages: near the supply means 1, near ground means 0.',
      },
      {
        p: 'Why throw away everything in between? Because it makes circuits tough. A little {noise} on a wire does not matter, as long as a 1 still looks like a 1.',
      },
      { h: 'What counts as 1?' },
      {
        table: [
          ['Supply', 'Surely 0', 'Surely 1'],
          ['`5 V` (74HC types)', 'below `1.5 V`', 'above `3.5 V`'],
          ['`3.3 V` (74HC types)', 'below `1 V`', 'above `2.3 V`'],
        ],
      },
      {
        p: 'Between those two limits the chip may decide either way. Keep your signals out of that zone, and pass through it quickly.',
      },
      { key: 'Near the supply is 1. Near ground is 0. Avoid the middle.' },
      { h: 'An input must never hang in the air' },
      { live: 'gate', reads: [I('L1', 'LED current', 1)] },
      {
        p: 'Look at the two resistors of `10 kΩ` that go to ground. When a switch is open, its input would be connected to nothing, and it could read anything, even your hand nearby. The {pull-down resistor} makes sure that "nothing" means 0. A {pull-up resistor} to plus does the opposite: "nothing" means 1.',
      },
      { h: 'Joining 5 V and 3.3 V chips' },
      {
        p: 'Many newer chips use `3.3 V`, and `5 V` on their input can break them. A {voltage divider} brings a slow signal down. For fast or two-way signals, buy a small level shifter module.',
      },
      {
        check: 'A 5 V chip of the 74HC type gets 2.5 V at an input. What does it read?',
        answers: [
          ['1', 'Not quite. It might, but you cannot count on it.'],
          ['0', 'Not quite. It might, but you cannot count on it.'],
          [
            'You cannot know',
            'Right. 2.5 V is in the zone between the two limits. A good circuit never stays there.',
            true,
          ],
        ],
      },
    ],
  },
  'logic-gates': {
    minutes: 8,
    blocks: [
      {
        p: 'A {logic gate} looks at its inputs and gives one answer. Click the two switches and find out when the LED lights.',
      },
      { live: 'gate', reads: [I('L1', 'LED current', 1)] },
      {
        p: 'This is an **AND** gate: both must be on. A washing machine needs one: start only if the door is closed AND the button is pressed.',
      },
      { h: 'The whole family' },
      {
        table: [
          ['A', 'B', 'AND', 'OR', 'XOR', 'NAND', 'NOR'],
          ['0', '0', '0', '0', '0', '1', '1'],
          ['0', '1', '0', '1', '1', '1', '0'],
          ['1', '0', '0', '1', '1', '1', '0'],
          ['1', '1', '1', '1', '0', '0', '0'],
        ],
      },
      {
        p: 'Such a list is called a truth table. OR means "one or both". XOR means "exactly one". The N at the start means "not": the opposite answer.',
      },
      { h: 'NAND can do everything' },
      { live: 'nand', reads: [I('L1', 'LED current', 1)] },
      {
        p: 'The LED is off only when both switches are on. Join both inputs of a NAND, and you get a NOT: 1 becomes 0 and 0 becomes 1. From NAND gates alone you can build every other gate, and even a whole computer.',
      },
      { h: 'A lamp with two switches' },
      { live: 'xor', reads: [I('L1', 'LED current', 1)] },
      { p: 'XOR behaves like the light on a staircase: flip either switch, and the light changes.' },
      { key: 'AND: all. OR: at least one. XOR: exactly one.' },
      {
        check:
          'An alarm must sound when the door OR the window is opened. Each sensor gives 1 when opened. Which gate?',
        answers: [
          ['AND', 'Not quite. Then both would have to be open at the same time.'],
          ['OR', 'Yes. One of them is enough, and both together also work.', true],
          ['XOR', 'Not quite. With both open, XOR gives 0 and the alarm would stop.'],
        ],
      },
    ],
  },
  'timer-555': {
    minutes: 10,
    heading: 'The 555 timer',
    blocks: [
      {
        p: 'The 555 is a chip from 1972, and it is still sold everywhere. With two resistors and a capacitor it blinks or makes a tone, all by itself.',
      },
      {
        live: 'blinker',
        controls: [OHMS('R1', 'R1', 1e3, 1e5), OHMS('R2', 'R2', 1e3, 2.2e5)],
        reads: [I('L1', 'LED current', 1), V('C1', 'Across the capacitor')],
        scope: {
          seconds: 4,
          range: [0, 10],
          step: 2,
          probes: [
            ['Capacitor', [280, 240]],
            ['Output', [500, 220]],
          ],
        },
      },
      { h: 'What it does' },
      {
        steps: [
          'The capacitor fills through R1 and R2. The output is on.',
          'At **two thirds** of the supply the chip turns the output off and opens its discharge leg to ground.',
          'The capacitor empties through R2.',
          'At **one third** of the supply it turns the output on again, and everything repeats.',
        ],
      },
      {
        p: 'You see it in the picture: the capacitor swings between `3 V` and `6 V` on a `9 V` battery. The supply voltage does not change the speed, because both limits move with it. That was the clever idea.',
      },
      { h: 'Choose the speed' },
      { key: 'Frequency = 1.44 ÷ ((R1 + 2 × R2) × C).' },
      {
        p: 'With `10 kΩ`, `68 kΩ` and `10 µF`: `1.44 ÷ (146,000 × 0.00001) = 1 Hz`. One blink each second. Use `10 nF` in place of `10 µF`, and you get about `1000 Hz`, a tone.',
      },
      {
        p: 'It is on longer than it is off, because it fills through both resistors and empties through only one. Make R1 small compared to R2, and the two get almost equal. But keep R1 at `1 kΩ` or more, or the chip shorts the supply through it.',
      },
      {
        list: [
          'The reset leg (4) goes to plus. Our drawing leaves it out.',
          'Put `100 nF` between plus and ground, close to the chip.',
        ],
      },
      {
        check: 'You want it to blink half as fast. What do you change?',
        answers: [
          ['A capacitor that is twice as big', 'Yes. It takes twice as long to fill and to empty.', true],
          [
            'A battery with half the voltage',
            'Not quite. The two limits move with the supply, so the speed stays the same.',
          ],
          ['A bigger resistor at the LED', 'Not quite. That only makes the LED dimmer.'],
        ],
      },
    ],
  },
  'flip-flops': {
    minutes: 8,
    heading: 'Flip-flops: one bit of memory',
    blocks: [
      {
        p: 'A gate forgets at once: when the input changes, the answer changes. A {flip-flop} remembers. It holds one {bit} until you tell it to look again.',
      },
      { live: 'memory', reads: [I('L1', 'Red: output Q'), I('L2', 'Green: not Q')] },
      { h: 'Try this' },
      {
        steps: [
          'Turn on the upper switch. That is the data. Nothing happens.',
          'Press the button. That is the {clock}. Now the red LED comes on.',
          'Turn the switch off. The red LED stays on: it remembers.',
          'Press the button again. Now it takes over the new value.',
        ],
      },
      {
        p: 'The chip looks at the data input only in the moment when the clock goes from 0 to 1. This moment is called the rising edge. Before and after it, the data can do what it wants.',
      },
      { key: 'On each clock edge, the output takes over the input.' },
      { h: 'Why this matters' },
      {
        p: 'Eight of them side by side hold one byte. Your computer is made of gates that work something out and flip-flops that keep the result, all moving forward together, with every tick of one clock.',
      },
      { h: 'Press on, press off' },
      {
        p: 'Join the "not Q" output to the data input. Now each press takes over the opposite of the last value: on, off, on, off. You will use that in the next lesson.',
      },
      {
        p: 'With a real button you will see it miss or count twice. The metal **bounces**: it closes and opens several times within a few thousandths of a second. A resistor and a small capacitor at the button hide this.',
      },
      {
        check: 'The clock stays at 1 and the data input changes from 0 to 1. What does the output do?',
        answers: [
          ['It changes at once.', 'Not quite. The chip only looks when the clock goes from 0 to 1.'],
          ['Nothing, until the next clock edge.', 'Right. A steady clock, high or low, changes nothing.', true],
          ['It goes back to 0.', 'Not quite. It keeps its last value.'],
        ],
      },
    ],
  },
  counters: {
    minutes: 9,
    heading: 'Counters and shift registers',
    blocks: [
      {
        p: 'Two flip-flops, each with its "not" output joined back to its own input. Press the button a few times and watch the two LEDs.',
      },
      { live: 'counter', reads: [I('D1', 'Left: worth 1'), I('D2', 'Right: worth 2')] },
      {
        p: 'The left one changes at each press. The right one changes each time the left one goes off. Read them as numbers: left is worth 1, right is worth 2.',
      },
      {
        table: [
          ['Presses', 'Left (1)', 'Right (2)', 'Sum'],
          ['0', 'off', 'off', '0'],
          ['1', 'on', 'off', '1'],
          ['2', 'off', 'on', '2'],
          ['3', 'on', 'on', '3'],
          ['4', 'off', 'off', '0 again'],
        ],
      },
      {
        p: 'This is counting in **binary**. Each further flip-flop is worth twice as much: 1, 2, 4, 8. Four of them count from 0 to 15, eight from 0 to 255.',
      },
      { h: 'Ready-made counters' },
      {
        p: 'Nobody builds a counter from single flip-flops. A `CD4017` lights ten outputs one after the other, which is perfect for a running light or a dice. A `74HC393` holds two counters of four bits.',
      },
      { h: 'Shift register: many LEDs, few wires' },
      {
        p: 'Put flip-flops in a row, so that each hands its bit to the next at every clock. Now you can push in 8 bits one by one through a single wire, and see all 8 at once on 8 legs. That is a shift register, such as the `74HC595`.',
      },
      {
        list: [
          'It needs three wires from your small computer: data, clock and "show it now".',
          'Its output feeds the next chip. So with the same three wires you can control 16, 24 or 64 LEDs.',
          'Each LED needs its own resistor. All LEDs of one chip together should stay below `70 mA`.',
        ],
      },
      { key: 'Each flip-flop in a counter is worth twice the one before.' },
      { h: 'Your project: an electronic dice' },
      {
        p: 'A fast 555 drives a counter with six outputs. While you hold the button, it runs far too fast to follow. Let go, and it stops at a number that nobody could plan.',
      },
      {
        check: 'How many different numbers can 6 flip-flops count?',
        answers: [
          ['6', 'Not quite. Each one doubles the number of states.'],
          ['12', 'Not quite. It is not 6 × 2, but 2 × 2 × 2 × 2 × 2 × 2.'],
          ['64', 'Yes. From 0 to 63.', true],
        ],
      },
    ],
  },
}

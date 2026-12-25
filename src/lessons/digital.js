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
        p: 'Digital chips use only two states, called 1 and 0, or high and low. On the wire they are voltages: near the supply means 1, near ground means 0.',
      },
      {
        p: 'With only two states, a little {noise} on a wire does no harm, as long as the voltage stays in the right range.',
      },
      { h: 'Which voltages count as 0 and 1' },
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
      { h: 'Never leave an input unconnected' },
      { live: 'gate', reads: [I('L1', 'LED current', 1)] },
      {
        p: 'Look at the two resistors of `10 kΩ` that go to ground. Without them, an open switch would leave its input connected to nothing. Such an input can read 0 or 1 at random, and even a hand nearby can change it. The {pull-down resistor} makes the input 0 when the switch is open. A {pull-up resistor} to plus does the opposite: the input is 1 when the switch is open.',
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
        p: 'A {logic gate} has one output that depends on its inputs. Click the two switches and find out when the LED lights.',
      },
      { live: 'gate', reads: [I('L1', 'LED current', 1)] },
      {
        p: 'This is an **AND** gate: both must be on. A washing machine uses this rule: start only if the door is closed AND the button is pressed.',
      },
      { h: 'The common gates' },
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
        p: 'This is called a truth table. OR means "one or both". XOR means "exactly one". The N at the start means "not": the output is the opposite.',
      },
      { h: 'Other gates from NAND' },
      { live: 'nand', reads: [I('L1', 'LED current', 1)] },
      {
        p: 'The LED is off only when both switches are on. Join both inputs of a NAND, and you get a NOT: 1 becomes 0 and 0 becomes 1. You can build every other gate from NAND gates alone.',
      },
      { h: 'A lamp with two switches' },
      { live: 'xor', reads: [I('L1', 'LED current', 1)] },
      { p: 'XOR works like a staircase light: flip either switch, and the light changes.' },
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
        p: 'The 555 is a chip from 1972 that is still sold everywhere. With two resistors and a capacitor it blinks an LED or makes a tone.',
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
        p: 'The oscilloscope shows it: the capacitor swings between `3 V` and `6 V` on a `9 V` battery. The supply voltage does not change the speed, because both limits move with it.',
      },
      { h: 'Choose the speed' },
      { key: 'Frequency = 1.44 ÷ ((R1 + 2 × R2) × C).' },
      {
        p: 'With `10 kΩ`, `68 kΩ` and `10 µF`: `1.44 ÷ (146,000 × 0.00001) = 1 Hz`. One blink each second. Use `10 nF` in place of `10 µF`, and you get about `1000 Hz`, a tone.',
      },
      {
        p: 'The output is on longer than it is off, because the capacitor fills through both resistors and empties through only one. Make R1 small compared to R2, and the two times get almost equal. But keep R1 at `1 kΩ` or more, or the chip shorts the supply through it.',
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
        p: 'The output of a gate changes as soon as its inputs change. A {flip-flop} has memory: it holds one {bit} until a signal tells it to take a new one.',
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
        p: 'The chip looks at the data input only at the moment when the clock goes from 0 to 1. This moment is called the rising edge. Changes of the data before or after it have no effect.',
      },
      { key: 'On each clock edge, the output takes over the input.' },
      { h: 'Where flip-flops are used' },
      {
        p: 'Eight of them side by side hold one byte. In a computer, gates work out a result and flip-flops store it at each tick of a clock.',
      },
      { h: 'One button for on and off' },
      {
        p: 'Join the "not Q" output to the data input. Now each press takes over the opposite of the last value: on, off, on, off. You will use that in the next lesson.',
      },
      {
        p: 'With a real button, a press sometimes seems to do nothing or counts twice. The metal **bounces**: it closes and opens several times within a few thousandths of a second. A resistor and a small capacitor at the button hide this.',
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
        p: 'You can buy a counter as one chip. A `CD4017` lights ten outputs one after the other, for a running light or a dice. A `74HC393` holds two counters of four bits.',
      },
      { h: 'Shift register: many LEDs, few wires' },
      {
        p: 'Put flip-flops in a row, so that each hands its bit to the next at every clock. You push in 8 bits one by one through a single wire, and all 8 appear on 8 legs. This is a shift register, such as the `74HC595`.',
      },
      {
        list: [
          'It needs three wires from the microcontroller: data, clock and "show it now".',
          'Its output feeds the next chip. So with the same three wires you can control 16, 24 or 64 LEDs.',
          'Each LED needs its own resistor. All LEDs of one chip together should stay below `70 mA`.',
        ],
      },
      { key: 'Each flip-flop in a counter is worth twice the one before.' },
      { h: 'Your project: an electronic dice' },
      {
        p: 'A fast 555 drives a counter with six outputs. While you hold the button, it runs far too fast to follow. Let go, and it stops at a random number.',
      },
      {
        check: 'How many different numbers can 6 flip-flops count?',
        answers: [
          ['6', 'Not quite. Each one doubles the number of states.'],
          ['12', 'Not quite. Each one doubles the count: 2 × 2 × 2 × 2 × 2 × 2.'],
          ['64', 'Yes. From 0 to 63.', true],
        ],
      },
    ],
  },
}

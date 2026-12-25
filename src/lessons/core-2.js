/* Modules 5 to 7 */
const OHMS = (part, label, min = 47, max = 1e5) => ({ part, label, unit: 'Ω', min, max })
const FREQ = (part, min = 100, max = 2e4) => ({
  part,
  key: 'freq',
  label: 'Frequency',
  unit: 'Hz',
  min,
  max,
  list: [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 1600, 2000, 5000, 1e4, 2e4],
})
const HEIGHT = (part, label, min, max, step) => ({ part, key: 'amp', label, unit: 'V', min, max, step })
const I = (part, label = 'Current', lead) => ({ label, show: 'amps', part, lead })
const V = (part, label, lead) => ({ label, show: 'volts', part, lead })

export default {
  'ac-and-dc': {
    minutes: 7,
    blocks: [
      { p: 'Until now the current always went the same way around. Here it changes direction.' },
      {
        live: 'wave',
        controls: [HEIGHT('V', 'Height of the wave', 1, 5, 0.5), FREQ('V', 1, 5)],
        reads: [I('R')],
        scope: { seconds: 2, range: [-6, 6], step: 3, probes: [['Source', [220, 80]]] },
      },
      {
        p: 'The dots move forward, stop, and move back, again and again. This is {alternating current}, or **AC**. What a battery gives is {direct current}, or **DC**.',
      },
      { h: 'Negative voltage' },
      {
        p: 'The line goes under `0 V`. A negative voltage means that the push is now the other way around, compared to the point that we call {ground}.',
      },
      { h: 'Where each one is used' },
      {
        table: [
          ['DC', 'AC'],
          ['Batteries, USB', 'Wall sockets'],
          ['Every chip, every LED', 'Big motors, transformers'],
          ['Cars, phones, computers inside', 'Sound and radio signals'],
        ],
      },
      {
        p: 'The {mains} is AC because a {transformer} can then change its voltage easily. High voltage travels far with little loss, and near your home it is brought down. Your devices turn it into DC again.',
      },
      { p: 'Sound is AC too. The voltage from a microphone swings to both sides of zero, like the air pressure does.' },
      { key: 'DC flows one way. AC goes back and forth.' },
      {
        check: 'You connect an LED with its resistor to a slow AC source. What do you see?',
        answers: [
          [
            'It glows steadily.',
            'Not quite. Half of the time the current would have to flow backwards, and an LED blocks that.',
          ],
          [
            'It blinks: on in one half of the wave, off in the other.',
            'Yes. An LED is a diode, so it only lights in one direction.',
            true,
          ],
          ['It stays dark.', 'Not quite. In one half of the wave the direction is right, and it lights.'],
        ],
      },
    ],
  },
  frequency: {
    minutes: 8,
    heading: 'Frequency, period and size',
    blocks: [
      { p: 'Two numbers describe most waves: how often they repeat, and how high they go.' },
      {
        live: 'tone',
        speed: 0.001,
        controls: [FREQ('V', 200, 5000), HEIGHT('V', 'Height of the wave', 0.5, 5, 0.5)],
        reads: [I('R')],
        scope: { seconds: 0.005, range: [-6, 6], step: 3, probes: [['Source', [220, 80]]] },
      },
      { p: 'Time runs 1000 times slower here. Raise the {frequency} and the waves move closer together.' },
      { h: 'Frequency and period' },
      {
        list: [
          '**{Frequency}** is how many times it repeats each second, in hertz (Hz).',
          '**{Period}** is how long one repeat takes, in seconds.',
        ],
      },
      { key: 'Period = 1 ÷ frequency.' },
      { pencil: '1000 Hz: one wave takes 1 ms' },
      {
        table: [
          ['Signal', 'Frequency', 'Period'],
          ['Mains in Europe', '`50 Hz`', '`20 ms`'],
          ['The note A on a guitar tuner', '`440 Hz`', 'about `2.3 ms`'],
          ['Highest sound we hear', 'about `20 kHz`', '`50 µs`'],
          ['WiFi', '`2.4 GHz`', 'less than a billionth of a second'],
        ],
      },
      { h: 'Amplitude, peak to peak and RMS' },
      {
        list: [
          '**{Amplitude}**, or peak: from the middle to the top.',
          '**Peak to peak:** from the bottom to the top, so twice as much.',
          '**RMS:** the DC voltage that would make the same heat. For a smooth sine wave it is `0.71 ×` the peak.',
        ],
      },
      { p: 'A meter shows RMS. So when it says `230 V` for the mains in Europe, the real peak is about `325 V`.' },
      {
        check: 'One full wave takes 4 ms. What is the frequency?',
        answers: [
          ['4 Hz', 'Not quite. Turn it around: 1 ÷ 0.004.'],
          ['250 Hz', 'Yes. 1 ÷ 0.004 s = 250 times each second.', true],
          ['4000 Hz', 'Not quite. That wave would take only a quarter of a millisecond.'],
        ],
      },
    ],
  },
  oscilloscope: {
    minutes: 9,
    blocks: [
      {
        p: 'A meter shows one number. An {oscilloscope} draws the voltage while it changes: time goes from left to right, and voltage goes up and down. You have already used a simple one in the last lessons.',
      },
      {
        live: 'mystery',
        speed: 0.001,
        reads: [I('R')],
        scope: { seconds: 0.002, range: [-4, 4], step: 2, probes: [['Unknown signal', [220, 80]]] },
      },
      { h: 'How to read this signal' },
      {
        steps: [
          'Read the scale above the picture: how much time and how much voltage is one square?',
          'Count the squares for **one full wave**. Here it is two squares.',
          'Multiply: `2 × 200 µs = 400 µs`. That is the {period}.',
          'Turn it around: `1 ÷ 0.0004 = 2500 Hz`.',
          'Count the squares from the middle to the top. Here it is one square of `2 V`.',
        ],
      },
      { key: 'Number of squares × scale = the value.' },
      { h: 'The three main controls' },
      {
        table: [
          ['Control', 'What it does'],
          ['Time per square', 'Zooms left and right'],
          ['Volts per square', 'Zooms up and down'],
          ['Trigger', 'Starts each picture at the same point of the wave, so it stands still'],
        ],
      },
      { p: 'If the picture runs across the screen, the trigger level is wrong. Put it in the middle of the wave.' },
      { h: 'The clip on the probe' },
      {
        p: 'The small crocodile clip on the probe is **ground**. In many scopes it is joined to the earth of the wall socket. Connect it only to the ground of your circuit. On any other point it can make a {short circuit}.',
      },
      {
        careful:
          'Never use a normal oscilloscope on anything that is connected to the {mains}. Use it on circuits that run from a battery.',
      },
      {
        p: 'You do not need to buy one now. The sandbox has a scope with two probes, which is enough for the whole course.',
      },
      {
        check: 'One wave is 5 squares wide, and one square is 1 ms. What is the frequency?',
        answers: [
          ['200 Hz', 'Yes. 5 × 1 ms = 5 ms, and 1 ÷ 0.005 = 200.', true],
          ['5 Hz', 'Not quite. First find the period, 5 ms, then divide 1 by it.'],
          ['5000 Hz', 'Not quite. That would be a wave of 0.2 ms.'],
        ],
      },
    ],
  },
  impedance: {
    minutes: 9,
    blocks: [
      {
        p: 'A resistor treats all signals the same. How much a capacitor or a coil holds back depends on how fast the signal changes.',
      },
      {
        live: 'acCap',
        speed: 0.001,
        controls: [FREQ('V1')],
        reads: [I('C1', 'Current', 1)],
        scope: {
          seconds: 0.004,
          range: [-3, 3],
          step: 1,
          probes: [
            ['Source', [100, 100]],
            ['Capacitor', [340, 100]],
          ],
        },
      },
      {
        p: 'Raise the frequency. The {capacitor} lets more and more current through, so less voltage stays across it.',
      },
      { live: 'acCoil', speed: 0.001, controls: [FREQ('V1')], reads: [I('L1', 'Current', 1)] },
      { p: 'The coil does the opposite: the faster the signal, the less gets through.' },
      { h: 'Impedance' },
      { p: '{Impedance} is how hard it is for a changing current to flow. It is measured in ohms, like resistance.' },
      {
        table: [
          ['Part', 'Slow signal', 'Fast signal'],
          ['Resistor', 'same effect', 'same effect'],
          ['Capacitor', 'blocks', 'lets through'],
          ['Inductor', 'lets through', 'blocks'],
        ],
      },
      {
        p: 'For a capacitor the formula is `1 ÷ (6.28 × frequency × capacitance)`. So `100 nF` is about `16 kΩ` at `100 Hz`, but only `160 Ω` at `10 kHz`.',
      },
      {
        p: 'You will also see the word on speakers (`8 Ω`) and headphones (`32 Ω`). It tells you how much current they will take from the amplifier.',
      },
      { key: 'Capacitors pass fast changes. Coils pass slow ones.' },
      {
        check: 'You want to block DC but let music through. What do you put in the wire?',
        answers: [
          ['A capacitor', 'Yes. DC does not change, so it is blocked. Music changes all the time, so it passes.', true],
          ['An inductor', 'Not quite. That does the opposite: DC passes and fast signals are held back.'],
          ['A resistor', 'Not quite. A resistor holds back both in the same way.'],
        ],
      },
    ],
  },
  filters: {
    minutes: 10,
    blocks: [
      {
        p: 'Build a {voltage divider} from a resistor and a capacitor. Now the share depends on the frequency. This is a {filter}.',
      },
      { h: 'Low pass: keep the slow, drop the fast' },
      {
        live: 'lowpass',
        speed: 0.001,
        controls: [FREQ('V'), OHMS('R', 'Resistor', 100, 1e5)],
        reads: [V('C', 'Output right now')],
        scope: {
          seconds: 0.004,
          range: [-3, 3],
          step: 1,
          probes: [
            ['Input', [100, 80]],
            ['Output', [220, 80]],
          ],
        },
      },
      {
        p: 'At `100 Hz` the output is as high as the input. At `10 kHz` almost nothing is left. The capacitor leads the fast part of the signal to ground.',
      },
      { h: 'High pass: swap the two parts' },
      {
        live: 'highpass',
        speed: 0.001,
        controls: [FREQ('V')],
        reads: [V('R', 'Output right now')],
        scope: {
          seconds: 0.004,
          range: [-3, 3],
          step: 1,
          probes: [
            ['Input', [100, 80]],
            ['Output', [220, 80]],
          ],
        },
      },
      { p: 'The same parts in the other order keep the fast signals and drop the slow ones.' },
      { h: 'The cutoff' },
      { p: 'The border between the two is called the **cutoff**. There the output has fallen to about 71 percent.' },
      { key: 'Cutoff = 1 ÷ (6.28 × R × C).' },
      { pencil: '1 kΩ and 100 nF: about 1600 Hz' },
      {
        p: 'The output falls gradually. In a low pass, far above the cutoff, twice the frequency means half the output. For a steeper slope you use more than one filter.',
      },
      {
        list: [
          'A tone knob on a guitar is a low pass with a {potentiometer}.',
          'A small speaker gets a high pass, because low notes could damage it.',
          'A low pass before a sensor input takes away {noise}.',
        ],
      },
      {
        check: 'Your sensor changes slowly, but the reading jumps because of fast noise. Which filter helps?',
        answers: [
          ['A low pass', 'Yes. It keeps the slow signal of the sensor and drops the fast noise.', true],
          ['A high pass', 'Not quite. That would keep the noise and remove the sensor signal.'],
          ['No filter can help', 'Not quite. The two are at very different speeds, so a filter separates them well.'],
        ],
      },
    ],
  },
  decibels: {
    minutes: 7,
    blocks: [
      {
        p: 'Sound and radio signals cover a huge range. The loudest sound you can stand has about a million times the pressure of the quietest you can hear. {Decibel|Decibels} fit such numbers into a short scale.',
      },
      { h: 'Multiplying becomes adding' },
      { p: 'A decibel value always **compares** two sizes. Each step of `20 dB` means 10 times the voltage.' },
      {
        table: [
          ['dB', 'Voltage', 'Power'],
          ['`+40`', '100 times', '10,000 times'],
          ['`+20`', '10 times', '100 times'],
          ['`+6`', '2 times', '4 times'],
          ['`0`', 'the same', 'the same'],
          ['`−3`', '0.71 times', 'half'],
          ['`−6`', 'half', 'a quarter'],
          ['`−20`', 'a tenth', 'a hundredth'],
        ],
      },
      {
        p: 'Learn three facts: `6 dB` is double, `20 dB` is ten times, and a minus sign means smaller. You get other values by adding. An amplifier with `26 dB` makes the voltage `10 × 2 = 20` times bigger, because `26 = 20 + 6`.',
      },
      { key: '+6 dB doubles the voltage. +20 dB makes it 10 times bigger.' },
      { h: 'What 0 dB means' },
      {
        p: 'Sometimes a letter tells what the `0` is. `dBV` compares with `1 V`. `dBu` compares with `0.775 V` and is used in studios. For loudness in air, `0 dB` is about the quietest sound a person can hear.',
      },
      { h: 'Reading a filter chart' },
      {
        p: 'A chart in a data sheet has frequency from left to right and dB from bottom to top. A flat line at `0 dB` means that the signal passes unchanged. The cutoff of a filter is where the line has dropped to `−3 dB`.',
      },
      {
        careful:
          'Loud sound harms your ears for good. Above about `85 dB`, time matters: the louder it is, the shorter you can listen safely. Test headphone circuits at low volume, and not on your ears first.',
      },
      {
        check: 'An amplifier has a gain of 40 dB. The input is 10 mV. What comes out?',
        answers: [
          ['400 mV', 'Not quite. 40 dB does not mean 40 times. It is 20 + 20, so 10 × 10 times.'],
          ['1 V', 'Yes. 40 dB is 100 times, and 100 × 10 mV = 1 V.', true],
          ['50 mV', 'Not quite. Decibels are not added to the voltage.'],
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- Module 6 */
  batteries: {
    minutes: 8,
    blocks: [
      {
        p: 'A battery has two numbers: the voltage, and how much charge it holds. The second one is given in `mAh`, milliamps times hours.',
      },
      { key: 'Hours = capacity in mAh ÷ current in mA.' },
      {
        p: 'A `2000 mAh` cell can give `20 mA` for about `100 hours`. Expect a bit less, because the voltage falls as the cell empties and your circuit may stop early.',
      },
      {
        table: [
          ['Type', 'Voltage', 'Capacity, about'],
          ['Coin cell `CR2032`', '`3 V`', '`220 mAh`'],
          ['`9 V` block', '`9 V`', '`500 mAh`'],
          ['AAA alkaline', '`1.5 V`', '`1000 mAh`'],
          ['AA alkaline', '`1.5 V`', '`2500 mAh`'],
          ['Lithium cell `18650`', '`3.7 V`', '`2000` to `3500 mAh`'],
        ],
      },
      { h: 'The resistance inside the battery' },
      { p: 'Every battery has some resistance inside. Lower the load below and watch the voltage that arrives.' },
      {
        live: 'weak',
        controls: [
          OHMS('RL', 'Load', 10, 1e4),
          { ...OHMS('RI', 'Resistance inside the battery', 1, 100), list: [1, 2, 5, 10, 20, 50, 100] },
        ],
        reads: [V('RL', 'At the load', 1), I('RL')],
      },
      {
        p: 'With a small current you hardly notice it. With a big one the voltage of the battery drops. In an old battery this inner resistance is much higher. That is why an empty battery can still show almost full voltage on a meter, and then drop to a low voltage as soon as you use it.',
      },
      { h: 'Joining cells' },
      {
        list: [
          '**In series** the voltage adds up, and the capacity stays the same.',
          'Always use cells of the same type and age. Never mix full and empty ones.',
          'Do not put batteries in parallel. One can push current into the other.',
        ],
      },
      {
        careful:
          'Small coin cells are very dangerous when swallowed. Keep them away from children, and call for medical help at once if it happens.',
      },
      {
        challenge:
          'This battery has 10 Ω inside. Find a load that takes 80 to 90 mA, and read what is left of the 9 V.',
        circuit: 'weak',
        start: { RI: { value: 10 }, RL: { value: 1000 } },
        goal: { part: 'RL', label: 'Current', min: 80, max: 90, top: 200 },
        controls: [OHMS('RL', 'Load', 47, 1e4)],
        solution: { RL: { value: 100 } },
      },
      {
        check: 'Your gadget takes 50 mA. How long does it run on AA cells of 2500 mAh, two in series?',
        answers: [
          [
            'About 50 hours',
            'Yes. 2500 ÷ 50 = 50. In series the voltage doubles, but the capacity stays 2500 mAh.',
            true,
          ],
          ['About 100 hours', 'Not quite. In series the capacity does not add up, only the voltage does.'],
          ['About 5 hours', 'Not quite. 2500 ÷ 50 = 50.'],
        ],
      },
    ],
  },
  rectifiers: {
    minutes: 9,
    blocks: [
      {
        p: 'The wall socket gives AC, and your circuit needs DC. Inside an old adapter there are four steps: a {transformer} makes the voltage smaller, diodes force one direction, a capacitor fills the gaps, and a regulator makes the voltage exact.',
      },
      {
        p: 'Here are the diodes and the capacitor, after the transformer. The source is low voltage, like everything in this course.',
      },
      {
        live: 'bridge',
        speed: 0.1,
        controls: [
          {
            part: 'C',
            label: 'Capacitor',
            unit: 'F',
            min: 1e-6,
            max: 2.2e-3,
            list: [1e-6, 1e-5, 4.7e-5, 1e-4, 2.2e-4, 4.7e-4, 1e-3, 2.2e-3],
          },
          OHMS('R', 'Load', 220, 1e4),
        ],
        reads: [V('R', 'Output', 1), I('R', 'Load current')],
        scope: { seconds: 0.04, range: [0, 10], step: 2, probes: [['Output', [500, 80]]] },
      },
      { h: 'Four diodes in a bridge' },
      {
        p: 'Follow the dots. In one half of the wave, two of the diodes conduct. In the other half, the other two do. Whichever end of the source is plus, it always reaches the same wire. This is a bridge {rectifier}. You can buy the four diodes as one part.',
      },
      {
        p: 'There are always two diodes in the path, so about `1.4 V` is lost. That is why the output is below the `8 V` peak of the source.',
      },
      { h: 'The capacitor' },
      {
        p: 'Make it small and you see the bumps: 100 of them each second, two for each wave of `50 Hz`. A bigger capacitor or a smaller load current means less ripple.',
      },
      { pencil: 'Ripple = load current ÷ (100 × capacitance), for 50 Hz' },
      { key: 'Diodes make one direction. The capacitor fills the gaps.' },
      {
        careful:
          'Do not build this for the {mains} and do not open adapters. Buy a finished one. The capacitor in a mains adapter stays charged to a deadly voltage after you unplug it.',
      },
      {
        check: 'The ripple is too big. What helps?',
        answers: [
          ['A bigger capacitor', 'Yes. It holds more charge, so its voltage falls less between two bumps.', true],
          ['A bigger load current', 'Not quite. The capacitor would empty faster and the ripple would grow.'],
          ['A diode with a higher voltage rating', 'Not quite. That only changes how much the diode can stand.'],
        ],
      },
    ],
  },
  'linear-regulators': {
    minutes: 9,
    blocks: [
      {
        p: 'The voltage of a battery drops, and an adapter has ripple. Many chips need a steady `5 V` or `3.3 V`. A linear {regulator} gives that. It is a small chip with three legs: in, ground and out.',
      },
      { h: 'How it works' },
      {
        p: 'A transistor inside works like a tap. The chip measures the output all the time: if the output falls, it opens the tap a little more. The voltage that is left over stays across the regulator, and there it becomes **heat**.',
      },
      { key: 'Heat = (input − output) × current.' },
      {
        p: 'Example: from `9 V` to `5 V` with `100 mA`. The regulator gets `4 V × 0.1 A = 0.4 W`. That is fine. With `500 mA` it is `2 W`, and without a {heat sink} the regulator gets far too hot. Many types then turn off to protect themselves.',
      },
      { h: 'The same job with a Zener diode' },
      {
        live: 'zener',
        controls: [{ part: 'B1', label: 'Battery voltage', unit: 'V', min: 0, max: 12, step: 0.5 }],
        reads: [V('R2', 'Output', 1), { label: 'Heat in the first resistor', show: 'watts', part: 'R1' }],
      },
      {
        p: 'Here the resistor takes the voltage that is left over. Raise the battery voltage: the output stays, and the heat goes up. A regulator holds the output much better, but the heat follows the same rule.',
      },
      { h: 'Choosing one' },
      {
        table: [
          ['Type', 'Output', 'Needs at the input'],
          ['`7805`', '`5 V`', 'at least about `7 V`'],
          ['`AMS1117-3.3`', '`3.3 V`', 'at least about `4.5 V`'],
          ['`MCP1700-3302`', '`3.3 V`', 'about `3.5 V`, good for batteries'],
        ],
      },
      {
        p: 'The extra voltage it needs is called **dropout**. A `7805` cannot make `5 V` from a `6 V` battery. Types with a small dropout are called LDO.',
      },
      {
        list: [
          'Put the capacitors from the data sheet directly at the input and output legs. Without them the output can start to swing.',
          'The order of the legs is not the same for each type. Check it every time.',
        ],
      },
      {
        check: 'You make 3.3 V from 12 V with a linear regulator, at 200 mA. How much heat is that?',
        answers: [
          ['About 0.7 W', 'Not quite. That is what your circuit uses: 3.3 × 0.2. The regulator gets the rest.'],
          [
            'About 1.7 W',
            'Yes. (12 − 3.3) × 0.2 = 1.74 W. That is too much for a small part without a heat sink.',
            true,
          ],
          ['None, it only controls.', 'Not quite. All the voltage that is left over becomes heat in the regulator.'],
        ],
      },
    ],
  },
  'switching-regulators': {
    minutes: 9,
    blocks: [
      {
        p: 'A linear regulator turns the voltage it does not need into heat. A switching regulator wastes much less: it takes small portions of energy and passes them on, thousands of times each second.',
      },
      { h: 'Down: the buck converter' },
      {
        p: 'Here the source works as a very fast switch. It gives `9 V` half of the time and `0 V` the other half. Time runs 10,000 times slower.',
      },
      {
        live: 'buck',
        speed: 0.0001,
        reads: [V('R', 'Output', 1), I('L', 'Coil current'), I('R', 'Load current')],
        scope: {
          seconds: 0.0002,
          range: [0, 10],
          step: 2,
          probes: [
            ['Switch', [100, 80]],
            ['Output', [220, 80]],
          ],
        },
      },
      {
        p: 'The coil and the capacitor smooth the portions into about `4.5 V`, half of the input. When the switch is on for a third of the time, you get a third of the voltage.',
      },
      {
        p: 'A closed switch has no voltage across it, and an open one has no current. So the switch hardly gets warm. Real ones reach 85 to 95 percent: only a small part of the energy is lost.',
      },
      { h: 'Up: the boost converter' },
      {
        p: 'A coil can also raise the voltage. The switch first connects the coil to ground, so that the current in it grows. Then the switch opens. The coil keeps its current going, and this pushes the voltage **up**. The current goes through a diode into the capacitor. This is how one cell of `3.7 V` gives `5 V` for USB.',
      },
      {
        table: [
          ['', 'Linear', 'Switching'],
          ['Can go', 'down only', 'down or up'],
          ['Heat', 'a lot', 'little'],
          ['Output', 'very clean', 'some fast noise'],
          ['Parts', 'few', 'coil, and a careful board'],
        ],
      },
      { key: 'Buck goes down, boost goes up, and both waste little.' },
      {
        p: 'Buy these as small ready-made modules. The design of the board is hard, because the currents change so fast.',
      },
      {
        careful:
          'Many modules have a small screw that sets the output. Turn it and measure the output **before** you connect your circuit. A new one can be set far too high.',
      },
      {
        check: 'You power a microphone amplifier from a battery and want no noise. Which one do you take?',
        answers: [
          ['A switching regulator', 'Not quite. Its fast switching can be heard or can disturb the small signal.'],
          [
            'A linear regulator',
            'Yes. The current is small, so the heat does not matter, and the output is very clean.',
            true,
          ],
          [
            'It makes no difference',
            'Not quite. A microphone signal is tiny, and noise on the supply gets into it easily.',
          ],
        ],
      },
    ],
  },
  lithium: {
    minutes: 9,
    heading: 'Lithium batteries, safely',
    blocks: [
      {
        p: 'Lithium cells hold a lot of energy in little space. That is why they are in every phone, and also why they can catch fire. You can use them safely only if you follow strict rules.',
      },
      {
        careful:
          'A lithium fire is very hot, and the smoke is poisonous. If a cell gets hot, hisses, smells sweet or swells, stop. Do not touch or charge it. Get away from it and warn others, and call the fire service if it burns.',
      },
      { h: 'The limits of one cell' },
      {
        table: [
          ['State', 'Voltage'],
          ['Full, never more', '`4.2 V`'],
          ['Normal', '`3.7 V`'],
          ['Empty, stop here', 'about `3.0 V`'],
          ['Damaged, do not charge again', 'below about `2.5 V`'],
        ],
      },
      {
        p: 'Too much voltage, a voltage that is too low, a short circuit, heat, and a hole or a bend: each of these can ruin a cell or set it on fire.',
      },
      { h: 'Protection board and charger' },
      {
        list: [
          '**The protection board** turns the cell off when it is too full, too empty or shorted. It is for emergencies.',
          '**The charger** fills the cell in the right way: a steady current first, then exactly `4.2 V` until the current gets small. It does not replace the protection board. You need both.',
        ],
      },
      { key: 'Buy a cell with protection. Charge it with a charger made for it.' },
      { h: 'Rules for your projects' },
      {
        steps: [
          'Buy cells from a seller you trust. A capacity that sounds too good is a lie: no `18650` holds `9900 mAh`.',
          'Use a finished charging module that has the protection on it, and check that its charging current fits the cell. A common limit is half of the capacity: `500 mA` for a `1000 mAh` cell.',
          'Many of these modules charge with `1 A`. That is too much for a small cell.',
          'Never solder directly on a cell. Buy one with wires, or use a holder.',
          'Charge on a plate or tile, away from things that burn, and stay near it.',
          'Do not charge below `0 °C`.',
          'Put tape on the ends of an old cell, and take it to a collection point.',
        ],
      },
      {
        check: 'You found an old lithium cell that shows 1.8 V. What now?',
        answers: [
          [
            'Charge it slowly.',
            'Not quite. It has been empty for too long. Inside, metal may have grown that can cause a short circuit while charging.',
          ],
          ['Take it to a collection point.', 'Right. It is damaged, and no charger makes it safe again.', true],
          ['Use it for something small.', 'Not quite. It is damaged and should not be used at all.'],
        ],
      },
    ],
  },
  protection: {
    minutes: 8,
    heading: 'Fuses and protection',
    blocks: [
      {
        p: 'A loose wire, a battery put in backwards or a slip with a screwdriver can damage a circuit or start a fire. Good protection limits the damage.',
      },
      { h: 'Against too much current' },
      {
        p: 'A {fuse} is a thin wire that melts first. It goes in the plus wire, right after the battery, so that everything behind it is protected. Choose it a bit above your normal current: for `300 mA`, take `500 mA`.',
      },
      {
        p: 'A **resettable fuse** (PTC) gets hot when the current is too high, and then lets almost nothing through. When it has cooled down, it works again. It is useful in USB projects.',
      },
      { p: 'A fuse protects against **fire**. It is too slow to save a chip or an LED.' },
      { h: 'Against the wrong direction' },
      {
        live: 'guard',
        controls: [{ part: 'B', label: 'Battery voltage', unit: 'V', min: -9, max: 12, step: 0.5 }],
        reads: [I('D', 'LED current', 1), V('G', 'Across the diode')],
      },
      {
        p: 'This is a diode in the plus wire, as in an earlier lesson. Some voltage is lost across it. With bigger currents, people use a MOSFET in place of the diode, because it loses much less.',
      },
      { h: 'Against voltage that is too high' },
      {
        list: [
          'A {Zener diode} across an input, with a resistor before it, cuts off everything above its own voltage.',
          'A TVS diode does the same for very short and strong spikes, such as a spark from your finger. Put one at every socket that people touch.',
          'A diode across each coil, as you saw with relays.',
        ],
      },
      {
        table: [
          ['Danger', 'Protection'],
          ['Short circuit', 'Fuse near the battery'],
          ['Battery backwards', 'Diode or MOSFET in the plus wire'],
          ['Spark from a finger', 'TVS diode at the socket'],
          ['Coil that is switched off', 'Diode across the coil'],
          ['Input that is too high', 'Resistor and Zener diode'],
        ],
      },
      { key: 'Fuse first, right after the battery.' },
      {
        careful:
          'If a fuse blows, find out why before you put in a new one. Never replace it with a bigger one or with a wire.',
      },
      {
        check: 'Where does the fuse belong?',
        answers: [
          ['Right after the plus of the battery', 'Yes. Then everything behind it is protected, also the wires.', true],
          [
            'Just before the most expensive part',
            'Not quite. A short circuit before that point would not be protected.',
          ],
          [
            'In parallel with the battery',
            'Not quite. That would be a short circuit. A fuse goes in the path, in series.',
          ],
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- Module 7 */
  'transistor-amplifier': {
    minutes: 11,
    blocks: [
      {
        p: 'As a switch, a transistor is fully on or fully off. Hold it **half open**, and it becomes an amplifier: a small wave at the base makes a bigger wave at the collector.',
      },
      {
        live: 'amplifier',
        speed: 0.001,
        controls: [HEIGHT('V', 'Input', 0.05, 1.5, 0.05), OHMS('RC', 'Collector resistor', 1e3, 1e4)],
        reads: [V('Q', 'Across the transistor')],
        scope: {
          seconds: 0.004,
          range: [0, 10],
          step: 2,
          probes: [
            ['Input at the base', [220, 220]],
            ['Collector', [380, 180]],
          ],
        },
      },
      { h: 'Step one: find a resting point' },
      {
        p: 'With no signal, the collector should sit near the middle, so the wave has room both up and down. Two resistors make a {voltage divider} that holds the base at about `1.6 V`. The emitter sits `0.7 V` below, so about `0.9 V` is across its resistor of `1 kΩ`, and `0.9 mA` flows.',
      },
      {
        p: 'That same current goes through the collector resistor: `0.9 mA × 4.7 kΩ = 4.2 V`. So the collector rests at about `9 − 4.2 = 4.8 V`, near the middle.',
      },
      { h: 'Step two: the gain' },
      {
        p: 'When the base goes up a little, the emitter follows, and the current grows. The bigger collector resistor turns the same change into a bigger voltage.',
      },
      { key: 'Gain = collector resistor ÷ emitter resistor.' },
      {
        p: 'Here that is `4.7 ÷ 1`, so almost 5 times. Look at the two waves: they are **upside down** to each other. More current means more voltage across the collector resistor, so less is left at the collector.',
      },
      { h: 'Step three: keep the DC out' },
      {
        p: 'The capacitor at the input lets the signal in, but keeps your source from disturbing the resting point. The one at the output passes only the wave.',
      },
      {
        p: 'Now raise the input above `1 V`. The top and bottom get flat, because the collector cannot go above the supply or below the emitter. This is {clipping}.',
      },
      {
        check: 'The collector rests at 8.5 V of 9 V. What happens to a bigger wave?',
        answers: [
          ['It comes out clean.', 'Not quite. There is only half a volt of room at the top.'],
          [
            'The top gets cut off.',
            'Yes. Upwards there is no room. That is why the resting point should be near the middle.',
            true,
          ],
          ['It gets quieter.', 'Not quite. The gain is the same, but one side of the wave hits the limit.'],
        ],
      },
    ],
  },
  'op-amp-rules': {
    minutes: 10,
    heading: 'Op amps: two rules',
    blocks: [
      {
        p: 'An {op amp} is an amplifier in a chip, with dozens of transistors inside. Two rules are enough to understand most op amp circuits.',
      },
      { h: 'What it does by itself' },
      {
        p: 'It takes the difference between its two inputs, `+` and `−`, and makes it 100,000 times bigger or more. With so much gain, the output of an op amp alone is almost always at one of its limits.',
      },
      {
        p: 'So we lead a part of the output back to the `−` input. This is called {feedback}. When the output gets too high, the `−` input goes up, and that pushes the output down again. So the output settles at a steady value.',
      },
      { h: 'The two rules' },
      {
        steps: [
          '**No current flows into the inputs.**',
          '**With feedback to the `−` input, the output moves until both inputs are at the same voltage.**',
        ],
      },
      { key: 'No current into the inputs. Both inputs end up equal.' },
      { h: 'Use the rules' },
      {
        live: 'gain',
        speed: 0.01,
        controls: [HEIGHT('V1', 'Input', 0.1, 1, 0.1)],
        reads: [V('U1', 'Output right now')],
        scope: {
          seconds: 0.03,
          range: [-10, 10],
          step: 5,
          probes: [
            ['Input', [100, 180]],
            ['Output', [400, 160]],
          ],
        },
      },
      {
        p: 'Say the input is `0.5 V`. By the second rule the `−` input is at `0.5 V` too. So `0.5 V` is across the resistor of `1 kΩ`, and `0.5 mA` flows. By the first rule this current cannot come from the op amp input, so it comes through the `9 kΩ` resistor, which needs `4.5 V` for it. The output is at `0.5 + 4.5 = 5 V`: 10 times the input.',
      },
      {
        p: 'The simplest use is a plain wire from the output to the `−` input. The output then copies the input exactly. It is called a **buffer**. You use it when a weak source, such as a voltage divider, has to drive a load.',
      },
      {
        check: 'A buffer gets 2 V at its + input. What is its output?',
        answers: [
          ['2 V', 'Yes. The output is joined to the − input, and both inputs must be equal.', true],
          ['As high as it can go', 'Not quite. That happens without feedback. Here the output corrects itself.'],
          ['0 V', 'Not quite. The output moves until the − input is at 2 V too, and that is the output itself.'],
        ],
      },
    ],
  },
  gain: {
    minutes: 9,
    heading: 'Setting the gain',
    blocks: [
      {
        p: 'Two resistors decide how many times bigger the output is. The inside of the chip does not matter here.',
      },
      {
        live: 'gain',
        speed: 0.01,
        controls: [OHMS('R2', 'R2, from the output back', 1e3, 47e3), HEIGHT('V1', 'Input', 0.1, 1, 0.1)],
        reads: [V('U1', 'Output right now')],
        scope: {
          seconds: 0.03,
          range: [-10, 10],
          step: 5,
          probes: [
            ['Input', [100, 180]],
            ['Output', [400, 160]],
          ],
        },
      },
      { h: 'Output the same way up' },
      { p: 'In this circuit the signal goes into the `+` input.' },
      { key: 'Gain = 1 + R2 ÷ R1.' },
      {
        p: 'With `9 kΩ` and `1 kΩ` that is `1 + 9 = 10`. In the shop you find `9.1 kΩ`, or you take `10 kΩ` and get 11 times. In music you do not hear the difference.',
      },
      { h: 'Output upside down' },
      {
        p: 'You can also lead the signal through R1 into the `−` input and connect `+` to ground. Then the gain is `R2 ÷ R1`, and the wave is upside down. You need this version to mix several signals: each gets its own R1, and they add up.',
      },
      { h: 'Good values' },
      { p: 'Stay between `1 kΩ` and `100 kΩ`. Smaller ones waste current. Bigger ones pick up {noise}.' },
      {
        p: 'Make the gain so big that the output would need more than about `7.8 V`. It cannot, and the wave gets flat on both sides. A chip can never give more than its supply.',
      },
      {
        check: 'You need a gain of 5 with the signal on the + input. R1 is 1 kΩ. Which R2?',
        answers: [
          ['5 kΩ', 'Not quite. The gain is 1 + R2 ÷ R1, so this gives 6.'],
          ['4 kΩ', 'Yes. 1 + 4 ÷ 1 = 5. The nearest standard value is 3.9 kΩ.', true],
          ['200 Ω', 'Not quite. That gives 1.2 times.'],
        ],
      },
    ],
  },
  comparators: {
    minutes: 9,
    blocks: [
      {
        p: 'Without {feedback}, an op amp compares two voltages. Its output has only two states: high or low.',
      },
      {
        live: 'compare',
        controls: [
          OHMS('S', 'Light sensor (more is darker)', 1e3, 1e5),
          { part: 'P', key: 'pos', label: 'Knob, sets the limit', unit: '', min: 0, max: 1, step: 0.01 },
        ],
        reads: [I('D', 'LED current', 1), V('S', 'Sensor voltage')],
      },
      {
        p: 'The sensor drives the `+` input, and the knob sets the limit on the `−` input. When it gets dark enough, the sensor voltage passes the limit, and the LED turns fully on.',
      },
      { key: 'Plus input higher: output high. Minus input higher: output low.' },
      {
        p: 'Compare this with the night light that has only a transistor. There the LED fades in slowly, and the point is hard to set. Here you choose it exactly with the knob.',
      },
      { h: 'Hysteresis: two limits' },
      {
        p: 'When the sensor voltage is right at the limit, a little {noise} makes the output jump back and forth. The solution is two limits: a higher one for turning on and a lower one for turning off. This is called **hysteresis**. You get it with a big resistor, about 10 to 100 times the others, from the output to the `+` input.',
      },
      {
        p: 'A fridge works like this: for example, it turns on at 7 degrees and off at 4. Without that gap, it would switch every few seconds.',
      },
      { h: 'Special chips' },
      {
        p: 'A real {comparator}, such as the `LM393`, is faster than an op amp. Its output can only pull **down**, so it needs a {pull-up resistor} of about `10 kΩ` to plus.',
      },
      {
        challenge: 'It is evening and the sensor is at 15 kΩ. Turn the knob until the LED comes on.',
        circuit: 'compare',
        start: { S: { value: 15e3 }, P: { pos: 0.9 } },
        goal: { part: 'D', label: 'LED current', min: 8, max: 20, top: 20 },
        controls: [{ part: 'P', key: 'pos', label: 'Knob, sets the limit', unit: '', min: 0, max: 1, step: 0.01 }],
        solution: { P: { pos: 0.5 } },
      },
      {
        check: 'A fan turns on and off every second when the room is at the set temperature. What is missing?',
        answers: [
          ['A stronger fan', 'Not quite. The fan is fine. The problem is that there is only one limit for on and off.'],
          [
            'Hysteresis: two limits with a gap',
            'Yes. Then it turns on at one temperature and off at a lower one.',
            true,
          ],
          ['More gain', 'Not quite. A comparator already has all the gain it can have.'],
        ],
      },
    ],
  },
  'real-op-amps': {
    minutes: 8,
    blocks: [
      {
        p: 'The two rules describe a perfect op amp. Real ones come close, but each has limits. These five are the ones to look for in a data sheet.',
      },
      { h: 'Five limits' },
      {
        table: [
          ['Limit', 'What it means', 'Watch out when'],
          [
            'Output swing',
            'The output stops `1` to `2 V` before the supply. "Rail to rail" types get much closer',
            'you use `5 V` or `3.3 V`',
          ],
          ['Bandwidth (GBW)', 'Gain × highest frequency', 'you need much gain at high frequencies'],
          ['Slew rate', 'How fast the output can move', 'signals are big and fast'],
          ['Output current', 'Often only `20 mA`', 'you drive a speaker or a motor'],
          ['Offset', 'A small error, about `1` to `5 mV`', 'the signal is tiny'],
        ],
      },
      { h: 'Output swing in the simulator' },
      {
        live: 'gain',
        speed: 0.01,
        controls: [HEIGHT('V1', 'Input', 0.1, 1.5, 0.1)],
        reads: [V('U1', 'Output right now')],
        scope: {
          seconds: 0.03,
          range: [-10, 10],
          step: 5,
          probes: [
            ['Input', [100, 180]],
            ['Output', [400, 160]],
          ],
        },
      },
      {
        p: 'The supply is plus and minus `9 V`, but the wave gets flat a little before that. Our simulator does not show the bandwidth and slew rate limits.',
      },
      { h: 'Bandwidth in one example' },
      {
        p: 'An `LM358` has a bandwidth of about `1 MHz`. With a gain of 100, only `1,000,000 ÷ 100 = 10 kHz` is left. That is not enough for music, which goes up to about `20 kHz`. Use two stages with a gain of 10 each, or a faster chip.',
      },
      { key: 'Highest frequency = bandwidth ÷ gain.' },
      { h: 'Three common op amps' },
      {
        table: [
          ['Type', 'Good for', 'Watch out'],
          [
            '`LM358`',
            'Sensors, one battery. Its output goes down almost to 0 V',
            'slow, and it distorts sound a little',
          ],
          ['`TL072`', 'Sound, guitar pedals', 'wants `9 V` or more'],
          ['`MCP6002`', '`3.3 V` and `5 V` circuits, rail to rail', 'at most about `6 V`'],
        ],
      },
      {
        check: 'Your sensor circuit runs on 3.3 V. Which op amp do you choose?',
        answers: [
          ['TL072', 'Not quite. It needs a much higher supply and stops far from the limits.'],
          ['MCP6002', 'Yes. It is made for low voltages, and its output reaches almost the full range.', true],
          ['Any, they are all the same', 'Not quite. At 3.3 V, many types have no room left to work in.'],
        ],
      },
    ],
  },
}

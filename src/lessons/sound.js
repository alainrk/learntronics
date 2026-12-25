/* Track: Sound and music */
const OHMS = (part, label, min = 47, max = 1e5) => ({ part, label, unit: 'Ω', min, max })
const CAP = (part, list, label = 'Capacitor') => ({ part, label, unit: 'F', min: list[0], max: list.at(-1), list })
const HEIGHT = (part, label, min, max, step) => ({ part, key: 'amp', label, unit: 'V', min, max, step })
const FREQ = (part, list) => ({
  part,
  key: 'freq',
  label: 'Frequency',
  unit: 'Hz',
  min: list[0],
  max: list.at(-1),
  list,
})
const I = (part, label = 'Current', lead) => ({ label, show: 'amps', part, lead })
const V = (part, label, lead) => ({ label, show: 'volts', part, lead })

export default {
  'audio-signals': {
    minutes: 8,
    heading: 'What sound looks like as a voltage',
    blocks: [
      {
        p: 'Sound is air that moves back and forth. A microphone turns that into a voltage that moves in the same way. An amplifier makes it bigger, and a speaker turns it back into air. In between, everything is {alternating current|AC}.',
      },
      {
        live: 'guitar',
        speed: 0.001,
        controls: [FREQ('V', [110, 220, 440, 880, 1760]), HEIGHT('V', 'Loudness', 0.02, 0.2, 0.02)],
        reads: [I('R')],
        scope: { seconds: 0.02, range: [-0.3, 0.3], step: 0.1, probes: [['Guitar', [220, 80]]] },
      },
      {
        list: [
          '**{Frequency} is pitch.** Twice the frequency is one octave higher.',
          '**{Amplitude} is loudness.**',
          '**The shape is the character.** A flute and a guitar can play the same note, but their waves look different.',
        ],
      },
      { h: 'How big is it?' },
      {
        table: [
          ['Source', 'Voltage, about'],
          ['Microphone', '`1` to `10 mV`'],
          ['Electric guitar', '`100 mV` to `1 V`'],
          ['Phone, headphone socket', 'up to about `1 V`'],
          ['Between studio devices ("line")', 'about `1 V`'],
          ['Speaker, loud in a room', '`5` to `20 V`'],
        ],
      },
      {
        p: 'The range is huge, a factor of 10,000. So every device needs the right amount of {gain}, and you must know what you are plugging in.',
      },
      { h: 'Weak and strong sources' },
      {
        p: 'A guitar pickup cannot deliver much current. If the next input takes too much, the high notes get lost. So a guitar needs an input with a very high {impedance}, about `1 MΩ`. A phone can drive `10 kΩ` easily.',
      },
      { key: 'Mic: millivolts. Guitar: tenths of a volt. Line: about one volt.' },
      {
        careful:
          'Never connect the output of a power amplifier to a line or microphone input. Many volts go into a circuit made for thousandths of a volt.',
      },
      {
        check: 'You plug a microphone straight into the line input of a stereo. What do you hear?',
        answers: [
          ['Almost nothing.', 'Yes. The signal is about 100 to 1000 times too small. It needs a preamp first.', true],
          [
            'It is far too loud.',
            'Not quite. The microphone gives only a few millivolts, and the input expects about a volt.',
          ],
          ['It sounds normal.', 'Not quite. The level does not fit at all.'],
        ],
      },
    ],
  },
  preamp: {
    minutes: 10,
    heading: 'A microphone preamp',
    blocks: [
      {
        p: 'A preamp takes a tiny signal and makes it about a volt big. An {op amp} with the right gain does the job. The hard part is not the gain, it is to keep everything clean.',
      },
      {
        live: 'gain',
        speed: 0.01,
        controls: [HEIGHT('V1', 'Input', 0.01, 0.2, 0.01), OHMS('R2', 'R2, sets the gain', 1e3, 1e5)],
        reads: [V('U1', 'Output right now')],
        scope: {
          seconds: 0.03,
          range: [-4, 4],
          step: 2,
          probes: [
            ['Input', [100, 180]],
            ['Output', [400, 160]],
          ],
        },
      },
      {
        p: 'Set the input to `0.02 V` and find an R2 that gives about `1 V`. You need a gain of 50, so R2 is 49 times R1.',
      },
      { h: 'One battery instead of two' },
      {
        p: 'This circuit uses two batteries, for plus and minus `9 V`. Sound swings to both sides, so with only one battery there is no room below zero. The trick: make an artificial middle.',
      },
      {
        steps: [
          'Two equal resistors of `10 kΩ` give half of the battery voltage.',
          'A capacitor of `10 µF` from that point to ground keeps it calm.',
          'The signal now swings around this middle, not around 0 V.',
          'Capacitors at the input and output let the sound pass and hold back the DC.',
        ],
      },
      { h: 'Two kinds of microphones' },
      {
        table: [
          ['Type', 'Needs', 'Gain, about'],
          [
            'Electret (small and round, in phones and headsets)',
            'A resistor of `2.2` to `10 kΩ` to plus, because it has a tiny transistor inside',
            '20 to 100',
          ],
          ['Dynamic (on stage)', 'No power', '200 to 1000'],
        ],
      },
      { h: 'Keep it quiet' },
      {
        list: [
          'Put the preamp as close to the microphone as you can. Whatever gets in before the gain is made bigger too.',
          'Use shielded cable between microphone and preamp.',
          'Choose an op amp made for sound, such as `NE5532` or `TL072`. A `TL072` wants `9 V` or more.',
        ],
      },
      { key: 'Amplify early. Noise that comes later matters less.' },
      {
        check: 'Why is there a capacitor between an electret microphone and the op amp?',
        answers: [
          ['To make the sound louder', 'Not quite. A capacitor adds nothing.'],
          [
            'To block the DC that feeds the microphone',
            'Yes. The microphone sits on a few volts of DC. Only the small wave on top should be made bigger.',
            true,
          ],
          [
            'To protect the microphone',
            'Not quite. The microphone is fine without it, but the op amp would amplify the DC and get stuck.',
          ],
        ],
      },
    ],
  },
  'power-amp': {
    minutes: 9,
    heading: 'Driving a speaker',
    blocks: [
      {
        p: 'A speaker is a coil in a magnet, and it has only about `8 Ω`. For `1 W` it needs `2.8 V` and `0.35 A`. A normal {op amp} gives `0.02 A`. So we need a stage that delivers **current**.',
      },
      { key: 'Power in a speaker = voltage × voltage ÷ 8.' },
      { pencil: 'RMS voltage, for a speaker of 8 Ω' },
      { h: 'The easy way: a chip' },
      {
        table: [
          ['Chip', 'Power', 'Good to know'],
          ['`LM386`', 'about `0.3` to `0.7 W`', 'Old, simple, runs on `9 V`, some noise'],
          ['`PAM8403`', '`2 × 3 W` at `5 V`', 'Class D, hardly gets warm, sold as a tiny module'],
          ['`TPA3116`', '`2 × 50 W`', 'Class D, needs up to `24 V`'],
        ],
      },
      {
        p: '**Class AB** chips work like a pair of transistors that push and pull the speaker, and they waste a good part as heat. **Class D** chips use {PWM}: they switch very fast, and a coil or the speaker itself makes a smooth wave out of it. They stay cool.',
      },
      { h: 'An LM386 in words' },
      {
        steps: [
          'Supply `9 V` between leg 6 and ground (leg 4), with `100 µF` and `100 nF` close to the chip.',
          'The volume knob, `10 kΩ`, goes between the source and leg 3. Leg 2 goes to ground.',
          'From the output, leg 5, a capacitor of `220 µF` leads to the speaker. The plus side points to the chip.',
          'From leg 5 to ground: `10 Ω` in series with `47 nF`. This stops the chip from starting to swing.',
        ],
      },
      { h: 'Why the big capacitor?' },
      {
        p: 'The output of the chip rests at half of the supply. The capacitor keeps that DC away from the speaker, which would push the coil to one side and heat it. Together with `8 Ω` it is a high pass {filter}: with `220 µF` the border is at about `90 Hz`. A bigger one gives more bass.',
      },
      {
        careful:
          'Many class D modules, such as the PAM8403, have outputs that **must not** touch ground. Connect the speaker only to its two outputs, never one side to minus. And start with the volume all the way down: a sudden loud sound can hurt your ears and break the speaker.',
      },
      {
        check: 'You connect a 4 Ω speaker to an amplifier made for 8 Ω. What happens?',
        answers: [
          [
            'It takes about twice the current.',
            'Yes. Half the resistance means twice the current, and the amplifier may overheat.',
            true,
          ],
          ['It takes half the current.', 'Not quite. Less resistance means more current.'],
          ['Nothing changes.', 'Not quite. The speaker decides how much current is taken.'],
        ],
      },
    ],
  },
  noise: {
    minutes: 9,
    heading: 'Hum and noise',
    blocks: [
      {
        p: 'You build an amplifier, turn it on, and hear everything but your music. Do not despair. The kind of sound tells you where it comes from.',
      },
      {
        table: [
          ['You hear', 'Likely reason'],
          ['Deep hum, `50` or `60 Hz`', 'A wire or input catches the field of the mains around you'],
          ['Rougher hum, `100` or `120 Hz`', 'Ripple from the power supply'],
          ['Even hiss', 'Too much gain, big resistors, or a noisy chip'],
          ['Whistling, ticking', 'A switching supply or a digital chip nearby'],
          ['Crackling when you touch it', 'A bad solder joint or a dirty knob'],
          ['Loud howl', 'The output gets back into the input'],
        ],
      },
      { h: 'Ripple from the supply' },
      {
        live: 'hum',
        speed: 0.1,
        controls: [CAP('C', [1e-6, 4.7e-6, 1e-5, 4.7e-5, 1e-4, 4.7e-4, 1e-3]), OHMS('R', 'Resistor', 10, 1000)],
        reads: [V('RL', 'At the amplifier', 1)],
        scope: {
          seconds: 0.04,
          range: [7, 9],
          step: 0.5,
          probes: [
            ['Supply', [100, 80]],
            ['Amplifier', [220, 80]],
          ],
        },
      },
      {
        p: 'A resistor and a big capacitor are a low pass {filter} for the supply. Raise the capacitor and the ripple goes away. The price is a little voltage across the resistor. This works well for a preamp, which takes little current, but not for a power amplifier.',
      },
      { h: 'Find it in five steps' },
      {
        steps: [
          '**Run it from a battery.** If the noise is gone, the supply is the reason.',
          '**Join the input to ground.** If it is quiet now, the noise comes from the cable or the source. If not, it is inside.',
          '**Touch the metal box and check its ground.** A box that is not connected does not shield.',
          '**Move the wires.** Keep the input far away from the output and the supply.',
          '**Unplug other devices** one by one.',
        ],
      },
      { h: 'The ground loop' },
      {
        p: 'Two devices are joined by their audio cable **and** by the earth of their wall plugs. That makes a big ring, and it catches hum like an antenna. Plug both into the same socket strip, or use an audio isolator, a small box with two transformers in it.',
      },
      {
        careful:
          'Never cut or tape over the earth contact of a mains plug to stop hum. The earth is there to save your life.',
      },
      { key: 'Battery first, then input to ground. Two tests tell you half of it.' },
      {
        check: 'The hum stays the same when you turn the volume fully down. Where is it from?',
        answers: [
          ['From the guitar cable', 'Not quite. Everything before the volume knob would get quieter with it.'],
          ['From after the volume knob, or the supply', 'Right. What the knob cannot change comes in behind it.', true],
          ['From the guitar pickup', 'Not quite. That is before the knob, so it would go away.'],
        ],
      },
    ],
  },
  fuzz: {
    minutes: 9,
    heading: 'Distortion on purpose',
    blocks: [
      {
        p: 'In every other lesson we avoid {clipping}. Here we want it. Cut the top and bottom off a guitar wave, and you get the sound of rock music.',
      },
      {
        live: 'fuzz',
        speed: 0.01,
        controls: [{ part: 'V1', key: 'amp', label: 'How hard you play', unit: 'V', min: 0.01, max: 0.5, step: 0.01 }],
        reads: [V('U1', 'Output right now')],
        scope: {
          seconds: 0.03,
          range: [-10, 10],
          step: 5,
          probes: [
            ['Guitar', [100, 180]],
            ['Output', [400, 160]],
          ],
        },
      },
      {
        p: 'The gain is about 100. Play softly, at `0.02 V`, and the wave keeps its shape. Play harder, and it hits the limit of the supply and gets flat.',
      },
      { h: 'Why flat sounds rough' },
      {
        p: 'A smooth wave is one pure tone. Corners and flat tops add new tones at 2, 3, 4 and more times the frequency. Your ear hears them as a rich, buzzing sound. It also gets more even: a soft and a hard note become almost equally loud, so notes seem to last longer.',
      },
      { h: 'Clipping with diodes' },
      {
        live: 'clip',
        speed: 0.001,
        controls: [HEIGHT('V', 'Input', 0.1, 5, 0.1)],
        reads: [V('D1', 'Output right now')],
        scope: { seconds: 0.005, range: [-2, 2], step: 0.5, probes: [['Output', [220, 80]]] },
      },
      {
        p: 'Two {diode|diodes} in opposite directions let nothing above about `0.6 V` pass, to both sides. This is the heart of many famous pedals. The kind of diode changes the sound:',
      },
      {
        table: [
          ['Diode', 'Clips at', 'Sound'],
          ['Germanium, `1N34A`', 'about `0.3 V`', 'soft and warm'],
          ['Silicon, `1N4148`', 'about `0.6 V`', 'harder'],
          ['Red LED', 'about `1.7 V`', 'open and loud'],
          ['Two different ones', 'uneven', 'more like an old tube amplifier'],
        ],
      },
      { key: 'Much gain, then a hard limit. That is distortion.' },
      {
        p: 'After the clipping comes a low pass {filter} as a tone knob, because the new high tones can sound harsh. Then a volume knob. You now know every part of a fuzz pedal.',
      },
      {
        check: 'You use LEDs in place of silicon diodes in the clipping stage. What changes?',
        answers: [
          [
            'The output gets louder and clips later.',
            'Yes. LEDs only start at a higher voltage, so more of the wave passes.',
            true,
          ],
          ['There is no more distortion.', 'Not quite. LEDs clip too, only at a higher voltage.'],
          ['The LEDs burn out.', 'Not quite. The resistor before them limits the current.'],
        ],
      },
    ],
  },
  oscillators: {
    minutes: 9,
    heading: 'Oscillators: making a tone',
    blocks: [
      {
        p: 'An {oscillator} makes a wave from nothing but a supply. It is the heart of every synth. You already know one: the 555 timer. Make its capacitor 1000 times smaller, and the blinking becomes a tone.',
      },
      {
        live: 'toneOsc',
        speed: 0.001,
        controls: [OHMS('R2', 'R2, sets the pitch', 1e4, 1e6)],
        reads: [V('U1', 'Output right now')],
        scope: {
          seconds: 0.005,
          range: [0, 10],
          step: 2,
          probes: [
            ['Capacitor', [280, 240]],
            ['Output', [500, 220]],
          ],
        },
      },
      { p: 'With `100 kΩ` and `10 nF` it makes about `690 Hz`. A bigger R2 gives a lower tone.' },
      { h: 'Why anything swings' },
      {
        p: 'Every oscillator has the same recipe: something that reacts, and something that **delays** it. The 555 reacts to the voltage on the capacitor, but the capacitor always needs time to follow. So it never comes to rest.',
      },
      { h: 'Four shapes' },
      {
        table: [
          ['Shape', 'Sound', 'Comes from'],
          ['Square', 'hollow, like a clarinet', '555, or a digital pin'],
          ['Sawtooth', 'bright, like strings or brass', 'a capacitor that fills slowly and empties fast'],
          ['Triangle', 'soft, like a flute', 'a capacitor that fills and empties evenly'],
          ['Sine', 'pure, like a whistle', 'a triangle after a {filter}'],
        ],
      },
      { h: 'Notes' },
      {
        p: 'The A above middle C is `440 Hz`. One octave up is `880 Hz`. From one key of a piano to the next, multiply by `1.06`. A resistor knob does not follow that rule, so simple synths need a row of small tuning resistors, one for each key.',
      },
      { key: 'Something that reacts, plus a delay, makes an oscillator.' },
      {
        check: 'The tone from your 555 is too low. What do you do?',
        answers: [
          ['Use a bigger capacitor', 'Not quite. It takes longer to fill, so the tone gets even lower.'],
          ['Use a smaller R2', 'Yes. The capacitor fills and empties faster.', true],
          [
            'Use a higher supply voltage',
            'Not quite. The two limits of the 555 move with the supply, so the pitch stays.',
          ],
        ],
      },
    ],
  },
  synth: {
    minutes: 10,
    heading: 'A tiny synth',
    blocks: [
      {
        p: 'A classic synth is a chain of three blocks, and you know all of them: an {oscillator} makes a rough tone, a {filter} shapes it, and an amplifier sets the volume.',
      },
      {
        live: 'synth',
        speed: 0.001,
        controls: [FREQ('V', [110, 220, 440, 880]), OHMS('R', 'Filter knob', 1e3, 1e5)],
        reads: [V('C', 'After the filter')],
        scope: {
          seconds: 0.01,
          range: [-3, 3],
          step: 1,
          probes: [
            ['Oscillator', [100, 80]],
            ['Filter', [220, 80]],
          ],
        },
      },
      {
        p: 'Turn the filter knob up. The sharp corners get round and the wave gets smaller. In your ear, a bright buzz turns into a dull hum. Move this knob **while** the note plays, and you hear the "wow" that synths are famous for.',
      },
      { h: 'Building blocks' },
      {
        table: [
          ['Block', 'Job', 'A simple version'],
          ['Oscillator', 'pitch', '555 with a knob for R2'],
          ['Filter', 'character', 'resistor knob and capacitor'],
          ['Envelope', 'how a note starts and ends', 'capacitor that empties after you let go of the key'],
          ['Slow oscillator (LFO)', 'makes it wobble', 'a second 555 at about `5 Hz`'],
          ['Output', 'volume', 'knob, then a small amplifier'],
        ],
      },
      { h: 'Plan for a first one' },
      {
        steps: [
          'Build the 555 tone generator and listen to it through a small amplifier with a volume knob.',
          'Add four push buttons, each with its own tuning resistor in the place of R2.',
          'Add the filter: `10 kΩ` knob and `100 nF`.',
          'Add a second, slow 555 that changes the voltage on leg 5 of the first one through `10 kΩ`. Now the tone wobbles.',
          'Put it in a box with big knobs. Half of the fun is turning them.',
        ],
      },
      {
        careful:
          'A 555 gives up to `9 V`. That is far too much for headphones or a line input. Bring it down first with a divider, for example `100 kΩ` and `10 kΩ`, and start with the volume at zero.',
      },
      { key: 'Oscillator, filter, volume. Everything else moves their knobs.' },
      {
        check: 'Which block decides whether a note is a C or a D?',
        answers: [
          ['The filter', 'Not quite. It changes the character, not the pitch.'],
          ['The oscillator', 'Yes. Its frequency is the pitch.', true],
          ['The envelope', 'Not quite. It decides how the note starts and ends.'],
        ],
      },
    ],
  },
}

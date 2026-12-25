/* Track: Repair. Low voltage devices only. */
const I = (part, label = 'Current', lead) => ({ label, show: 'amps', part, lead })
const V = (part, label, lead) => ({ label, show: 'volts', part, lead })

export default {
  'repair-safety': {
    minutes: 8,
    heading: 'What not to open',
    blocks: [
      {
        p: 'Repairing teaches you electronics and keeps things out of the bin. But some devices can kill you, even when they are unplugged. So first learn which ones to leave alone.',
      },
      {
        careful:
          'This track is only for devices that run on batteries or on a low voltage from a **separate** adapter. Never open anything with a mains cable that goes into the device.',
      },
      { h: 'Never open these' },
      {
        table: [
          ['Device', 'Why'],
          [
            'Microwave oven',
            'A capacitor holds thousands of volts, also when unplugged. It has killed experienced repair people too',
          ],
          ['Old TV or monitor with a glass tube', 'The tube can stay charged to more than `20,000 V`'],
          ['Any mains adapter, PC power supply, LED lamp for the mains', 'A capacitor at about `325 V` or more'],
          ['Camera flash', 'About `300 V` in a small capacitor, also with the battery out'],
          [
            'Washing machine, heater, tools with a mains cable',
            'Mains voltage, and a bad repair can shock the next person',
          ],
        ],
      },
      {
        p: 'Adapters are cheap. If one fails, replace it with the same voltage, the same or a higher current, and the same plug with the same {polarity}.',
      },
      { h: 'Good devices to start with' },
      {
        list: [
          'Toys, remote controls, torches, kitchen scales',
          'Wired headphones and small battery radios',
          'Bluetooth speakers, if you treat the lithium battery with care',
          'Guitar pedals',
          'Game controllers',
        ],
      },
      { h: 'Before you open anything' },
      {
        steps: [
          'Take out the battery or unplug the adapter.',
          'If there is a lithium cell inside, do not poke near it with metal, and do not lever it out. If it is swollen, stop.',
          'Take photos at each step.',
          'Put the screws on a sheet of paper where you wrote down where they came from.',
        ],
      },
      { key: 'If a mains cable goes in, it stays closed.' },
      {
        check: 'An LED lamp for the wall socket flickers. You unplug it. May you open it?',
        answers: [
          [
            'Yes, it is unplugged.',
            'Not quite. A capacitor inside can hold several hundred volts for a while, and a bad repair is dangerous later.',
          ],
          [
            'Yes, LEDs run on low voltage.',
            'Not quite. The LEDs do, but the circuit before them works directly on the mains.',
          ],
          ['No.', 'Right. It works on the mains, so it stays closed. Recycle it.', true],
        ],
      },
    ],
  },
  soldering: {
    minutes: 10,
    heading: 'Soldering and removing parts',
    blocks: [
      {
        p: '{Solder} is a soft metal that melts at about 200 degrees and holds a part to a board. Plan one evening of practice.',
      },
      { h: 'What you need' },
      {
        list: [
          'A soldering iron with a temperature setting, and a stand',
          'Solder with flux inside, `0.6` to `0.8 mm` thick. Lead-free is healthier. Solder with lead melts more easily',
          'Brass wool to clean the tip',
          'Desoldering braid, a flat copper ribbon that soaks up solder',
          'A cheap practice kit',
        ],
      },
      {
        careful:
          'The tip is hotter than 300 degrees. Always put the iron back in its stand, and never try to catch it when it falls. Wear glasses, because solder can spit. Open a window and do not breathe the smoke. Wash your hands afterwards, above all with lead.',
      },
      { h: 'One joint in four seconds' },
      {
        steps: [
          'Set about `350 °C`. Clean the tip and put a little fresh solder on it.',
          'Touch the leg **and** the copper ring at the same time. Count to two.',
          'Push the solder against the joint, **not** against the tip. It melts and flows around the leg.',
          'Take the solder away, then the iron.',
          'Do not move anything until it is hard.',
        ],
      },
      { key: 'Heat the joint, not the solder.' },
      { h: 'Good and bad joints' },
      {
        table: [
          ['It looks', 'It is'],
          ['Like a small volcano, the solder hugs the leg', 'good'],
          ['Like a ball that sits on top', 'cold: the copper was not hot enough'],
          ['Dull, with cracks', 'moved while it cooled. Lead-free solder is always a bit dull'],
          ['A bridge to the next leg', 'a {short circuit}: remove it with braid'],
        ],
      },
      { p: 'To fix a bad joint, add a little fresh solder and heat it again. The fresh flux does most of the work.' },
      { h: 'Taking a part out' },
      {
        steps: [
          'Add fresh solder to the old joint. It helps the old solder to melt.',
          'Lay the braid on the joint and press the iron on top. The braid soaks up the solder and turns silver.',
          'Move the leg gently. If it does not come, heat again. Never pull with force, or the copper ring comes off.',
          'If a chip with many legs is broken anyway, cut off the legs and remove them one by one.',
        ],
      },
      { p: 'No power while you solder: take out the battery first.' },
      {
        check: 'Your solder makes a ball and does not stick to the copper. What is wrong?',
        answers: [
          [
            'The copper was not hot enough.',
            'Yes. Heat the leg and the ring together for a moment, then add the solder.',
            true,
          ],
          ['There is too little solder.', 'Not quite. More solder only makes a bigger ball.'],
          ['The solder is too hot.', 'Not quite. It melted, but it met cold copper.'],
        ],
      },
    ],
  },
  'identify-parts': {
    minutes: 9,
    heading: 'Naming the parts on a board',
    blocks: [
      {
        p: 'A device often has a green board with a hundred small parts. You do not need to know them all. Find the ones that matter: where the power comes in, the fuse, the big parts, the chips with many legs.',
      },
      { h: 'Letters printed on the board' },
      { p: 'Next to each part a letter and a number are printed, the same ones as in the {schematic}.' },
      {
        table: [
          ['Print', 'Part'],
          ['R', 'Resistor'],
          ['C', 'Capacitor'],
          ['L, FB', 'Coil, ferrite bead'],
          ['D, LED, ZD', 'Diode, LED, {Zener diode}'],
          ['Q', 'Transistor'],
          ['U, IC', 'Chip'],
          ['F', 'Fuse'],
          ['J, CN', 'Connector'],
          ['Y, X', 'Crystal: the clock of a chip'],
          ['TP', 'Test point, made for your probe'],
        ],
      },
      { h: 'Numbers on tiny parts' },
      {
        p: 'Resistors for the surface of the board have three or four digits. The last one says how many zeros to add: `472` is `4700 Ω`, and `4701` is also `4700 Ω`. `4R7` is `4.7 Ω`. `0` is a bridge: it works like a piece of wire.',
      },
      { p: 'Small brown or grey blocks **without** print are ceramic capacitors. You cannot read their value.' },
      {
        p: 'A transistor or a tiny chip carries only a short code, such as `1AM`. Search for "SMD code 1AM" and the size of the case.',
      },
      { h: 'From name to data sheet' },
      {
        steps: [
          'Take a sharp photo with light from the side. Then faint print becomes readable.',
          'Type the longest line into a search, plus the word "datasheet". Ignore the line with the date, such as `2314`.',
          'Compare the number of legs and the case. If they do not fit, it is the wrong one.',
          'Look for the supply legs and the page with the typical circuit. The device is often built exactly like that.',
        ],
      },
      { key: 'The printed letter tells you the kind of part. The printed number leads to the data sheet.' },
      { p: 'The parts pages in this app show you the usual look and symbol of each part.' },
      {
        check: 'A tiny black part shows 103 and has R12 printed next to it. What is it?',
        answers: [
          ['A resistor of 103 Ω', 'Not quite. The last digit is the number of zeros: 10 and 3 zeros.'],
          ['A resistor of 10 kΩ', 'Yes. R means resistor, and 103 means 10,000 Ω.', true],
          ['A capacitor of 10 nF', 'Not quite. On a capacitor, 103 would mean that, but the R says it is a resistor.'],
        ],
      },
    ],
  },
  'fault-finding': {
    minutes: 10,
    heading: 'A method to find the fault',
    blocks: [
      {
        p: 'Changing parts at random is expensive and slow. Ask one question at a time, and choose it so that each answer rules out half of the device.',
      },
      { h: 'Look before you measure' },
      {
        steps: [
          '**What exactly does not work?** "Dead" is not enough. Does an LED light? Does it work with a new battery? Did it fall or get wet?',
          '**Use your eyes and nose.** Burnt spots, a bulging capacitor, green crust, a loose wire, a cracked joint near a socket.',
          '**Power first.** Measure the battery while the device is on. Then follow the voltage: after the switch, after the fuse, after the regulator, at the chip.',
        ],
      },
      { p: 'These three steps find about three out of four faults.' },
      { h: 'Then divide it in half' },
      {
        p: 'Think of the device as a chain: in, amplifier, volume, output. Measure in the **middle**. If the signal is good there, the fault comes after that point. If it is bad, the fault comes before it. Take the middle of what is left, and so on. With 16 blocks you need only 4 measurements.',
      },
      { key: 'Measure in the middle. Each answer removes half.' },
      { h: 'Practise here' },
      { p: 'This torch is on, but it is almost dark. Read the voltages and look for the one that is wrong.' },
      {
        live: 'fault',
        reads: [
          V('B', 'Battery'),
          V('S', 'Across the switch'),
          V('R', 'Across the resistor'),
          V('D', 'Across the LED'),
          I('D', 'LED current', 1),
        ],
      },
      {
        p: 'The battery is good. The switch shows `0 V`, so it closes well. The LED gets nearly its normal voltage, so it is not broken. But the resistor takes `7 V`, and still hardly any current flows. `7 V` at `7 µA` means about `1 MΩ`: the wrong resistor, or one that has failed. A good one here would be `470 Ω`.',
      },
      { h: 'Two tricks' },
      {
        list: [
          '**Compare.** A second device of the same kind, or the other channel of a stereo, shows you what is normal.',
          '**Tap and bend** carefully with a plastic stick while it is on. If the fault comes and goes, it is a bad contact.',
        ],
      },
      {
        check:
          'A battery radio is silent. In the middle, at the volume knob, you measure a good signal. Where is the fault?',
        answers: [
          ['Before the volume knob', 'Not quite. Up to there everything works, as the signal shows.'],
          [
            'After the volume knob',
            'Yes. The amplifier, the speaker or the headphone socket. You have ruled out half of the radio.',
            true,
          ],
          ['In the battery', 'Not quite. Without power there would be no signal at the knob.'],
        ],
      },
    ],
  },
  'testing-parts': {
    minutes: 9,
    heading: 'Testing parts with a multimeter',
    blocks: [
      {
        p: 'For most parts, a simple {multimeter} can tell you if it is good. Take the power away first. Other parts on the board are connected too, so a strange value in the circuit is only a hint. Lift one leg to be sure.',
      },
      {
        table: [
          ['Part', 'Meter on', 'Good', 'Bad'],
          ['Fuse, wire, switch', 'beep', 'beeps', 'silent'],
          ['Resistor', '`Ω`', 'close to its value', 'much higher, or nothing'],
          ['Diode', 'diode', '`0.5` to `0.7 V` one way, nothing the other way', 'beeps, or nothing both ways'],
          [
            'LED',
            'diode',
            'glows a little one way',
            'stays dark both ways. Blue and white often stay dark, because the meter is too weak',
          ],
          ['Capacitor', 'capacitance', 'within about 20 % of its value', 'far too low, or a beep that does not stop'],
          ['Coil, speaker, motor', '`Ω`', 'low, `1` to `100 Ω`', 'nothing: the wire is broken'],
        ],
      },
      { h: 'Transistor: two diodes' },
      { p: 'An NPN looks to the meter like two diodes that start at the {base}. Use the diode setting.' },
      {
        steps: [
          'Red probe on the base, black on the emitter: about `0.6 V`.',
          'Red on the base, black on the collector: about `0.6 V`.',
          'Collector and emitter, both ways: nothing.',
          'For a PNP, start with the **black** probe on the base.',
        ],
      },
      {
        p: 'A {MOSFET} that is broken usually beeps between drain and source in both directions. A good one shows a diode one way. Short its three legs with your finger first, because the gate can still hold a charge.',
      },
      { h: 'Capacitors: the most common fault' },
      {
        p: 'An {electrolytic capacitor} can show the right value and still be bad, because its inner resistance has grown. A cheap component tester measures that as well. If the top bulges, you need no meter: change it.',
      },
      {
        careful:
          'Empty a big capacitor before you measure it: hold a resistor of about `1 kΩ` across its legs for a few seconds. This is for low voltage devices only. In mains devices you do not measure anything.',
      },
      { key: 'Power off, one leg free, then measure.' },
      {
        check: 'A diode beeps in both directions. What does that mean?',
        answers: [
          ['It is good.', 'Not quite. A good one conducts in one direction only.'],
          [
            'It is shorted and must be changed.',
            'Yes, if one leg is lifted. In the circuit another part next to it could be the reason.',
            true,
          ],
          [
            'It is a Zener diode.',
            'Not quite. A good Zener diode also conducts in only one direction at the low voltage of a meter.',
          ],
        ],
      },
    ],
  },
  'common-faults': {
    minutes: 8,
    heading: 'Common faults',
    blocks: [
      {
        p: 'Most devices fail for the same few reasons, and most of these cost almost nothing to fix. Check these first, from top to bottom.',
      },
      {
        table: [
          ['Part', 'Signs', 'What to do'],
          [
            'Battery contacts',
            'White or green crust, a weak spring',
            'Clean with a little vinegar on a cotton bud, then dry well. Bend the spring out',
          ],
          ['Broken cable', 'Works when you bend it', 'Cut out the bad piece, or solder on a new plug'],
          ['Cracked solder joint', 'At sockets, switches and heavy parts', 'Heat again with fresh solder'],
          ['Switch or knob', 'Crackles or misses', 'Contact cleaner, turn it 20 times'],
          ['Rubber buttons', 'Remote control needs a hard push', 'Clean the black pads and the board with alcohol'],
          [
            '{Electrolytic capacitor}',
            'Bulging top, brown spots, hum',
            'Same capacitance, same or higher voltage, right way round',
          ],
          ['Fuse', 'No beep', 'Look for the reason first, then the same value'],
          [
            'Lithium cell',
            'Runs only for a short time, or is swollen',
            'Swollen: do not touch it, take it to a collection point',
          ],
        ],
      },
      {
        p: 'Leaking alkaline batteries leave a crust that is a strong base. That is why a mild acid such as vinegar helps. Wear gloves, and keep it away from your eyes.',
      },
      { h: 'After water' },
      {
        steps: [
          'Battery out at once. Do not try if it still works.',
          'Open it, rinse the board with pure alcohol and brush off any crust.',
          'Let it dry for a day or two in moving air. Rice does not help.',
          'Only then try it.',
        ],
      },
      { h: 'Is it worth it?' },
      {
        p: 'Look for the name of the device plus the fault. Often somebody has had the same fault and shows the repair in a video. If a special chip is broken, the device usually cannot be repaired. Keep the device for its parts: motors, screws, speakers and connectors are useful for years.',
      },
      { key: 'Check in this order: contacts, cables, joints, capacitors.' },
      { h: 'Your project' },
      {
        p: 'Find one broken battery device at home. Write down what it does, make a guess, measure, and only then change something. Even if the repair fails, you learn how the device is built.',
      },
      {
        check: 'A toy works only when you press on the battery cover. What do you check first?',
        answers: [
          ['The main chip', 'Not quite. Pressing on the cover does not change the chip.'],
          ['The battery contacts', 'Yes. Pressing improves the contact, so it is a dirty or weak spring.', true],
          ['The motor', 'Not quite. Then pressing on the cover would change nothing.'],
        ],
      },
    ],
  },
}

/* Track: Your own circuit board */
const OHMS = (part, label, min = 47, max = 1e5) => ({ part, label, unit: 'Ω', min, max })
const I = (part, label = 'Current', lead) => ({ label, show: 'amps', part, lead })

export default {
  'from-idea': {
    minutes: 9,
    heading: 'From idea to schematic',
    blocks: [
      {
        p: 'A printed circuit board, or {PCB}, is no longer something for factories only. Five small boards cost about as much as a pizza. The design is the real work, and it starts with a pencil.',
      },
      { h: 'Write down what it must do' },
      { p: 'Not how, only what. For the lamp of this track:' },
      {
        list: [
          'Two to six white LEDs, bright enough to read by',
          'Runs for at least 4 hours',
          'Charges by USB',
          'One switch',
          'Fits in a hand',
        ],
      },
      { h: 'Draw blocks, not parts' },
      {
        p: 'USB socket, charger, battery, switch, LEDs. Five boxes with arrows. Next to each arrow, write the voltage and the biggest current. This picture shows mistakes that are hard to see later.',
      },
      { h: 'Then test each block' },
      {
        live: 'lamp',
        controls: [
          OHMS('R1', 'Resistor for the first LED', 47, 1e4),
          { part: 'B1', label: 'Cell voltage', unit: 'V', min: 3, max: 4.2, step: 0.1 },
        ],
        reads: [I('L1', 'First LED', 1), I('L2', 'Second LED')],
      },
      {
        p: 'The lamp runs from a lithium cell, so test it with the voltage of the cell and not with `5 V` from USB. At `3.7 V` each LED gets about `9 mA`. A white LED takes about `3.1 V` for itself, so only `0.6 V` is left for the resistor. Now try a full cell with `4.2 V`: `16 mA`. At `3.3 V` it is only `3.5 mA`, and the light is weak. Good that we tried it here. If the light must stay the same, you need a boost converter that makes `5 V`, and bigger resistors.',
      },
      {
        p: 'Build every block that is new to you on a {breadboard} first. An hour there saves two weeks of waiting for a wrong board.',
      },
      { h: 'The parts list' },
      {
        p: 'Keep a table from the start: name in the drawing, value, exact type number, shop, price. It is called a bill of materials, or BOM. Check now that you can really buy each part.',
      },
      { key: 'What must it do, which blocks, tested blocks. Then draw.' },
      {
        check: 'You have a great idea with three circuits you have never used before. What is the best next step?',
        answers: [
          [
            'Order a board with all three',
            'Not quite. If it does not work, you will not know which of the three is wrong.',
          ],
          ['Try each one on a breadboard', 'Yes. Then the board only has to join things that already work.', true],
          ['Buy the parts for ten boards', 'Not quite. The first version almost always changes.'],
        ],
      },
    ],
  },
  datasheets: {
    minutes: 9,
    heading: 'Reading a data sheet',
    blocks: [
      {
        p: 'A {data sheet} can have 100 pages. You need about two of them. The rest is for special cases. Here is where to look.',
      },
      { h: 'Page one: is it the right part?' },
      {
        p: 'The first page is advertising, but it tells you what the part is for, the supply range and the cases it comes in.',
      },
      { h: 'The table you must respect' },
      {
        p: '**Absolute maximum ratings.** Beyond these the part breaks. They are not a target. Stay well below, for example at half of the current and two thirds of the voltage.',
      },
      { h: 'The table you design with' },
      {
        p: '**Recommended operating conditions** and **electrical characteristics.** There are three columns: min, typ and max. Typ is what most parts do. Your circuit must also work with the worst one, so take min or max, whichever is worse for you.',
      },
      { h: 'Five numbers for common parts' },
      {
        table: [
          ['Part', 'Look for'],
          ['LED', 'Forward voltage, highest current'],
          ['MOSFET', '`RDS(on)` at **your** gate voltage, highest drain voltage'],
          ['Regulator', 'Dropout, highest input voltage, which capacitors it needs'],
          ['Chip', 'Supply range, what counts as 1 and 0, output current'],
          ['Any part', 'Which leg is number 1'],
        ],
      },
      { h: 'Two pictures worth gold' },
      {
        list: [
          '**Typical application.** A finished circuit from the maker. Copy it. The people who made the chip know best.',
          '**Pinout.** Check if it is drawn from the top or from the bottom. More boards have died from this than from anything else.',
        ],
      },
      { key: 'Maximum ratings are cliffs, not goals.' },
      { h: 'A small test' },
      {
        p: 'A MOSFET data sheet says: "Gate threshold voltage: 2 to 4 V" and "RDS(on): 0.02 Ω at VGS = 10 V". Can you use it with a `3.3 V` pin? No. At `4 V` the worst one only just starts to open, and nothing is promised below `10 V`.',
      },
      {
        check: 'The absolute maximum supply of a chip is 6 V. You have a 6 V battery pack. Is that fine?',
        answers: [
          [
            'Yes, 6 V is allowed.',
            'Not quite. It is the point where damage begins, and fresh batteries give more than 6 V.',
          ],
          [
            'No, stay below the recommended value.',
            'Right. Look for the recommended supply, often 5.5 V, and stay inside it.',
            true,
          ],
          ['Yes, if it is only for a short time.', 'Not quite. Even a short moment above the maximum can break it.'],
        ],
      },
    ],
  },
  'kicad-schematic': {
    minutes: 10,
    heading: 'Drawing the schematic in KiCad',
    blocks: [
      {
        p: '**KiCad** is a free program for circuit boards, and it is good enough for professionals. Download it from `kicad.org`. A board has two drawings that belong together: the {schematic} says what is joined, and the layout says where things are. We start with the first.',
      },
      { h: 'The first drawing' },
      {
        steps: [
          'Make a new project and open the schematic editor.',
          'Press **A** to add a symbol. Search for `R`, `LED`, `Battery_Cell` or the name of your chip.',
          'Press **W** to draw a wire, **R** to rotate and **M** to move.',
          'Press **V** over a part to set its value.',
          'Press **P** to add a power symbol: `GND`, `+5V`, `+3V3`.',
          'Let KiCad number the parts: R1, R2, C1.',
        ],
      },
      { h: 'Make it readable' },
      {
        list: [
          'Plus at the top, ground at the bottom, signals from left to right.',
          'Draw each block on its own and give it a title.',
          'Use names (**labels**) in place of long wires. Two wires with the same name are joined.',
          'Write notes: "2 LEDs, 10 mA each". In half a year you will thank yourself.',
        ],
      },
      { h: 'Things people forget' },
      {
        list: [
          'A {decoupling capacitor} for **each** chip.',
          'Pull-up or pull-down {pull-up resistor|resistors} at inputs and reset pins.',
          'A place for a connector to program the chip.',
          'Test points on the supply and on important signals.',
          'An LED that shows that the power is on.',
          'Mounting holes.',
        ],
      },
      { h: 'Let the program check' },
      {
        p: 'Run the **electrical rules check** (ERC). It finds open pins and outputs that fight each other. Do not ignore a message that you do not understand. If a pin is meant to be open, mark it with an X (press **Q**).',
      },
      {
        p: 'A common message says that a power input is not driven. KiCad cannot know that your battery is a source. Add the symbol `PWR_FLAG` to that wire.',
      },
      { key: 'Every mistake in the schematic becomes a mistake in copper.' },
      {
        check: 'Two wires far apart in your drawing both carry the label SDA. What does KiCad do?',
        answers: [
          ['It joins them.', 'Yes. The same name on the same sheet means the same wire.', true],
          ['It shows an error.', 'Not quite. This is a normal way to keep a drawing clean.'],
          [
            'Nothing, a label is only a note.',
            'Not quite. A label makes a connection. Plain text would be only a note.',
          ],
        ],
      },
    ],
  },
  footprints: {
    minutes: 9,
    heading: 'Footprints and choosing parts',
    blocks: [
      {
        p: 'A symbol in the schematic has no size. Now you decide which **real** part it is. The shape of copper that the part is soldered to is called its {footprint}.',
      },
      { h: 'Two families' },
      {
        table: [
          ['', 'Through-hole (THT)', 'Surface (SMD)'],
          ['Legs', 'go through holes', 'lie on the board'],
          ['Soldering by hand', 'easy', 'fine down to a certain size'],
          ['Size', 'large', 'small'],
          ['Choice', 'gets smaller each year', 'everything'],
        ],
      },
      {
        p: 'For a first board, mix them: sockets and switches with legs through the board, because they get pulled on, and small parts on the surface.',
      },
      { h: 'Sizes of small parts' },
      {
        table: [
          ['Name', 'Real size', 'By hand'],
          ['`1206`', '`3.2 × 1.6 mm`', 'easy'],
          ['`0805`', '`2.0 × 1.25 mm`', 'good for beginners'],
          ['`0603`', '`1.6 × 0.8 mm`', 'with some practice'],
          ['`0402`', '`1.0 × 0.5 mm`', 'leave it to a machine'],
        ],
      },
      {
        p: 'The name comes from hundredths of an inch. Mind that the same digits also exist in millimetres, and there they mean another size.',
      },
      {
        p: 'For chips look for `SOIC`, with `1.27 mm` from leg to leg. Avoid `QFN` and `BGA`, which have their contacts underneath.',
      },
      { h: 'Assign them in KiCad' },
      {
        steps: [
          'Open "Assign footprints" and pick one for each symbol.',
          'Choose the variants with **HandSolder** in the name. They have longer pads.',
          'For a special part, such as a USB socket, download the footprint from the shop or the maker, and compare **every** size with the data sheet.',
          'Check that the numbers of the legs fit: leg 1 of the symbol must be pad 1.',
        ],
      },
      {
        p: 'Transistors are the classic trap. Two types in the same case can have their legs in another order. Compare the symbol, the footprint and the data sheet of the exact type that you will buy.',
      },
      { key: 'Choose the real part first. Then the footprint.' },
      { p: 'And a trick that costs nothing: print the board on paper at 100 percent and put your real parts on it.' },
      {
        check: 'You found a USB socket at half the price that looks the same. Can you use the same footprint?',
        answers: [
          [
            'Yes, USB is a standard.',
            'Not quite. The plug is a standard, but the pads and pins that hold the socket differ from maker to maker.',
          ],
          [
            'Only after comparing its drawing with the footprint.',
            'Right. Compare every size in the data sheet, also the pins that hold it.',
            true,
          ],
          ['No, never.', 'Not quite. Some do fit. The drawing in the data sheet tells you.'],
        ],
      },
    ],
  },
  layout: {
    minutes: 11,
    heading: 'Placing parts and drawing tracks',
    blocks: [
      {
        p: 'Now the puzzle begins. Most of a good layout is **placing**, not drawing tracks. If the parts sit well, the tracks almost draw themselves.',
      },
      { h: 'Placing' },
      {
        steps: [
          'Draw the edge of the board on the layer `Edge.Cuts`. Add mounting holes for `M3` screws in the corners.',
          'Put the parts that have a fixed place first: sockets at the edge, switch, LEDs.',
          'Then the chips, turned so that their thin connection lines cross as little as possible.',
          'Then the small parts, each near the leg that it belongs to. The {decoupling capacitor} comes first, right next to the supply leg.',
          'Leave room for your soldering iron and your fingers.',
        ],
      },
      { h: 'Tracks' },
      {
        table: [
          ['Used for', 'Width'],
          ['Signals', '`0.25 mm`'],
          ['Supply up to about `0.5 A`', '`0.5 mm`'],
          ['Supply around `1 A`', '`1 mm`'],
          ['More', 'an area of copper'],
        ],
      },
      {
        p: 'Press **X** to draw a track. Press **V** while you draw, and a {via} takes you to the other side. Most of your tracks go on the front. Use the back for ground.',
      },
      { h: 'The most useful trick: a ground area' },
      {
        p: 'Fill the whole back with copper and connect it to `GND`. Every part gets its ground through a short via, currents find a short way back, and the board picks up less {noise}. Try not to cut this area into pieces with long tracks.',
      },
      { key: 'Place well, keep loops short, fill the back with ground.' },
      { h: 'Special cases' },
      {
        list: [
          'Switching regulators: copy the layout from the data sheet, exactly.',
          'Antennas, such as on an ESP32 module: no copper below or beside them, on any layer. Let that end stick out over the edge of the board.',
          'Crystals: very close to the chip.',
          'Hot parts: give them copper to lose their heat.',
        ],
      },
      { h: 'Check it' },
      {
        p: 'Set the limits of your board factory in the board setup. `0.2 mm` for tracks and gaps works almost everywhere. Run the **design rules check** (DRC) until there are no errors and no missing connections. Then look at it in 3D (Alt + 3). It is fun, and it shows parts that hit each other.',
      },
      { p: 'Last, write text on the board: name, version, date, plus and minus, and what each socket is for.' },
      {
        check: 'Where does the 100 nF capacitor of a chip go?',
        answers: [
          ['Where there is room left at the end', 'Not quite. Far away it cannot help against fast dips.'],
          ['Directly next to the supply leg of the chip', 'Yes. Every millimetre of track makes it weaker.', true],
          [
            'Next to the USB socket',
            'Not quite. That is a good place for a bigger one, but each chip needs its own close by.',
          ],
        ],
      },
    ],
  },
  ordering: {
    minutes: 8,
    heading: 'Ordering the board',
    blocks: [
      {
        p: 'You export a few files, upload them on the page of a board factory and pay. One or two weeks later a small parcel arrives. Before you click, take one more evening to check.',
      },
      { h: 'The last look' },
      {
        steps: [
          'ERC and DRC show no errors.',
          'Print it at 100 percent. Put the real sockets, switches and chips on the paper.',
          'Follow each supply line with your finger, from the socket to every chip.',
          'Check every diode, LED, transistor and electrolytic capacitor once more: is the direction right?',
          'Sleep on it, and look again tomorrow. Even better, let another person look.',
        ],
      },
      { h: 'Export' },
      {
        list: [
          '**{Gerber}** files: one for each layer of copper, paint and print.',
          '**Drill** files: all the holes.',
          'In KiCad: File, Fabrication Outputs. Put them all in one zip file.',
          'Open the zip in a Gerber viewer. What you see there is what you will get.',
        ],
      },
      { h: 'What to choose' },
      {
        table: [
          ['Setting', 'For a first board'],
          ['Layers', '2'],
          ['Thickness', '`1.6 mm`'],
          ['Copper', '`1 oz` (`35 µm`)'],
          ['Surface', 'HASL is cheap, lead-free HASL is better, ENIG is flat and golden'],
          ['Colour', 'Green is often the fastest and easiest to check'],
          ['Number', 'Usually 5, the smallest order'],
        ],
      },
      {
        p: 'Order the parts at the same time, and some spare ones. Small resistors love to jump away. If you ordered from another country, taxes can come on top.',
      },
      {
        p: 'Many factories also place the parts for you. That is worth it for tiny ones. You then need two more files, the parts list and the positions, and you must check the direction of each part in their preview.',
      },
      { key: 'Look at the Gerber files, not only at your drawing.' },
      {
        check: 'Why do you open your own Gerber files before you order?',
        answers: [
          [
            'To see exactly what the factory will make',
            'Yes. A missing layer or a wrong edge is easy to see there, and nobody else will tell you.',
            true,
          ],
          ['The factory demands it', 'Not quite. They will make whatever you send, also with mistakes.'],
          ['To make the files smaller', 'Not quite. Looking changes nothing in the files. It only shows you mistakes.'],
        ],
      },
    ],
  },
  'bring-up': {
    minutes: 10,
    heading: 'Assembly and first power-on',
    blocks: [
      {
        p: 'Your boards are here. Resist the wish to solder everything and plug it in. If you go step by step, a mistake costs you a minute and not a board.',
      },
      { h: 'Before you solder' },
      {
        p: 'Look at the empty board against the light. Then use the beep setting between plus and ground: it must **not** beep. If it does, the mistake is in the board, and no part will fix it.',
      },
      { h: 'Solder in groups' },
      {
        steps: [
          'First the supply: socket, fuse, regulator and their capacitors.',
          'Then check again between plus and ground.',
          'Then the main chip with its small capacitors.',
          'Last the sockets, switches and everything tall.',
          'Small parts before big ones, because later you cannot reach them.',
        ],
      },
      {
        p: 'For surface parts: put solder on **one** pad, slide the part in with tweezers while it is melted, let it cool, check that it sits straight, and only then solder the other side.',
      },
      { h: 'First power' },
      {
        careful:
          'Do not use the lithium cell for the first test. If there is a short circuit, it gives a huge current. Use a bench supply with a current limit of `50` to `100 mA`, or a USB port with a resettable fuse in the wire.',
      },
      {
        steps: [
          'Touch nothing, switch on, and watch the current. If it goes to the limit at once, switch off.',
          'Feel from a small distance if something gets hot. A chip that heats up is often the wrong way round.',
          'Measure each supply voltage at its test point.',
          'Only then connect the rest, one block after the other.',
          'Load the simplest program: blink.',
        ],
      },
      { h: 'When it does not work' },
      {
        p: 'That is normal. Almost no first version is perfect. Use the method from the repair track: power first, then the middle. Look at your solder joints with the camera of your phone, most faults are there. You can cut a wrong track with a sharp knife and replace it with a thin wire.',
      },
      { key: 'Supply first. Current limit on. One block at a time.' },
      {
        p: 'Write every mistake down, right in the schematic. Then version 2 is quick. And show your board to somebody: you made it, from an idea to a thing in your hand.',
      },
      {
        check: 'At first power-on, the supply goes straight to its limit of 100 mA and shows almost 0 V. What now?',
        answers: [
          [
            'Raise the limit, it needs more current.',
            'Not quite. A voltage near 0 V means a short circuit. More current would burn something.',
          ],
          [
            'Switch off and look for a short circuit.',
            'Yes. Look for solder bridges and for parts that are the wrong way round.',
            true,
          ],
          ['Wait until the capacitors are full.', 'Not quite. That takes less than a second.'],
        ],
      },
    ],
  },
}

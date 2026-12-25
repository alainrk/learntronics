# Writing and translating

Every text exists in English (in the code) and in Italian (in `src/it/`). The reader is a complete beginner.

## English

Plain, short and exact. Say the fact, then stop.

- Cut sentences that only add mood: "That is the whole idea", "Now the fun part", "It is that simple", "Take your time".
- Cut closing lines that repeat the paragraph as a slogan.
- No "not X, but Y" when Y alone says it. No question followed by its own answer. No lists of three for rhythm.
- At most one comparison for an idea, and only when it explains something. No jokes, no parts with feelings or habits.
- No "simply", "just", "really", "actually", "of course", "remember that", "powerful", "magic".
- Headings name the content. No teasers, no puns.
- In a quick check, answers say why. "Yes." / "Not quite." at the start is enough. No praise.
- Keep every fact, number, unit, warning and step. Do not add new claims. Text that is already plain stays as it is.
- No em dashes.

## Italian

Write what an Italian electronics teacher would write to a beginner, not a word by word translation. Use "tu", the present tense and short sentences. Titles have a capital only on the first word.

- `{Word}` links keep the English glossary word and show the Italian one: `{resistor}` becomes `{resistor|resistore}`. Use the form the sentence needs: `{resistor|resistori}`.
- Keep `**bold**`, values in backticks, `%1`, part names, part numbers and program names as they are.
- Values keep the decimal point (4.7 kΩ), like the simulator, meters and data sheets. For thousands use a space: 100 000 pF.
- Quotes are “ ”. Use è, perché, più, può with real accents.
- Program comments are translated. Program code is not.

| English                                                | Italian                                                                 |
| ------------------------------------------------------ | ----------------------------------------------------------------------- |
| voltage, current, resistance, power                    | tensione, corrente, resistenza, potenza                                 |
| resistor (the part)                                    | resistore (never "resistenza")                                          |
| capacitor, electrolytic, ceramic                       | condensatore, elettrolitico, ceramico                                   |
| inductor, coil, transformer                            | induttore, bobina, trasformatore                                        |
| battery, cell, coin cell                               | batteria, cella (lithium) or pila (AA), pila a bottone                  |
| ground, supply, mains                                  | massa, alimentazione, rete elettrica                                    |
| wall socket, short circuit                             | presa di corrente, cortocircuito                                        |
| load, circuit, loop (closed path)                      | carico, circuito, circuito chiuso or anello                             |
| in series, in parallel                                 | in serie, in parallelo                                                  |
| voltage divider                                        | partitore di tensione                                                   |
| switch, slide switch, push button                      | interruttore, interruttore a slitta, pulsante                           |
| knob, potentiometer, light sensor                      | manopola, potenziometro, sensore di luce (LDR)                          |
| leg (of a part), long leg                              | piedino, piedino lungo                                                  |
| diode, Zener diode, flyback diode                      | diodo, diodo Zener, diodo di ricircolo                                  |
| transistor: base, collector, emitter                   | transistor: base, collettore, emettitore                                |
| relay, motor, spike                                    | relè, motore, picco di tensione                                         |
| op amp                                                 | operazionale (first time: amplificatore operazionale)                   |
| gain, feedback, amplifier, preamp                      | guadagno, retroazione, amplificatore, preamplificatore                  |
| comparator, regulator, rectifier                       | comparatore, regolatore, raddrizzatore                                  |
| filter, noise, hum, ripple                             | filtro, rumore, ronzio, ripple                                          |
| wave, frequency, period, amplitude                     | onda, frequenza, periodo, ampiezza                                      |
| oscilloscope, probe, multimeter, meter                 | oscilloscopio, sonda (oscilloscope) or puntale (multimeter), multimetro |
| logic gate, input, output, supply pin                  | porta logica, ingresso, uscita, piedino di alimentazione                |
| microcontroller, board, sketch or program              | microcontrollore, scheda, programma                                     |
| data sheet, footprint, layout, via, pad, Gerber, KiCad | datasheet, footprint, layout, via, pad, Gerber, KiCad                   |
| schematic, symbol, track (copper), ground plane        | schema elettrico, simbolo, pista, piano di massa                        |
| circuit board, PCB                                     | circuito stampato, PCB                                                  |
| solder (metal), to solder, soldering iron              | stagno, saldare, saldatore                                              |
| flux, desoldering braid, desoldering pump              | flussante, treccia dissaldante, succhiastagno                           |
| heat sink, fuse, speaker, headphones                   | dissipatore, fusibile, altoparlante, cuffie                             |
| crocodile clips, battery clip                          | coccodrilli, clip per batteria                                          |
| lithium charger module, protection board               | modulo di ricarica per litio, circuito di protezione                    |
| lesson, module, track (of the course)                  | lezione, modulo, percorso                                               |
| sandbox, bench view                                    | laboratorio, vista banco                                                |

These stay in English, without quotes: LED, breadboard, jumper, MOSFET (gate, drain, source), PWM, duty cycle, pin (of a board), clock, flip-flop, shift register, buck, boost, pull-up, pull-down, clipping, fuzz, synth, buffer, debounce, sleep, chip, driver, display, serial monitor names, I2C, SPI, WiFi, USB, 555.

Labels that appear in many places: Current = Corrente. LED current = Corrente nel LED. Load current = Corrente nel carico. Battery voltage = Tensione della batteria. Resistor = Resistore. Capacitor = Condensatore. Frequency = Frequenza. Power = Potenza. Battery = Batteria. Voltage = Tensione. Input = Ingresso. Output = Uscita. Height of the wave = Altezza dell'onda. Across the resistor = Sul resistore. Across the LED = Sul LED. Yes = Sì. No = No.

## Adding or changing a text

1. Write the English in the code. Outside the lessons and content files, wrap it: `tx('Lesson %1', n)`.
2. `node scripts/translate.mjs` shows which files have new texts, and `list` and `save` add the Italian. The tests fail while a text has no Italian.

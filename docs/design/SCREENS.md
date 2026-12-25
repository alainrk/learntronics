# Screens

Designed at 1440 px. Home, lesson and projects are also designed at 390 px. All others work there too.

Every screen is in English and Italian. The flag in the header opens the list of languages. A choice is saved and the page loads again. On a first visit the language of the browser decides. See `docs/WRITING.md`.

| Route                         | Screen                                                                               | Code                          |
| ----------------------------- | ------------------------------------------------------------------------------------ | ----------------------------- |
| `#home`                       | Home and course map                                                                  | `homePage` in `pages.js`      |
| `#lesson-ohms-law`            | Lesson, by its slug in `curriculum.js`                                               | `lessonPage` in `lesson.js`   |
| `#sandbox`                    | Sandbox. `#sandbox-led` opens an example, `#sandbox-cap` opens the circuit of a part | `sandboxPage` in `sandbox.js` |
| `#parts`, `#part-resistor`    | Parts wall, part page                                                                | `partsPage`, `partPage`       |
| `#projects`, `#project-night` | Projects, project page                                                               | `projectsPage`, `projectPage` |
| `#glossary`                   | Glossary                                                                             | `glossaryPage`                |
| `#welcome`                    | First visit                                                                          | `welcomePage`                 |
| `#progress`                   | Download or load your progress. Linked at the bottom of each page                    | `progressPage`                |
| `#system`                     | Design system. Not linked in the app, and only in English                            | `systemPage`                  |

## Where the layout changes

| Width         | What changes                                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| 1180 and less | Pencil notes move from the margin into the text                                                                       |
| 1100 and less | Course path becomes one column. Sandbox drawer slides in over the canvas, and the part panel comes up from the bottom |
| 1000 and less | Parts wall becomes one column of groups                                                                               |
| 960 and less  | Lesson list folds into one bar above the lesson                                                                       |
| 800 and less  | Two-column pages become one column                                                                                    |
| 720 and less  | The top menu becomes a bar at the bottom. Fields use 16 px text, so phones do not zoom in                             |
| 640 and less  | Projects and drawers get their phone sizes                                                                            |

The live circuit block follows its own width, not the window. At 640 px and less the controls go under the picture and the labels get bigger.

## 1. Home

The "Continue where you left off" card is the main thing. Its circuit is live: the switch works.

- **Path:** seven module drawers in order. Click a drawer to see its lessons. Then five wires lead to five tracks.
- **States:** done (green tick), in progress (half circle), not started (empty circle), being written (dashed circle and dashed edge). The words are always there. Nothing is locked.
- **First visit:** the card says "Start here".
- **All done:** the card says "You have done every lesson".

## 2. Lesson

Reading column up to 680 px. Live circuits use the full sheet. Order: opening, live circuit, explanation, key idea, your numbers, challenge, quick check, careful, build it for real, previous and next.

- **Live circuit:** switch, two sliders, readings, view switch, show voltage. The slider and the number field change the same value.
- **Overload:** a dashed box under the circuit says what is wrong and what to do. The part gets a dashed ring and a triangle.
- **Challenge:** "Not yet: too much current", "Not yet: too little current" or "Solved". It can become unsolved again.
- **Quick check:** one choice of three. Wrong answers get a kind reason and something to try. People can change their answer.
- **Glossary word:** click opens a small box. Escape or a click outside closes it, and focus goes back to the word.
- **Mark as done:** saves in the browser. If saving is blocked, a message says so.

## 3. Sandbox

Uses the full window. Parts drawer 256 px, canvas, part panel 304 px, oscilloscope under the canvas.

| Action                 | Mouse or touch                        | Keyboard                              |
| ---------------------- | ------------------------------------- | ------------------------------------- |
| Add a part             | Drag from the drawer, or click it     | Enter on the part in the drawer       |
| Select                 | Click                                 | Tab to it, then Enter                 |
| Move                   | Drag. Wires follow                    | Arrow keys, 20 px each                |
| Draw a wire            | Drag from a leg, or use the wire tool | W, arrow keys, Enter to start and end |
| Change a wire          | Select it, then drag a round handle   | Tab to a handle, then arrow keys      |
| Rotate                 | Rotate tool                           | R                                     |
| Delete                 | Delete tool                           | Delete or Backspace                   |
| Undo, redo             | Buttons                               | Ctrl Z, Ctrl Y or Ctrl Shift Z        |
| Use a switch or button | Click, or hold a button               | Enter while it is selected            |
| Work with a probe      | Click its head, A or B                | Tab to it, then Enter                 |
| Move a probe           | Drag its head to a wire or a leg      | Arrow keys, to the next leg or corner |
| Stop                   |                                       | Escape                                |

- **Empty:** a card on the mat with "Start with an LED" and "See all examples".
- **Working with a probe:** the oscilloscope opens with time and volts per square, and the lowest, highest and present voltage. The head gets a dashed ring.
- **Loose leg:** red dashed circle.
- **Warnings:** the two most important at the top of the canvas. One on small windows. LED warnings come first.
- **Saving:** the circuit on the bench is always kept. Named circuits are in the "Circuits" window. Opening another circuit keeps unsaved work in that list as "Not saved: name".
- **Saving is blocked:** a red box in the window says what to do.
- **Limits:** circuit names up to 50 characters, 80 undo steps.

## 4. Parts

Drawers in groups. Each shows the real look, the symbol and one line. Search looks in names and text. No result: a message and "Show all parts".

A part page has: what it does, how it fails, how to read its markings, typical values, a live circuit and a link to the sandbox. The resistor and the ceramic capacitor also have a marking reader.

## 5. Projects

Cards show a picture, difficulty (bars and a word), time, cost and how many lessons to do first. When all are done, the card says "You have done the lessons for this". The project page has steps to tick. Ticks are saved.

## 6. Glossary

The search looks at words first, then at the sentences, and marks what it found. Letters jump down the list.

## 7. First visit

One action: add the missing wire. The LED glows and the text explains why. Then "See the course" or "Play with this circuit". No form.

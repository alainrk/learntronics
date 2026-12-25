# Learntronics

Learn electronics from zero to serious hobbyist, with a live circuit in every topic.

```sh
pnpm install
pnpm dev            # open the app
pnpm test           # simulator, circuits and lessons (fast)
pnpm test:browser   # real pages in Chrome: lessons, sandbox, contrast, phone sizes
pnpm build          # production files in dist/
```

It is plain JavaScript with no framework, built with Vite.

## Where things are

| File | What it holds |
| --- | --- |
| `src/curriculum.js` | The plan for the whole course |
| `src/lessons/` | Lesson text, and the circuits used in lessons |
| `src/lesson.js` | Turns lesson blocks into the page. Also progress |
| `src/content.js` | Glossary, part pages, projects, sandbox examples |
| `src/sim.js` | The circuit simulator. Knows nothing about the screen |
| `src/parts.js`, `src/board.js` | Part drawings, and the live circuit |
| `src/sandbox.js`, `src/pages.js` | The other screens |
| `src/ui.js`, `src/app.js` | Shared controls, saving, routes and theme |
| `src/styles/` | Design values (`tokens.css`), styles and fonts |
| `docs/design/` | How the screens, components and circuits work |

## Adding a lesson

1. Pick a lesson from `src/curriculum.js`.
2. Add an entry with the same slug in `src/lessons/index.js`. The app shows it by itself.
3. Use the blocks: `p`, `h`, `list`, `steps`, `table`, `pencil`, `key`, `careful`, `live`, `sums`, `challenge`, `check`, `build`.
4. Put new circuits in `src/lessons/circuits.js`.

The tests check that circuits are wired up, challenges can be solved, and glossary words exist.

## Not done yet

- Lessons after the first five.
- PNP transistors and Zener diodes. Module 4 needs them.
- Running Arduino or ESP32 code. The "Smart gadgets" track needs it.
- Part pages and projects need a check by someone who knows electronics before anybody builds from them, above all the USB lamp with its lithium cell.
- Testing in Safari, Firefox, on a real phone and with a screen reader.

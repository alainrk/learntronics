# Tokens and components

See them live on `#system`.

## Tokens

`src/styles/tokens.css` is the only source. Main groups:

| Group | Names |
| --- | --- |
| Desk and paper | `--bg` `--surface` `--surface-2` `--ink` `--ink-soft` `--line` `--line-strong` `--drawer` `--tape` |
| Action and messages | `--accent` `--accent-ink` `--accent-soft` `--focus` `--ok` `--warn` `--danger` (each with `-soft`) `--hazard` |
| Circuit | `--mat` `--wire` `--current` `--volt-low` `--volt-high` `--probe-a` `--probe-b` `--scope` |
| Jumper wires and tracks | `--jump-red` `--jump-black` `--jump-blue` `--jump-yellow` `--jump-green` `--jump-orange` |
| Type | `--font-body` `--font-title` `--font-value` `--font-note`, `--text-s` to `--text-3xl` |
| Shape | `--space` (8 px) and its steps, `--radius` `--radius-s` `--target` (44 px) `--shadow` `--shadow-up` |

- `--line` is only decoration. Edges that people need to see, such as fields, use `--line-strong`.
- Part drawings have fixed colours in `parts.js`, because a red LED is red in both themes.
- `light-dark()` works in browsers from about 2024 on. For older ones, split each value into two theme blocks.

## Type

| Face | Use |
| --- | --- |
| Zilla Slab 700 | Titles and the logo |
| Andika 400 and 700 | Lessons and interface |
| Fira Mono 500 and 700 | Every value with a unit. The Greek file carries Ω |
| Kalam 400 | Short pencil notes only |

All four are in `src/styles/fonts/` with their licences (SIL Open Font License).

Write values with a space: `4.7 kΩ`, `15 mA`. Use `fmt()` for part values, and `volts()`, `amps()` and `watts()` for readings.

## Controls

| Component | Class or function | States |
| --- | --- | --- |
| Button | `.btn`, plus `.main` `.big` `.quiet` `.bad` `.icon` | normal, hover, active, focus, pressed, not available |
| Field | `.field`, `.num` for values | normal, hover, focus, error with a message that gives an example |
| Slider with field | `valueSlider({label, unit, min, max, step, list, value, on})` | `list` gives the allowed steps, such as standard resistor values |
| On and off | `.onoff` | on, off, focus |
| Choice | `.seg`, `viewSwitch()` | selected, hover, focus |
| Glossary word | `{word}` in text that goes through `rich()` | closed, open |
| Message | `.msg` with `.warn` `.ok` `.err` | each has its own icon |
| Progress mark | `dot(state)` | done, now, todo, soon |
| Live circuit | `liveCircuit({title, doc, box, controls, reads, power, speed, view})` | running, overloaded, switched off |

## Logo

The name with a schematic line under it: wire, zigzag resistor, wire, red contact.

| File in `public/logo/` | Use |
| --- | --- |
| `logo-light-desk.svg`, `logo-dark-desk.svg` | Full logo. Letters are shapes, so no font is needed |
| `logo-one-colour.svg` | Print or engraving |
| `icon.svg`, `icon-512.png`, `icon-180.png` | App icon, 40 px and up |
| `icon-small.svg`, `icon-32.png` | Browser tab, under 40 px |

Keep one letter height of free space around it. Smallest width 120 px. Letters and line always have the same colour. Only the contact is red.

## Motion

| What | How long | With reduced motion |
| --- | --- | --- |
| Current dots | All the time. Speed is `330 * sqrt(amperes)` px per second, at most 260 | Arrows and numbers |
| Sandbox drawer slides in | 180 ms | No slide |
| Switch knob, arrow on "Build it for real" | 120 and 150 ms | At once |
| Short message at the bottom | 200 ms in, stays 2.6 seconds | At once |
| Dashed gap on the first visit | 1.4 seconds, repeats | Stands still |

## Accessibility

- Text contrast is AA in both themes. `pnpm test:browser` checks every screen.
- Focus ring: 3 px in `--focus`, with a gap.
- A new screen moves focus to `main` and changes the page title.
- Parts and wires on the canvas are buttons with a name, such as "Resistor 470 Ω, selected".
- Warnings, the challenge state and quick check answers are announced to screen readers.
- Undo, move and rotate keep the focus on the same part.

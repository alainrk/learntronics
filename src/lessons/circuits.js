import { OHM, W } from '../content.js'

/**
 * Circuits used in lessons. `label` describes the circuit to screen readers.
 * `power` is the switch that gets an on/off control. `box` is the visible area.
 */
export const CIRCUITS = {
  /* Battery, switch, resistor and LED on a breadboard */
  board: {
    label: '9 volt battery, switch, resistor and red LED in one loop',
    doc: OHM,
    box: [50, 12, 500, 376],
    power: 'S',
  },
  /* The same loop, but with plain wires that are easy to follow */
  loop: {
    label: 'Battery, switch, resistor and LED joined in one loop',
    power: 'S',
    doc: {
      parts: [
        { id: 'B', type: 'battery', value: 9, x: 120, y: 200, rot: 90 },
        { id: 'S', type: 'switch', on: false, x: 200, y: 80 },
        { id: 'R', type: 'resistor', value: 470, x: 340, y: 80 },
        { id: 'D', type: 'led', color: 'red', x: 440, y: 200, rot: 90 },
      ],
      wires: [
        { ...W('w1', [120, 160], [120, 80], [160, 80]), col: 'red' },
        { ...W('w2', [240, 80], [300, 80]), col: 'yellow' },
        { ...W('w3', [380, 80], [440, 80], [440, 160]), col: 'yellow' },
        W('w4', [440, 240], [440, 320], [120, 320], [120, 240]),
      ],
    },
  },
  push: {
    label: 'Battery and resistor in one loop',
    doc: {
      parts: [
        { id: 'B', type: 'battery', value: 3, x: 120, y: 200, rot: 90 },
        { id: 'R', type: 'resistor', value: 1000, x: 260, y: 80 },
      ],
      wires: [
        { ...W('w1', [120, 160], [120, 80], [220, 80]), col: 'red' },
        W('w2', [300, 80], [400, 80], [400, 300], [120, 300], [120, 240]),
      ],
    },
  },
}

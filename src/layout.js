/* Draws common circuits, so nobody has to place every wire by hand. */
const W = (id, ...p) => ({ id, p })

/* A source on the left, a rail on top and a rail at the bottom.
   columns: { top: part } sits in the top rail, { down: [parts] } hangs from the top rail to the bottom one. */
function ladder(source, columns) {
  const parts = [],
    wires = [],
    add = (...p) => wires.push(W('w' + (wires.length + 1), ...p))
  const rows = Math.max(1, ...columns.map((c) => c.down?.length || 0)),
    bottom = 120 + 100 * rows,
    sy = Math.round((80 + bottom) / 40) * 20
  parts.push({ ...source, x: 100, y: sy, rot: 90 })
  let x = 100,
    first = true,
    hung = true
  const rail = (to) => {
    add(...(first ? [[100, sy - 40]] : []), [x, 80], [to, 80])
    first = false
    x = to
  }
  for (const c of columns)
    if (c.top) {
      rail(x + 40)
      parts.push({ ...c.top, x: x + 40, y: 80 })
      x += 80
      hung = false
    } else {
      rail(x + (hung ? 120 : 40))
      c.down.forEach((p, i) => {
        add([x, i ? 80 + 100 * i : 80], [x, 100 + 100 * i])
        parts.push({ rot: 90, ...p, x, y: 140 + 100 * i })
      })
      add([x, 80 + 100 * c.down.length], [x, bottom])
      hung = true
    }
  add([x, bottom], [100, bottom], [100, sy + 40])
  return { parts, wires }
}

/* A chip with two switched inputs and an LED on its output. `second` adds an LED on a second output. */
function chipTester(chip, inputs, second) {
  const y = second ? 180 : 200,
    lx = second ? 620 : 560
  return {
    parts: [
      { id: 'B1', type: 'battery', value: 5, x: 80, y: 220, rot: 90 },
      { id: 'SA', on: false, x: 180, y: 180, ...inputs[0] },
      { id: 'SB', on: false, x: 180, y: 300, ...inputs[1] },
      { id: 'RA', type: 'resistor', value: 1e4, x: 240, y: 240, rot: 90 },
      { id: 'RB', type: 'resistor', value: 1e4, x: 280, y: 340, rot: 90 },
      { id: 'U1', ...chip, x: 380, y: 200 },
      { id: 'R1', type: 'resistor', value: 470, x: 480, y },
      { id: 'L1', type: 'led', color: 'red', x: lx, y: 280, rot: 90 },
      ...(second
        ? [
            { id: 'R2', type: 'resistor', value: 470, x: 480, y: 260 },
            { id: 'L2', type: 'led', color: 'green', x: 520, y: 320, rot: 90 },
          ]
        : []),
    ],
    wires: [
      W('w1', [80, 180], [80, 60], [380, 60], [380, 160]),
      W('w2', [140, 60], [140, 300]),
      W('w3', [220, 180], [340, 180]),
      W('w4', [240, 180], [240, 200]),
      W('w5', [240, 280], [240, 400]),
      W('w6', [220, 300], [320, 300], [320, 220], [340, 220]),
      W('w7', [280, 380], [280, 400]),
      W('w8', [380, 240], [380, 400]),
      W('w9', [420, y], [440, y]),
      W('w10', [520, y], [lx, y], [lx, 240]),
      W('w11', [lx, 320], [lx, 400], [80, 400], [80, 260]),
      ...(second
        ? [
            W('w12', [420, 220], [420, 260], [440, 260]),
            W('w13', [520, 260], [520, 280]),
            W('w14', [520, 360], [520, 400]),
          ]
        : []),
    ],
  }
}

export { W, ladder, chipTester }

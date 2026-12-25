import { expect, it } from 'vitest'
import { count, open, see } from './open.js'

it.concurrent('drag a part in, wire it, undo and redo', async () => {
  const p = await open('sandbox-led')
  const b = await p.locator('[data-add=resistor]').boundingBox()
  await p.mouse.move(b.x + 40, b.y + 30)
  await p.mouse.down()
  await p.mouse.move(700, 300, { steps: 5 })
  await p.mouse.move(700, 420, { steps: 5 })
  await p.mouse.up()
  await p.waitForTimeout(150)
  expect(await count(p, '.board .part')).toBe(4)
  expect(await count(p, '.pin.loose')).toBe(2)
  const at = (s) =>
    p.evaluate((s) => {
      const r = document.querySelector(s).getBoundingClientRect()
      return [r.x + r.width / 2, r.y + r.height / 2]
    }, s)
  await p.mouse.move(...(await at('.pin.loose')))
  await p.mouse.down()
  await p.mouse.move(...(await at('.pin:not(.loose)')), { steps: 6 })
  await p.mouse.up()
  await p.waitForTimeout(100)
  expect(await count(p, '.board .wire')).toBe(4)
  await p.keyboard.press('Control+z')
  expect(await count(p, '.board .wire')).toBe(3)
  await p.keyboard.press('Control+z')
  expect(await count(p, '.board .part')).toBe(3)
  await p.keyboard.press('Control+y')
  expect(await count(p, '.board .part')).toBe(4)
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent('works with the keyboard only', async () => {
  const p = await open('sandbox-led')
  await p.focus('[data-id=R1]')
  await p.keyboard.press('Enter')
  await p.waitForTimeout(150)
  await see(p, '#insp .lead dd', '15 mA')
  await p.keyboard.press('ArrowUp')
  expect(await p.evaluate('document.activeElement.dataset.id')).toBe('R1')
  const f = p.locator('#insp .field.num').first()
  await f.fill('1k')
  await f.press('Enter')
  await p.waitForTimeout(250)
  await see(p, '#insp .lead dd', '7.0 mA')
  await f.fill('cats')
  await f.press('Tab')
  await see(p, '#insp .field-err', /Type a value/)
  await p.focus('[data-id=R1]')
  await p.keyboard.press('Delete')
  expect(await count(p, '.board .part')).toBe(2)
  await p.evaluate('document.activeElement.blur()')
  await p.keyboard.press('w')
  for (const k of ['Enter', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'Enter']) await p.keyboard.press(k)
  expect(await count(p, '.board .wire')).toBe(4)
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent('says when a signal is too fast for the chosen speed', async () => {
  const p = await open('sandbox-cap')
  await p.selectOption('#speed', '1')
  await p.focus('[data-id=V1]')
  await p.keyboard.press('Enter')
  const f = p.locator('#insp .field.num').nth(1)
  await f.fill('20k')
  await f.press('Enter')
  await see(p, '#warn', /too fast/)
  await f.fill('50')
  await f.press('Enter')
  await see(p, '#warn', '')
  await f.fill('20k')
  await f.press('Enter')
  await see(p, '#warn', /too fast/)
  await p.click('#run')
  await see(p, '#warn', '')
  await p.click('#run')
  await see(p, '#warn', /too fast/)
  await p.selectOption('#speed', '0.001')
  await see(p, '#warn', '')
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent('saves circuits and keeps unsaved work', async () => {
  const p = await open('sandbox-led')
  await p.click('#files')
  await p.fill('#cn', 'My test')
  await p.keyboard.press('Enter')
  await see(p, '#sbName', /My test/)
  await p.focus('[data-id=R1]')
  await p.keyboard.press('Enter')
  await p.keyboard.press('r')
  await p.click('#files')
  await p.click('[data-new]')
  await p.waitForTimeout(150)
  await see(p, '.hint h3', 'Your bench is empty')
  await p.click('#files')
  expect(await count(p, '.mine li')).toBe(2)
  expect(p.errors).toEqual([])
  await p.context().close()
})

const stored = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem('lt.' + k)), k)
const goTo = async (p, hash) => {
  await p.evaluate((h) => (location.hash = h), hash)
  await p.waitForTimeout(300)
}

it.concurrent('keeps unsaved work when a link opens an example', async () => {
  const p = await open('sandbox')
  for (let i = 0; i < 2; i++) {
    await p.evaluate(() => {
      const doc = { parts: [{ id: 'B1', type: 'battery', x: 100, y: 100, rot: 0, value: 9 }], wires: [] }
      localStorage.setItem('lt.current', JSON.stringify({ doc, name: 'My work', speed: 1, saved: false }))
    })
    await goTo(p, 'home')
    await goTo(p, 'sandbox-led')
  }
  await p.focus('[data-id=R1]')
  await p.keyboard.press('Enter')
  await p.keyboard.press('r')
  const all = await stored(p, 'circuits')
  expect(Object.keys(all || {})).toEqual(['Not saved: My work', 'Not saved: My work (2)'])
  expect(all['Not saved: My work'].doc.parts[0].id).toBe('B1')
  expect((await stored(p, 'current')).name).toBe('LED and resistor')
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent('remembers that a changed value is not saved', async () => {
  const p = await open('sandbox-led')
  await p.focus('[data-id=R1]')
  await p.keyboard.press('Enter')
  const f = p.locator('#insp .field.num').first()
  await f.fill('1k')
  await f.press('Enter')
  expect((await stored(p, 'current')).saved).toBe(false)
  await goTo(p, 'sandbox')
  await p.reload()
  await see(p, '#sbName', /Not saved yet/)
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent('remembers that a moved part is not saved, and that undo changes a saved circuit', async () => {
  const p = await open('sandbox-led')
  await p.focus('[data-id=R1]')
  await p.keyboard.press('Enter')
  await p.keyboard.press('ArrowUp')
  expect((await stored(p, 'current')).saved).toBe(false)
  await p.click('#files')
  await p.click('.save-row button')
  await see(p, '#sbName', /Saved/)
  expect((await stored(p, 'current')).saved).toBe(true)
  await p.click('#undo')
  await see(p, '#sbName', /Not saved yet/)
  expect((await stored(p, 'current')).saved).toBe(false)
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent('stores the knob of a potentiometer and can undo it', async () => {
  const p = await open('sandbox')
  await p.click('#files')
  await p.click('[data-new]')
  await p.click('[data-add=pot]')
  await p.click('#files')
  await p.click('.save-row button')
  await see(p, '#sbName', /Saved/)
  const pos = async () => (await stored(p, 'current')).doc.parts[0].pos
  const was = await pos()
  await p.focus('#potp')
  for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowRight')
  expect(await pos()).toBeCloseTo(was + 0.05)
  await see(p, '#sbName', /Not saved yet/)
  await p.click('#undo')
  expect(await pos()).toBe(was)
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent('asks before it replaces another saved circuit', async () => {
  const p = await open('sandbox')
  const save = async (part) => {
    await p.click('#files')
    await p.click('[data-new]')
    await p.click(`[data-add=${part}]`)
    await p.click('#files')
    await p.click('.save-row button')
  }
  const type = async () => (await stored(p, 'circuits'))['New circuit'].doc.parts[0].type
  await save('battery')
  await see(p, '#sbName', /Saved/)
  await save('led')
  await see(p, '#sv', /already exists/)
  expect(await type()).toBe('battery')
  await p.click('.save-row button')
  await see(p, '#sbName', /Saved/)
  expect(await type()).toBe('led')
  // Its own name needs no question, also after a reload
  await p.reload()
  await p.focus('.board [data-id]')
  await p.keyboard.press('Enter')
  await p.keyboard.press('r')
  await p.click('#files')
  await p.click('.save-row button')
  await see(p, '#sbName', /Saved/)
  expect(await p.locator('#dlg').evaluate((d) => d.open)).toBe(false)
  expect(p.errors).toEqual([])
  await p.context().close()
})

const head = (p, ch) =>
  p.evaluate((ch) => {
    const r = document.querySelector(`[data-head=${ch}] .pr-tag`).getBoundingClientRect()
    return [r.x + r.width / 2, r.y + r.height / 2]
  }, ch)

it.concurrent('a click on a probe head opens the oscilloscope with its controls', async () => {
  const p = await open('sandbox-smooth')
  await p.click('#scX')
  expect(await p.locator('#scope').isVisible()).toBe(false)
  await p.mouse.click(...(await head(p, 'A')))
  await see(p, '[data-r=freq]', '2 Hz')
  await see(p, '[data-r=high]', /^(5\.9|6\.0) V$/)
  await p.selectOption('#scT', '2')
  await p.selectOption('#scV', '5')
  await see(p, '#scale', '500 ms and 5 V per square')
  // The other head, from the list above the picture
  await p.click('[data-pick=B]')
  await see(p, '.scope-w dt', 'Probe B now')
  await p.click('[data-un=B]')
  expect(await count(p, '[data-head]')).toBe(1)
  await p.click('[data-pick=B]')
  expect(await count(p, '[data-head]')).toBe(2)
  // A part takes the panel back
  await p.focus('[data-id=R1]')
  await p.keyboard.press('Enter')
  expect(await count(p, '.scope-w')).toBe(0)
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent('a probe can be dragged to a wire, and goes back when there is none', async () => {
  const p = await open('sandbox-smooth')
  const at = async () => (await stored(p, 'current'))?.probes[0]
  const drag = async (x, y) => {
    const [a, b] = await head(p, 'A')
    await p.mouse.move(a, b)
    await p.mouse.down()
    await p.mouse.move(a + x, b + y, { steps: 6 })
    await p.mouse.up()
  }
  const k = await p.evaluate(() => document.querySelector('#can .board').getScreenCTM().a)
  await drag(160 * k, 0)
  expect(await at()).toEqual([260, 120])
  await see(p, '[data-r=now]', /V$/)
  await drag(0, -90 * k)
  expect(await at()).toEqual([260, 120])
  await p.keyboard.press('ArrowLeft')
  expect((await at())[0]).toBeLessThan(260)
  expect(await p.evaluate('document.activeElement.dataset.head')).toBe('A')
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent('the ends of a selected wire can be moved', async () => {
  const p = await open('sandbox')
  await p.evaluate(() => {
    const doc = {
      parts: [{ id: 'B1', type: 'battery', x: 100, y: 100, rot: 0, value: 9 }],
      wires: [
        {
          id: 'W1',
          p: [
            [200, 200],
            [300, 200],
            [300, 300],
          ],
        },
      ],
    }
    localStorage.setItem('lt.current', JSON.stringify({ doc, name: 'Wire', speed: 1 }))
  })
  await goTo(p, 'home')
  await goTo(p, 'sandbox')
  const wire = async () => (await stored(p, 'current')).doc.wires[0].p
  expect(await count(p, '[data-end]')).toBe(0)
  await p.focus('[data-wire=W1]')
  await p.keyboard.press('Enter')
  expect(await count(p, '[data-end]')).toBe(2)
  const drag = async (end, x, y) => {
    const [a, b, k] = await p.evaluate((end) => {
      const r = document.querySelector(`[data-end="${end}"]`).getBoundingClientRect()
      return [r.x + r.width / 2, r.y + r.height / 2, document.querySelector('#can .board').getScreenCTM().a]
    }, end)
    await p.mouse.move(a, b)
    await p.mouse.down()
    await p.mouse.move(a + x * k, b + y * k, { steps: 6 })
    await p.mouse.up()
  }
  // Shorter, then longer with a bend
  await drag(0, 40, 0)
  expect(await wire()).toEqual([
    [240, 200],
    [300, 200],
    [300, 300],
  ])
  await drag(1, 40, 40)
  expect(await wire()).toEqual([
    [240, 200],
    [300, 200],
    [300, 340],
    [340, 340],
  ])
  await p.keyboard.press('ArrowRight')
  expect((await wire()).at(-1)).toEqual([360, 340])
  expect(await p.evaluate('document.activeElement.dataset.end')).toBe('1')
  for (let i = 0; i < 3; i++) await p.click('#undo')
  expect(await wire()).toEqual([
    [200, 200],
    [300, 200],
    [300, 300],
  ])
  expect(p.errors).toEqual([])
  await p.context().close()
})

import { expect, it } from 'vitest'
import { LESSONS } from '../../src/lessons/index.js'
import { count, open, see } from './open.js'

const type = async (p, field, value) => {
  await field.fill(value)
  await field.press('Enter')
  await p.waitForTimeout(400)
}

it.concurrent('a first visit lights an LED, then shows the course from the start', async () => {
  const p = await open('')
  await see(p, 'h1', "Let's light an LED")
  await p.click('#addw')
  await p.click('#wb a')
  await p.waitForTimeout(300)
  await see(p, '.go-t p', 'Start here')
  expect(await count(p, '.mod .dot.done')).toBe(0)
  await p.click('.go .btn.main')
  await p.waitForTimeout(300)
  await see(p, 'h1', 'Before we start: how to stay safe')
  await p.click('#done')
  await see(p, '#done', 'Done')
  await p.reload()
  await see(p, '#done', 'Done')
  await p.goto(p.url().replace(/#.*/, '#home'))
  await p.waitForTimeout(300)
  await see(p, '.go-t h1', 'Electricity needs a loop')
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent('the loop: the switch turns the light on', async () => {
  const p = await open('lesson-the-loop')
  await see(p, '.live .lead dd', '0 mA')
  await p.click('.live .onoff')
  await p.waitForTimeout(400)
  await see(p, '.live .lead dd', '15 mA')
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent("Ohm's law: warning, sums, challenge, quick check, glossary", async () => {
  const p = await open('lesson-ohms-law')
  const live = p.locator('.live').first()
  await type(p, live.locator('.field.num').nth(1), '100')
  await see(p, '.live .live-msg', 'This LED is getting 70 mA. A real one would burn out. Add more resistance.')
  await see(p, '.sum li:nth-child(2) b', /÷ 100 Ω = 70 mA/)
  await see(p, '.state', /Not yet/)
  await type(p, p.locator('.block .field.num'), '1k')
  await see(p, '.state', 'Solved')
  await p.click('.ans label:nth-child(2)')
  await see(p, '.ans-m', /^Yes/)
  await p.locator('.gloss').first().click()
  expect(await count(p, '.pop')).toBe(1)
  await p.keyboard.press('Escape')
  expect(await count(p, '.pop')).toBe(0)
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent('the other two challenges can be solved on screen', async () => {
  for (const [slug, value] of [
    ['voltage-and-current', '5'],
    ['resistance', '470'],
  ]) {
    const p = await open('lesson-' + slug)
    await see(p, '.state', /too little current/)
    await type(p, p.locator('.block .field.num'), value)
    await see(p, '.state', 'Solved')
    expect(p.errors).toEqual([])
    await p.context().close()
  }
})

it.concurrent('every glossary word in the lessons opens', async () => {
  const p = await open('home')
  for (const slug of Object.keys(LESSONS)) {
    await p.evaluate((s) => (location.hash = 'lesson-' + s), slug)
    await p.waitForTimeout(250)
    for (const word of await p.locator('.gloss').all()) {
      await word.click()
      expect(await count(p, '.pop'), `${slug}: ${await word.textContent()}`).toBe(1)
      await p.keyboard.press('Escape')
    }
  }
  await p.context().close()
})

it.concurrent('reduced motion shows arrows and numbers, not dots', async () => {
  const p = await open('lesson-ohms-law', { reducedMotion: 'reduce' })
  expect(await count(p, '.live .arr')).toBeGreaterThan(0)
  expect(
    await p.evaluate("[...document.querySelectorAll('.live .flow')].filter(e=>e.style.visibility==='visible').length"),
  ).toBe(0)
  await p.context().close()
})

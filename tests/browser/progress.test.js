import { text as read } from 'node:stream/consumers'
import { expect, it } from 'vitest'
import { count, open, see } from './open.js'

const load = (p, name, text) =>
  p.locator('#file').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(text) })

it.concurrent('progress moves from one browser to another as a file', async () => {
  const a = await open('lesson-ohms-law')
  await a.locator('button', { hasText: 'Mark as done' }).click()
  await a.evaluate(() => (location.hash = 'sandbox-led'))
  await a.locator('#files').click()
  await a.fill('#cn', 'My lamp')
  await a.locator('.save-row .btn').click()
  await a.evaluate(() => (location.hash = 'home'))
  await a.locator('.foot a', { hasText: 'move your progress' }).click()
  await see(a, '#sums', '1 of 75 lessons done0 project steps done1 saved circuit')
  const [d] = await Promise.all([a.waitForEvent('download'), a.locator('#down').click()])
  expect(d.suggestedFilename()).toMatch(/^learntronics-progress-\d{4}-\d\d-\d\d\.json$/)
  const text = await read(await d.createReadStream())

  const b = await open('progress')
  await see(b, '#sums', '0 of 75 lessons done0 project steps done0 saved circuits')
  const [chooser] = await Promise.all([b.waitForEvent('filechooser'), b.locator('#up').click()])
  await chooser.setFiles({ name: d.suggestedFilename(), mimeType: 'application/json', buffer: Buffer.from(text) })
  await see(b, '#said', 'Loaded. New here: 1 lesson, 0 project steps and 1 circuit.')
  await see(b, '#sums', '1 of 75 lessons done0 project steps done1 saved circuit')
  await b.evaluate(() => (location.hash = 'sandbox'))
  await b.locator('#files').click()
  await b.locator('[data-mine="My lamp"]').click()
  expect(await count(b, '.board .part')).toBe(3)
  expect([...a.errors, ...b.errors]).toEqual([])
  await a.context().close()
  await b.context().close()
})

it.concurrent('a wrong file gives a clear message and changes nothing', async () => {
  const p = await open('progress')
  await load(p, 'photo.json', 'hello')
  await see(p, '#said', /^We could not load this file\. .*Nothing was changed\.$/)
  expect(await p.evaluate('localStorage.getItem("lt.done")')).toBe(null)
  await p.context().close()
})

import { expect, it } from 'vitest'
import { open, see } from './open.js'

it.concurrent('the switcher changes the language, keeps the page and is remembered', async () => {
  const p = await open('lesson-the-loop')
  const change = async (name) => {
    await p.locator('.lang button', { hasText: name }).click()
    await p.waitForFunction((l) => document.documentElement.lang === l, name.toLowerCase())
    await p.waitForSelector('main h1')
  }
  await change('IT')
  expect(p.url()).toMatch(/#lesson-the-loop$/)
  await see(p, '.key h2', 'Idea chiave')
  await see(p, '.nav a', 'Corso')
  await p.reload()
  await see(p, '.key h2', 'Idea chiave')
  await p.locator('.gloss').first().click()
  expect(await p.locator('.pop p').textContent()).toMatch(/corrente|elettric/)
  await change('EN')
  await see(p, '.key h2', 'Key idea')
  expect(p.errors).toEqual([])
  await p.context().close()
})

it.concurrent('an Italian browser starts in Italian, and the simulator and programs speak it too', async () => {
  const p = await open('sandbox-hot', { locale: 'it-IT' })
  await see(p, '#warn', /Questo LED riceve 70 mA/)
  await see(p, '#insp h2', /Trova il guasto/)
  await p.evaluate(() => (location.hash = 'lesson-blink'))
  await p.waitForSelector('textarea.code')
  await p.locator('textarea.code').first().fill('void setup() {}')
  await p.locator('[data-a=run]').first().click()
  await see(p, '.code-m', /Al programma serve una funzione che si chiama loop\(\)/)
  expect(p.errors).toEqual([])
  await p.context().close()
})

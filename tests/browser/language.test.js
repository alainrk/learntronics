import { expect, it } from 'vitest'
import { open, see } from './open.js'

it.concurrent('the switcher changes the language, keeps the page and is remembered', async () => {
  const p = await open('lesson-the-loop')
  const change = async (code) => {
    await p.locator('#lang').click()
    await p.locator(`#langs [lang=${code}]`).click()
    await p.waitForFunction((l) => document.documentElement.lang === l, code)
    await p.waitForSelector('main h1')
  }
  /* One flag. Its list opens on click, and Escape or a click outside closes it */
  const list = p.locator('#langs')
  expect(await p.locator('.lang svg:visible').count()).toBe(1)
  expect(await p.locator('#lang').getAttribute('title')).toBe('English')
  await p.locator('#lang').click()
  expect(await list.innerText()).toMatch(/English\s+Italiano/)
  await p.keyboard.press('Escape')
  expect(await list.isVisible()).toBe(false)
  await p.locator('#lang').click()
  await p.locator('main h1').click()
  expect(await list.isVisible()).toBe(false)
  await change('it')
  expect(await p.locator('#lang').getAttribute('title')).toBe('Italiano')
  expect(p.url()).toMatch(/#lesson-the-loop$/)
  await see(p, '.key h2', 'Idea chiave')
  await see(p, '.nav a', 'Corso')
  await p.reload()
  await see(p, '.key h2', 'Idea chiave')
  await p.locator('.gloss').first().click()
  expect(await p.locator('.pop p').textContent()).toMatch(/corrente|elettric/)
  await change('en')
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

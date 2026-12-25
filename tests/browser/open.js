import { chromium } from 'playwright'
import { expect, inject } from 'vitest'

let browser
/** Opens a screen in a clean browser profile. `errors` collects anything that breaks. */
export async function open(hash, options = {}) {
  browser ??= await chromium.connect(inject('chrome'))
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options })
  context.setDefaultTimeout(5000)
  const page = await context.newPage()
  page.errors = []
  page.on('pageerror', (e) => page.errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && page.errors.push(m.text()))
  await page.goto(inject('url') + (hash ? '#' + hash : ''))
  await page.waitForSelector('main h1')
  await page.waitForTimeout(400)
  return page
}
export const count = (page, selector) => page.locator(selector).count()
export const text = async (page, selector) => (await page.locator(selector).first().textContent()).trim()
/** Waits until the text is right, because readings settle over a few frames. */
export async function see(page, selector, wanted) {
  const end = Date.now() + 4000
  let now
  do {
    now = await text(page, selector)
    if (wanted instanceof RegExp ? wanted.test(now) : now === wanted) return
    await page.waitForTimeout(50)
  } while (Date.now() < end)
  expect(now, selector).toEqual(wanted instanceof RegExp ? expect.stringMatching(wanted) : wanted)
}

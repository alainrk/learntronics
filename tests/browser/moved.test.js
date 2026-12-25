import { expect, inject, it } from 'vitest'
import { count, open, text } from './open.js'

const OLD = 'http://learntronics.alaindichiappari.dev/'

it.concurrent('only the old address says that the site has moved', async () => {
  const p = await open('home')
  expect(await count(p, '.moved')).toBe(0)
  /* The same local site, under the old address */
  await p.route(OLD + '**', async (r) => {
    const { pathname, search } = new URL(r.request().url())
    await r.fulfill({ response: await r.fetch({ url: new URL(pathname + search, inject('url')).href }) })
  })
  await p.goto(OLD + '#home')
  await p.waitForSelector('main h1')
  expect(await text(p, '.moved b')).toBe('This site is now called Ohmero.')
  expect(await p.locator('.moved .main').getAttribute('href')).toBe('https://ohmero.alaindichiappari.dev/#progress')
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT })
  await p.context().close()
})

import { expect, it } from 'vitest'
import { LESSONS } from '../../src/lessons/index.js'
import { PARTS, PROJECTS } from '../../src/content.js'
import { open } from './open.js'

/* Runs in the page: AA contrast, 44 px targets on a phone, no sideways scroll */
const audit = () => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }),
    rgb = (c) => {
      cv.clearRect(0, 0, 1, 1)
      cv.fillStyle = c
      cv.fillRect(0, 0, 1, 1)
      const d = cv.getImageData(0, 0, 1, 1).data
      return [d[0], d[1], d[2], d[3] / 255]
    },
    lum = (c) => {
      const f = c.slice(0, 3).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]
    },
    out = []
  const bg = (e) => {
    const st = []
    while (e) {
      const c = rgb(getComputedStyle(e).backgroundColor)
      if (c[3] > 0) {
        st.push(c)
        if (c[3] > 0.99) break
      }
      e = e.parentElement
    }
    let r = st.pop() || [255, 255, 255, 1]
    while (st.length) {
      const c = st.pop()
      r = r.map((v, i) => (i < 3 ? v * (1 - c[3]) + c[i] * c[3] : 1))
    }
    return r
  }
  for (const e of document.querySelectorAll('body *')) {
    if (
      e.closest('svg,.sr,.skip,:disabled,script,style') ||
      !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })
    )
      continue
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue
    const s = getComputedStyle(e),
      x = lum(rgb(s.color)),
      y = lum(bg(e)),
      c = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05),
      z = parseFloat(s.fontSize),
      big = z >= 24 || (z >= 18.6 && s.fontWeight >= 700)
    if (c < (big ? 3 : 4.5)) out.push(`contrast ${c.toFixed(2)}: ${e.textContent.trim().slice(0, 40)}`)
    if (z < 13) out.push('text under 13 px: ' + e.textContent.slice(0, 30))
  }
  if (innerWidth < 500)
    for (const e of document.querySelectorAll('button,a,input,select,summary')) {
      if (
        (e.closest('p, li:has(> .gloss)') && !e.matches('.btn')) ||
        (e.matches('.gloss') && e.closest('li, td')) ||
        e.matches('.skip') ||
        !e.checkVisibility({ visibilityProperty: true })
      )
        continue
      const r = (e.closest('label') || e).getBoundingClientRect()
      if (r.width && (r.height < 43.5 || r.width < 43.5))
        out.push(
          `target ${Math.round(r.width)}x${Math.round(r.height)}: ${(e.textContent || e.id).trim().slice(0, 30)}`,
        )
    }
  const o = document.documentElement.scrollWidth - document.documentElement.clientWidth
  if (o > 0) out.push('page is ' + o + ' px too wide')
  return out
}

const SCREENS = [
  'home',
  'welcome',
  'system',
  'parts',
  'projects',
  'glossary',
  'progress',
  'sandbox-led',
  ...Object.keys(LESSONS).map((s) => 'lesson-' + s),
  'lesson-nothing-here',
  ...Object.keys(PARTS).map((s) => 'part-' + s),
  ...Object.keys(PROJECTS).map((s) => 'project-' + s),
]
/* Three pages share the screens, so the whole check takes a third of the time */
const SHARES = [0, 1, 2]
const LOOKS = [
  ['light', 'en-GB'],
  ['dark', 'en-GB'],
  ['light', 'it-IT'],
]
for (const [colorScheme, locale] of LOOKS)
  for (const width of [1440, 390])
    for (const share of SHARES)
      it.concurrent(
        `every screen passes the checks, ${locale}, ${colorScheme}, ${width} px, part ${share + 1}`,
        async () => {
          const p = await open('home', { viewport: { width, height: 900 }, colorScheme, locale })
          const bad = []
          for (const screen of SCREENS.filter((_, i) => i % SHARES.length === share)) {
            await p.evaluate((h) => (location.hash = h), screen)
            await p.waitForTimeout(200)
            if (/^(part|project)-/.test(screen) && !(await p.locator('.unchecked').isVisible()))
              bad.push(`${screen}: no safety note`)
            for (const x of await p.evaluate(audit)) bad.push(`${screen}: ${x}`)
          }
          expect(bad).toEqual([])
          expect(p.errors).toEqual([])
          await p.context().close()
        },
      )

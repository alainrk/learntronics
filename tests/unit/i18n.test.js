import { describe, expect, it } from 'vitest'
import { FILES, needsWords, textsOf } from '../../scripts/texts.mjs'
import { GLOSSARY } from '../../src/content.js'
import { mapTexts, tx, useWords } from '../../src/i18n.js'
import { rich } from '../../src/ui.js'
import words from '../../src/it/index.js'

const files = import.meta.glob('../../src/it/*.json', { eager: true, import: 'default' })
const pairs = Object.entries(files).flatMap(([path, all]) =>
  Object.entries(all).map(([en, it]) => ({ en, it, at: `${path.match(/([\w-]+)\.json/)[1]}: ${en}` })),
)
const all = (text, pattern) => [...text.matchAll(pattern)].map((m) => m[1]).sort()
/* A translation may repeat a number or a part name */
const kinds = (text, pattern) => [...new Set(all(text, pattern))]

describe('Italian', () => {
  it.each(FILES)('%s: every text has a translation, and none is left over', async (file) => {
    const texts = await textsOf(file)
    expect(texts.filter((x) => needsWords(x) && !Object.hasOwn(words, x))).toEqual([])
    const mine = Object.entries(files).find(([path]) => path.endsWith(`/${file}.json`))[1]
    expect(Object.keys(mine).filter((x) => !texts.includes(x))).toEqual([])
  })
  it('one English text has one translation everywhere', () => {
    const seen = {}
    for (const { en, it, at } of pairs) (seen[en] ??= {})[it] = at
    expect(Object.values(seen).filter((x) => Object.keys(x).length > 1)).toEqual([])
  })
  it('keeps glossary links, placeholders and part numbers', () => {
    const links = new Set(GLOSSARY.map((g) => g[2].toLowerCase()))
    for (const { en, it, at } of pairs) {
      /* The } in "a closing } is missing" is not a link */
      if (/\{\w/.test(en)) {
        for (const word of all(it, /\{([^}|]+)/g)) expect(links.has(word.toLowerCase()), `${at} {${word}}`).toBe(true)
        expect(
          all(it, /\{([^}|]+)/g).map((x) => x.toLowerCase()),
          at,
        ).toEqual(all(en, /\{([^}|]+)/g).map((x) => x.toLowerCase()))
        /* A link may leave out the shown word only when the glossary uses the same word in Italian */
        for (const [, word] of it.matchAll(/\{([^}|]+)\}/g)) {
          const name = GLOSSARY.find((g) => g[2].toLowerCase() === word.toLowerCase())[2]
          expect((words[name] ?? name).toLowerCase(), `${at}: {${word}} needs an Italian word`).toBe(word.toLowerCase())
        }
      }
      expect(all(it, /(%\d)/g), at).toEqual(all(en, /(%\d)/g))
      expect(kinds(it, /\b(\d*[A-Z]+\d+[A-Z\d]*)\b/g), at).toEqual(kinds(en, /\b(\d*[A-Z]+\d+[A-Z\d]*)\b/g))
    }
  })
  it('keeps every number', () => {
    const numbers = (x) => kinds(x.replace(/(\d)[, ](?=\d{3}\b)/g, '$1'), /(\d+(?:\.\d+)?)/g)
    expect(pairs.filter(({ en, it }) => String(numbers(en)) !== String(numbers(it))).map((p) => [p.at, p.it])).toEqual(
      [],
    )
  })
  it('has no em dash and no raw marks', () => {
    for (const { it, at } of pairs) {
      expect(it, at).not.toMatch(/—/)
      if (!/[{}`]/.test(rich(tx(at)))) expect(rich(it).replace(/<[^>]*>/g, ''), at).not.toMatch(/[{}`]|\*\*/)
    }
  })
})

describe('the translation layer', () => {
  it('fills in values, in any order', () => {
    useWords('it', { '%1 of %2': '%2 tot, %1 ora' })
    expect(tx('%1 of %2', 3, 7)).toBe('7 tot, 3 ora')
    expect(tx('unknown %1', 5)).toBe('unknown 5')
    useWords('en', {})
  })
  it('changes text for people and nothing else', () => {
    const lesson = {
      key: 'Idea',
      live: 'loop',
      controls: [{ part: 'V', key: 'freq', label: 'Speed' }],
      parts: [
        ['led', { color: 'red' }, 'Red LED'],
        [null, null, 'Wire'],
      ],
      answers: [
        ['A', 'why'],
        ['B', 'why', true],
        ['C', 'why'],
      ],
      code: 'get("https://x.y"); // Ask\n// Wait',
    }
    expect(mapTexts(lesson, (x) => x.toUpperCase())).toEqual({
      key: 'IDEA',
      live: 'loop',
      controls: [{ part: 'V', key: 'freq', label: 'SPEED' }],
      parts: [
        ['led', { color: 'red' }, 'RED LED'],
        [null, null, 'WIRE'],
      ],
      answers: [
        ['A', 'WHY'],
        ['B', 'WHY', true],
        ['C', 'WHY'],
      ],
      code: 'get("https://x.y"); // ASK\n// WAIT',
    })
  })
})

/* Finds every English text for people, by the file in src/it/ that holds its Italian */
import { readFileSync, readdirSync } from 'node:fs'
import { mapTexts } from '../src/i18n.js'

const LESSON_FILES = ['core-1', 'core-2', 'digital', 'gadgets', 'sound', 'repair', 'pcb']
export const FILES = ['ui', 'content', 'course', 'circuits', 'first', ...LESSON_FILES]
const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')

/* tx('...') and many(n, '...', '...') in the code */
const STRING = `'(?:[^'\\\\]|\\\\.)*'|"(?:[^"\\\\]|\\\\.)*"`
const inCode = (code) =>
  [...code.matchAll(new RegExp(`\\btx\\(\\s*(${STRING})|\\bmany\\([^'"]*?(${STRING}),\\s*(${STRING})`, 'g'))]
    .flatMap((m) => m.slice(1))
    .filter(Boolean)
    .map((x) => new Function('return ' + x)())
const inData = (data) => {
  const out = []
  mapTexts(data, (x) => (out.push(x), x))
  return out
}
/* The words around the app that are in index.html */
const inShell = (html) => [
  ...[...html.replace(/<title>.*/, '').matchAll(/>([^<>]+)</g)].map((m) => m[1].trim()),
  ...[...html.matchAll(/aria-label="([^"]+)"/g)].map((m) => m[1]),
]

export async function textsOf(file) {
  const list = await (async () => {
    if (file === 'ui') {
      const { BANDNAME, PARTNAME, PINNAME } = await import('../src/parts.js')
      const code = readdirSync(new URL('../src/', import.meta.url)).filter((f) => f.endsWith('.js') && f !== 'i18n.js')
      const picks = [...BANDNAME, 'sine', 'square', 'triangle']
      return [
        ...inShell(src('../index.html')),
        ...inData([PARTNAME, PINNAME]),
        ...code.flatMap((f) => inCode(src(f))),
        ...picks,
      ]
    }
    if (file === 'content') {
      const { EXAMPLES, GLOSSARY, PARTS, PROJECTS } = await import('../src/content.js')
      return inData([GLOSSARY.map((g) => g.slice(0, 2)), EXAMPLES, PARTS, PROJECTS])
    }
    if (file === 'course') return inData((await import('../src/curriculum.js')).COURSE)
    if (file === 'circuits') return inData((await import('../src/lessons/circuits.js')).CIRCUITS)
    if (file === 'first') {
      const { FIRST } = await import('../src/lessons/index.js')
      return [...inData(FIRST), ...inCode(src('lessons/index.js'))]
    }
    return [...inData((await import(`../src/lessons/${file}.js`)).default), ...inCode(src(`lessons/${file}.js`))]
  })()
  return [...new Set(list)]
}
/* `values`, units and signs are the same in both languages */
export const needsWords = (text) =>
  /[a-z]{2}/i.test(text.replace(/`[^`]*`/g, '').replace(/\b(mA|mW|mAh|[kM]?Hz|kB|MB|cm|mm|px|ms|Wh|dB)\b/g, ''))

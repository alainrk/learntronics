/* Languages. English is the source, and it is written in the code.
   src/it/ holds { English text: Italian text }, and it loads before the app, only when it is needed.
   The language never changes while the page is open: the switcher saves it and loads the page again. */
const LANGS = { en: 'English', it: 'Italiano' }
let lang = 'en',
  words = {}

const pickLang = () => {
  let saved = null
  try {
    saved = JSON.parse(localStorage.getItem('lt.lang'))
  } catch {
    /* No storage: ask the browser */
  }
  return Object.hasOwn(LANGS, saved) ? saved : (navigator.language || '').startsWith('it') ? 'it' : 'en'
}
const useWords = (code, dictionary) => {
  lang = code
  words = dictionary
}
async function loadLang() {
  if (pickLang() !== 'it') return
  try {
    useWords('it', (await import('./it/index.js')).default)
  } catch (e) {
    console.error(e)
  }
}

/* tx('Lesson %1 of %2', 3, 7). The numbers let a translation change the order. */
const tx = (text, ...values) =>
  (Object.hasOwn(words, text) ? words[text] : text).replace(/%(\d)/g, (all, n) =>
    n <= values.length ? values[n - 1] : all,
  )
/* For a number of things: one form for 1, the other for the rest */
const many = (n, one, more) => tx(n === 1 ? one : more, n)

/* Fields that hold names used by the code, not text for people */
const NAMES = new Set(
  'id type part circuit live unit shape kind color key slug wire projectPage power doc view start solution'.split(' '),
)
/* In a program only the // comments are text */
const PROGRAMS = new Set(['code', 'answer', 'show'])
/* Not the // in a web address */
const COMMENT = /(^|[^:])(\/\/ ?)(.+)$/gm

/* `key` is a field name in a slider and a key idea in a lesson. `live` is a circuit name in a lesson and a circuit in a part page */
const isName = (x, field) =>
  NAMES.has(field) && !(field === 'key' && !('part' in x)) && !(field === 'live' && typeof x.live === 'object')

/* A copy of some content with fn(text) in place of every text for people */
function mapTexts(x, fn, field) {
  if (typeof x === 'string')
    return PROGRAMS.has(field) ? x.replace(COMMENT, (_, before, slashes, text) => before + slashes + fn(text)) : fn(x)
  if (Array.isArray(x)) {
    /* [part type, its values, text] in the lists of things to buy */
    const thing =
      x.length === 3 && typeof x[0] === 'string' && Object.prototype.toString.call(x[1]) === '[object Object]'
    return x.map((y, i) => (thing && !i ? y : mapTexts(y, fn)))
  }
  if (!x || typeof x !== 'object') return x
  return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, isName(x, k) ? v : mapTexts(v, fn, k)]))
}
const txAll = (content) => (lang === 'en' ? content : mapTexts(content, (text) => tx(text)))

export { LANGS, lang, loadLang, many, mapTexts, tx, txAll, useWords }

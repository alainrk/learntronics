/* Keeps src/it/ in step with the English texts.
   node scripts/translate.mjs                    how many texts still need Italian, per file
   node scripts/translate.mjs list core-1        those texts, with their numbers (add "all" for every text)
   node scripts/translate.mjs save core-1 FILE   reads lines of "number<TAB>Italian", with the numbers from "list" */
import '../tests/fake-browser.js'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { FILES, needsWords, textsOf } from './texts.mjs'

const [cmd, name, arg] = process.argv.slice(2)
const path = (f) => new URL(`../src/it/${f}.json`, import.meta.url)
const read = (f) => (existsSync(path(f)) ? JSON.parse(readFileSync(path(f), 'utf8')) : {})
const all = async (f) => (await textsOf(f)).filter(needsWords)
const open = async (f) => (await all(f)).filter((x) => !(x in read(f)))
if (cmd === 'list') {
  const mine = read(name)
  ;(await all(name)).forEach((x, i) => (arg === 'all' || !(x in mine)) && console.log(`${i + 1}\t${x}`))
} else if (cmd === 'save') {
  const texts = await all(name),
    out = read(name)
  let n = 0
  for (const line of readFileSync(arg, 'utf8').split('\n').filter(Boolean)) {
    const [, i, it] = line.match(/^(\d+)\t(.+)$/) || []
    if (!texts[i - 1]) throw new Error('Bad line: ' + line)
    out[texts[i - 1]] = it
    n++
  }
  /* In the order of the source, without texts that are gone */
  const sorted = Object.fromEntries((await textsOf(name)).filter((x) => x in out).map((x) => [x, out[x]]))
  writeFileSync(path(name), JSON.stringify(sorted, null, 1) + '\n')
  console.log(`${name}: ${n} saved, ${(await open(name)).length} still open`)
} else for (const f of FILES) console.log(`${f}: ${(await open(f)).length} open`)

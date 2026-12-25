import { $, esc, store } from './ui.js'
import { PROJECTS } from './content.js'
import { LESSONS } from './lessons/index.js'
import { icon } from './parts.js'
import { merge, pack, unpack } from './backup.js'

/* Your progress: download it as a file, and load it in another browser */
const PROJ = Object.keys(PROJECTS),
  ALL = Object.keys(LESSONS)
const many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`
const day = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')

function progressPage(main) {
  main.innerHTML = `<div class="wrap"><article class="sheet move"><h1>Your progress</h1>
  <p>Your progress stays in this browser. To use it on another computer or phone, or to keep a copy, download it as a file.</p>
  <ul id="sums"></ul>
  <section><h2>1. Download it here</h2><p>The file holds your finished lessons, your project steps and your sandbox circuits.</p><p><button class="btn main" type="button" id="down">${icon('save')}Download my progress</button></p></section>
  <section><h2>2. Load it on the other device</h2><p>Open this page there and pick the file. It is added to what is already there, so nothing gets lost.</p><p><button class="btn" type="button" id="up">${icon('folder')}Load a file</button><input type="file" id="file" accept=".json,application/json" aria-label="Progress file" hidden></p></section>
  <div id="said" role="status"></div></article></div>`
  const file = $('#file')
  const sums = () => {
    const done = store.get('done', {}),
      steps = PROJ.reduce((n, k) => n + [store.get('proj.' + k, [])].flat().filter(Boolean).length, 0)
    $('#sums').innerHTML = [
      `${ALL.filter((s) => done[s]).length} of ${ALL.length} lessons done`,
      `${many(steps, 'project step')} done`,
      many(Object.keys(store.get('circuits', {})).length, 'saved circuit'),
    ]
      .map((x) => `<li>${x}</li>`)
      .join('')
  }
  const say = (kind, title, text) => {
    $('#said').innerHTML =
      `<div class="msg ${kind}">${icon({ ok: 'check', warn: 'warn', err: 'x' }[kind])}<div><b>${title}</b> ${esc(text)}</div></div>`
  }
  sums()
  $('#down').onclick = () => {
    const url = URL.createObjectURL(new Blob([pack(store, PROJ)], { type: 'application/json' })),
      a = document.createElement('a')
    a.href = url
    a.download = `learntronics-progress-${day(new Date())}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
    say('ok', 'Your file is ready.', 'Look for it in your downloads. Then send it to your other device.')
  }
  $('#up').onclick = () => file.click()
  file.onchange = async () => {
    const f = file.files[0]
    if (!f) return
    try {
      if (f.size > 5e6) throw new Error('This file is too big to be a progress file.')
      const data = unpack(await f.text(), PROJ, ALL)
      if (!main.contains(file)) return
      const added = merge(store, data)
      if (!added) throw new Error('This browser did not let us save. It may be full, or in private mode.')
      sums()
      const bad = data.damaged
        ? ` ${many(data.damaged, 'circuit was', 'circuits were')} damaged, so we left ${data.damaged === 1 ? 'it' : 'them'} out.`
        : ''
      say(
        bad ? 'warn' : 'ok',
        'Loaded.',
        `New here: ${many(added.lessons, 'lesson')}, ${many(added.steps, 'project step')} and ${many(added.circuits, 'circuit')}.${bad}`,
      )
    } catch (e) {
      if (main.contains(file)) say('err', 'We could not load this file.', e.message + ' Nothing was changed.')
    }
    file.value = ''
  }
}

export { progressPage }

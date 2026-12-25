import { $, esc, store } from './ui.js'
import { PROJECTS } from './content.js'
import { LESSONS } from './lessons/index.js'
import { icon } from './parts.js'
import { merge, pack, unpack } from './backup.js'
import { many, tx } from './i18n.js'

/* Your progress: download it as a file, and load it in another browser */
const PROJ = Object.keys(PROJECTS),
  ALL = Object.keys(LESSONS)
const day = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')

function progressPage(main) {
  main.innerHTML = `<div class="wrap"><article class="sheet move"><h1>${tx('Your progress')}</h1>
  <p>${tx('Your progress is saved only in this browser. To use it on another device, or to keep a copy, download it as a file.')}</p>
  <ul id="sums"></ul>
  <section><h2>${tx('1. Download it here')}</h2><p>${tx('The file holds your finished lessons, your project steps and your sandbox circuits.')}</p><p><button class="btn main" type="button" id="down">${icon('save')}${tx('Download my progress')}</button></p></section>
  <section><h2>${tx('2. Load it on the other device')}</h2><p>${tx('Open this page there and pick the file. It adds to the progress on that device and does not replace it.')}</p><p><button class="btn" type="button" id="up">${icon('folder')}${tx('Load a file')}</button><input type="file" id="file" accept=".json,application/json" aria-label="${tx('Progress file')}" hidden></p></section>
  <div id="said" role="status"></div></article></div>`
  const file = $('#file')
  const sums = () => {
    const done = store.get('done', {}),
      kept = Object.keys(store.get('circuits', {})).length,
      steps = PROJ.reduce((n, k) => n + [store.get('proj.' + k, [])].flat().filter(Boolean).length, 0)
    $('#sums').innerHTML = [
      tx('%1 of %2 lessons done', ALL.filter((s) => done[s]).length, ALL.length),
      many(steps, '%1 project step done', '%1 project steps done'),
      many(kept, '%1 saved circuit', '%1 saved circuits'),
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
    say('ok', tx('Your file is ready.'), tx('Look for it in your downloads. Then send it to your other device.'))
  }
  $('#up').onclick = () => file.click()
  file.onchange = async () => {
    const f = file.files[0]
    if (!f) return
    try {
      if (f.size > 5e6) throw new Error(tx('This file is too big to be a progress file.'))
      const data = unpack(await f.text(), PROJ, ALL)
      if (!main.contains(file)) return
      const added = merge(store, data)
      if (!added) throw new Error(tx('This browser did not let us save. It may be full, or in private mode.'))
      sums()
      const bad = data.damaged
        ? ' ' + many(data.damaged, '%1 damaged circuit was left out.', '%1 damaged circuits were left out.')
        : ''
      say(
        bad ? 'warn' : 'ok',
        tx('Loaded.'),
        tx(
          'New here: %1, %2 and %3.',
          many(added.lessons, '%1 lesson', '%1 lessons'),
          many(added.steps, '%1 project step', '%1 project steps'),
          many(added.circuits, '%1 circuit', '%1 circuits'),
        ) + bad,
      )
    } catch (e) {
      if (main.contains(file))
        say('err', tx('We could not load this file.'), e.message + ' ' + tx('Nothing was changed.'))
    }
    file.value = ''
  }
}

export { progressPage }

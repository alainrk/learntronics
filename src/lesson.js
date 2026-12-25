import { $, $$, E12LIST, clone, el, esc, liveCircuit, rich, store, toast } from './ui.js'
import { CORE, MODKEY, MODULES, STATE, moduleName, placeOf } from './content.js'
import { LESSONS } from './lessons/index.js'
import { icon, partSvg } from './parts.js'
import { amps, volts, watts } from './board.js'
import { CIRCUITS } from './lessons/circuits.js'
import { bounds } from './pages.js'
import { Sketch } from './sketch.js'
import { waves } from './waves.js'
import { tx } from './i18n.js'

/* The lesson page. It turns the blocks in src/lessons into the designed screen. */

/* Progress. Saved ticks live in the browser. */
const isDone = (m, l) => !!store.get('done', {})[MODKEY(m, l)]
const isWritten = (m, l) => Object.hasOwn(LESSONS, MODKEY(m, l))
const started = () => !!store.get('last', null) || Object.values(store.get('done', {})).some(Boolean)
/* First lesson in the suggested order that is written and not done, or null when all are done */
const nextLesson = () => {
  for (let m = 1; m <= MODULES.length; m++)
    for (let l = 1; l <= MODULES[m - 1][2].length; l++) if (isWritten(m, l) && !isDone(m, l)) return [m, l]
  return null
}
const lessonState = (m, l) => {
  const n = nextLesson()
  return isDone(m, l) ? 'done' : !isWritten(m, l) ? 'soon' : started() && n && n[0] === m && n[1] === l ? 'now' : 'todo'
}
const moduleState = (m) => {
  const L = MODULES[m - 1][2].map((_, i) => lessonState(m, i + 1))
  return L.every((s) => s === 'done')
    ? 'done'
    : L.every((s) => s === 'soon')
      ? 'soon'
      : L.some((s) => s === 'done' || s === 'now')
        ? 'now'
        : 'todo'
}
const dot = (s) => `<span class="dot ${s}">${s === 'done' ? icon('check') : ''}</span>`
const lessonLink = (m, l) => `#lesson-${MODKEY(m, l)}`

const setText = (node, text) => {
  if (node.textContent !== text) node.textContent = text
}
const titled = (name, cls = '') => {
  const id = 't' + Math.random().toString(36).slice(2, 9)
  return el(
    `<section class="block wide ${cls}" aria-labelledby="${id}"><div class="block-h"><h3 id="${id}">${name}</h3></div><div class="block-b"></div></section>`,
  )
}
const READ = {
  amps: (b, id) => amps(b.q[id].i),
  volts: (b, id) => volts(b.q[id].v),
  watts: (b, id) => watts(b.q[id].p),
}
const readsOf = (list) => list.map((r) => ({ label: r.label, lead: r.lead, fn: (b) => READ[r.show](b, r.part) }))
const controlsOf = (list) => (list || []).map((c) => (c.unit === 'Ω' ? { list: E12LIST, ...c } : c))

/* One function per kind of block. Each gets the block and `page`, and returns an element. */
const BLOCKS = {
  p: (b) => el(`<p>${rich(b.p)}</p>`),
  h: (b) => el(`<h2>${b.h}</h2>`),
  list: (b) => el(`<ul>${b.list.map((x) => `<li>${rich(x)}</li>`).join('')}</ul>`),
  steps: (b) => el(`<ol>${b.steps.map((x) => `<li>${rich(x)}</li>`).join('')}</ol>`),
  table: (b) =>
    el(
      `<div class="wide"><table class="facts-t"><thead><tr>${b.table[0].map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${b.table
        .slice(1)
        .map((r) => `<tr>${r.map((x) => `<td>${rich(x)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div>`,
    ),
  pencil: (b) =>
    el(
      `<p class="pencil"><svg viewBox="0 0 44 24" aria-hidden="true"><path d="M42 4C28 2 14 8 4 18M4 18l2-9M4 18l9-3"/></svg>${b.pencil}</p>`,
    ),
  key: (b) => el(`<div class="key wide"><h2>${tx('Key idea')}</h2><p>${b.key}</p></div>`),
  careful: (b) =>
    el(
      `<section class="careful wide" aria-label="${tx('Careful')}">${icon('warn')}<div><h2>${tx('Careful')}</h2><p>${rich(b.careful)}</p></div></section>`,
    ),
  live(b, page) {
    const c = CIRCUITS[b.live],
      watchers = (page.watchers = [])
    let scope
    const box = liveCircuit({
      title: tx('Live circuit'),
      label: c.label,
      doc: c.doc,
      box: c.box || bounds(c.doc),
      power: c.power,
      view: b.view,
      speed: b.speed,
      controls: controlsOf(b.controls),
      reads: b.reads && readsOf(b.reads),
      onframe: (x) => {
        watchers.forEach((f) => f(x))
        scope?.draw()
      },
    })
    if (b.scope) {
      scope = waves(box.board, b.scope)
      $('.live-msg', box).before(scope)
    }
    /* After the scope, so that its picture is full from the start */
    if (b.speed < 1 && c.doc.parts.some((p) => p.type === 'source')) box.board.settle()
    const wide = el('<div class="wide"></div>')
    wide.append(box)
    return wide
  },
  /* Lines worked out from the live circuit above */
  sums(b, page) {
    const e = el(`<ul class="sum wide">${b.sums.map((s) => `<li><span>${s.label}</span><b></b></li>`).join('')}</ul>`),
      out = $$('b', e)
    page.watchers.push((x) => b.sums.forEach((s, i) => setText(out[i], s.fn(x))))
    return e
  },
  /* Solved only when the simulator says so */
  challenge(b) {
    const c = CIRCUITS[b.circuit],
      { part, min, max, top } = b.goal,
      show = b.goal.show || 'amps',
      unit = { amps: 'mA', volts: 'V' }[show],
      off = {
        amps: { hi: tx('Not yet: too much current'), lo: tx('Not yet: too little current') },
        volts: { hi: tx('Not yet: too much voltage'), lo: tx('Not yet: too little voltage') },
      }[show],
      now = (x) => (show === 'amps' ? x.q[part].i * 1000 : Math.abs(x.q[part].v)),
      pc = (x) => Math.min(100, (x / top) * 100) + '%',
      e = titled(tx('Challenge')),
      body = $('.block-b', e),
      st = el('<span class="state" role="status"></span>')
    $('.block-h', e).append(st)
    body.append(
      el(`<p class="goal">${b.challenge}</p>`),
      el(
        `<div class="gauge"><div class="bar"></div><div class="zone" style="left:${pc(min)};width:${pc(max - min)}"></div><i class="hand"></i>${[0, 0.25, 0.5, 0.75, 1].map((k) => `<span style="left:${k * 100}%;${k === 1 ? 'transform:translateX(-100%)' : k ? '' : 'transform:none'}">${k === 1 ? top + ' ' + unit : top * k}</span>`).join('')}</div>`,
      ),
    )
    const doc = clone(c.doc)
    for (const [id, set] of Object.entries(b.start || {}))
      Object.assign(
        doc.parts.find((p) => p.id === id),
        set,
      )
    const hand = $('.hand', body)
    let was = null
    const box = liveCircuit({
      title: tx('Your circuit'),
      label: c.label,
      doc,
      box: c.box || bounds(c.doc),
      view: 'schematic',
      power: c.power,
      speed: b.speed,
      controls: controlsOf(b.controls),
      reads: readsOf([{ label: b.goal.label, lead: 1, show, part }]),
      onframe: (x) => {
        const i = now(x),
          k = i > max ? 'hi' : i < min ? 'lo' : 'ok'
        hand.style.left = pc(i)
        if (k === was) return
        was = k
        st.className = 'state' + (k === 'ok' ? ' ok' : '')
        st.innerHTML = k === 'ok' ? icon('check') + tx('Solved') : off[k]
      },
    })
    body.append(box)
    if (!b.slow) box.board.settle(0.3)
    return e
  },
  /* A program to read, not to run */
  show: (b) =>
    el(
      `<pre class="code wide" tabindex="0" aria-label="${esc(b.name || tx('Program'))}"><code>${esc(b.show)}</code></pre>`,
    ),
  /* A program that runs, with a circuit on its pins. `task` and `answer` make it an exercise. */
  code(b) {
    const c = CIRCUITS[b.circuit],
      e = titled(b.task ? tx('Change the program') : tx('Program')),
      body = $('.block-b', e),
      id = 'code' + Math.random().toString(36).slice(2, 9)
    if (b.task) body.append(el(`<p class="goal">${b.task}</p>`))
    body.append(
      el(
        `<div class="editor"><label for="${id}">${tx('Your program')}</label><textarea class="code" id="${id}" rows="${Math.max(b.code.split('\n').length, (b.answer || '').split('\n').length) + 1}" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off"></textarea><div class="acts"><button class="btn main" type="button" data-a="run"></button><button class="btn" type="button" data-a="reset">${tx('Start code again')}</button>${b.answer ? `<button class="btn" type="button" data-a="answer">${tx('Show one answer')}</button>` : ''}</div><div role="status" class="code-m"></div></div>`,
      ),
    )
    const area = $('textarea', body),
      msg = $('.code-m', body),
      go = $('[data-a=run]', body)
    area.value = b.code
    let sketch = null,
      last = 0,
      text = ''
    const box = liveCircuit({
      title: tx('Your circuit'),
      label: c.label,
      doc: c.doc,
      box: c.box || bounds(c.doc),
      view: b.view,
      power: c.power,
      controls: controlsOf(b.controls),
      reads: b.reads && readsOf(b.reads),
      onframe: () => {
        const now = performance.now(),
          ms = Math.min(50, now - last)
        last = now
        if (!sketch) return
        try {
          sketch.tick(ms)
        } catch (x) {
          stop()
          say(x.message)
        }
        if (out && out.textContent !== text) {
          out.textContent = text
          out.scrollTop = out.scrollHeight
        }
      },
    })
    let out
    if (b.serial) {
      const m = el(
        `<section class="serial" aria-label="${tx('Serial monitor')}"><h3>${tx('Serial monitor')}</h3><pre class="code" tabindex="0"></pre></section>`,
      )
      out = $('pre', m)
      box.append(m)
    }
    body.append(box)
    const board = box.board,
      pins = board.doc.parts.filter((p) => p.type === 'pin'),
      idle = () => pins.forEach((p) => Object.assign(p, { mode: 'in', value: 0 }))
    const io = {
      mode: (n, mode) => pins.filter((p) => p.n === n).forEach((p) => (p.mode = mode)),
      write: (n, x) => pins.filter((p) => p.n === n).forEach((p) => (p.value = x * 5)),
      read: (n) => {
        const p = pins.find((x) => x.n === n)
        return p ? board.sim.s[p.id].V || 0 : 0
      },
      print: (t) => (text = (text + t).split('\n').slice(-60).join('\n')),
    }
    const say = (t) => (msg.innerHTML = t ? `<div class="msg warn">${icon('warn')}<div>${esc(t)}</div></div>` : ''),
      label = () => (go.innerHTML = sketch ? icon('pause') + tx('Stop') : icon('play') + tx('Run'))
    const stop = () => {
      sketch = null
      idle()
      label()
    }
    const run = () => {
      stop()
      text = ''
      say('')
      try {
        sketch = new Sketch(area.value, io)
        /* Boards rest while they are off screen, so show the circuit */
        box.scrollIntoView({ block: 'nearest' })
      } catch (x) {
        say(x.message)
      }
      label()
    }
    go.onclick = () => (sketch ? stop() : run())
    $('.acts', body).addEventListener('click', (x) => {
      const a = x.target.closest('button').dataset.a
      if (a === 'run') return
      stop()
      say('')
      area.value = a === 'answer' ? b.answer : b.code
    })
    /* A running program is the old one, so stop it when the text changes */
    area.oninput = () => sketch && stop()
    stop()
    return e
  },
  /* answers: [text, reason, true for the right one] */
  check(b) {
    const e = titled(tx('Quick check')),
      body = $('.block-b', e),
      name = 'qc' + Math.random().toString(36).slice(2, 9)
    body.append(
      el(`<p><b>${b.check}</b></p>`),
      el(
        `<div class="ans" role="radiogroup" aria-label="${esc(b.check)}">${b.answers.map((a, i) => `<label><input type="radio" name="${name}" value="${i}"><span>${a[0]}</span></label>`).join('')}</div>`,
      ),
      el('<div class="ans-m" role="status" style="margin-top:14px"></div>'),
    )
    $('.ans', body).onchange = (x) => {
      const i = +x.target.value,
        [, why, right] = b.answers[i]
      $$('.ans label', body).forEach((n, j) => (n.className = j === i ? (right ? 'right' : 'wrong') : ''))
      $('.ans-m', body).innerHTML =
        `<div class="msg ${right ? 'ok' : 'warn'}">${icon(right ? 'check' : 'undo')}<div>${why}</div></div>`
    }
    return e
  },
  build: (b) =>
    el(
      `<details class="block build wide"><summary><div><h2>${tx('Build it for real')}</h2><small>${b.build}</small></div>${icon('down')}</summary><div class="block-b"><div class="two"><div><h3>${tx('You need')}</h3><ul class="plist">${b.parts.map(([t, p, x]) => `<li>${t === 'breadboard' ? BREADBOARD : t ? partSvg({ type: t, ...p }, 'bench', 64) : '<span></span>'}<span>${x}</span></li>`).join('')}</ul></div><div><h3>${tx('Steps')}</h3><ol class="steps">${b.steps.map((x) => `<li>${x}</li>`).join('')}</ol></div></div></div></details>`,
    ),
}
const BREADBOARD =
  '<svg class="part-svg" viewBox="0 0 64 54" aria-hidden="true"><rect x="6" y="10" width="52" height="34" rx="3" fill="#f4f1e8"/><path d="M6 27h52" stroke="#cfc9b8" stroke-width="4"/><path d="M11 16h42M11 21h42M11 33h42M11 38h42" stroke="#6b6758" stroke-width="2" stroke-dasharray="2 3"/></svg>'
/* The kind of a block is the key that has a function above: {p:'...'}, {live:'...', controls:[...]} */
const kindOf = (block) => Object.keys(block).find((k) => Object.hasOwn(BLOCKS, k))

function lessonPage(main, slug) {
  const at = placeOf(slug || MODKEY(...(nextLesson() || [1, 1])))
  if (!at) {
    main.innerHTML = `<div class="wrap"><div class="sheet"><h1>${tx('There is no lesson here')}</h1><p>${tx('The link may be old.')}</p><p><a class="btn main" href="#home">${tx('Go to the course')}</a></p></div></div>`
    return
  }
  const [m, l] = at,
    M = MODULES[m - 1],
    n = M[2].length,
    key = MODKEY(m, l),
    L = isWritten(m, l) ? LESSONS[key] : null,
    T = (a) => MODULES[a[0] - 1][2][a[1] - 1]
  const prev = l > 1 ? [m, l - 1] : m > 1 ? [m - 1, MODULES[m - 2][2].length] : null,
    next = l < n ? [m, l + 1] : m < MODULES.length ? [m + 1, 1] : null
  if (L) store.set('last', key)
  const list = () =>
    `<div class="cabinet"><p>${moduleName(m)}${m <= CORE ? '<br>' + M[0] : ''}</p><ol>${M[2]
      .map((t, i) => {
        const s = lessonState(m, i + 1)
        return `<li><a href="${lessonLink(m, i + 1)}" ${i + 1 === l ? 'aria-current="page"' : ''}>${dot(s)}<span>${t}<small>${i + 1 === l && s !== 'done' ? tx('You are here') : STATE[s]}</small></span></a></li>`
      })
      .join('')}</ol></div>`
  main.innerHTML = `<div class="lesson"><aside class="side" aria-label="${tx('Lessons in this module')}"><details ${innerWidth > 960 ? 'open' : ''}><summary>${dot('now')}${tx('Lesson %1 of %2: all lessons', l, n)}${icon('down')}</summary><div id="list">${list()}</div></details></aside><article class="sheet" id="sheet"></article></div>`
  const S = $('#sheet'),
    page = { watchers: [] }
  S.append(
    el(
      `<p class="crumb">${moduleName(m)}, ${tx('lesson %1 of %2', l, n)}.${L ? ' ' + tx('About %1 minutes.', L.minutes) : ''}</p>`,
    ),
    el(`<h1>${L?.heading || T(at)}</h1>`),
  )
  if (L) for (const b of L.blocks) S.append(BLOCKS[kindOf(b)](b, page))
  else {
    const go = nextLesson()
    S.append(
      el(
        `<div class="empty-box wide"><h2 style="font-size:var(--text-xl);color:var(--ink);margin-bottom:8px">${tx('This lesson is still being written')}</h2><p>${tx('You can open another lesson, or try the idea in the sandbox.')}</p><p style="display:flex;gap:10px;flex-wrap:wrap">${go ? `<a class="btn main" href="${lessonLink(...go)}">${tx('Open “%1”', T(go))}</a>` : ''}<a class="btn" href="#sandbox">${tx('Open the sandbox')}</a></p></div>`,
      ),
    )
  }
  S.append(
    el(
      `<div class="ends wide">${prev ? `<a class="btn" href="${lessonLink(...prev)}">${icon('back')}<span>${tx('Previous')}<b>${T(prev)}</b></span></a>` : '<span></span>'}${L ? '<button class="btn main big" id="done" type="button"></button>' : ''}${next ? `<a class="btn" href="${lessonLink(...next)}"><span>${tx('Next')}<b>${T(next)}</b></span>${icon('arrow')}</a>` : '<span></span>'}</div>`,
    ),
  )
  const btn = $('#done')
  if (!btn) return
  const paint = () => {
    const d = isDone(m, l)
    btn.innerHTML = d ? icon('check') + tx('Done') : tx('Mark as done')
    btn.setAttribute('aria-pressed', d)
    btn.classList.toggle('main', !d)
    $('#list').innerHTML = list()
  }
  paint()
  btn.onclick = () => {
    const d = store.get('done', {})
    d[key] = !isDone(m, l)
    const ok = store.set('done', d)
    paint()
    toast(
      ok
        ? isDone(m, l)
          ? tx('Saved. This lesson is done.')
          : tx('Saved. Marked as not done.')
        : tx('This browser does not let us save, so your progress will be gone when you close the page.'),
    )
  }
}

export { isDone, started, nextLesson, lessonState, moduleState, dot, lessonLink, lessonPage }

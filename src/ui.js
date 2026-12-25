import { fmt, parseVal } from './sim.js'
import { Board } from './board.js'
import { icon } from './parts.js'
import { GLOSSARY } from './content.js'
import { tx } from './i18n.js'

/* Shared pieces: saving, toast, view switch, value slider, live circuit block, glossary pop-up */
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)]
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const el = (h) => {
  const t = document.createElement('template')
  t.innerHTML = h.trim()
  return t.content.firstElementChild
}
const store = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem('lt.' + k)) ?? d
    } catch {
      return d
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('lt.' + k, JSON.stringify(v))
      return true
    } catch {
      return false
    }
  },
}
let toastT
function toast(t) {
  const n = $('#toast')
  n.textContent = t
  n.classList.add('on')
  clearTimeout(toastT)
  toastT = setTimeout(() => n.classList.remove('on'), 2600)
}
let uid = 0
const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82],
  E12LIST = []
for (let d = 0; d < 6; d++) for (const e of E12) E12LIST.push(e * 10 ** d)
E12LIST.push(1e7)
const clone = (o) => JSON.parse(JSON.stringify(o))

function viewSwitch(now, on, label = tx('Drawing style')) {
  const n = 'v' + ++uid,
    e = el(
      `<div class="seg" role="radiogroup" aria-label="${label}"><label><input type="radio" name="${n}" value="bench" ${now === 'bench' ? 'checked' : ''}>${tx('Bench')}</label><label><input type="radio" name="${n}" value="schematic" ${now === 'schematic' ? 'checked' : ''}>${tx('Schematic')}</label></div>`,
    )
  e.addEventListener('change', (x) => on(x.target.value))
  return e
}
/* c: {label,unit,min,max,step,list,value,on(v)}  list = allowed steps for the slider; the field takes any value in range */
function valueSlider(c) {
  const id = 's' + ++uid,
    L = c.list ? c.list.filter((v) => v >= c.min && v <= c.max) : null
  const near = (v) => L.reduce((b, x, i) => (Math.abs(Math.log(x / v)) < Math.abs(Math.log(L[b] / v)) ? i : b), 0)
  const e = el(
    `<div class="slide"><label for="${id}">${c.label}</label><input type="range" id="${id}" min="${L ? 0 : c.min}" max="${L ? L.length - 1 : c.max}" step="${L ? 1 : c.step || 0.1}"><input class="field num" id="${id}f" aria-label="${c.label}, ${tx('type a value')}" autocomplete="off" spellcheck="false" inputmode="text"><span class="field-err" style="grid-column:1/-1" role="alert"></span></div>`,
  )
  const [r, f] = $$('input', e),
    err = $('.field-err', e)
  let v = c.value
  const show = (t) => {
    const p = ((r.value - r.min) / (r.max - r.min)) * 100
    r.style.setProperty('--p', p + '%')
    r.setAttribute('aria-valuetext', fmt(v, c.unit))
    if (t) f.value = fmt(v, c.unit)
    f.removeAttribute('aria-invalid')
    err.textContent = ''
  }
  const set = (x) => {
    v = x
    r.value = L ? near(x) : x
    show(true)
  }
  r.addEventListener('input', () => {
    v = L ? L[+r.value] : +r.value
    show(true)
    c.on(v)
  })
  f.addEventListener('change', () => {
    const x = parseVal(f.value)
    if (isNaN(x) || x < c.min || x > c.max) {
      f.setAttribute('aria-invalid', 'true')
      err.textContent = tx(
        'Type a value from %1 to %2, like %3.',
        fmt(c.min, c.unit),
        fmt(c.max, c.unit),
        fmt(c.value, c.unit),
      )
      return
    }
    set(x)
    c.on(x)
  })
  f.addEventListener('focus', () => f.select())
  set(v)
  e.set = set
  return e
}
/* cfg: {title,doc,box,label,controls,reads,power,msg,view,noSwitch,showV} */
function liveCircuit(cfg) {
  const doc = clone(cfg.doc),
    e = el(
      `<section class="live" aria-label="${cfg.title}"><div class="live-top"><h3>${cfg.title}</h3><div class="live-tools"></div></div><div class="live-body"><div class="live-pic"></div><div class="live-side"></div></div><div class="live-msg" role="status" aria-live="polite"></div></section>`,
    )
  const part = (id) => doc.parts.find((p) => p.id === id),
    side = $('.live-side', e),
    tools = $('.live-tools', e)
  let b,
    last = '',
    onoff
  if (cfg.power) {
    onoff = el(
      `<label class="onoff"><input type="checkbox" id="on${++uid}" ${part(cfg.power).on ? 'checked' : ''}><span>${tx('Switch:')} <b></b></span></label>`,
    )
    const i = $('input', onoff),
      t = () => ($('b', onoff).textContent = i.checked ? tx('on') : tx('off'))
    t()
    i.onchange = () => {
      part(cfg.power).on = i.checked
      t()
      b.draw()
    }
    e.sync = () => {
      i.checked = part(cfg.power).on
      t()
    }
    side.append(onoff)
  }
  const sliders = (cfg.controls || []).map((c) => {
    const p = part(c.part),
      s = valueSlider({
        ...c,
        value: p[c.key || 'value'],
        on: (v) => {
          p[c.key || 'value'] = v
          b.draw()
          cfg.onchange?.(b)
        },
      })
    side.append(s)
    return s
  })
  const dl = el('<dl class="reads"></dl>')
  ;(cfg.reads || []).forEach((r) =>
    dl.append(el(`<div class="${r.lead ? 'lead' : ''}"><dt>${r.label}</dt><dd></dd></div>`)),
  )
  if (cfg.reads) side.append(dl)
  const dds = $$('dd', dl),
    msg = $('.live-msg', e),
    pic = $('.live-pic', e)
  if (cfg.box) pic.style.setProperty('--ar', (cfg.box[3] / cfg.box[2]) * 100 + '%')
  b = new Board(pic, doc, {
    view: cfg.view || 'bench',
    box: cfg.box,
    label: cfg.label || cfg.title,
    speed: cfg.speed,
    showV: cfg.showV,
    onflip: () => e.sync?.(),
    onframe: (b) => {
      ;(cfg.reads || []).forEach((r, i) => {
        const t = r.fn(b)
        if (dds[i].textContent !== t) dds[i].textContent = t
      })
      const w = b.warns?.[0]?.text || ''
      if (w !== last) {
        last = w
        msg.innerHTML = w ? `<div class="msg warn">${icon('warn')}<div>${w}</div></div>` : ''
      }
      cfg.onframe?.(b)
    },
  })
  const bb = () => b.svg.classList.toggle('on-bb', b.view === 'bench' && !!doc.bench?.breadboard)
  bb()
  if (!cfg.noSwitch) {
    tools.append(
      viewSwitch(b.view, (v) => {
        b.setView(v)
        bb()
      }),
    )
    const vb = el(
      `<button class="btn" type="button" aria-pressed="${!!cfg.showV}" style="font-weight:400">${tx('Show voltage')}</button>`,
    )
    vb.onclick = () => {
      b.showV = !b.showV
      vb.setAttribute('aria-pressed', b.showV)
      b.paint(0)
    }
    tools.append(vb)
  }
  e.board = b
  e.sliders = sliders
  e.msg = msg
  return e
}
/* {word} or {word|shown text} in lesson text becomes a glossary button, **x** is strong, `x` is a value */
const rich = (t) =>
  t
    .replace(
      /\{([^}|]+)\|?([^}]*)\}/g,
      (_, w, s) => `<button type="button" class="gloss" aria-expanded="false" data-word="${w}">${s || w}</button>`,
    )
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/`([^`]+)`/g, (_, v) => `<span class="val${v.length > 24 ? ' long' : ''}">${v}</span>`)
let pop
function closePop(focus) {
  if (!pop) return
  const b = pop.by
  b.setAttribute('aria-expanded', 'false')
  pop.remove()
  pop = null
  if (focus) b.focus()
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('.gloss')
  if ((pop && !e.target.closest('.pop')) || e.target.closest('.pop .btn')) {
    const same = pop?.by === b
    /* Focus goes back to the word, but not when the click was on another control */
    closePop(!!e.target.closest('.pop') || !e.target.closest('a, button, input, select, textarea'))
    if (same) return
  }
  if (!b) return
  const w = b.dataset.word,
    d = GLOSSARY.find((g) => g[2].toLowerCase() === w.toLowerCase())
  if (!d) return
  pop = el(
    `<div class="pop" role="dialog" aria-label="${esc(d[0])}"><h4>${d[0]}</h4><button class="btn quiet icon" type="button" aria-label="${tx('Close')}">${icon('x')}</button><p>${d[1]}</p><a href="#glossary">${tx('All words')}</a></div>`,
  )
  pop.by = b
  b.setAttribute('aria-expanded', 'true')
  document.body.append(pop)
  const r = b.getBoundingClientRect(),
    W = pop.offsetWidth,
    H = pop.offsetHeight,
    up = r.bottom + H + 80 > innerHeight && r.top > H
  pop.style.left = Math.max(16, Math.min(r.left + scrollX, document.documentElement.clientWidth - W - 16)) + 'px'
  pop.style.top = (up ? r.top + scrollY - H - 8 : r.bottom + scrollY + 8) + 'px'
  $('.btn', pop).focus({ preventScroll: true })
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePop(true)
})

export { $, $$, esc, el, store, toast, E12LIST, clone, viewSwitch, valueSlider, liveCircuit, rich, closePop }

import {
  CIR,
  CORE,
  E12L,
  EXAMPLES,
  FUZZ,
  GLOSSARY,
  GROUPS,
  MODKEY,
  MODULES,
  OHM,
  PARTS,
  PROJECTS,
  STATE,
  TRACKS,
  mAof,
  moduleName,
} from './content.js'
import { $, $$, clone, el, esc, liveCircuit, rich, store, toast, valueSlider, viewSwitch } from './ui.js'
import { Board, colourWires, flowMode, motion, pathOf, setFlow } from './board.js'
import { dot, isDone, lessonLink, lessonState, moduleState, nextLesson, started } from './lesson.js'
import { LESSONS } from './lessons/index.js'
import { BANDNAME, DEFAULTS, PARTNAME, PIN, bands, bench, capCode, icon, partSvg, symWrap, symbol } from './parts.js'
import { fmt } from './sim.js'
import { LOGO, appIcon } from './logo.js'
import { lang, many, tx } from './i18n.js'

/* Home, parts, projects, glossary, first visit, design system */
const lvl = (n) =>
  `<span class="lvl" aria-hidden="true">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`
const DIFF = ['', tx('Easy'), tx('Moderate'), tx('Hard')]
const bounds = (d) => {
  const X = d.parts.flatMap((p) => [p.x - 66, p.x + 66]),
    Y = d.parts.flatMap((p) => [p.y - 54, p.y + 56])
  for (const w of d.wires)
    for (const q of w.p) {
      X.push(q[0] - 24, q[0] + 24)
      Y.push(q[1] - 28, q[1] + 28)
    }
  /* Upright parts have their value on the right */
  for (const p of d.parts)
    if (p.type === 'led') X.push(p.x + 168)
    else if ((p.rot || 0) % 180 && !['battery', 'pin'].includes(p.type)) X.push(p.x + 122)
  const a = Math.min(...X),
    b = Math.min(...Y)
  return [a, b, Math.max(...X) - a, Math.max(...Y) - b]
}
const docOf = (k) => (k === 'fuzz' ? FUZZ : CIR[k])
/* Turn a plain live entry from content.js into the live block */
function liveFrom(L, title) {
  const doc = clone(docOf(L.doc))
  colourWires(doc)
  return liveCircuit({
    title,
    doc,
    box: bounds(doc),
    speed: L.speed,
    power: L.power,
    controls: L.controls || [],
    reads: (L.reads || []).map((r, i) => ({ label: r[0], lead: !i, fn: mAof(r[1]) })),
  })
}

/* Home ------------------------------------------------------------------ */
function homePage(main) {
  const nx = nextLesson(),
    [nm, nl] = nx || [1, 1],
    NM = MODULES[nm - 1],
    NL = NM[2],
    done = NL.filter((_, i) => isDone(nm, i + 1)).length
  const lead = !nx
      ? tx('You have done every lesson')
      : started()
        ? tx('Continue where you left off')
        : tx('Start here'),
    go = !nx ? tx('Read it again') : started() ? tx('Continue the lesson') : tx('Start the lesson')
  main.innerHTML = `<div class="wrap"><section class="go" aria-labelledby="go-t"><div class="go-t"><p>${lead}</p><h1 id="go-t">${NL[nl - 1]}</h1><p>${nm <= CORE ? `${moduleName(nm)}, ${NM[0]}` : moduleName(nm)}.<br>${tx('Lesson %1 of %2, about %3 minutes.', nl, NL.length, LESSONS[MODKEY(nm, nl)].minutes)}</p><div class="steps8" role="img" aria-label="${tx('%1 of %2 lessons done', done, NL.length)}">${NL.map((_, i) => `<i class="${isDone(nm, i + 1) ? 'done' : i + 1 === nl && started() ? 'now' : ''}"></i>`).join('')}</div><p class="small">${tx('%1 of %2 lessons done', done, NL.length)}</p><p class="cta"><a class="btn main big" href="${lessonLink(nm, nl)}">${go} ${icon('arrow')}</a><a class="btn" href="#sandbox">${tx('Open the sandbox')}</a></p></div><div class="go-pic" id="hero"></div></section>
  <h2 class="on-desk">${tx('Your path')}</h2><p class="on-desk">${tx('Start on the left and go in order. Every lesson is open, so you can also skip ahead.')}</p>
  <ol class="path" id="path">${MODULES.slice(0, CORE)
    .map((m, i) => {
      const s = moduleState(i + 1)
      return `<li><button type="button" class="mod ${s}" data-m="${i}" aria-expanded="false" aria-controls="open"><span class="mod-l"><b class="n">${i + 1}</b><span class="mt">${m[0]}</span><span class="ms">${dot(s)}${STATE[s]}</span></span><i class="pull"></i></button></li>`
    })
    .join('')}</ol>
  <svg class="fan" viewBox="0 0 1000 130" preserveAspectRatio="none" aria-hidden="true">${[
    'blue',
    'green',
    'orange',
    'red',
    'yellow',
  ]
    .map((c, i) => {
      const x = 100 + i * 200,
        d = `M${921 + i * 7} 0C${921 + i * 7} 110 ${x} 70 ${x} 130`
      return `<path d="${d}" stroke="#0005" stroke-width="10"/><path d="${d}" stroke="var(--jump-${c})" stroke-width="7"/>`
    })
    .join('')}</svg>
  <h2 class="on-desk tr-h">${tx('Then pick a track, in any order')}</h2>
  <ol class="tracks" id="tracks">${TRACKS.map((k, i) => [k[0], k[1], moduleState(CORE + i + 1), k[2]])
    .map(
      (k, i) =>
        `<li><button type="button" class="trk ${k[2]}" style="--j:var(--jump-${k[3]})" data-t="${i}" aria-expanded="false" aria-controls="open"><i class="plug"></i><b>${k[0]}</b><span>${k[1]}</span><span class="ms">${dot(k[2])}${STATE[k[2]]}</span></button></li>`,
    )
    .join('')}</ol></div>`
  const doc = clone(OHM),
    b = new Board($('#hero'), doc, {
      view: 'bench',
      box: [64, 16, 432, 372],
      label: tx('A battery, a switch, a resistor and an LED. Click the switch.'),
    })
  b.svg.classList.add('on-bb')
  /* the open drawer */
  let open = null
  const panel = el('<li class="open" id="open"></li>')
  function show(kind, i, focus) {
    const key = kind + i
    $$('.mod,.trk', main).forEach((x) => x.setAttribute('aria-expanded', 'false'))
    if (open === key) {
      open = null
      panel.remove()
      return
    }
    open = key
    const M = kind === 'm',
      at = M ? i + 1 : CORE + i + 1,
      m = M ? MODULES[i] : TRACKS[i],
      btn = $(`[data-${kind}="${i}"]`, main)
    btn.setAttribute('aria-expanded', 'true')
    const L = M ? m[2] : m[3],
      pr = !M && m[4]
    panel.innerHTML = `<div class="open-in"><div><h3>${M ? tx('Module %1', i + 1) + ': ' : ''}${m[0]}</h3><p>${m[1]}</p>${moduleState(at) === 'soon' ? `<p class="small">${tx('We are still writing this part. You can see what is planned.')}</p>` : ''}${pr ? `<a class="btn" href="#project-${pr}">${tx('See the project: %1', PROJECTS[pr].name)}</a>` : ''}</div><ol>${L.map(
      (t, l) => {
        const s = lessonState(at, l + 1)
        return `<li><a href="${lessonLink(at, l + 1)}">${dot(s)}<span>${t}<small>${STATE[s]}</small></span></a></li>`
      },
    ).join('')}</ol></div>`
    const list = M ? $('#path') : $('#tracks'),
      li = btn.closest('li')
    innerWidth > 1100 ? list.append(panel) : li.after(panel)
  }
  $$('.mod', main).forEach((x) => (x.onclick = () => show('m', +x.dataset.m)))
  $$('.trk', main).forEach((x) => (x.onclick = () => show('t', +x.dataset.t)))
  if (innerWidth > 1100) nm <= CORE ? show('m', nm - 1) : show('t', nm - CORE - 1)
}

/* Parts wall -------------------------------------------------------------- */
function partsPage(main) {
  main.innerHTML = `<div class="wrap"><div class="page-h"><div><h1>${tx('Parts')}</h1><p>${tx('Open a drawer to see what a part does, how to read it and how it breaks.')}</p></div><div class="find"><label for="pf">${tx('Find a part')}</label><input class="field" id="pf" type="search" autocomplete="off" placeholder="${tx('Try “light” or “103”')}"></div></div><div id="wall"></div></div>`
  const draw = () => {
    const q = $('#pf').value.trim().toLowerCase(),
      hit = (t) => !q || (PARTNAME[t] + PARTS[t].line + PARTS[t].does + PARTS[t].marks).toLowerCase().includes(q)
    const h = GROUPS.map(([g, l]) => [g, l.filter(hit)])
      .filter((x) => x[1].length)
      .map(
        ([g, l]) =>
          `<section class="wall ${l.length > 3 ? 'full' : ''}"><h2>${g}</h2><ul>${l.map((t) => `<li><a class="drw" href="#part-${t}"><span class="drw-p">${partSvg({ type: t, lit: 0 }, 'bench', 118)}<span class="drw-s">${partSvg({ type: t }, 'schematic', 84)}</span></span><b>${PARTNAME[t]}</b><span>${PARTS[t].line}</span><i class="pull"></i></a></li>`).join('')}</ul></section>`,
      )
      .join('')
    $('#wall').innerHTML =
      h ||
      `<div class="sheet"><h2 style="margin:0">${tx('No part matches “%1”', esc(q))}</h2><p>${tx('Check the spelling, or try what the part does, such as “light” or “store”.')}</p><button class="btn" type="button" id="clr">${tx('Show all parts')}</button></div>`
    const c = $('#clr')
    if (c)
      c.onclick = () => {
        $('#pf').value = ''
        draw()
        $('#pf').focus()
      }
  }
  $('#pf').oninput = draw
  draw()
}
/* Remove a page's note only after a person who knows electronics has checked it */
const unchecked = (text) =>
  `<div class="msg warn unchecked">${icon('warn')}<div><b>${tx('Not checked yet, simulator only.')}</b> ${text}</div></div>`
function partPage(main, t) {
  if (!PARTS[t]) return partsPage(main)
  const P = PARTS[t],
    all = GROUPS.flatMap((g) => g[1]),
    i = all.indexOf(t),
    nx = all[(i + 1) % all.length],
    pv = all[(i + all.length - 1) % all.length]
  const big = (v) => {
    const p = { type: t, ...clone(DEFAULTS[t]) },
      a = v === 'bench' ? bench(p) : symbol(p),
      cy = t === 'battery' && v === 'bench' ? 20 : t === 'led' && v === 'bench' ? -14 : t === 'ground' ? 14 : 0,
      bg = v === 'bench'
    return `<figure class="big ${v}"><svg viewBox="-80 ${cy - 60} 160 120" role="img" aria-label="${PARTNAME[t]}, ${bg ? tx('real look') : tx('schematic symbol')}"><defs><pattern id="gg${v}" width="20" height="20" patternUnits="userSpaceOnUse">${bg ? '<path class="mg" d="M0 0H20M0 0V20"/>' : '<circle class="sg" r="1.3"/><circle class="sg" r="1.3" cx="20"/><circle class="sg" r="1.3" cy="20"/><circle class="sg" r="1.3" cx="20" cy="20"/>'}</pattern></defs><rect x="-300" y="-300" width="600" height="600" fill="${bg ? 'var(--mat)' : 'var(--surface)'}"/><rect x="-300" y="-300" width="600" height="600" fill="url(#gg${v})"/>${bg ? a.u + a.o : symWrap(a.u + a.o)}</svg><figcaption>${bg ? tx('What it looks like') : tx('How it is drawn')}</figcaption></figure>`
  }
  main.innerHTML = `<div class="wrap"><p class="on-desk"><a class="back" href="#parts">${icon('back')}${tx('All parts')}</a></p><article class="sheet part-page"><header><h1>${PARTNAME[t]}</h1><p>${P.line}</p></header>${unchecked(tx('No electronics expert has reviewed this page. Check the data sheet before you use a real part.'))}<div class="figs">${big('bench')}${big('schematic')}</div>
  <div class="cols"><div><section><h2>${tx('What it does')}</h2><p>${P.does}</p></section><section><h2>${tx('How it fails')}</h2><p>${P.fails}</p></section></div><div><section><h2>${tx('How to read its markings')}</h2><p>${P.marks}</p><div id="mark"></div></section><section><h2>${tx('Typical values')}</h2><dl class="vals">${P.vals.map((v) => `<div><dt class="val">${v[0]}</dt><dd>${v[1]}</dd></div>`).join('')}</dl></section></div></div>
  <section><h2>${tx('Try it')}</h2><p>${P.live.tip}</p><div id="try"></div><p style="margin-top:16px"><a class="btn main" href="#sandbox-${t}">${tx('Try it in the sandbox')} ${icon('arrow')}</a></p></section>
  <div class="ends"><a class="btn" href="#part-${pv}">${icon('back')}${PARTNAME[pv]}</a><a class="btn" href="#part-${nx}">${PARTNAME[nx]}${icon('arrow')}</a></div></article></div>`
  $('#try').append(liveFrom(P.live, tx('Live circuit')))
  if (t === 'resistor') {
    const box = el('<div class="reader"><div class="r-pic"></div><p class="r-txt" aria-live="polite"></p></div>'),
      up = (v) => {
        const [a, b, e] = bands(v)
        $('.r-pic', box).innerHTML = partSvg({ type: 'resistor', value: v }, 'bench', 220)
        $('.r-txt', box).innerHTML =
          `${BANDNAME[a]} <b class="val">${a}</b>, ${BANDNAME[b]} <b class="val">${b}</b>, ${e < 0 ? tx('gold: divide by 10') : `${BANDNAME[e]}: ${e ? many(e, 'add %1 zero', 'add %1 zeros') : tx('add no zeros')}`}. ${tx('Value:')} <b class="val">${fmt(v, 'Ω')}</b>.`
      }
    up(4700)
    box.append(
      valueSlider({ label: tx('Pick a value'), unit: 'Ω', min: 10, max: 1e6, list: E12L(), value: 4700, on: up }),
    )
    $('#mark').append(box)
  }
  if (t === 'cap') {
    const box = el('<div class="reader"><div class="r-pic"></div><p class="r-txt" aria-live="polite"></p></div>'),
      up = (v) => {
        const c = String(capCode(v))
        $('.r-pic', box).innerHTML = partSvg({ type: 'cap', value: v }, 'bench', 180)
        $('.r-txt', box).innerHTML =
          `<b class="val">${c}</b>: ${tx('%1 with %2 zeros is %3 pF.', c.slice(0, 2), c[2], (+c.slice(0, 2) * 10 ** +c[2]).toLocaleString('en-US').replaceAll(',', lang === 'en' ? ',' : ' '))} ${tx('Value:')} <b class="val">${fmt(v, 'F')}</b>.`
      }
    up(1e-7)
    box.append(
      valueSlider({
        label: tx('Pick a value'),
        unit: 'F',
        min: 1e-9,
        max: 1e-6,
        list: [1e-9, 2.2e-9, 4.7e-9, 1e-8, 2.2e-8, 4.7e-8, 1e-7, 2.2e-7, 4.7e-7, 1e-6],
        value: 1e-7,
        on: up,
      }),
    )
    $('#mark').append(box)
  }
}

/* Projects ---------------------------------------------------------------- */
const sh = (x, y, rx, ry = 7) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#0b1c18" opacity=".3"/>`
const SCENE = {
  night: `<rect width="400" height="240" fill="#1d3a4a"/><path d="M0 178H400V240H0Z" fill="#8a5a2c"/><path d="M0 178H400V186H0Z" fill="#a8713b"/><rect x="36" y="26" width="92" height="112" rx="4" fill="#dfe7e2"/><rect x="43" y="33" width="78" height="98" fill="#0f2430"/><circle cx="96" cy="60" r="12" fill="#f4eccb"/><path d="M82 33V131M43 82H121" stroke="#dfe7e2" stroke-width="5"/><circle cx="262" cy="118" r="104" fill="url(#g-yellow)" opacity=".8"/>${sh(262, 196, 58)}<path d="M220 110A42 42 0 0 1 304 110V170H220Z" fill="#ffe9a6"/><path d="M280 72A42 42 0 0 1 304 110V170H284Z" fill="#e9bd55" opacity=".6"/><rect x="212" y="166" width="100" height="28" rx="6" fill="#c98a4b"/><rect x="212" y="184" width="100" height="10" rx="5" fill="#8f5a27"/><circle cx="232" cy="178" r="6" fill="#e8dfc9" stroke="#8f5a27" stroke-width="2"/><rect x="280" y="173" width="20" height="10" rx="2" fill="#2b2e2d"/><rect x="281" y="174" width="9" height="8" rx="1" fill="#f3efe4"/>`,
  plant: `<rect width="400" height="240" fill="#cfe3d6"/><path d="M0 186H400V240H0Z" fill="#c49358"/><path d="M0 186H400V194H0Z" fill="#dcb27c"/>${sh(178, 206, 70)}<path d="M176 118C172 80 150 60 112 58C116 92 140 112 176 118ZM180 112C184 66 214 40 254 42C252 84 224 110 180 112ZM178 104C160 74 164 40 182 18C202 44 200 78 178 104Z" fill="#3f8f57"/><path d="M180 112C196 86 220 62 254 42C252 84 224 110 180 112ZM178 104C180 76 180 48 182 18C202 44 200 78 178 104Z" fill="#2b6b3f"/><path d="M118 118H238L224 204H132Z" fill="#c9643a"/><path d="M206 118H238L224 204H200Z" fill="#8f3f20" opacity=".6"/><rect x="112" y="108" width="132" height="20" rx="4" fill="#d9774b"/><path d="M200 112V70H214V112M204 70V60M210 70V60" stroke="#b4babd" stroke-width="4" fill="none"/><path d="M207 60C215 20 290 30 300 130" stroke="#2f6fbf" stroke-width="5" fill="none"/>${sh(306, 200, 44, 6)}<rect x="264" y="130" width="84" height="66" rx="7" fill="#f4f1e8"/><rect x="264" y="184" width="84" height="12" rx="6" fill="#cfc9b8"/><circle cx="288" cy="158" r="26" fill="url(#g-green)"/><circle cx="288" cy="158" r="9" fill="#57e07d" stroke="#2f9e4f" stroke-width="2"/><circle cx="324" cy="158" r="10" fill="#d8483b"/>`,
  phones: `<rect width="400" height="240" fill="#1f6a5d"/><path d="M0 60H400M0 120H400M0 180H400M80 0V240M160 0V240M240 0V240M320 0V240" stroke="#3a8375"/>${sh(148, 206, 96, 9)}<path d="M64 150C52 40 232 28 232 150" fill="none" stroke="#2b2e2d" stroke-width="16" stroke-linecap="round"/><path d="M70 120C74 58 200 40 222 116" fill="none" stroke="#6b7274" stroke-width="4" stroke-linecap="round"/><rect x="40" y="134" width="42" height="72" rx="18" fill="#c93a2e"/><rect x="66" y="138" width="24" height="64" rx="12" fill="#2b2e2d"/><rect x="212" y="134" width="42" height="72" rx="18" fill="#c93a2e"/><rect x="204" y="138" width="24" height="64" rx="12" fill="#2b2e2d"/><path d="M233 206C240 236 286 226 292 196" fill="none" stroke="#2b2e2d" stroke-width="5"/>${sh(322, 198, 54, 7)}<rect x="270" y="116" width="106" height="80" rx="7" fill="#c5cacb"/><rect x="270" y="182" width="106" height="14" rx="7" fill="#8b9396"/><circle cx="336" cy="150" r="24" fill="#2b2e2d"/><path d="M336 150L350 134" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="292" cy="178" r="8" fill="#2b2e2d"/><circle cx="290" cy="136" r="5" fill="#57e07d"/>`,
  fuzz: `<rect width="400" height="240" fill="#8d5f30"/><path d="M0 50H400M0 118H400M0 186H400" stroke="#6b451d" stroke-width="3"/><path d="M0 178C60 178 80 150 128 138" fill="none" stroke="#2b2e2d" stroke-width="9"/><path d="M400 70C350 70 330 116 272 118" fill="none" stroke="#2b2e2d" stroke-width="9"/>${sh(204, 222, 86, 9)}<rect x="126" y="20" width="156" height="200" rx="12" fill="#e5b02a"/><rect x="126" y="204" width="156" height="16" rx="8" fill="#a5761a"/><rect x="262" y="22" width="20" height="196" rx="10" fill="#a5761a" opacity=".5"/><rect x="114" y="126" width="18" height="24" rx="3" fill="#b4babd"/><rect x="276" y="106" width="18" height="24" rx="3" fill="#b4babd"/>${[166, 240].map((x, i) => `<circle cx="${x}" cy="66" r="24" fill="#2b2e2d"/><circle cx="${x}" cy="62" r="20" fill="#474d4c"/><path d="M${x} 62L${x + (i ? -12 : 13)} 50" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M150 136V112H172V136H194V112H216V136H238V112H256" fill="none" stroke="#2b1d05" stroke-width="6" stroke-linejoin="round"/><circle cx="203" cy="178" r="20" fill="#8b9396"/><circle cx="203" cy="174" r="15" fill="#dfe4e5"/><circle cx="203" cy="92" r="16" fill="url(#g-red)"/><circle cx="203" cy="92" r="5" fill="#ff5a44"/>`,
  lamp: `<rect width="400" height="240" fill="#2d3b57"/><path d="M0 196H400V240H0Z" fill="#8a5a2c"/><path d="M0 196H400V203H0Z" fill="#a8713b"/><ellipse cx="196" cy="110" rx="170" ry="110" fill="url(#g-white)" opacity=".65"/>${sh(196, 206, 112, 8)}<rect x="84" y="70" width="224" height="132" rx="10" fill="#1f7a4d"/><rect x="84" y="190" width="224" height="12" rx="6" fill="#0f4d2e"/><path d="M108 104H284M108 104V170H150M284 104V140H240V170M160 104V88M220 104V88" stroke="#4fae7a" stroke-width="4" fill="none"/>${[118, 152, 186, 220, 254, 284].map((x) => `<circle cx="${x}" cy="92" r="17" fill="url(#g-white)"/><rect x="${x - 8}" y="85" width="16" height="14" rx="2" fill="#fffbe6"/>`).join('')}<rect x="150" y="150" width="34" height="30" rx="2" fill="#1c1f1e"/><rect x="208" y="156" width="22" height="16" rx="2" fill="#1c1f1e"/>${[
    [98, 84],
    [294, 84],
    [98, 180],
    [294, 180],
  ]
    .map(
      (p) =>
        `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#d9b45a"/><circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#2d3b57"/>`,
    )
    .join(
      '',
    )}<rect x="292" y="126" width="30" height="24" rx="5" fill="#c5cacb"/><path d="M322 138H400" stroke="#2b2e2d" stroke-width="9"/><rect x="318" y="129" width="26" height="18" rx="4" fill="#2b2e2d"/>`,
}
const scene = (k) =>
  `<svg class="scene" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCENE[k]}</svg>`
const facts = (p) =>
  `<dl class="facts"><div><dt>${tx('Difficulty')}</dt><dd>${lvl(p.diff)}${DIFF[p.diff]}</dd></div><div><dt>${tx('Time')}</dt><dd>${p.time}</dd></div><div><dt>${tx('Cost')}</dt><dd>${p.cost}</dd></div></dl>`
const ready = (p) => p.need.filter(([m, l]) => !isDone(m, l)).length
function projectsPage(main) {
  main.innerHTML = `<div class="wrap"><div class="page-h"><div><h1>${tx('Projects')}</h1><p>${tx('Things to build. Each one lists the lessons to do first.')}</p></div></div><ul class="projs">${Object.entries(
    PROJECTS,
  )
    .map(([k, p]) => {
      const r = ready(p)
      return `<li><a href="#project-${k}">${scene(k)}<span class="p-b"><b>${p.name}</b><span>${p.line}</span>${facts(p)}<span class="need">${r ? icon('book') + many(r, '%1 lesson to do first', '%1 lessons to do first') : icon('check') + tx('You have done the lessons for this')}</span></span></a></li>`
    })
    .join('')}</ul></div>`
}
function projectPage(main, k) {
  const p = PROJECTS[k]
  if (!p) return projectsPage(main)
  let ticks = store.get('proj.' + k, [])
  main.innerHTML = `<div class="wrap"><p class="on-desk"><a class="back" href="#projects">${icon('back')}${tx('All projects')}</a></p><article class="sheet proj"><header class="p-top"><div><h1>${p.name}</h1><p>${p.line}</p>${facts(p)}</div>${scene(k)}</header>${unchecked(tx('Nobody has built this project or reviewed its steps. Play with the circuit here, but do not build it for real yet.'))}
  <section><h2>${tx('Do these lessons first')}</h2><ul class="needs">${p.need
    .map(([m, l]) => {
      const s = lessonState(m, l)
      return `<li><a href="${lessonLink(m, l)}">${dot(s)}<span><b>${MODULES[m - 1][2][l - 1]}</b><small>${moduleName(m)}. ${STATE[s]}</small></span></a></li>`
    })
    .join('')}</ul></section>
  <section><h2>${tx('How it works')}</h2><p>${p.how} ${p.tip}</p><div id="try"></div></section>${p.careful ? `<section class="careful">${icon('warn')}<div><h2>${tx('Careful')}</h2><p>${p.careful}</p></div></section>` : ''}
  <div class="cols"><section><h2>${tx('Parts')}</h2><ul class="plist">${p.parts.map(([t, o, x]) => `<li>${partSvg({ type: t, ...o }, 'bench', 64)}<span>${x}</span></li>`).join('')}</ul></section><section><h2>${tx('Steps')}</h2><ol class="ticks">${p.steps.map((s, i) => `<li><label><input type="checkbox" id="st${i}" ${ticks[i] ? 'checked' : ''}><span>${s}</span></label></li>`).join('')}</ol><p class="small" id="tk" role="status"></p></section></div></article></div>`
  $('#try').append(liveFrom(p, tx('Try the circuit')))
  const say = (t) => {
    $('#tk').textContent = t || tx('%1 of %2 steps done', ticks.filter(Boolean).length, p.steps.length)
  }
  say()
  $('.ticks').onchange = (e) => {
    ticks[+e.target.id.slice(2)] = e.target.checked
    const ok = store.set('proj.' + k, ticks)
    say(
      ok
        ? tx('Saved. %1 of %2 steps done', ticks.filter(Boolean).length, p.steps.length)
        : tx('This browser does not let us save your ticks.'),
    )
  }
}

/* Glossary ---------------------------------------------------------------- */
function glossaryPage(main) {
  const W = [...GLOSSARY].sort((a, b) => a[0].localeCompare(b[0]))
  main.innerHTML = `<div class="wrap"><div class="page-h"><div><h1>${tx('Glossary')}</h1><p>${tx('%1 words, each with a short explanation.', W.length)}</p></div><div class="find"><label for="gq">${tx('Find a word')}</label><input class="field" id="gq" type="search" autocomplete="off" placeholder="${tx('Start typing')}"></div></div><div class="sheet glo"><nav class="az" aria-label="${tx('Jump to a letter')}"></nav><p class="sr" id="gn" role="status"></p><dl id="gl"></dl></div></div>`
  const draw = () => {
    const q = $('#gq').value.trim().toLowerCase(),
      a = W.filter((w) => w[0].toLowerCase().includes(q)),
      b = q ? W.filter((w) => !a.includes(w) && w[1].toLowerCase().includes(q)) : [],
      L = [...a, ...b],
      mark = (t) => {
        const i = q ? t.toLowerCase().indexOf(q) : -1
        return i < 0
          ? esc(t)
          : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length))
      }
    let c = ''
    $('#gn').textContent = q ? tx('%1 words found', L.length) : ''
    $('#gl').innerHTML = L.length
      ? L.map((w) => {
          const f = w[0][0].toUpperCase(),
            n = !q && f !== c
          c = f
          return `<div ${n ? `id="g-l-${f}" tabindex="-1"` : ''}><dt>${n ? `<i aria-hidden="true">${f}</i>` : ''}${mark(w[0])}</dt><dd>${mark(w[1])}</dd></div>`
        }).join('')
      : `<div class="empty-box"><p><b>${tx('No word matches “%1”.', esc(q))}</b></p><p>${tx('Try a shorter word or another spelling.')}</p></div>`
    $('.az').hidden = !!q
    $('.az').innerHTML = [...new Set(W.map((w) => w[0][0].toUpperCase()))]
      .map((l) => `<button type="button">${l}</button>`)
      .join('')
  }
  $('#gq').oninput = draw
  draw()
  $('.az').onclick = (e) => {
    const b = e.target.closest('button')
    if (b) {
      const t = document.getElementById('g-l-' + b.textContent)
      t.scrollIntoView({ block: 'start', behavior: motion.matches ? 'auto' : 'smooth' })
      t.focus({ preventScroll: true })
    }
  }
  if (innerWidth > 960) $('#gq').focus({ preventScroll: true })
}

/* First visit ------------------------------------------------------------- */
function welcomePage(main) {
  const doc = clone(EXAMPLES.led.doc)
  doc.wires[0].col = 'red'
  doc.wires[1].col = 'yellow'
  doc.wires[2].col = 'black'
  const last = doc.wires.splice(1, 1)[0]
  let lit = false
  main.innerHTML = `<div class="wel"><div class="wel-t"><h1>${tx('Light an LED')}</h1><p id="wt">${tx('A battery, a resistor and an LED are on the bench. One wire is missing. Click the gap to add it.')}</p><p class="cta" id="wb"><button class="btn main big" type="button" id="addw">${tx('Add the missing wire')}</button></p><p class="small" id="ws">${tx('No account needed. Nothing here can break.')}</p></div><div class="wel-p" id="wp"></div></div>`
  const b = new Board($('#wp'), doc, {
    view: 'bench',
    box: [46, 56, 470, 290],
    label: tx('Battery, resistor and LED with one wire missing'),
    overlay: () =>
      lit
        ? ''
        : `<g class="gap" id="gap"><path class="gap-hit" d="${pathOf(last.p)}"/><path class="gap-l" d="${pathOf(last.p)}"/><circle cx="360" cy="100" r="16"/><path class="gap-p" d="M352 100h16M360 92v16"/></g>`,
  })
  const go = () => {
    if (lit) return
    lit = true
    doc.wires.push(last)
    b.build()
    $('#wp').classList.add('lit')
    $('h1', main).textContent = tx('The LED is on')
    $('#wt').textContent = tx(
      'Current leaves the plus side of the battery, goes through the resistor and the LED, and comes back to the minus side. It flows only when this path is closed.',
    )
    $('#wb').innerHTML =
      `<a class="btn main big" href="#home">${tx('See the course')} ${icon('arrow')}</a><a class="btn" href="#sandbox-led">${tx('Play with this circuit')}</a>`
    $('#ws').textContent = tx('Your progress is saved in this browser. You can leave and come back at any time.')
    $('#wb a').focus({ preventScroll: true })
    store.set('seen', 1)
  }
  $('#addw').onclick = go
  $('#wp').addEventListener('click', (e) => {
    if (e.target.closest('#gap')) go()
  })
}

/* For people who work on the app, so only in English. Design system ----------------------------------------------------------- */
const TOK = [
  [
    'Desk and paper',
    [
      ['--bg', 'The desk'],
      ['--surface', 'Paper: reading areas and panels'],
      ['--surface-2', 'Quiet fill'],
      ['--ink', 'Text'],
      ['--ink-soft', 'Second text'],
      ['--line', 'Thin lines, decoration only'],
      ['--line-strong', 'Edges of fields and buttons'],
      ['--drawer', 'Drawer wood'],
      ['--tape', 'Masking tape label'],
    ],
  ],
  [
    'Action and messages',
    [
      ['--accent', 'Buttons, links, selected'],
      ['--accent-ink', 'Text on accent'],
      ['--accent-soft', 'Quiet accent fill'],
      ['--focus', 'Focus ring'],
      ['--ok', 'Solved, saved, done'],
      ['--warn', 'Overload in a circuit'],
      ['--danger', 'Errors, delete'],
      ['--hazard', 'Only the Careful block'],
    ],
  ],
  [
    'Circuit',
    [
      ['--mat', 'Cutting mat, bench view'],
      ['--wire', 'Wires, schematic view'],
      ['--current', 'Moving dots'],
      ['--volt-low', 'Lowest voltage'],
      ['--volt-high', 'Highest voltage'],
      ['--probe-a', 'Probe A'],
      ['--probe-b', 'Probe B'],
      ['--scope', 'Oscilloscope screen'],
    ],
  ],
  [
    'Jumper wires',
    [
      ['--jump-red', 'Plus'],
      ['--jump-black', 'Minus and ground'],
      ['--jump-yellow', 'Free'],
      ['--jump-blue', 'Free'],
      ['--jump-green', 'Free'],
      ['--jump-orange', 'Free'],
    ],
  ],
]
function systemPage(main) {
  const sec = (id, t, b) => `<section class="sheet ds" id="ds-${id}"><h2>${t}</h2>${b}</section>`,
    NAV = [
      ['col', 'Colours'],
      ['type', 'Type'],
      ['space', 'Space and shape'],
      ['logo', 'Logo'],
      ['ctl', 'Controls'],
      ['card', 'Cards'],
      ['blk', 'Lesson blocks'],
      ['sta', 'States'],
      ['cir', 'Circuit states'],
      ['prt', 'Parts and symbols'],
    ]
  main.innerHTML =
    `<div class="wrap"><div class="page-h"><div><h1>Design system</h1><p>Every value lives in <span class="val">tokens.css</span> as a CSS custom property.</p></div></div><nav class="ds-nav" aria-label="Sections">${NAV.map((n) => `<button type="button" data-s="${n[0]}">${n[1]}</button>`).join('')}</nav>` +
    sec(
      'col',
      'Colours',
      `<p>Both themes, side by side. Each colour is defined once with <span class="val">light-dark()</span>. The number is the contrast against paper. Text needs 4.5 or more.</p><div class="two-th">${['light', 'dark'].map((th) => `<div class="th" data-theme="${th}"><h3>${th === 'light' ? 'Light mode' : 'Dark mode'}</h3>${TOK.map(([g, l]) => `<h4>${g}</h4><ul class="sws">${l.map(([v, u]) => `<li><i style="background:var(${v})"></i><span><b class="val">${v}</b><small>${u}</small></span><span class="val cr" data-v="${v}"></span></li>`).join('')}</ul>`).join('')}</div>`).join('')}</div>`,
    ) +
    sec(
      'logo',
      'Logo',
      `<p>The line under the name is a schematic: a wire, a zigzag resistor and a wire, ending in a red contact. The line and the letters use the text colour. Only the contact is red.</p><div class="lg-show"><div data-theme="light">${LOGO}</div><div data-theme="dark">${LOGO}</div></div><div class="lg-icons">${[96, 48].map((n) => appIcon(n)).join('')}${[32, 20].map((n) => appIcon(n)).join('')}</div><p class="small">The icon is an Ω, for ohm and for the O of the name. Below 40 px its line gets thicker. Keep clear space of one letter height around the logo. Smallest logo width is 75 px.</p>`,
    ) +
    sec(
      'type',
      'Type',
      `<div class="types"><div><p style="font:700 var(--text-3xl)/1.1 var(--font-title)">Titles are in Zilla Slab</p><p class="small val">--font-title</p></div><div><p style="font-size:var(--text-l)">Lessons are in Andika. It was made for people who are learning to read, so letters such as I, l and 1 never look the same.</p><p class="small val">--font-body</p></div><div><p style="font:700 clamp(1rem,4.4vw,1.6rem)/1.5 var(--font-value)">4.7 kΩ&nbsp; 20 mA&nbsp; 100 µF<br>1.0 kΩ&nbsp; 11 mA&nbsp; 220 µF</p><p class="small val">--font-value, Fira Mono: digits line up, Ω and µ are in the font</p></div><div><p style="font:400 1.4rem/1.4 var(--font-note)">Pencil notes in the margin are in Kalam.</p><p class="small val">--font-note, short notes only</p></div></div><dl class="scale">${[
        ['--text-3xl', 'Page title'],
        ['--text-2xl', 'Section title'],
        ['--text-xl', 'Block title'],
        ['--text-l', 'Lesson text'],
        ['--text-m', 'Interface text'],
        ['--text-s', 'Small notes, never smaller'],
      ]
        .map(([v, t]) => `<div><dt class="val">${v}</dt><dd style="font-size:var(${v})">${t}</dd></div>`)
        .join('')}</dl>`,
    ) +
    sec(
      'space',
      'Space and shape',
      `<p>All gaps are steps of <span class="val">--space</span>, which is 8 px.</p><ul class="spc">${[
        ['--space-half', 4],
        ['--space', 8],
        ['--space-2', 16],
        ['--space-3', 24],
        ['--space-4', 32],
        ['--space-6', 48],
      ]
        .map(
          ([v, n]) =>
            `<li><span class="val">${v}</span><i style="width:var(${v})"></i><span class="val">${n} px</span></li>`,
        )
        .join(
          '',
        )}</ul><div class="shp"><div style="border-radius:var(--radius-s)"><span class="val">--radius-s</span></div><div style="border-radius:var(--radius)"><span class="val">--radius</span></div><div style="box-shadow:var(--shadow);border-color:transparent"><span class="val">--shadow</span></div><div style="box-shadow:var(--shadow-up);border-color:transparent"><span class="val">--shadow-up</span></div></div>`,
    ) +
    sec(
      'ctl',
      'Controls',
      `<h3>Buttons</h3><div class="demo"><button class="btn main" type="button">Main action</button><button class="btn" type="button">Other action</button><button class="btn quiet" type="button">Quiet</button><button class="btn bad" type="button">${icon('trash')}Delete</button><button class="btn" type="button" aria-pressed="true">Pressed</button><button class="btn icon" type="button" aria-label="Undo">${icon('undo')}</button></div><div class="demo"><button class="btn main f-hover" type="button">Hover</button><button class="btn main f-focus" type="button">Focus</button><button class="btn main" type="button" disabled>Not available</button></div><p class="small">Smallest target is 44 px. Focus is always a 3 px ring with a gap.</p>
   <h3>Fields</h3><div class="demo grid3"><label>Name<input class="field" id="d1" value="My night light"></label><label>Value with a unit<input class="field num" id="d2" value="4.7 kΩ"></label><div><label for="d3">With an error</label><input class="field num" id="d3" value="4,7 cats" aria-invalid="true" aria-describedby="d3e"><span class="field-err" id="d3e">Type a value from 1 Ω to 10 MΩ, like 470 Ω.</span></div></div>
   <h3>Slider, switch, choice</h3><div class="demo grid3"><div id="dsl"></div><label class="onoff"><input type="checkbox" id="d4" checked><span>Switch</span></label><div id="dvs"></div></div>`,
    ) +
    sec(
      'card',
      'Cards',
      `<div class="demo grid3 cards"><a class="drw" href="#part-led"><span class="drw-p">${partSvg({ type: 'led' }, 'bench', 118)}<span class="drw-s">${partSvg({ type: 'led' }, 'schematic', 84)}</span></span><b>LED</b><span>Part drawer</span><i class="pull"></i></a>${['done', 'now', 'todo', 'soon'].map((s, i) => `<button type="button" class="mod ${s}"><span class="mod-l"><b class="n">${i + 1}</b><span class="mt">Module card</span><span class="ms">${dot(s)}${STATE[s]}</span></span><i class="pull"></i></button>`).join('')}</div>`,
    ) +
    sec(
      'blk',
      'Lesson blocks',
      `<div class="key"><h2>Key idea</h2><p>Voltage = current × resistance.</p></div><div class="block"><div class="block-h"><h3>Challenge</h3><span class="state">Not yet: too much current</span><span class="state ok">${icon('check')}Solved</span></div><div class="block-b"><p class="goal">One goal. The simulator checks it.</p></div></div><div class="careful">${icon('warn')}<div><h2>Careful</h2><p>Only for danger to people. Nothing else uses this yellow with stripes.</p></div></div><div class="msg warn">${icon('warn')}<div>This LED is getting 70 mA. A real one would burn out. Add more resistance.</div></div><p>A glossary word looks like this: ${rich('{resistance|resistance}')}. Click it. See all blocks at work in the <a href="#lesson-ohms-law">Ohm's law lesson</a>.</p>`,
    ) +
    sec(
      'sta',
      'States',
      `<div class="demo grid2"><div><h3>Empty</h3><div class="empty-box">Nothing saved yet. Circuits you save stay in this browser, on this computer.</div></div><div><h3>Loading</h3><div class="load" role="img" aria-label="Loading example"><svg viewBox="0 0 300 120" aria-hidden="true"><path d="M40 90V30H110M190 30H260V90H40"/><rect x="110" y="16" width="80" height="28" rx="8"/></svg><p>Setting out the parts</p></div></div><div><h3>Error</h3><div class="msg err">${icon('x')}<div><b>The circuit did not start.</b> Your values are safe.<br><button class="btn" type="button" style="margin-top:8px" id="rty">Try again</button></div></div></div><div><h3>Saved</h3><div class="msg ok">${icon('check')}<div><b>Saved.</b> Your circuit is in this browser.</div></div></div></div>`,
    ) +
    sec(
      'cir',
      'Circuit states',
      `<p>The same states in both views. Colour never works alone: each state also has a shape, a mark or a number.</p><div class="demo" style="align-items:center"><span id="fl"></span></div><div class="cst" id="cst"></div>`,
    ) +
    sec(
      'prt',
      'Parts and symbols',
      `<p>Each drawing is inline SVG on a 20 px grid. The red rings are the connection points. They sit exactly where grid lines cross, and are the same in both views.</p><ul class="pgrid">${Object.keys(
        PIN,
      )
        .map((t) => {
          const p = { type: t, ...clone(DEFAULTS[t]) }
          const f = (v) => {
            const a = v ? symbol(p) : bench(p)
            return `<svg viewBox="-60 -60 120 130" role="img" aria-label="${PARTNAME[t]}, ${v ? 'symbol' : 'bench view'}" class="${v ? 's' : 'b'}"><path class="gr" d="${[-60, -40, -20, 0, 20, 40, 60].map((x) => `M${x} -60V70M-60 ${x}H60`).join('')}"/>${v ? symWrap(a.u + a.o) : a.u + a.o}${PIN[t].map((q) => `<circle class="cp" cx="${q[0]}" cy="${q[1]}" r="5"/>`).join('')}</svg>`
          }
          return `<li>${f(0)}${f(1)}<b>${PARTNAME[t]}</b></li>`
        })
        .join('')}</ul>`,
    ) +
    `</div>`
  $('.ds-nav').onclick = (e) => {
    const b = e.target.closest('button')
    if (b) $('#ds-' + b.dataset.s).scrollIntoView({ behavior: motion.matches ? 'auto' : 'smooth' })
  }
  $('#dsl').append(valueSlider({ label: 'Resistor', unit: 'Ω', min: 47, max: 1e4, list: E12L(), value: 470, on() {} }))
  $('#dvs').append(viewSwitch('bench', () => {}))
  $('#rty').onclick = () => toast('This is only an example.')
  /* contrast numbers, worked out from the real colours */
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }),
    rgb = (c) => {
      cv.clearRect(0, 0, 1, 1)
      cv.fillStyle = c
      cv.fillRect(0, 0, 1, 1)
      return [...cv.getImageData(0, 0, 1, 1).data]
    },
    lum = (c) => {
      const f = c.slice(0, 3).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]
    },
    con = (a, b) => {
      const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
      return (x + 0.05) / (y + 0.05)
    }
  $$('.th').forEach((t) => {
    const p = el('<i></i>')
    t.append(p)
    const get = (v) => {
        p.style.color = `var(${v})`
        return rgb(getComputedStyle(p).color)
      },
      s = get('--surface')
    $$('.cr', t).forEach((c) => {
      const v = con(get(c.dataset.v), s)
      c.textContent = [
        '--ink',
        '--ink-soft',
        '--line-strong',
        '--accent',
        '--focus',
        '--ok',
        '--warn',
        '--danger',
        '--wire',
        '--volt-low',
        '--volt-high',
        '--probe-a',
        '--probe-b',
      ].includes(c.dataset.v)
        ? v.toFixed(1)
        : ''
    })
    p.remove()
  })
  /* circuit states */
  const L = () => {
    const d = clone(EXAMPLES.led.doc)
    ;['red', 'green', 'black'].forEach((c, i) => (d.wires[i].col = c))
    return d
  }
  const S = [
    [
      'Normal',
      (d) => {
        d.wires[2].broken = true
      },
    ],
    [
      'Hover',
      (d) => {
        d.wires[2].broken = true
      },
      (b) => {
        $('.part[data-id=R1]', b.svg).classList.add('hov')
        $('.wire[data-wire=w2]', b.svg).classList.add('hov')
      },
    ],
    [
      'Selected part',
      (d) => {
        d.wires[2].broken = true
      },
      (b) => {
        b.sel = 'R1'
        b.draw()
      },
    ],
    [
      'Selected wire',
      (d) => {
        d.wires[2].broken = true
      },
      (b) => {
        b.sel = 'w2'
        b.draw()
      },
    ],
    ['Live current', () => {}],
    [
      'Overloaded',
      (d) => {
        d.parts[1].value = 100
      },
    ],
    [
      'Broken connection',
      (d) => {
        d.wires[1].broken = true
      },
    ],
    [
      'Probe attached',
      () => {},
      (b) => {
        b.probes = [{ ch: 'A', at: [280, 100] }]
        b.draw()
      },
    ],
    [
      'Voltage shown',
      () => {},
      (b) => {
        b.showV = true
      },
    ],
  ]
  $('#cst').innerHTML = S.map((s) => `<div class="cs"><b>${s[0]}</b><div></div><div></div></div>`).join('')
  const Bs = []
  S.forEach((s, i) =>
    $$('div', $$('.cs')[i]).forEach((h, j) => {
      const d = L()
      s[1](d)
      const b = new Board(h, d, {
        view: j ? 'schematic' : 'bench',
        box: i === 6 ? [272, 50, 156, 86] : [186, 50, 200, 110],
        label: s[0],
      })
      s[2]?.(b)
      Bs.push(b)
    }),
  )
  const n = 'fm',
    seg = el(
      `<div class="seg" role="radiogroup" aria-label="How current is shown">${[
        ['auto', 'Follow my computer'],
        ['dots', 'Moving dots'],
        ['arrows', 'Arrows and numbers'],
      ]
        .map(
          ([v, t]) =>
            `<label><input type="radio" name="${n}" value="${v}" ${flowMode === v ? 'checked' : ''}>${t}</label>`,
        )
        .join('')}</div>`,
    )
  seg.onchange = (e) => {
    setFlow(e.target.value)
    store.set('flow', e.target.value)
  }
  $('#fl').append(seg)
}
setFlow(store.get('flow', 'auto'))

/* Circuits behind "Try it in the sandbox" on each part page */
const TRY = Object.fromEntries(Object.entries(PARTS).map(([t, p]) => [t, docOf(p.live.doc)])),
  TRYSPEED = Object.fromEntries(Object.entries(PARTS).map(([t, p]) => [t, p.live.speed]))

export {
  bounds,
  homePage,
  partsPage,
  partPage,
  projectsPage,
  projectPage,
  glossaryPage,
  welcomePage,
  systemPage,
  TRY,
  TRYSPEED,
}

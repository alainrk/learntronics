import { $, $$, closePop, store, toast } from './ui.js'
import { lang, tx } from './i18n.js'
import { sharedDefs } from './parts.js'
import { LOGO } from './logo.js'
import { lessonPage, started } from './lesson.js'
import { sandboxPage } from './sandbox.js'
import { progressPage } from './progress.js'
import {
  glossaryPage,
  homePage,
  partPage,
  partsPage,
  projectPage,
  projectsPage,
  systemPage,
  welcomePage,
} from './pages.js'

/* Routes: one plain #name per screen */
$('body').insertAdjacentHTML('afterbegin', sharedDefs())
$('#brand').innerHTML = LOGO
/* The words around the pages are in index.html, in English */
document.documentElement.lang = lang
if (lang !== 'en') {
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (texts.nextNode()) {
    const n = texts.currentNode
    if (n.data.trim()) n.data = tx(n.data.trim())
  }
  $$('[aria-label]').forEach((e) => e.setAttribute('aria-label', tx(e.getAttribute('aria-label'))))
}
/* Language: one flag that opens the list. The page loads again, so every text is made in the new one */
const langBtn = $('#lang'),
  langs = $('#langs')
const openLangs = (open) => {
  langs.hidden = !open
  langBtn.setAttribute('aria-expanded', open)
}
$$('button', langs).forEach((b) => {
  if (b.lang === lang) {
    b.setAttribute('aria-current', 'true')
    langBtn.innerHTML = $('svg', b).outerHTML
    langBtn.title = b.title
    langBtn.setAttribute('aria-label', `${tx('Language')}: ${b.title}`)
  }
  b.onclick = () => {
    openLangs(false)
    langBtn.focus()
    if (b.lang === lang) return
    if (store.set('lang', b.lang)) location.reload()
    else toast(tx('This browser does not let us save, so the language cannot change.'))
  }
})
langBtn.onclick = () => openLangs(langs.hidden)
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.lang')) openLangs(false)
})
$('.lang').addEventListener('focusout', (e) => {
  if (e.relatedTarget && !e.relatedTarget.closest('.lang')) openLangs(false)
})
$('.lang').addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || langs.hidden) return
  openLangs(false)
  langBtn.focus()
})
/* The first address of the site. Progress is saved per address, so people have to bring it over */
if (location.hostname === 'learntronics.alaindichiappari.dev')
  $('.top').insertAdjacentHTML(
    'afterend',
    `<aside class="moved"><p><b>${tx('This site is now called Ohmero.')}</b> ${tx('Your progress does not move by itself. Download it here, then load it at the new address.')}</p><p><a class="btn" href="#progress">${tx('Download my progress')}</a> <a class="btn main" href="https://ohmero.alaindichiappari.dev/#progress">${tx('Go to Ohmero')}</a></p></aside>`,
  )
let leave = null
function route() {
  const h = location.hash.slice(1) || (store.get('seen', 0) || started() ? 'home' : 'welcome'),
    m = h.match(/^([a-z]+)(?:-(.+))?$/) || ['', 'home'],
    V = {
      lesson: lessonPage,
      sandbox: sandboxPage,
      home: homePage,
      parts: partsPage,
      part: partPage,
      projects: projectsPage,
      project: projectPage,
      glossary: glossaryPage,
      welcome: welcomePage,
      progress: progressPage,
      system: systemPage,
    }
  const name = V[m[1]] ? m[1] : 'home',
    main = $('#main')
  closePop()
  leave?.()
  leave = null
  main.innerHTML = ''
  document.body.dataset.page = name
  $$('.nav a').forEach((a) =>
    a.dataset.nav.split(' ').includes(name)
      ? a.setAttribute('aria-current', 'page')
      : a.removeAttribute('aria-current'),
  )
  try {
    leave = V[name](main, m[2]) || null
  } catch (e) {
    console.error(e)
    main.innerHTML = `<div class="wrap"><div class="sheet"><h1>${tx('This page did not open')}</h1><p>${tx('An error stopped this page. Your saved work is safe.')}</p><p><button class="btn main" type="button" id="again">${tx('Try again')}</button> <a class="btn" href="#home">${tx('Go to the course')}</a></p></div></div>`
    $('#again').onclick = route
  }
  const t = $('h1', main)?.textContent
  document.title = t && name !== 'home' ? t + ' | Ohmero' : 'Ohmero'
  scrollTo(0, 0)
  if (route.once) main.focus({ preventScroll: true })
  route.once = true
}
document.querySelector('.skip').onclick = (e) => {
  e.preventDefault()
  $('#main').focus()
}
/* Lamp: light or dark mode */
const root = document.documentElement,
  lamp = $('#lamp'),
  dark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches)
const lampText = () => {
  lamp.setAttribute('aria-pressed', dark())
  lamp.lastElementChild.textContent = dark() ? tx('Light mode') : tx('Dark mode')
  lamp.setAttribute('aria-label', dark() ? tx('Light mode') : tx('Dark mode'))
}
{
  const t = store.get('theme', null)
  if (t) root.dataset.theme = t
}
lamp.onclick = () => {
  root.dataset.theme = dark() ? 'light' : 'dark'
  store.set('theme', root.dataset.theme)
  lampText()
}
lampText()
new MutationObserver(lampText).observe(root, { attributes: true, attributeFilter: ['data-theme'] })
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', lampText)
addEventListener('hashchange', route)
route()

import { $, $$, closePop, store } from './ui.js'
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
    main.innerHTML = `<div class="wrap"><div class="sheet"><h1>This page did not open</h1><p>Something went wrong on our side. Your saved work is safe.</p><p><button class="btn main" type="button" id="again">Try again</button> <a class="btn" href="#home">Go to the course</a></p></div></div>`
    $('#again').onclick = route
  }
  const t = $('h1', main)?.textContent
  document.title = t && name !== 'home' ? t + ' | Learntronics' : 'Learntronics'
  scrollTo(0, 0)
  if (route.once) main.focus({ preventScroll: true })
  route.once = true
}
document.querySelector('.skip').onclick = (e) => {
  e.preventDefault()
  $('#main').focus()
}
/* Lamp: daylight desk or evening desk */
const root = document.documentElement,
  lamp = $('#lamp'),
  dark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches)
const lampText = () => {
  lamp.setAttribute('aria-pressed', dark())
  lamp.lastElementChild.textContent = dark() ? 'Daylight desk' : 'Evening desk'
  lamp.setAttribute('aria-label', dark() ? 'Switch to the daylight desk' : 'Switch to the evening desk')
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

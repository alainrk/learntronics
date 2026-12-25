import './styles/tokens.css'
import './styles/app.css'
import './styles/pages.css'
import { loadLang } from './i18n.js'

await loadLang()
await import('./app.js')

import { txAll } from './i18n.js'
import { fmt } from './sim.js'

/* Part drawings. Every part sits on a 20 px grid with its centre at 0,0.
   PIN gives the connection points, always on grid crossings, and the same for both views.
   bench(p) and symbol(p) return {u,o}: u goes under the moving dots (legs), o goes over them (body). */
const PIN = {
  battery: [
    [-40, 0],
    [40, 0],
  ],
  resistor: [
    [-40, 0],
    [40, 0],
  ],
  led: [
    [-40, 0],
    [40, 0],
  ],
  diode: [
    [-40, 0],
    [40, 0],
  ],
  cap: [
    [-40, 0],
    [40, 0],
  ],
  ecap: [
    [-40, 0],
    [40, 0],
  ],
  inductor: [
    [-40, 0],
    [40, 0],
  ],
  button: [
    [-40, 0],
    [40, 0],
  ],
  switch: [
    [-40, 0],
    [40, 0],
  ],
  ldr: [
    [-40, 0],
    [40, 0],
  ],
  source: [
    [-40, 0],
    [40, 0],
  ],
  pot: [
    [-40, 0],
    [40, 0],
    [0, 40],
  ],
  npn: [
    [-40, 0],
    [20, -40],
    [20, 40],
  ],
  mosfet: [
    [-40, 0],
    [20, -40],
    [20, 40],
  ],
  opamp: [
    [-40, -20],
    [-40, 20],
    [40, 0],
    [0, -40],
    [0, 40],
  ],
  pnp: [
    [-40, 0],
    [20, 40],
    [20, -40],
  ],
  zener: [
    [-40, 0],
    [40, 0],
  ],
  gate: [
    [-40, -20],
    [-40, 20],
    [40, 0],
    [0, -40],
    [0, 40],
  ],
  timer: [
    [-40, 20],
    [-40, -20],
    [-40, 0],
    [40, 0],
    [0, -40],
    [0, 40],
  ],
  dff: [
    [-40, -20],
    [-40, 20],
    [40, -20],
    [40, 20],
    [0, -40],
    [0, 40],
  ],
  pin: [
    [-40, 0],
    [40, 0],
  ],
  ground: [[0, 0]],
}
const PINNAME = txAll({
  battery: ['+', '−'],
  led: ['anode (long leg)', 'cathode (short leg)'],
  diode: ['anode', 'cathode (stripe)'],
  ecap: ['+ (long leg)', '− (stripe)'],
  pot: ['one end', 'other end', 'wiper'],
  npn: ['base', 'collector', 'emitter'],
  mosfet: ['gate', 'drain', 'source'],
  opamp: ['input −', 'input +', 'output', 'supply +', 'supply −'],
  pnp: ['base', 'collector', 'emitter'],
  zener: ['anode', 'cathode (stripe)'],
  gate: ['input A', 'input B', 'output', 'supply +', 'supply −'],
  timer: ['trigger', 'threshold', 'discharge', 'output', 'supply +', 'supply −'],
  dff: ['data', 'clock', 'output Q', 'output not Q', 'supply +', 'supply −'],
  pin: ['pin', 'GND'],
  source: ['signal', 'return'],
  ground: ['ground'],
})
/* Box used for selecting and hit testing: x,y,w,h */
const BOX = {
  battery: [-44, -20, 88, 84],
  led: [-40, -52, 80, 64],
  pot: [-40, -34, 80, 74],
  npn: [-40, -40, 64, 80],
  mosfet: [-40, -40, 64, 80],
  opamp: [-44, -44, 88, 88],
  gate: [-44, -44, 88, 88],
  timer: [-44, -44, 88, 88],
  dff: [-44, -44, 88, 88],
  pnp: [-40, -40, 64, 80],
  pin: [-40, -28, 80, 56],
  ground: [-20, -10, 40, 46],
  ecap: [-40, -28, 80, 56],
  source: [-40, -30, 80, 60],
  ldr: [-40, -26, 80, 52],
}
const boxOf = (t) => BOX[t] || [-40, -22, 80, 44]
/* How far the bare leg reaches from each pin, so dots can run on it */
const LEAD = {
  battery: 0,
  resistor: 16,
  led: 26,
  diode: 20,
  cap: 28,
  ecap: 16,
  inductor: 16,
  button: 16,
  switch: 16,
  ldr: 18,
  zener: 24,
  pin: 10,
  source: 12,
}
const LEADSYM = {
  battery: 32,
  resistor: 20,
  led: 28,
  diode: 28,
  cap: 34,
  ecap: 34,
  inductor: 20,
  button: 22,
  switch: 22,
  ldr: 20,
  source: 20,
  zener: 28,
  pin: 14,
}

const LEDC = {
  red: ['#e23b2e', '#ff9a8c', '#ff5a44'],
  yellow: ['#e0a516', '#ffe28a', '#ffd23a'],
  green: ['#2f9e4f', '#a6f0b8', '#57e07d'],
  blue: ['#2c62d6', '#a9c6ff', '#5c93ff'],
  white: ['#cfd6da', '#ffffff', '#fff6d8'],
}
const BAND = [
  '#1d1a18',
  '#7a4322',
  '#c62f25',
  '#e2762b',
  '#ecc52f',
  '#3d8f4b',
  '#2d5fb8',
  '#7d4aa8',
  '#8b8d8e',
  '#f7f5ee',
]
const BANDNAME = txAll(['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'])
/* 4700 -> [4,7,2] : two digits and how many zeros */
function bands(v) {
  if (!(v > 0)) return [0, 0, 0]
  let e = Math.floor(Math.log10(v)) - 1,
    m = Math.round(v / 10 ** e)
  if (m > 99) {
    m /= 10
    e++
  }
  return [Math.floor(m / 10), Math.round(m % 10), e]
}
const bandCol = (e) => (e === -1 ? '#c9a03c' : e === -2 ? '#b9bfc2' : BAND[e] || BAND[0])

const leg = (d, c = '#b4babd') =>
  `<path d="${d}" fill="none" stroke="#6d7376" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
const shade = (x, y, rx, ry = 5) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#0b1c18" opacity=".28"/>`

/* A chip with eight legs. `wires` are thin wires from the grid to the legs. */
const chip = (wires, name) => {
  const w = (d) =>
    `<path d="${d}" fill="none" stroke="#1e2d28" stroke-width="5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c9b178" stroke-width="3" stroke-linecap="round"/>`
  return {
    u: wires.map(w).join(''),
    o: `${shade(3, 34, 20, 4)}${[-26, -9, 9, 26].map((y) => `<rect x="-26" y="${y - 3}" width="9" height="6" rx="1" fill="#c3c9cb"/><rect x="17" y="${y - 3}" width="9" height="6" rx="1" fill="#c3c9cb"/>`).join('')}<rect x="-19" y="-33" width="38" height="66" rx="3" fill="#26292a"/><path d="M-6 -33A6 6 0 0 0 6 -33Z" fill="#565d5f"/><circle cx="-12" cy="-25" r="2.5" fill="#7c8587"/><rect x="-16" y="-31" width="3" height="62" fill="#fff" opacity=".14"/><text transform="translate(4 0) rotate(-90)" text-anchor="middle" font-family="var(--font-value)" font-weight="700" font-size="11" fill="#e9eeee">${name}</text>`,
  }
}
const pinName = (p) => (p.n == null ? 'PIN' : p.n > 13 ? 'A' + (p.n - 14) : 'D' + p.n)

function bench(p) {
  const L = LEAD[p.type],
    two = L ? leg(`M-40 0H${-40 + L}M${40 - L} 0H40`) : ''
  switch (p.type) {
    case 'battery': {
      const on = p.on !== false
      return {
        u: '',
        o: `${shade(4, 58, 40, 6)}
      <path d="M-40 0C-40 -16 -30 -18 -16 -12" fill="none" stroke="#7c1f17" stroke-width="7" stroke-linecap="round"/><path d="M-40 0C-40 -16 -30 -18 -16 -12" fill="none" stroke="#d8443a" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M40 0C40 -16 30 -18 16 -12" fill="none" stroke="#0f1110" stroke-width="7" stroke-linecap="round"/><path d="M40 0C40 -16 30 -18 16 -12" fill="none" stroke="#454a48" stroke-width="4.5" stroke-linecap="round"/>
      <rect x="-36" y="0" width="72" height="58" rx="5" fill="#2c3b46"/><rect x="-36" y="0" width="72" height="22" rx="5" fill="#d99a3a"/><rect x="-36" y="17" width="72" height="5" fill="#a96f1f"/>
      <rect x="-33" y="2" width="5" height="54" rx="2.5" fill="#fff" opacity=".22"/><rect x="26" y="0" width="10" height="58" rx="5" fill="#000" opacity=".22"/>
      <rect x="-26" y="-14" width="52" height="15" rx="4" fill="#1f2322"/><circle cx="-15" cy="-6" r="4.5" fill="#cfd4d6"/><path d="M11 -9.5l4 -2 4 2v5l-4 2-4 -2z" fill="#cfd4d6"/>
      <text x="0" y="45" text-anchor="middle" font-family="var(--font-title)" font-weight="700" font-size="21" fill="#fff">${fmt(p.value ?? 9, 'V')}</text>
      <text x="-22" y="15" text-anchor="middle" font-family="var(--font-title)" font-weight="700" font-size="17" fill="#241503">+</text><text x="19" y="15" text-anchor="middle" font-family="var(--font-title)" font-weight="700" font-size="17" fill="#241503">−</text>`,
      }
    }
    case 'resistor': {
      const [a, b, e] = bands(p.value)
      return {
        u: two,
        o: `${shade(2, 11, 26, 4)}
      <path d="M-27 -7C-27 -12 -16 -12 -13 -8H13C16 -12 27 -12 27 -7V7C27 12 16 12 13 8H-13C-16 12 -27 12 -27 7Z" fill="#dcb987"/>
      <path d="M-27 3V7C-27 12 -16 12 -13 8H13C16 12 27 12 27 7V3C20 6 -20 6 -27 3Z" fill="#a97f4a" opacity=".65"/>
      <path d="M-22 -10v20h5v-20zM19 -10.5v21h4v-21z" fill="none"/><rect x="-22" y="-10.3" width="5.5" height="20.6" fill="${bandCol(a)}"/><rect x="-10" y="-8" width="5" height="16" fill="${bandCol(b)}"/><rect x="0" y="-8" width="5" height="16" fill="${bandCol(e)}"/><rect x="17.5" y="-10.3" width="5" height="20.6" fill="#c9a03c"/>
      <path d="M-24 -7C-20 -9 -16 -7 -12 -5H12C16 -7 20 -9 24 -7" fill="none" stroke="#fff" stroke-width="2" opacity=".45" stroke-linecap="round"/>`,
      }
    }
    case 'ldr':
      return {
        u: two,
        o: `${shade(2, 20, 20, 5)}<circle r="22" fill="#e8dfc9"/><circle r="22" fill="none" stroke="#a59879" stroke-width="2"/><path d="M-13 -12H11a4 4 0 0 1 0 8H-10a4 4 0 0 0 0 8H10a4 4 0 0 1 0 8H-13" fill="none" stroke="#c2452f" stroke-width="3" stroke-linecap="round"/><path d="M-16 -9A18 18 0 0 1 -4 -18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
      }
    case 'led': {
      const c = LEDC[p.color] || LEDC.red
      return {
        u: leg('M-40 0H-14L-6 -10') + leg('M40 0H16L6 -10'),
        o: `
      <circle class="glow" cx="0" cy="-30" r="62" fill="url(#g-${p.color || 'red'})" opacity="0"/>
      <path d="M-15 -14V-31A15 15 0 0 1 15 -31V-14Z" fill="${c[0]}"/><path d="M5 -45A15 15 0 0 1 15 -31V-14H7Z" fill="#000" opacity=".18"/>
      <path class="core" d="M-15 -14V-31A15 15 0 0 1 15 -31V-14Z" fill="${c[1]}" opacity="0"/>
      <path d="M-5 -14V-24L2 -28V-14M6 -14V-26L3 -28" fill="none" stroke="#000" opacity=".3" stroke-width="2"/>
      <rect x="-18" y="-16" width="36" height="7" rx="2" fill="${c[0]}"/><rect x="-18" y="-12" width="36" height="3" rx="1.5" fill="#000" opacity=".22"/>
      <path d="M-10 -20V-31A10 10 0 0 1 -4 -40" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`,
      }
    }
    case 'diode':
      return {
        u: two,
        o: `${shade(2, 10, 20, 4)}<rect x="-21" y="-9" width="42" height="18" rx="3" fill="#26292a"/><rect x="9" y="-9" width="7" height="18" fill="#d5dadb"/><rect x="-21" y="3" width="42" height="6" rx="3" fill="#000" opacity=".35"/><path d="M-17 -5H4" stroke="#fff" opacity=".35" stroke-width="2" stroke-linecap="round"/>`,
      }
    case 'cap':
      return {
        u: leg('M-40 0H-12L-8 -8') + leg('M40 0H12L8 -8'),
        o: `<ellipse cx="0" cy="-10" rx="19" ry="16" fill="#d68a35"/><path d="M-17 -4A19 16 0 0 0 17 -4C10 2 -10 2 -17 -4Z" fill="#8f5313" opacity=".6"/><path d="M-12 -17A15 12 0 0 1 -2 -22" stroke="#ffe0b0" stroke-width="3" stroke-linecap="round" fill="none"/><text y="-5" text-anchor="middle" font-family="var(--font-value)" font-weight="700" font-size="11" fill="#2a1502">${capCode(p.value)}</text>`,
      }
    case 'ecap':
      return {
        u: two,
        o: `${shade(3, 19, 27, 5)}<rect x="-26" y="-17" width="52" height="34" rx="4" fill="#23406b"/><rect x="11" y="-17" width="11" height="34" fill="#c4d0de"/><path d="M14 -9h5M14 0h5M14 9h5" stroke="#23406b" stroke-width="2.5"/><rect x="-26" y="-17" width="5" height="34" rx="2" fill="#a9b0b4"/><rect x="-26" y="6" width="52" height="11" rx="4" fill="#000" opacity=".25"/><path d="M-17 -11H6" stroke="#fff" opacity=".45" stroke-width="3" stroke-linecap="round"/><text x="-5" y="5" text-anchor="middle" font-family="var(--font-value)" font-weight="700" font-size="11" fill="#fff">${fmt(p.value ?? 1e-5, 'F').replace(/ (.)F/, '$1')}</text>`,
      }
    case 'inductor':
      return {
        u: two,
        o: `${shade(2, 15, 26, 4)}<rect x="-27" y="-9" width="54" height="18" rx="4" fill="#3b3f41"/>${[-19, -11, -3, 5, 13].map((x) => `<path d="M${x} 11C${x - 3} 4 ${x + 2} -6 ${x + 5} -12" stroke="#7d3f14" stroke-width="7.5" stroke-linecap="round" fill="none"/><path d="M${x} 11C${x - 3} 4 ${x + 2} -6 ${x + 5} -12" stroke="#d07b3b" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M${x + 2} -2L${x + 4} -9" stroke="#ffd2a4" stroke-width="2" stroke-linecap="round"/>`).join('')}`,
      }
    case 'button':
      return {
        u: two,
        o: `${shade(2, 20, 24, 5)}<rect x="-24" y="-20" width="48" height="40" rx="5" fill="#3a3f41"/><rect x="-20" y="-17" width="40" height="33" rx="3" fill="#b9bfc1"/><circle r="13" cy="0" fill="#7b2a20"/><circle r="${p.on ? 11 : 12}" cy="${p.on ? 0 : -3}" fill="#d8483b"/><path d="M-7 ${p.on ? -3 : -7}A9 9 0 0 1 1 ${p.on ? -8 : -12}" stroke="#fff" opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
      }
    case 'switch':
      return {
        u: two,
        o: `${shade(2, 17, 26, 5)}<rect x="-27" y="-15" width="54" height="30" rx="4" fill="#8e9698"/><rect x="-27" y="7" width="54" height="8" rx="4" fill="#000" opacity=".25"/><rect x="-20" y="-8" width="40" height="15" rx="2" fill="#1e2122"/><g class="knob" transform="translate(${p.on ? 9 : -9} 0)"><rect x="-9" y="-12" width="18" height="20" rx="2" fill="#f3efe4"/><path d="M-3.5 -8V4M0 -8V4M3.5 -8V4" stroke="#8b8672" stroke-width="1.5"/></g>`,
      }
    case 'pot': {
      const a = -135 + 270 * (p.pos ?? 0.5)
      return {
        u: leg('M-40 0H-18') + leg('M40 0H18') + leg('M0 40V14'),
        o: `${shade(3, 25, 27, 6)}<circle r="27" cy="-4" fill="#2d5f9c"/><circle r="27" cy="-4" fill="none" stroke="#1b3d68" stroke-width="2"/><circle r="20" cy="-4" fill="#e9e4d6"/><circle r="20" cy="-4" fill="none" stroke="#a9a18a" stroke-width="2"/><g class="dial" transform="rotate(${a} 0 -4)"><path d="M0 -5V-21" stroke="#c2352a" stroke-width="4" stroke-linecap="round"/></g><path d="M-14 -11A16 16 0 0 1 -4 -20" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      }
    }
    case 'npn':
    case 'pnp':
      return {
        u: leg('M-40 0H-8') + leg('M20 -40V-20L4 -9') + leg('M20 40V20L4 9'),
        o: `${shade(2, 20, 18, 5)}<path d="M-14 -17H10A19 19 0 0 1 10 17H-14Z" fill="#26292a"/><path d="M-14 -17H-7V17H-14Z" fill="#454b4d"/><path d="M-14 9H20A19 19 0 0 1 10 17H-14Z" fill="#000" opacity=".35"/><text x="6" y="4" text-anchor="middle" font-family="var(--font-value)" font-weight="700" font-size="9.5" fill="#e9eeee">${p.type === 'pnp' ? 3906 : 3904}</text>`,
      }
    case 'mosfet':
      return {
        u: leg('M-40 0H-12') + leg('M20 -40V-26L4 -9') + leg('M20 40V26L4 9'),
        o: `${shade(6, 25, 22, 5)}<rect x="8" y="-20" width="20" height="40" rx="2" fill="#a9b1b4"/><circle cx="20" r="4.5" fill="#5b6568"/><rect x="-16" y="-20" width="27" height="40" rx="2" fill="#26292a"/><rect x="-16" y="10" width="27" height="10" rx="2" fill="#000" opacity=".4"/><path d="M-12 -16H6" stroke="#fff" opacity=".3" stroke-width="2"/><text transform="translate(1 0) rotate(-90)" text-anchor="middle" font-family="var(--font-value)" font-weight="700" font-size="9" fill="#e9eeee">N-FET</text>`,
      }
    case 'opamp':
      return chip(
        [
          'M-40 -20C-34 -16 -32 -9 -24 -9',
          'M-40 20C-34 16 -32 9 -24 9',
          'M40 0C34 2 32 9 24 9',
          'M0 -40C22 -40 34 -26 24 -9',
          'M0 40C-22 42 -34 34 -24 26',
        ],
        'TL071',
      )
    case 'gate':
      return chip(
        [
          'M-40 -20C-34 -18 -32 -9 -24 -9',
          'M-40 20C-34 16 -32 9 -24 9',
          'M40 0C34 2 32 9 24 9',
          'M0 -40C22 -40 34 -38 24 -26',
          'M0 40C-22 42 -34 34 -24 26',
        ],
        (p.kind || 'and').toUpperCase(),
      )
    case 'timer':
      return chip(
        [
          'M-40 20C-34 16 -32 9 -24 9',
          'M-40 -20C-34 -20 -32 -26 -24 -26',
          'M-40 0C-34 0 -32 -9 -24 -9',
          'M40 0C34 2 32 9 24 9',
          'M0 -40C22 -40 34 -38 24 -26',
          'M0 40C-22 42 -34 34 -24 26',
        ],
        '555',
      )
    case 'dff':
      return chip(
        [
          'M-40 -20C-34 -18 -32 -9 -24 -9',
          'M-40 20C-34 16 -32 9 -24 9',
          'M40 -20C34 -18 32 -9 24 -9',
          'M40 20C34 16 32 9 24 9',
          'M0 -40C22 -40 34 -38 24 -26',
          'M0 40C-22 42 -34 34 -24 26',
        ],
        'D-FF',
      )
    case 'zener':
      return {
        u: two,
        o: `${shade(2, 10, 18, 4)}<rect x="-17" y="-8" width="34" height="16" rx="6" fill="#d9713a"/><rect x="7" y="-8" width="6" height="16" fill="#1d1a18"/><path d="M-12 -4H3" stroke="#fff" opacity=".6" stroke-width="2.5" stroke-linecap="round"/>`,
      }
    case 'pin':
      return {
        u: two,
        o: `${shade(3, 25, 30, 5)}<rect x="-32" y="-24" width="64" height="48" rx="4" fill="#12626b"/><rect x="-32" y="14" width="64" height="10" rx="4" fill="#000" opacity=".2"/><rect x="-30" y="-6" width="12" height="12" rx="1" fill="#1d1f20"/><rect x="18" y="-6" width="12" height="12" rx="1" fill="#1d1f20"/><circle cx="-24" r="2.5" fill="#d9b64a"/><circle cx="24" r="2.5" fill="#d9b64a"/><text x="0" y="-10" text-anchor="middle" font-family="var(--font-value)" font-weight="700" font-size="14" fill="#fff">${pinName(p)}</text><text x="12" y="17" text-anchor="middle" font-family="var(--font-value)" font-weight="700" font-size="11" fill="#fff">GND</text>`,
      }
    case 'source':
      return {
        u: two,
        o: `${shade(3, 28, 30, 5)}<rect x="-32" y="-28" width="64" height="56" rx="6" fill="#d9d2bd"/><rect x="-32" y="16" width="64" height="12" rx="6" fill="#000" opacity=".16"/><rect x="-25" y="-21" width="50" height="26" rx="3" fill="#12302b"/><path d="${p.shape === 'square' ? 'M-20 -2V-14H-10V-2H0V-14H10V-2H20V-14' : p.shape === 'triangle' ? 'M-20 -8L-15 -15L-5 -1L5 -15L15 -1L20 -8' : 'M-20 -8C-16 -18 -12 -18 -8 -8S0 2 4 -8S12 -18 16 -8L20 -3'}" stroke="#8be0b4" stroke-width="2.5" fill="none" stroke-linejoin="round"/><circle cx="-17" cy="15" r="5.5" fill="#c93a2e"/><circle cx="17" cy="15" r="5.5" fill="#2b2e2d"/><circle cx="0" cy="15" r="5" fill="#8e9698"/><path d="M0 15V11" stroke="#fff" stroke-width="2"/>`,
      }
    case 'ground':
      return {
        u: '',
        o: `<path d="M0 0V8" stroke="#6d7376" stroke-width="5" stroke-linecap="round"/><path d="M-7 6L-5 20H5L7 6L3 9L0 6L-3 9Z" fill="#aab1b4"/><rect x="-7" y="17" width="14" height="19" rx="4" fill="#2b2e2d"/><path d="M-3.5 21V32" stroke="#fff" opacity=".35" stroke-width="2" stroke-linecap="round"/>`,
      }
  }
  return { u: '', o: '' }
}
function capCode(v = 1e-7) {
  const pf = Math.round(v * 1e12)
  if (pf < 100) return pf
  const e = Math.floor(Math.log10(pf)) - 1
  return Math.round(pf / 10 ** e) + '' + e
}

/* Schematic symbols. Colour comes from currentColor so states and themes just work. */
function symbol(p) {
  const s = (d, x = '') => `<path d="${d}" ${x}/>`,
    L = LEADSYM[p.type],
    two = L ? s(`M-40 0H${-40 + L}M${40 - L} 0H40`) : ''
  const plus = (x, y) => s(`M${x - 4} ${y}h8M${x} ${y - 4}v8`, 'stroke-width="2"')
  switch (p.type) {
    case 'battery':
      return {
        u: two,
        o:
          `<rect x="-8" y="-24" width="16" height="48" fill="var(--sheet)" stroke="none"/>` +
          s('M-8 -20V20') +
          s('M-2.7 -9V9', 'stroke-width="5"') +
          s('M2.7 -20V20') +
          s('M8 -9V9', 'stroke-width="5"') +
          plus(-20, -14),
      }
    case 'resistor':
      return { u: two, o: s('M-20 0L-16.7 -9L-10 9L-3.3 -9L3.3 9L10 -9L16.7 9L20 0') }
    case 'ldr':
      return {
        u: two,
        o:
          `<circle r="22" fill="var(--sheet)"/>` +
          s('M-20 0L-15 -8L-9 8L-3 -8L3 8L9 -8L15 8L20 0') +
          s('M-26 -34L-15 -23M-22 -23.5H-15V-30M-12 -38L-1 -27M-8 -27.5H-1V-34', 'stroke-width="2"'),
      }
    case 'led':
    case 'diode':
      return {
        u: two,
        o:
          (p.type === 'led'
            ? `<circle class="glow" r="46" fill="url(#g-${p.color || 'red'})" stroke="none" opacity="0"/>`
            : '') +
          `<path class="tri" d="M-12 -13L12 0L-12 13Z" fill="var(--sheet)"/>` +
          (p.type === 'led'
            ? `<path class="core" d="M-12 -13L12 0L-12 13Z" fill="${(LEDC[p.color] || LEDC.red)[2]}" stroke="none" opacity="0"/>`
            : '') +
          s('M-12 -13L12 0L-12 13Z') +
          s('M12 -14V14') +
          (p.type === 'led'
            ? s('M2 -16L10 -27M10.5 -20V-27.5H4M12 -12L20 -23M20.5 -16V-23.5H14', 'stroke-width="2"')
            : ''),
      }
    case 'zener':
      return {
        u: two,
        o:
          `<path class="tri" d="M-12 -13L12 0L-12 13Z" fill="var(--sheet)"/>` +
          s('M-12 -13L12 0L-12 13Z') +
          s('M6 -17L12 -13V13L18 17'),
      }
    case 'pin':
      return {
        u: two,
        o:
          `<rect x="-26" y="-18" width="52" height="36" rx="4" fill="var(--sheet)"/>` +
          `<text y="-1" text-anchor="middle" font-family="var(--font-value)" font-weight="700" font-size="14" fill="currentColor" stroke="none">${pinName(p)}</text><text x="8" y="14" text-anchor="middle" font-family="var(--font-value)" font-size="11" fill="currentColor" stroke="none">GND</text>`,
      }
    case 'timer':
    case 'dff': {
      const t = (x, y, z, a = 'middle') =>
        `<text x="${x}" y="${y}" text-anchor="${a}" font-family="var(--font-value)" font-size="10" fill="currentColor" stroke="none">${z}</text>`
      return p.type === 'timer'
        ? {
            u: s('M-40 -20H-30M-40 0H-30M-40 20H-30M30 0H40M0 -40V-32M0 32V40'),
            o:
              `<rect x="-30" y="-32" width="60" height="64" fill="var(--sheet)"/>` +
              t(-27, -17, 'THR', 'start') +
              t(-27, 3, 'DIS', 'start') +
              t(-27, 23, 'TRG', 'start') +
              t(27, 3, 'OUT', 'end') +
              t(8, -20, '555'),
          }
        : {
            u: s('M-40 -20H-30M-40 20H-30M30 -20H40M30 20H40M0 -40V-32M0 32V40'),
            o:
              `<rect x="-30" y="-32" width="60" height="64" fill="var(--sheet)"/>` +
              s('M-30 14L-20 20L-30 26', 'stroke-width="2"') +
              t(-22, -16, 'D') +
              t(22, -16, 'Q') +
              t(22, 24, 'Q') +
              s('M18 13H26', 'stroke-width="1.6"'),
          }
    }
    case 'gate': {
      const k = p.kind || 'and',
        not = k[0] === 'n',
        curved = k !== 'and' && k !== 'nand',
        body = curved
          ? 'M-22 -26C-12 -10 -12 10 -22 26C4 26 18 14 24 0C18 -14 4 -26 -22 -26Z'
          : 'M-22 -26H-2A26 26 0 0 1 -2 26H-22Z'
      return {
        u: s(`M-40 -20H${curved ? -20 : -22}M-40 20H${curved ? -20 : -22}M${not ? 32 : 24} 0H40M0 -40V-26M0 40V26`),
        o:
          `<path d="${body}" fill="var(--sheet)"/>` +
          (k === 'xor' ? s('M-28 -26C-18 -10 -18 10 -28 26') : '') +
          (not ? `<circle cx="28" r="4" fill="var(--sheet)"/>` : ''),
      }
    }
    case 'cap':
      return { u: two, o: s('M-6 -17V17M6 -17V17') }
    case 'ecap':
      return { u: two, o: s('M-6 -17V17') + s('M12 -17C4 -8 4 8 12 17') + plus(-17, -11) }
    case 'inductor':
      return { u: two, o: s('M-20 0A5 6 0 0 1 -10 0A5 6 0 0 1 0 0A5 6 0 0 1 10 0A5 6 0 0 1 20 0') }
    case 'button':
      return {
        u: two,
        o:
          `<circle cx="-16" r="3" fill="var(--sheet)"/><circle cx="16" r="3" fill="var(--sheet)"/>` +
          s(p.on ? 'M-18 -4H18M0 -4V-18M-7 -18H7' : 'M-18 -11H18M0 -11V-24M-7 -24H7'),
      }
    case 'switch':
      return {
        u: two,
        o:
          s(p.on ? 'M-14 -2L14 -2' : 'M-14 -2L12 -17') +
          `<circle cx="-16" r="3" fill="var(--sheet)"/><circle cx="16" r="3" fill="var(--sheet)"/>`,
      }
    case 'pot':
      return {
        u: s('M-40 0H-20M20 0H40M0 40V22'),
        o: s('M-20 0L-16.7 -9L-10 9L-3.3 -9L3.3 9L10 -9L16.7 9L20 0') + s('M0 24V13M-5 19L0 12L5 19'),
      }
    case 'npn':
      return {
        u: s('M-40 0H-8M20 -40V-20M20 40V20'),
        o:
          `<circle cx="4" r="24" fill="none" stroke-width="1.8"/>` +
          s('M-8 -14V14', 'stroke-width="4"') +
          s('M-8 -6L20 -20M-8 6L20 20') +
          `<path d="M17 18.5L6.5 17.5L10.5 9.5Z" fill="currentColor" stroke-width="1"/>`,
      }
    case 'pnp':
      return {
        u: s('M-40 0H-8M20 -40V-20M20 40V20'),
        o:
          `<circle cx="4" r="24" fill="none" stroke-width="1.8"/>` +
          s('M-8 -14V14', 'stroke-width="4"') +
          s('M-8 -6L20 -20M-8 6L20 20') +
          `<path d="M-6 -7L1.5 -16L5.5 -8Z" fill="currentColor" stroke-width="1"/>`,
      }
    case 'mosfet':
      return {
        u: s('M-40 0H-14M20 -40V-14M20 40V14'),
        o:
          s('M-12 -14V14') +
          s('M-5 -19V-9M-5 -5V5M-5 9V19', 'stroke-width="3.5"') +
          s('M-5 -14H20M-5 14H20M-5 0H20V14') +
          `<path d="M-4 0L6 -5V5Z" fill="currentColor" stroke="none"/>`,
      }
    case 'opamp':
      return {
        u: s('M-40 -20H-26M-40 20H-26M30 0H40M0 -40V-18M0 40V18'),
        o:
          `<path d="M-26 -34L32 0L-26 34Z" fill="var(--sheet)"/>` +
          s('M-20 -18H-11', 'stroke-width="2.2"') +
          s('M-20 16H-11M-15.5 11.5V20.5', 'stroke-width="2.2"'),
      }
    case 'source':
      return {
        u: two,
        o:
          `<circle r="20" fill="var(--sheet)"/>` +
          s(
            p.shape === 'square'
              ? 'M-11 0V-8H0V8H11V0'
              : p.shape === 'triangle'
                ? 'M-12 0L-6 -9L6 9L12 0'
                : 'M-12 0C-8 -13 -4 -13 0 0S8 13 12 0',
            'stroke-width="2.2"',
          ) +
          plus(-28, -12),
      }
    case 'ground':
      return { u: s('M0 0V12'), o: s('M-14 12H14M-9 19H9M-4 26H4') }
  }
  return { u: '', o: '' }
}
const symWrap = (x) =>
  `<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${x}</g>`
/* One part on its own, for drawers, lists and pages */
function partSvg(p, view, size = 120, extra = '') {
  p = { ...DEFAULTS[p.type], ...p }
  const a = view === 'bench' ? bench(p) : symbol(p),
    b = boxOf(p.type),
    cy =
      p.type === 'battery' && view === 'bench'
        ? 22
        : p.type === 'led' && view === 'bench'
          ? -18
          : p.type === 'ground'
            ? 14
            : 0
  const lit = p.lit ? ' style="--lit:1"' : ''
  return `<svg class="part-svg${p.lit ? ' lit' : ''}" viewBox="-50 ${cy - 45} 100 90" width="${size}" height="${size * 0.9}" aria-hidden="true"${lit} ${extra}>${view === 'bench' ? a.u + a.o : symWrap(a.u + a.o)}</svg>`
}
const DEFAULTS = {
  battery: { value: 9 },
  resistor: { value: 470 },
  led: { color: 'red' },
  diode: {},
  cap: { value: 1e-7 },
  ecap: { value: 1e-5 },
  inductor: { value: 0.01 },
  button: { on: false },
  switch: { on: false },
  pot: { value: 1e4, pos: 0.5 },
  npn: {},
  mosfet: {},
  opamp: {},
  source: { amp: 2, freq: 2, shape: 'sine' },
  ground: {},
  ldr: { value: 1e4 },
  pnp: {},
  zener: { value: 5.1 },
  gate: { kind: 'and' },
  timer: {},
  dff: {},
  pin: { value: 5 },
}
const PARTNAME = txAll({
  battery: 'Battery',
  resistor: 'Resistor',
  led: 'LED',
  diode: 'Diode',
  cap: 'Ceramic capacitor',
  ecap: 'Electrolytic capacitor',
  inductor: 'Inductor',
  button: 'Push button',
  switch: 'Slide switch',
  pot: 'Potentiometer',
  npn: 'NPN transistor',
  mosfet: 'MOSFET',
  opamp: 'Op amp chip',
  source: 'Signal source',
  ground: 'Ground',
  ldr: 'Light sensor (LDR)',
  pnp: 'PNP transistor',
  zener: 'Zener diode',
  gate: 'Logic gate',
  timer: '555 timer',
  dff: 'Flip-flop',
  pin: 'Microcontroller pin',
})

/* Gradients shared by every drawing on the page */
function sharedDefs() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(LEDC)
    .map(
      ([k, c]) =>
        `<radialGradient id="g-${k}"><stop offset="0" stop-color="${c[1]}" stop-opacity=".95"/><stop offset=".35" stop-color="${c[2]}" stop-opacity=".55"/><stop offset="1" stop-color="${c[2]}" stop-opacity="0"/></radialGradient>`,
    )
    .join('')}
  <symbol id="i-arrow" viewBox="0 0 20 20"><path d="M4 10h11M10.5 5l5 5-5 5"/></symbol><symbol id="i-back" viewBox="0 0 20 20"><path d="M16 10H5M9.5 5l-5 5 5 5"/></symbol>
  <symbol id="i-check" viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9"/></symbol><symbol id="i-x" viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></symbol>
  <symbol id="i-search" viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="5"/><path d="M12.5 12.5L17 17"/></symbol>
  <symbol id="i-warn" viewBox="0 0 20 20"><path d="M10 3L18 17H2Z"/><path d="M10 8v4M10 14.5v.1"/></symbol>
  <symbol id="i-play" viewBox="0 0 20 20"><path d="M6 4l10 6-10 6z" fill="currentColor"/></symbol><symbol id="i-pause" viewBox="0 0 20 20"><path d="M7 4v12M13 4v12" stroke-width="3.5"/></symbol>
  <symbol id="i-select" viewBox="0 0 20 20"><path d="M5 3l10 7-5 1-2.5 5z"/></symbol><symbol id="i-wire" viewBox="0 0 20 20"><circle cx="4" cy="15" r="2"/><circle cx="16" cy="5" r="2"/><path d="M6 15h4V5h4"/></symbol>
  <symbol id="i-trash" viewBox="0 0 20 20"><path d="M3.5 6h13M8 6V4h4v2M5.5 6l1 11h7l1-11M8.5 9v5M11.5 9v5"/></symbol><symbol id="i-rotate" viewBox="0 0 20 20"><path d="M15.5 10a5.5 5.5 0 1 1-2-4.3M14 2v4h-4"/></symbol>
  <symbol id="i-undo" viewBox="0 0 20 20"><path d="M7 4L3.5 7.5 7 11M4 7.5h7.5a4.5 4.5 0 0 1 0 9H8"/></symbol><symbol id="i-redo" viewBox="0 0 20 20"><path d="M13 4l3.5 3.5L13 11M16 7.5H8.5a4.5 4.5 0 0 0 0 9H12"/></symbol>
  <symbol id="i-plus" viewBox="0 0 20 20"><path d="M10 4v12M4 10h12"/></symbol><symbol id="i-minus" viewBox="0 0 20 20"><path d="M4 10h12"/></symbol><symbol id="i-fit" viewBox="0 0 20 20"><path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4"/></symbol>
  <symbol id="i-scope" viewBox="0 0 20 20"><rect x="2" y="3" width="16" height="13" rx="2"/><path d="M4.5 10c1.5-5 3-5 4.5 0s3 5 4.5 0l1.5-3"/></symbol><symbol id="i-folder" viewBox="0 0 20 20"><path d="M2.5 16V4h5l2 2.5h8V16z"/></symbol>
  <symbol id="i-save" viewBox="0 0 20 20"><path d="M3.5 3.5h10l3 3v10h-13zM6.5 3.5v4h6v-4M6.5 16.5v-5h7v5"/></symbol><symbol id="i-lamp" viewBox="0 0 20 20"><path d="M5 17h7M8.5 17L6 9l6-4M10 2.5l6 4.5-6.5 2.5z"/></symbol>
  <symbol id="i-home" viewBox="0 0 20 20"><path d="M3 9.5L10 3l7 6.5M5 8.5V17h10V8.5"/></symbol><symbol id="i-drawer" viewBox="0 0 20 20"><rect x="3" y="3" width="14" height="14" rx="1.5"/><path d="M3 10h14M8.5 6.5h3M8.5 13.5h3"/></symbol>
  <symbol id="i-book" viewBox="0 0 20 20"><path d="M10 5C8 3.5 5 3.5 3 4v11.5c2-.5 5-.5 7 1 2-1.5 5-1.5 7-1V4c-2-.5-5-.5-7 1zM10 5v11.5"/></symbol><symbol id="i-tool" viewBox="0 0 20 20"><path d="M12 3a4.5 4.5 0 0 0-3.5 6.5L3 15l2 2 5.5-5.5A4.5 4.5 0 0 0 17 8l-3 1-2-2 1-3.5z"/></symbol>
  <symbol id="i-down" viewBox="0 0 20 20"><path d="M5 7.5l5 5 5-5"/></symbol><symbol id="i-probe" viewBox="0 0 20 20"><path d="M3 17l5-5M7 10l3 3 6-6a2 2 0 0 0-3-3z"/></symbol><symbol id="i-cut" viewBox="0 0 20 20"><path d="M2 10h5l1.5-3M18 10h-5l-1.5 3"/></symbol>
  </defs></svg>`
}
const icon = (n) => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`

export {
  PIN,
  PINNAME,
  boxOf,
  LEAD,
  LEADSYM,
  LEDC,
  BANDNAME,
  bands,
  bench,
  capCode,
  symbol,
  symWrap,
  partSvg,
  DEFAULTS,
  PARTNAME,
  sharedDefs,
  icon,
}

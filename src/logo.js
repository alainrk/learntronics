/* The logo: the name, and under it a wire with a zigzag resistor that ends in a red contact */
const ZIG = 'M2 12H96L102 3L112 21L122 3L132 21L142 3L152 21L158 12H292'
const LOGO = `<span class="logo" aria-hidden="true">Learntronics<svg viewBox="0 0 300 24" aria-hidden="true"><path d="${ZIG}" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="292" cy="12" r="7" fill="var(--jump-red)"/></svg></span>`
/* App icon: an L whose foot is the same line. Under 40 px the zigzag becomes a plain line */
const ICON = `<rect width="100" height="100" fill="#fffefb"/><path d="M22 18V74H33L37 65L44 83L51 65L58 83L62 74H78" fill="none" stroke="#22302b" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="80" cy="74" r="10" fill="#c93a2e"/>`
const ICON_SMALL = `<rect width="100" height="100" fill="#fffefb"/><path d="M28 18V74H70" fill="none" stroke="#22302b" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><circle cx="74" cy="74" r="16" fill="#c93a2e" stroke="#fffefb" stroke-width="5"/>`
const appIcon = (s) =>
  `<svg class="apic" viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true">${s < 40 ? ICON_SMALL : ICON}</svg>`

export { LOGO, appIcon }

/* The logo: the name, and under it a wire with a zigzag resistor that ends in a red contact */
const ZIG = 'M2 12H57L63 3L73 21L83 3L93 21L103 3L113 21L119 12H177'
const LOGO = `<span class="logo" aria-hidden="true">Ohmero<svg viewBox="0 0 185 24" aria-hidden="true"><path d="${ZIG}" fill="none" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="177" cy="12" r="7" fill="var(--jump-red)"/></svg></span>`
/* App icon: an Ω, for ohm and for the O of the name, that ends in the same contact. Under 40 px the line is thicker */
const ICON = `<rect width="100" height="100" fill="#fffefb"/><path d="M18 80H36V70A30 30 0 1 1 64 70V80H80" fill="none" stroke="#22302b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="80" cy="80" r="10" fill="#c93a2e"/>`
const ICON_SMALL = `<rect width="100" height="100" fill="#fffefb"/><path d="M18 80H36V70A30 30 0 1 1 64 70V80H80" fill="none" stroke="#22302b" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><circle cx="80" cy="80" r="14" fill="#c93a2e" stroke="#fffefb" stroke-width="4"/>`
const appIcon = (s) =>
  `<svg class="apic" viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true">${s < 40 ? ICON_SMALL : ICON}</svg>`

export { LOGO, appIcon }

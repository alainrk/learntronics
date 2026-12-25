import { tx } from './i18n.js'
import { volts } from './board.js'
import { fmt } from './sim.js'
import { $, $$, el } from './ui.js'

/* A small oscilloscope under a lesson circuit.
   cfg: { seconds, range: [lowest, highest], step, probes: [[name, [x, y]], ...] }
   A fast wave is held still by starting each picture where the first probe goes up through its middle. */
const W = 600,
  H = 170
function waves(board, cfg) {
  const [lo, hi] = cfg.range,
    T = cfg.seconds,
    rows = (hi - lo) / cfg.step,
    y = (v) => H - ((v - lo) / (hi - lo)) * H,
    still = T / board.speed < 0.6,
    trace = [],
    keep = still ? 2.2 * T : T
  const e = el(
    `<section class="waves" aria-label="${tx('Oscilloscope')}"><div class="scope-h">${cfg.probes
      .map(
        ([name], i) =>
          `<span class="ch ${'ab'[i]}"><b>${'AB'[i]}</b><span>${name}, ${tx('highest')} <span class="val"></span></span></span>`,
      )
      .join(
        '',
      )}<span class="val">${tx('%1 and %2 per square', fmt(T / 10, 's'), fmt(cfg.step, 'V'))}</span></div><svg class="tr" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${tx('Voltage over time')}: ${cfg.probes.map((p) => p[0]).join(', ')}"></svg></section>`,
  )
  const svg = $('svg', e),
    tops = $$('.ch .val', e)
  let grid = ''
  for (let i = 1; i < 10; i++) grid += `<path class="gl" d="M${(i * W) / 10} 0V${H}"/>`
  for (let i = 1; i < rows; i++) grid += `<path class="gl" d="M0 ${(i * H) / rows}H${W}"/>`
  if (lo < 0) grid += `<path class="zero" d="M0 ${y(0)}H${W}"/>`
  svg.innerHTML = grid + cfg.probes.map((_, i) => `<path class="t${'ab'[i]}"/>`).join('')
  const lines = cfg.probes.map((_, i) => $('.t' + 'ab'[i], svg))
  board.onsample = (s) => {
    const last = trace[trace.length - 1]
    if (last && s.t - last[0] < T / 400) return
    trace.push([s.t, ...cfg.probes.map((p) => board.netV(p[1]))])
    while (trace[0][0] < s.t - keep) trace.shift()
  }
  let n = 0
  e.draw = () => {
    if (n++ % 2 || trace.length < 3) return
    let t0 = trace[trace.length - 1][0] - T
    if (still) {
      const a = trace.map((r) => r[1]),
        mid = (Math.max(...a) + Math.min(...a)) / 2
      for (let i = trace.length - 1; i > 0; i--)
        if (trace[i][0] <= t0 && trace[i - 1][1] < mid && trace[i][1] >= mid) {
          t0 = trace[i][0]
          break
        }
    }
    const seen = trace.filter((r) => r[0] >= t0 && r[0] <= t0 + T)
    if (seen.length < 2) return
    lines.forEach((line, i) => {
      line.setAttribute(
        'd',
        'M' + seen.map((r) => `${(((r[0] - t0) / T) * W).toFixed(1)} ${y(r[i + 1]).toFixed(1)}`).join('L'),
      )
      const top = volts(Math.max(...seen.map((r) => r[i + 1])))
      if (tops[i].textContent !== top) tops[i].textContent = top
    })
  }
  return e
}

export { waves }

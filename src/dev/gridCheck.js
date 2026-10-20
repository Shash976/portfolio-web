// Dev-only: the structural check from CLAUDE.md, run for you.
//
// Every direct child of the sheet must be a whole multiple of --line-unit tall,
// or every rule below it drifts. That breaks silently and only shows up in a
// browser, so in `npm run dev` this watches the sheet and warns in the console
// the moment a child goes off the grid -- on load, after fonts land, and on
// every resize. Production builds never import it.

const TOLERANCE = 0.5

function offGrid(page, unit) {
  return [...page.children]
    .map(c => {
      const h = c.getBoundingClientRect().height
      return { cls: String(c.className) || c.tagName.toLowerCase(), h: +h.toFixed(2), mod: +(h % unit).toFixed(2) }
    })
    .filter(o => o.mod > TOLERANCE && o.mod < unit - TOLERANCE)
}

export function watchGrid() {
  let page = null
  let last = ''
  let timer = 0

  const run = () => {
    if (!page) return
    const unit = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--line-unit')) || 36
    const bad = offGrid(page, unit)
    const key = JSON.stringify(bad)
    if (key === last) return
    last = key
    if (bad.length) {
      console.warn(`[grid] ${bad.length} block(s) off the ${unit}px ruling at ${innerWidth}px:`, bad)
    } else {
      console.info(`[grid] on the ruling at ${innerWidth}px`)
    }
  }
  const schedule = () => { clearTimeout(timer); timer = setTimeout(run, 300) }

  const attach = () => {
    page = document.querySelector('.notebookPage')
    if (!page) { requestAnimationFrame(attach); return }
    new ResizeObserver(schedule).observe(page)
    document.fonts?.ready.then(schedule)
    schedule()
  }
  attach()
}

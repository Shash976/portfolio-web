import { createContext, useContext, useEffect, useState } from 'react'
import { light as lightPalette, dark as darkPalette, fonts, grid, desk } from '../theme'

const ThemeContext = createContext(null)

function applyVars(map) {
  const r = document.documentElement
  Object.entries(map).forEach(([k, v]) => r.style.setProperty(k, v))
}

/**
 * The red margin rule is a hand-jittered pulse trace rather than a ruler-straight
 * line -- a nod to the fact that the work on this page is reading signals off
 * biosensors and oscilloscopes, not drawing perfect vectors.
 *
 * Data URIs cannot inherit `currentColor`, so the stroke is baked in here from
 * the palette. That keeps theme.js the only place a colour is ever written.
 */
function marginRuleImage(stroke) {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='8' height='144'>` +
    `<path d='M4,0 Q3.85,9 3.75,18 T4.25,36 T3.75,54 T4.25,72 T3.75,90 T4.25,108 T3.75,126 T4,144' ` +
    `stroke='${stroke}' stroke-width='1.1' fill='none' stroke-linecap='round'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

function paletteVars(p) {
  return {
    '--desk':        p.desk,
    '--land':        p.land,
    '--coast':       p.coast,
    '--paper':       p.paper,
    '--paper-2':     p.paper2,
    '--paper-3':     p.paper3,
    '--ink':         p.ink,
    '--ink-2':       p.ink2,
    '--ink-3':       p.ink3,
    '--rule':        p.rule,
    '--margin-ln':   p.marginLn,
    '--margin-img':  marginRuleImage(p.marginLn),
    '--red-pen':     p.redPen,
    '--blue-pen':    p.bluePen,
    '--pencil':      p.pencil,
    '--bd':          p.border,
    '--nav-bg':      p.navBg,
    '--highlighter': p.highlighter,
  }
}

// Apply font + grid constants once at module-load time (synchronous, before first React render)
applyVars({
  '--font-hand':   fonts.hand,
  '--font-body':   fonts.body,
  '--font-mono':   fonts.mono,
  '--line-unit':   `${grid.lineUnit}px`,
  '--line-offset': `${grid.lineOffset}px`,
  '--page-w':      `${grid.pageW}px`,
  // These are injected as *-lg / *-sm only. globals.css picks between them per
  // breakpoint. Injecting --page-x directly would write an inline style on
  // <html>, which outranks any stylesheet rule, and the small-screen override
  // could never take effect.
  '--page-x-lg':   `${grid.pageX}px`,
  '--margin-x-lg': `${grid.marginX}px`,
  '--page-x-sm':   `${grid.pageXSm}px`,
  '--margin-x-sm': `${grid.marginXSm}px`,
  '--print-w':     `${desk.printW}px`,
})

function initialTheme() {
  const saved = localStorage.getItem('sg-theme')
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const t = initialTheme()
    // Apply synchronously inside useState init so there is no color flash on first render
    applyVars(paletteVars(t === 'dark' ? darkPalette : lightPalette))
    document.documentElement.setAttribute('data-theme', t)
    return t
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    applyVars(paletteVars(theme === 'dark' ? darkPalette : lightPalette))
  }, [theme])

  // Follow the OS until the reader states a preference of their own.
  useEffect(() => {
    if (localStorage.getItem('sg-theme')) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = e => setTheme(e.matches ? 'dark' : 'light')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Written here and nowhere else. Persisting on every render instead meant the
  // key existed from the first visit onwards, so the effect above -- and the
  // inline script in index.html, which resolves the same way -- read a stored
  // "preference" the reader never expressed, and the site stopped following the
  // OS the moment it was first opened.
  const toggle = () => setTheme(t => {
    const next = t === 'light' ? 'dark' : 'light'
    localStorage.setItem('sg-theme', next)
    return next
  })
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>
}

export function useTheme() { return useContext(ThemeContext) }

// Re-export palettes so canvas components (Loader, PlacesMap) can read raw color values
export { lightPalette, darkPalette }

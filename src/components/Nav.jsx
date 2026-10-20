import { useState, useEffect, useRef } from 'react'
import { useTheme } from '../hooks/useTheme'
import { useWritingMode } from '../hooks/useWritingMode'
import { useScrollSpy } from '../hooks/useScrollSpy'
import { nav } from '../content/site'

const PenIcon = ({ active }) => (
  <svg className={`nav-icon${active ? ' nav-icon-active' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
  </svg>
)

const PencilIcon = ({ active }) => (
  <svg className={`nav-icon${active ? ' nav-icon-active' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </svg>
)

const SECTIONS = nav.sections
const IDS = SECTIONS.map(s => s.id)

export default function Nav({ path, navigate }) {
  const { theme, toggle } = useTheme()
  const { isHandwriting, toggle: writingToggle } = useWritingMode()
  const [menuOpen, setMenuOpen] = useState(false)
  const activeId = useScrollSpy(IDS)
  const drawerRef    = useRef(null)
  const hamburgerRef = useRef(null)
  const wasOpen      = useRef(false)

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  // The drawer covers the whole screen, so while it is open it is the only
  // thing on it. Tab has to stay inside, and closing has to put focus back on
  // the control that opened it rather than dropping it at the top of the page.
  useEffect(() => {
    const wasJustOpen = wasOpen.current
    wasOpen.current = menuOpen
    // The drawer is visibility:hidden while closed, and focus() on a hidden
    // element is silently dropped. The class lands in this same commit, so wait
    // one frame for the style to be recalculated before reaching for the link.
    const frame = requestAnimationFrame(() => {
      if (menuOpen) drawerRef.current?.querySelector('a[href]')?.focus()
      else if (wasJustOpen) hamburgerRef.current?.focus()
    })
    return () => cancelAnimationFrame(frame)
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = e => {
      if (e.key === 'Escape') { setMenuOpen(false); return }
      if (e.key !== 'Tab') return

      const links = drawerRef.current?.querySelectorAll('a[href]')
      if (!links?.length) return
      const first = links[0]
      const last  = links[links.length - 1]
      const here  = document.activeElement
      const inside = drawerRef.current.contains(here)

      if (e.shiftKey && (here === first || !inside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (here === last || !inside)) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const handleLinkClick = (e, id) => {
    e.preventDefault()
    setMenuOpen(false)
    const el = document.getElementById(id)
    if (!el) return
    // No offset maths and no `behavior` here on purpose. The nav's height is
    // expressed once, as scroll-margin-top in base.css, so a pasted #hash lands
    // in the same place a click does -- and a bare scrollIntoView() defers to
    // the CSS scroll-behavior property, which is already gated on
    // prefers-reduced-motion. Passing behavior:'smooth' would override that.
    el.scrollIntoView()
  }

  return (
    // display:contents below, so this exists only for the "navigation" landmark --
    // it adds no box and therefore no height. The sticky bar underneath it carries
    // backdrop-filter, and backdrop-filter makes an element a containing block for
    // position:fixed descendants (same as transform or filter would). The drawer
    // used to be nested inside that bar, so its "fixed" resolved against the bar's
    // own 72px box instead of the viewport -- it opened as a 72px sliver instead of
    // covering the screen. Keeping the drawer as a sibling, outside the filtered
    // element, is what lets it actually fill the viewport.
    <nav className="nav-landmark">
      <div className="nav">
        <div className="nav-container">
          <div className="nav-logo">
            <a
              href="/"
              onClick={e => {
                e.preventDefault()
                setMenuOpen(false)
                if (path === '/' || path === '') {
                  const el = document.getElementById('hero')
                  if (el) el.scrollIntoView()
                } else {
                  navigate('/')
                }
              }}
              className="nav-logo-link"
            >
              {nav.logo}<span className="nav-cursor-dot">_</span>
            </a>
          </div>

          <ul className="nav-links">
            {(path === '/' || path === '') ? (
              SECTIONS.map(s => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={e => handleLinkClick(e, s.id)}
                    className={`nav-link${activeId === s.id ? ' nav-link-active' : ''}`}
                    aria-current={activeId === s.id ? 'true' : undefined}
                  >
                    {s.label}
                  </a>
                </li>
              ))
            ) : (
              <li>
                <a
                  href="/"
                  onClick={e => {
                    e.preventDefault()
                    navigate('/')
                  }}
                  className="nav-link"
                >
                  Home
                </a>
              </li>
            )}
          </ul>

          <div className="nav-right">
            {/* Two different jobs, so two different marks. Both used to be a pen in
                a pill, which made them impossible to tell apart. */}
            <button
              className="nav-toggle"
              onClick={writingToggle}
              aria-pressed={!isHandwriting}
              aria-label={isHandwriting ? 'Switch to a plain reading font' : 'Switch back to handwriting'}
            >
              <span className="nav-toggle-tip">{isHandwriting ? 'Easier to read' : 'Handwriting'}</span>
              <span className="nav-toggle-track">
                <span className={`nav-script${isHandwriting ? ' nav-mark-active' : ''}`} aria-hidden="true">abc</span>
                <span className={`nav-aa${!isHandwriting ? ' nav-mark-active' : ''}`} aria-hidden="true">Aa</span>
              </span>
            </button>

            <button
              className="nav-toggle"
              onClick={toggle}
              aria-pressed={theme === 'dark'}
              aria-label={theme === 'light' ? 'Switch to dark paper' : 'Switch to light paper'}
            >
              <span className="nav-toggle-tip">{theme === 'light' ? 'Dark paper' : 'Light paper'}</span>
              <span className="nav-toggle-track">
                <PenIcon active={theme === 'light'} />
                <PencilIcon active={theme === 'dark'} />
              </span>
            </button>

            <button
              ref={hamburgerRef}
              className={`nav-hamburger${menuOpen ? ' nav-hamburger-open' : ''}`}
              onClick={() => setMenuOpen(o => !o)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              <span className="nav-bar" />
              <span className="nav-bar" />
              <span className="nav-bar" />
            </button>
          </div>
        </div>
      </div>

      <div ref={drawerRef} className={`nav-drawer${menuOpen ? ' nav-drawer-open' : ''}`}>
        <ul className="nav-drawer-links">
          {(path === '/' || path === '') ? (
            SECTIONS.map(s => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={e => handleLinkClick(e, s.id)}
                  className={`nav-drawer-link${activeId === s.id ? ' nav-drawer-active' : ''}`}
                  tabIndex={menuOpen ? 0 : -1}
                >
                  {s.label}
                </a>
              </li>
            ))
          ) : (
            <li>
              <a
                href="/"
                onClick={e => {
                  e.preventDefault()
                  setMenuOpen(false)
                  navigate('/')
                }}
                className="nav-drawer-link"
                tabIndex={menuOpen ? 0 : -1}
              >
                Home
              </a>
            </li>
          )}
        </ul>
      </div>
    </nav>
  )
}

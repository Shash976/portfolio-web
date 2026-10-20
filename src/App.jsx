import { useState, useCallback, useRef, useEffect } from 'react'
import Loader       from './components/Loader'
import Marginalia   from './components/Marginalia'
import { useMediaQuery } from './hooks/useMediaQuery'
import { desk }     from './theme'
import { skipLink } from './content/site'
import Nav          from './components/Nav'
import Hero         from './components/Hero'
import About        from './components/About'
import Research     from './components/Research'
import Experience   from './components/Experience'
import PreviousWork from './components/PreviousWork'
import Publications from './components/Publications'
import Skills       from './components/Skills'
import Personal     from './components/Personal'
import Contact      from './components/Contact'
import Footer       from './components/Footer'
import Privacy      from './components/Privacy'
import NotFound     from './components/NotFound'
import { GA_MEASUREMENT_ID } from './config'

function Divider() { return <hr className="app-divider" /> }

export default function App() {
  // Someone who has asked for less motion does not want to be held behind two
  // seconds of handwriting. They get the page directly; everyone else gets the
  // name written once.
  const [loading, setLoading] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  // If focus is inside the loader when it leaves (its skip button was clicked),
  // that focus would be stranded on a node that no longer exists, so put it at
  // the top of the page. Otherwise leave it alone: moving it to <main> on every
  // load put the Tab starting point past the skip link, which then could never
  // be reached.
  const refocusRef = useRef(false)
  const onLoaderDone = useCallback(() => {
    refocusRef.current = !!document.activeElement?.closest('.loader')
    setLoading(false)
  }, [])

  const mainRef = useRef(null)
  useEffect(() => {
    if (loading || !refocusRef.current) return
    refocusRef.current = false
    mainRef.current?.focus()
  }, [loading])

  // The desk either side of the sheet only exists on a wide enough screen. The
  // layer is not merely hidden below the cutoff -- it is never mounted, so it
  // is not measuring anchors for a margin that is not there. Mounting it after
  // the loader also means it measures a page that has finished laying out.
  const frameRef = useRef(null)
  const pageRef = useRef(null)
  const hasDesk = useMediaQuery(`(min-width: ${desk.minViewport}px)`)

  // Simple history-based client-side routing
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const handlePopState = () => {
      setPath(window.location.pathname)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((to) => {
    window.history.pushState(null, '', to)
    setPath(to)
    // Scroll to the top of the page when navigating between views
    window.scrollTo(0, 0)
  }, [])

  // Adjust document title based on path
  useEffect(() => {
    if (path === '/privacy' || path === '/privacy-policy') {
      document.title = 'Privacy Policy | Shashwat Goel'
    } else if (path !== '/' && path !== '' && path !== '/index.html') {
      document.title = '404 Page Not Found | Shashwat Goel'
    } else {
      document.title = 'Shashwat Goel'
    }
  }, [path])

  // Dynamic Google Analytics injection and virtual page view tracking
  useEffect(() => {
    const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID || GA_MEASUREMENT_ID
    if (!measurementId) return

    // 1. Inject scripts if not already in DOM
    const scriptId = 'google-tag-manager-script'
    if (!document.getElementById(scriptId)) {
      const script1 = document.createElement('script')
      script1.id = scriptId
      script1.async = true
      script1.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
      document.head.appendChild(script1)

      const script2 = document.createElement('script')
      script2.id = 'google-tag-manager-init'
      script2.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${measurementId}', { send_page_view: false });
      `
      document.head.appendChild(script2)
    }

    // 2. Trigger configuration update and virtual page view on path changes
    if (window.gtag) {
      window.gtag('config', measurementId, {
        page_path: path,
        page_title: document.title,
      })
    } else {
      window.dataLayer = window.dataLayer || []
      window.gtag = window.gtag || function() { window.dataLayer.push(arguments) }
      window.gtag('event', 'page_view', {
        page_path: path,
        page_title: document.title,
      })
    }
  }, [path])

  return (
    <>
      {/* Hidden SVG filter bank — ink-roughen warps heading text slightly for organic feel */}
      <svg style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} aria-hidden="true">
        <defs>
          <filter id="ink-roughen" x="-2%" y="-8%" width="104%" height="116%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035 0.065" numOctaves="2" seed="11" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* First focusable thing on the page. Twelve controls sit between the top
          of the document and the first word of copy, and nobody should have to
          tab through all of them on every visit. */}
      <a className="skip-link" href="#content">{skipLink}</a>

      {loading && <Loader onDone={onLoaderDone} />}
      <div className="desk-frame" ref={frameRef}>
        {!loading && hasDesk && <Marginalia frameRef={frameRef} pageRef={pageRef} />}
        <main
          id="content"
          className="app-page notebookPage"
          ref={el => { pageRef.current = el; mainRef.current = el }}
          tabIndex={-1}
          style={{ visibility: loading ? 'hidden' : 'visible' }}
        >
          <Nav path={path} navigate={navigate} />
          {path === '/' || path === '' || path === '/index.html' ? (
            <>
              <Hero />
              <Divider />
              <About />
              <Divider />
              <Research />
              <Divider />
              <Experience />
              <Divider />
              <PreviousWork />
              {/* Built is off: every project in Research and Experience now
                  carries its own paper and code links, so the cards only
                  repeated them. Projects.jsx and content/projects.js are kept;
                  to restore it, re-import Projects, mount it here between two
                  Dividers, and put its nav entry back. */}
              <Divider />
              <Publications />
              <Divider />
              <Skills />
              <Divider />
              <Personal />
              {/* Places is off for now. PlacesMap.jsx and content/places.js are
                  kept as they were; to bring it back, re-import PlacesMap, mount
                  it here between two Dividers, and restore its nav entry. */}
              <Divider />
              <Contact />
            </>
          ) : (path === '/privacy' || path === '/privacy-policy') ? (
            <Privacy navigate={navigate} />
          ) : (
            <NotFound navigate={navigate} />
          )}
          <Footer navigate={navigate} />
        </main>
      </div>
    </>
  )
}

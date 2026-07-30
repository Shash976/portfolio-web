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
import Projects     from './components/Projects'
import Publications from './components/Publications'
import Skills       from './components/Skills'
import Personal     from './components/Personal'
import PlacesMap    from './components/PlacesMap'
import Contact      from './components/Contact'
import Footer       from './components/Footer'
import { Analytics } from "@vercel/analytics/next"

function Divider() { return <hr className="app-divider" /> }

export default function App() {
  // Someone who has asked for less motion does not want to be held behind two
  // seconds of handwriting. They get the page directly; everyone else gets the
  // name written once.
  const [loading, setLoading] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const onLoaderDone = useCallback(() => setLoading(false), [])

  // The loader owns the whole screen while it runs, so when it leaves there is
  // nowhere sensible for keyboard focus to be. Put it at the top of the page.
  const mainRef = useRef(null)
  useEffect(() => {
    if (!loading) mainRef.current?.focus()
  }, [loading])

  // The desk either side of the sheet only exists on a wide enough screen. The
  // layer is not merely hidden below the cutoff -- it is never mounted, so it
  // is not measuring anchors for a margin that is not there. Mounting it after
  // the loader also means it measures a page that has finished laying out.
  const frameRef = useRef(null)
  const pageRef = useRef(null)
  const hasDesk = useMediaQuery(`(min-width: ${desk.minViewport}px)`)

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
          <Nav />
          <Hero />
          <Divider />
          <About />
          <Divider />
          <Research />
          <Divider />
          <Experience />
          <Divider />
          <Projects />
          <Divider />
          <Publications />
          <Divider />
          <Skills />
          <Divider />
          <Personal />
          <Divider />
          <PlacesMap />
          <Divider />
          <Contact />
          <Analytics />
          <Footer />
        </main>
      </div>
    </>
  )
}

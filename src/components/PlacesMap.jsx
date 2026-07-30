import { useEffect, useRef, useState, useCallback } from 'react'
import Section from './Section'
import { useTheme, lightPalette, darkPalette } from '../hooks/useTheme'
import { places } from '../content/places'
import { coastlines } from '../data/coastlines'

// Equirectangular, drawn at a true 1:1 degree ratio so nothing is stretched.
// Antarctica is cropped -- nothing on this page is there and it would eat a
// third of the frame. Height is 8 rules, so the map costs the grid nothing.
const MAP_W    = 700
const MAP_H    = 288
const LAT_TOP  = 84
const LAT_SPAN = 360 * (MAP_H / MAP_W)   // 148.1deg, keeps degrees square

const project = (lat, lon) => ({
  x: (lon + 180) * (MAP_W / 360),
  y: (LAT_TOP - lat) * (MAP_H / LAT_SPAN),
})

/**
 * Content lives in src/content/places.js. The outlines are generated -- run
 * `node scripts/gen-coastlines.mjs src/data/coastlines.js` to rebuild them at a
 * different level of detail.
 */
export default function PlacesMap() {
  const canvasRef = useRef(null)
  const wrapRef   = useRef(null)
  const [selected, setSelected] = useState(null)
  const { theme } = useTheme()
  const pins = places.pins

  const selectAt = useCallback(e => {
    const rect = canvasRef.current.getBoundingClientRect()
    const scale = MAP_W / rect.width
    const mx = (e.clientX - rect.left) * scale
    const my = (e.clientY - rect.top) * scale
    let found = null
    pins.forEach(p => {
      const { x, y } = project(p.lat, p.lon)
      if (Math.hypot(mx - x, my - y) < 16) found = p
    })
    setSelected(found)
  }, [pins])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    canvas.width  = MAP_W * dpr
    canvas.height = MAP_H * dpr
    // The displayed size is CSS's business (places.css). Setting it inline here
    // beat the stylesheet, which is how the canvas ended up 700px wide inside a
    // 375px phone with half the world clipped off the right-hand side.
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const palette = theme === 'dark' ? darkPalette : lightPalette
    const css = getComputedStyle(document.documentElement)
    const land  = css.getPropertyValue('--land').trim()  || palette.land
    const coast = css.getPropertyValue('--coast').trim() || palette.coast
    const grid  = theme === 'dark' ? 'rgba(120,158,224,0.11)' : 'rgba(30,80,180,0.10)'

    let raf = null
    let pulse = 0

    const tracePath = () => {
      ctx.beginPath()
      for (const ring of coastlines) {
        ring.forEach(([lon, lat], i) => {
          const { x, y } = project(lat, lon)
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
        })
        ctx.closePath()
      }
    }

    function draw() {
      ctx.clearRect(0, 0, MAP_W, MAP_H)

      // Equator and prime meridian only. A full graticule would compete with
      // the ruled page showing through behind the map.
      ctx.strokeStyle = grid
      ctx.lineWidth = 1
      ctx.setLineDash([3, 5])
      ctx.beginPath()
      const eq = project(0, 0)
      ctx.moveTo(0, eq.y); ctx.lineTo(MAP_W, eq.y)
      ctx.moveTo(MAP_W / 2, 0); ctx.lineTo(MAP_W / 2, MAP_H)
      ctx.stroke()
      ctx.setLineDash([])

      // Land: a faint wash under a single inked coastline, the way you would
      // shade in a traced map rather than print one.
      tracePath()
      ctx.fillStyle = land
      ctx.fill('evenodd')
      ctx.strokeStyle = coast
      ctx.lineWidth = 0.9
      ctx.lineJoin = 'round'
      ctx.stroke()

      // Pins
      const placed = []
      pins.forEach(place => {
        const { x, y } = project(place.lat, place.lon)
        const isSel = selected?.name === place.name
        // Red and blue carry meaning on this page, so every pin that is not
        // home and not where I live now has to be pencil.
        const color = place.type === 'home' ? palette.redPen
          : place.type === 'current' ? palette.bluePen : palette.pencil

        ctx.strokeStyle = color
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.arc(x, y, isSel ? 11 : 6 + Math.sin(pulse) * 1.6, 0, Math.PI * 2)
        ctx.stroke()

        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(x, y, isSel ? 5 : 3.2, 0, Math.PI * 2)
        ctx.fill()

        // Labels dodge each other and neighbouring pins; West Lafayette and
        // Boston are 15 degrees apart and would otherwise overprint.
        ctx.font = '500 10px "JetBrains Mono", monospace'
        const w = ctx.measureText(place.name).width
        const hitsPin = (left, right) => pins.some(o => {
          if (o.name === place.name) return false
          const p = project(o.lat, o.lon)
          return Math.abs(p.y - y) < 14 && p.x > left - 6 && p.x < right + 6
        })
        const flip = x > MAP_W - (w + 24) || hitsPin(x + 14, x + 14 + w)
        const lx = flip ? x - 14 - w : x + 14
        let ly = y + 4
        while (placed.some(r => Math.abs(r.y - ly) < 11 && lx < r.x + r.w + 4 && lx + w + 4 > r.x)) {
          ly += 12
        }
        placed.push({ x: lx, y: ly, w })

        ctx.textAlign = 'left'
        ctx.fillStyle = isSel ? palette.ink : palette.pencil
        ctx.fillText(place.name, lx, ly)
      })
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) { draw(); return }

    // The pins only breathe while the map is on screen. A canvas repainting at
    // 60fps behind six screens of scroll is pure battery burn.
    let running = false
    const loop = () => { pulse += 0.045; draw(); raf = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) { running = true; loop() }
      else if (!entry.isIntersecting && running) { running = false; cancelAnimationFrame(raf) }
    }, { threshold: 0 })

    draw()
    if (wrapRef.current) io.observe(wrapRef.current)

    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [theme, selected, pins])

  return (
    <Section id="placesmap" eyebrow={places.eyebrow} signal={places.signal} title={places.title}>
      <div className="map-container">
        <p className="map-intro">{places.intro}</p>

        <div className="map-wrapper" ref={wrapRef}>
          <canvas
            ref={canvasRef}
            className="map-canvas"
            onMouseMove={selectAt}
            onMouseLeave={() => setSelected(null)}
            onClick={selectAt}
            aria-hidden="true"
          />
        </div>

        <p className="map-scroll-hint">{places.scrollHint}</p>

        {/* The canvas is decorative. These buttons are the real control, so the
            map works by keyboard and on a touchscreen, where hover does not exist. */}
        <div className="map-pins">
          {pins.map(p => (
            <button
              key={p.name}
              type="button"
              className={`map-pin-btn${selected?.name === p.name ? ' map-pin-active' : ''}`}
              onClick={() => setSelected(s => (s?.name === p.name ? null : p))}
              aria-pressed={selected?.name === p.name}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className={`map-info-card${selected ? ' map-card-active' : ''}`} aria-live="polite">
          {selected ? (
            <>
              <div className="map-card-header">
                <h3 className="map-place-name">{selected.name}</h3>
                <span className="map-place-country">{selected.country}</span>
              </div>
              <p className="map-place-label">
                {selected.type === 'home'    && <span className="map-red-pen">[ home ] </span>}
                {selected.type === 'current' && <span className="map-blue-pen">[ current ] </span>}
                {selected.type === 'visited' && <span className="map-pencil">[ visited ] </span>}
                {selected.label}
              </p>
            </>
          ) : (
            <p className="map-card-placeholder">{places.emptyCard}</p>
          )}
        </div>
      </div>
    </Section>
  )
}

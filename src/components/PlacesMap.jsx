import { Fragment, useEffect, useMemo, useRef, useState, useCallback } from 'react'
import Section from './Section'
import { useTheme, lightPalette, darkPalette } from '../hooks/useTheme'
import { places } from '../content/places'
import { coastlines } from '../data/coastlines'

// Equirectangular, drawn at a true 1:1 degree ratio so nothing is stretched.
// Antarctica is cropped -- nothing on this page is there and it would eat a
// third of the frame. This is the *world*: a fixed 700x288 coordinate space
// that the view transform scales and slides over. The viewport is whatever the
// wrapper happens to be, which is 700 at most and 375 on a phone.
const MAP_W    = 700
const MAP_H    = 288
const LAT_TOP  = 84
const LAT_SPAN = 360 * (MAP_H / MAP_W)   // 148.1deg, keeps degrees square

const MIN_SCALE  = 1
const MAX_SCALE  = 8    // separates Venice from Florence, 1.1deg apart
const PIN_ZOOM   = 4    // where a click in the list lands: close, but with neighbours still in frame
const CLUSTER_PX = 18   // screen-space, so zooming splits clusters for free
const HIT_PX     = 16
const DRAG_SLOP  = 4    // past this a pointer-up is a drag, not a selection

const project = (lat, lon) => ({
  x: (lon + 180) * (MAP_W / 360),
  y: (LAT_TOP - lat) * (MAP_H / LAT_SPAN),
})

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

// Keeps the world covering the viewport at all times: pan can never expose an
// empty margin, and you cannot drag the map off into space and lose it.
function clampView(v, vw, vh) {
  const scale = clamp(v.scale, MIN_SCALE, MAX_SCALE)
  const ws = MAP_W * scale
  const hs = MAP_H * scale
  return {
    scale,
    tx: ws <= vw ? (vw - ws) / 2 : clamp(v.tx, vw - ws, 0),
    ty: hs <= vh ? (vh - hs) / 2 : clamp(v.ty, vh - hs, 0),
  }
}

const centerOn = (wx, wy, scale, vw, vh) =>
  clampView({ scale, tx: vw / 2 - wx * scale, ty: vh / 2 - wy * scale }, vw, vh)

// Zoom about a screen point: the world coordinate under the cursor stays put.
function zoomAt(v, factor, sx, sy, vw, vh) {
  const scale = clamp(v.scale * factor, MIN_SCALE, MAX_SCALE)
  const wx = (sx - v.tx) / v.scale
  const wy = (sy - v.ty) / v.scale
  return clampView({ scale, tx: sx - wx * scale, ty: sy - wy * scale }, vw, vh)
}

/**
 * Content lives in src/content/places.js. The outlines are generated -- run
 * `node scripts/gen-coastlines.mjs src/data/coastlines.js` to rebuild them at a
 * different level of detail. They are deliberately coarse: a traced map in a
 * notebook is polygonal, and the coastline is scenery here, not the content.
 */
export default function PlacesMap() {
  const canvasRef = useRef(null)
  const wrapRef   = useRef(null)
  const [selected, setSelected] = useState(null)
  const { theme } = useTheme()
  const pins = places.pins

  // The view is a ref, not state. Panning fires on every pointermove, and
  // putting it in state would tear down and rebuild the draw effect -- with its
  // IntersectionObserver and rAF loop -- sixty times a second.
  const sizeRef     = useRef({ w: MAP_W, h: MAP_H })
  const viewRef     = useRef({ scale: 1, tx: 0, ty: 0 })
  const drawRef     = useRef(null)
  const clustersRef = useRef([])
  const pointersRef = useRef(new Map())
  const dragRef     = useRef(null)
  const pinchRef    = useRef(null)
  const initedRef   = useRef(false)

  const anchorPin = useMemo(
    () => pins.find(p => p.type === 'current') || pins.find(p => p.type === 'home') || pins[0],
    [pins],
  )

  // Mount and reset both land here. On a narrow viewport this resolves to
  // tx = 0, which puts the Americas in frame with West Lafayette near the
  // middle; the rule is written out so it still holds from a zoomed state.
  const defaultView = useCallback(() => {
    const { w, h } = sizeRef.current
    const p = project(anchorPin.lat, anchorPin.lon)
    return centerOn(p.x, p.y, 1, w, h)
  }, [anchorPin])

  const apply = useCallback(next => {
    viewRef.current = next
    drawRef.current?.()
  }, [])

  const zoomToCluster = useCallback(cluster => {
    const { w, h } = sizeRef.current
    const xs = cluster.members.map(m => project(m.lat, m.lon).x)
    const ys = cluster.members.map(m => project(m.lat, m.lon).y)
    const minX = Math.min(...xs), maxX = Math.max(...xs)
    const minY = Math.min(...ys), maxY = Math.max(...ys)
    const spanX = maxX - minX
    const spanY = maxY - minY
    // Cities that share a coordinate to within a world unit give no span to fit
    // to, so just step in rather than dividing by ~zero and slamming to 8x.
    const scale = (spanX < 1 && spanY < 1)
      ? viewRef.current.scale * 2.5
      : Math.min((w * 0.6) / Math.max(spanX, 1), (h * 0.6) / Math.max(spanY, 1))
    apply(centerOn((minX + maxX) / 2, (minY + maxY) / 2, scale, w, h))
  }, [apply])

  const hitAt = useCallback((sx, sy) => {
    let found = null
    for (const c of clustersRef.current) {
      if (Math.hypot(sx - c.x, sy - c.y) < HIT_PX) found = c
    }
    return found
  }, [])

  const localPoint = e => {
    const rect = canvasRef.current.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  // ── Pointer handling ───────────────────────────────────────────────────────
  // Drag pans, two pointers pinch, a click that did not travel selects. There
  // is deliberately no wheel handler: the map sits mid-page, and capturing
  // scroll to zoom would trap the reader every time the cursor crossed it.

  const onPointerDown = useCallback(e => {
    const p = localPoint(e)
    pointersRef.current.set(e.pointerId, p)
    canvasRef.current.setPointerCapture?.(e.pointerId)
    if (pointersRef.current.size === 1) {
      dragRef.current = { last: p, moved: 0 }
      pinchRef.current = null
    } else if (pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()]
      pinchRef.current = { dist: Math.hypot(a.x - b.x, a.y - b.y) }
      dragRef.current = null
    }
  }, [])

  const onPointerMove = useCallback(e => {
    if (!pointersRef.current.has(e.pointerId)) {
      // Hover: no button held, so this is just the selection highlight.
      if (pointersRef.current.size === 0) {
        const p = localPoint(e)
        const hit = hitAt(p.x, p.y)
        setSelected(hit && hit.members.length === 1 ? hit.members[0] : null)
      }
      return
    }
    const p = localPoint(e)
    pointersRef.current.set(e.pointerId, p)
    const { w, h } = sizeRef.current

    if (pointersRef.current.size >= 2 && pinchRef.current) {
      const [a, b] = [...pointersRef.current.values()]
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      if (pinchRef.current.dist > 0) {
        const factor = dist / pinchRef.current.dist
        apply(zoomAt(viewRef.current, factor, (a.x + b.x) / 2, (a.y + b.y) / 2, w, h))
      }
      pinchRef.current.dist = dist
      return
    }

    const drag = dragRef.current
    if (!drag) return
    const dx = p.x - drag.last.x
    const dy = p.y - drag.last.y
    drag.last = p
    drag.moved += Math.hypot(dx, dy)
    const v = viewRef.current
    apply(clampView({ scale: v.scale, tx: v.tx + dx, ty: v.ty + dy }, w, h))
  }, [apply, hitAt])

  const endPointer = useCallback(e => {
    const wasDragging = dragRef.current
    pointersRef.current.delete(e.pointerId)
    if (pointersRef.current.size < 2) pinchRef.current = null
    if (pointersRef.current.size === 0) dragRef.current = null
    if (!wasDragging || wasDragging.moved > DRAG_SLOP) return

    const p = localPoint(e)
    const hit = hitAt(p.x, p.y)
    if (!hit) { setSelected(null); return }
    if (hit.members.length > 1) { zoomToCluster(hit); return }
    const pin = hit.members[0]
    setSelected(s => (s?.name === pin.name ? null : pin))
  }, [hitAt, zoomToCluster])

  const onDoubleClick = useCallback(e => {
    const p = localPoint(e)
    const { w, h } = sizeRef.current
    apply(zoomAt(viewRef.current, 1.8, p.x, p.y, w, h))
  }, [apply])

  const zoomButton = useCallback(factor => {
    const { w, h } = sizeRef.current
    apply(zoomAt(viewRef.current, factor, w / 2, h / 2, w, h))
  }, [apply])

  const resetView = useCallback(() => {
    setSelected(null)
    apply(defaultView())
  }, [apply, defaultView])

  const selectFromList = useCallback(pin => {
    const { w, h } = sizeRef.current
    if (selected?.name === pin.name) {
      setSelected(null)
      apply(defaultView())
      return
    }
    setSelected(pin)
    const p = project(pin.lat, pin.lon)
    apply(centerOn(p.x, p.y, PIN_ZOOM, w, h))
  }, [selected, apply, defaultView])

  // ── Drawing ────────────────────────────────────────────────────────────────

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap   = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')

    const palette = theme === 'dark' ? darkPalette : lightPalette
    const css = getComputedStyle(document.documentElement)
    const land  = css.getPropertyValue('--land').trim()  || palette.land
    const coast = css.getPropertyValue('--coast').trim() || palette.coast
    const grid  = theme === 'dark' ? 'rgba(120,158,224,0.11)' : 'rgba(30,80,180,0.10)'
    // Red and blue carry meaning on this page. Everything that is not where I
    // live now and not where I grew up is pencil.
    const inkFor = kind =>
      kind === 'home' ? palette.redPen : kind === 'current' ? palette.bluePen : palette.pencil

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

    // Greedy, in screen space. Because it re-runs every frame against the
    // current transform, zooming pulls clusters apart with no extra machinery:
    // the seven cities inside 5deg of central Europe are one mark at 1x and
    // seven labelled pins at 8x.
    const buildClusters = view => {
      const out = []
      for (const p of pins) {
        const w = project(p.lat, p.lon)
        const x = w.x * view.scale + view.tx
        const y = w.y * view.scale + view.ty
        const hit = out.find(c => Math.hypot(c.x - x, c.y - y) < CLUSTER_PX)
        if (hit) {
          hit.members.push(p)
          const n = hit.members.length
          hit.x += (x - hit.x) / n
          hit.y += (y - hit.y) / n
        } else {
          out.push({ x, y, members: [p] })
        }
      }
      for (const c of out) {
        c.kind = c.members.some(m => m.type === 'home') ? 'home'
          : c.members.some(m => m.type === 'current') ? 'current' : 'visited'
        c.selected = !!selected && c.members.some(m => m.name === selected.name)
      }
      return out
    }

    function draw() {
      const { w: VW, h: VH } = sizeRef.current
      const view = viewRef.current
      ctx.clearRect(0, 0, VW, VH)

      // Equator and prime meridian only. A full graticule would compete with
      // the ruled page showing through behind the map.
      const eq = project(0, 0)
      const eqY = eq.y * view.scale + view.ty
      const pmX = (MAP_W / 2) * view.scale + view.tx
      ctx.strokeStyle = grid
      ctx.lineWidth = 1
      ctx.setLineDash([3, 5])
      ctx.beginPath()
      ctx.moveTo(0, eqY); ctx.lineTo(VW, eqY)
      ctx.moveTo(pmX, 0); ctx.lineTo(pmX, VH)
      ctx.stroke()
      ctx.setLineDash([])

      // Land: a faint wash under a single inked coastline, the way you would
      // shade in a traced map rather than print one. The line width divides by
      // the scale so the ink stays 0.9px at 8x instead of becoming a smear.
      ctx.save()
      ctx.translate(view.tx, view.ty)
      ctx.scale(view.scale, view.scale)
      tracePath()
      ctx.fillStyle = land
      ctx.fill('evenodd')
      ctx.strokeStyle = coast
      ctx.lineWidth = 0.9 / view.scale
      ctx.lineJoin = 'round'
      ctx.stroke()
      ctx.restore()

      const clusters = buildClusters(view)
      clustersRef.current = clusters
      const onScreen = clusters.filter(c => c.x > -40 && c.x < VW + 40 && c.y > -40 && c.y < VH + 40)

      ctx.font = '500 10px "JetBrains Mono", monospace'

      // Pass 1: the marks. Pins keep their screen size at every zoom.
      for (const c of onScreen) {
        const color = inkFor(c.kind)
        const many = c.members.length > 1
        ctx.strokeStyle = color
        ctx.lineWidth = 1.2
        ctx.beginPath()
        const r = many ? 10 : (c.selected ? 11 : 6 + Math.sin(pulse) * 1.6)
        ctx.arc(c.x, c.y, r, 0, Math.PI * 2)
        ctx.stroke()

        if (many) {
          ctx.fillStyle = color
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(String(c.members.length), c.x, c.y + 0.5)
          ctx.textAlign = 'left'
          ctx.textBaseline = 'alphabetic'
        } else {
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.arc(c.x, c.y, c.selected ? 5 : 3.2, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // Pass 2: the labels. Right side, then left side, then give up -- the old
      // code pushed a colliding label down 12px without limit, which at this
      // density stacked names into columns unrelated to their pins. A dropped
      // label costs nothing: the pin is still there, the list is still below,
      // and zooming in makes room.
      const placed = []
      const free = (lx, ly, w) => !placed.some(
        r => Math.abs(r.y - ly) < 11 && lx < r.x + r.w + 4 && lx + w + 4 > r.x,
      )
      const clearOfPins = (self, ly, left, right) => !onScreen.some(
        o => o !== self && Math.abs(o.y - ly) < 12 && o.x > left - 6 && o.x < right + 6,
      )

      const label = (c, force) => {
        // A selected place is always named, even when it is riding inside a
        // cluster -- West Lafayette and Indianapolis stay within 16px of each
        // other even at 8x, and the one pin that says "here, now" should never
        // be reduced to a bare count.
        const place = c.members.length === 1
          ? c.members[0]
          : c.members.find(m => m.name === selected?.name) || c.members[0]
        const w = ctx.measureText(place.name).width
        const ly = c.y + 4
        const right = c.x + 14
        const left  = c.x - 14 - w
        let lx = null
        if (right + w < VW && free(right, ly, w) && clearOfPins(c, ly, right, right + w)) lx = right
        else if (left > 0 && free(left, ly, w) && clearOfPins(c, ly, left, left + w)) lx = left
        else if (force) lx = right + w < VW ? right : left
        if (lx === null) return
        placed.push({ x: lx, y: ly, w })
        ctx.textAlign = 'left'
        ctx.fillStyle = c.selected ? palette.ink : palette.pencil
        ctx.fillText(place.name, lx, ly)
      }

      for (const c of onScreen) {
        if (c.members.length === 1 && !c.selected) label(c, false)
      }
      // The selected pin always gets its name, drawn last and on top.
      for (const c of onScreen) {
        if (c.selected) label(c, true)
      }
    }

    drawRef.current = draw

    // The canvas fills the wrapper, which is a fixed 8 line-units tall and at
    // most 700 wide. Setting the display size inline here beat the stylesheet
    // once, which is how the canvas ended up 700px wide inside a 375px phone
    // with half the world clipped off the right-hand side. It is CSS's job.
    const dpr = window.devicePixelRatio || 1
    const measure = () => {
      const rect = canvas.getBoundingClientRect()
      const w = Math.round(rect.width) || MAP_W
      const h = Math.round(rect.height) || MAP_H
      sizeRef.current = { w, h }
      canvas.width  = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Re-clamp rather than re-centre: a reader who has panned somewhere keeps
      // their place when the window changes size.
      viewRef.current = clampView(viewRef.current, w, h)
    }

    measure()
    // Only the very first run picks the opening view. This effect also re-runs
    // on theme and on every hover, and re-centring there would yank the map out
    // from under anyone who had panned away.
    if (!initedRef.current) {
      initedRef.current = true
      viewRef.current = defaultView()
    }

    const ro = new ResizeObserver(() => { measure(); draw() })
    ro.observe(wrap)

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      draw()
      return () => { ro.disconnect(); drawRef.current = null }
    }

    // The pins only breathe while the map is on screen. A canvas repainting at
    // 60fps behind six screens of scroll is pure battery burn.
    let running = false
    const loop = () => { pulse += 0.045; draw(); raf = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) { running = true; loop() }
      else if (!entry.isIntersecting && running) { running = false; cancelAnimationFrame(raf) }
    }, { threshold: 0 })

    draw()
    io.observe(wrap)

    return () => {
      io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); drawRef.current = null
    }
  }, [theme, selected, pins, defaultView])

  // Grouped for the eye only. The buttons stay a flat sequence in the DOM, so
  // the reading order a screen reader gets is exactly what it was before.
  const groups = useMemo(() => {
    const order = []
    const byCountry = new Map()
    pins.forEach(p => {
      if (!byCountry.has(p.country)) { byCountry.set(p.country, []); order.push(p.country) }
      byCountry.get(p.country).push(p)
    })
    const rank = country => {
      const items = byCountry.get(country)
      if (items.some(p => p.type === 'home')) return 0
      if (items.some(p => p.type === 'current')) return 1
      return 2
    }
    return order
      .map((country, i) => ({ country, items: byCountry.get(country), i }))
      .sort((a, b) => rank(a.country) - rank(b.country) || a.i - b.i)
  }, [pins])

  return (
    <Section id="placesmap" eyebrow={places.eyebrow} signal={places.signal} title={places.title}>
      <div className="map-container">
        <p className="map-intro">{places.intro}</p>

        <div className="map-wrapper" ref={wrapRef}>
          <canvas
            ref={canvasRef}
            className="map-canvas"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            onPointerLeave={() => { if (pointersRef.current.size === 0) setSelected(null) }}
            onDoubleClick={onDoubleClick}
            aria-hidden="true"
          />
          {/* Absolutely positioned inside a fixed-height frame, so these cost
              the 36px grid nothing. */}
          <div className="map-zoom">
            <button type="button" className="map-zoom-btn" aria-label={places.controls.zoomIn}
                    onClick={() => zoomButton(1.8)}>
              <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true" focusable="false">
                <path d="M6.5 1v11M1 6.5h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>
            <button type="button" className="map-zoom-btn" aria-label={places.controls.zoomOut}
                    onClick={() => zoomButton(1 / 1.8)}>
              <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true" focusable="false">
                <path d="M1 6.5h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>
            <button type="button" className="map-zoom-btn" aria-label={places.controls.reset}
                    onClick={resetView}>
              <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true" focusable="false">
                <path d="M2 6.5a4.5 4.5 0 1 1 1.5 3.35" stroke="currentColor" strokeWidth="1.4"
                      strokeLinecap="round" fill="none" />
                <path d="M2 3v3.5h3.5" stroke="currentColor" strokeWidth="1.4"
                      strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </button>
          </div>
        </div>

        <p className="map-scroll-hint">{places.scrollHint}</p>

        {/* The canvas is decorative. These buttons are the real control, so the
            map works by keyboard and on a touchscreen, where hover does not exist. */}
        <div className="map-pins">
          {groups.map(g => (
            <Fragment key={g.country}>
              <span className="map-pin-country" aria-hidden="true">{g.country}</span>
              {g.items.map(p => (
                <button
                  key={p.name}
                  type="button"
                  className={`map-pin-btn${selected?.name === p.name ? ' map-pin-active' : ''}`}
                  onClick={() => selectFromList(p)}
                  aria-pressed={selected?.name === p.name}
                >
                  {p.name}
                </button>
              ))}
            </Fragment>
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

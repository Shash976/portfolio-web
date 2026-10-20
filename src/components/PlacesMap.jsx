import { Fragment, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps'
import Section from './Section'
import { places } from '../content/places'
import { land } from '../data/land'
import {
  MAP_W, MAP_H, morphProjection, morphT, sphereBounds, centerOf,
} from './places/morphProjection'
import { buildClusters, clusterLabel } from './places/clusters'

const CLUSTER_PX = 18

const MIN_ZOOM = 1
const MAX_ZOOM = 8   // still separates Venice from Florence, 1.1 deg apart

// Opening view. Centred on the anchor pin's longitude so West Lafayette is in
// frame on a narrow viewport, and on the frame's own centre latitude so nothing
// is nudged off the top or bottom.
const FRAME_CENTER_LAT_VIEW = 10

// The map sits mid-page. Capturing the wheel to zoom would trap the reader
// every time the cursor crossed it, so the wheel is rejected outright and zoom
// is by pinch, double-click or the buttons.
const filterZoomEvent = event => event.type !== 'wheel' && !event.ctrlKey && !event.button

// JetBrains Mono at 10px has an advance of exactly 6px, so a label's width is
// its length times six. That is why the labels are mono: it makes collision
// detection free, where getComputedTextLength() would cost a reflow per label
// per frame.
const LABEL_PX = 6
const labelWidth = name => name.length * LABEL_PX

// The land path is the expensive thing on this map and it only depends on the
// projection, so it is kept out of the way of anything that changes on hover or
// on pan.
const Land = memo(function Land() {
  return (
    <Geographies geography={land}>
      {({ geographies }) => geographies.map((geo, i) => (
        // tabIndex={-1} is not optional. Geography hardcodes tabIndex="0"
        // (dist/index.js:546), which would put a focus stop on a path inside an
        // aria-hidden SVG -- focus landing on something screen readers cannot
        // see. restProps is spread last, so this override takes.
        <Geography key={i} geography={geo} className="map-land" tabIndex={-1} />
      ))}
    </Geographies>
  )
})

/**
 * Places the names beside their pins: right of the pin, else left of it, else
 * not at all.
 *
 * Dropping a label is deliberate. The canvas version pushed a colliding label
 * down 12px without limit, which at this density stacked names into columns
 * unrelated to the pins they named. A dropped label costs nothing -- the pin is
 * still drawn, the button list is still below, and zooming in makes room.
 */
function layoutLabels(clusters, selectedName) {
  const placed = []
  const out = []

  const free = (lx, ly, w) => !placed.some(
    r => Math.abs(r.y - ly) < 11 && lx < r.x + r.w + 4 && lx + w + 4 > r.x,
  )
  const clearOfPins = (self, ly, left, right) => !clusters.some(
    o => o !== self && Math.abs(o.y - ly) < 12 && o.x > left - 6 && o.x < right + 6,
  )

  const place = (c, force) => {
    const pin = clusterLabel(c, selectedName)
    const w = labelWidth(pin.name)
    const ly = c.y + 4
    const right = c.x + 14
    const left = c.x - 14 - w

    let lx = null
    if (right + w < MAP_W && free(right, ly, w) && clearOfPins(c, ly, right, right + w)) lx = right
    else if (left > 0 && free(left, ly, w) && clearOfPins(c, ly, left, left + w)) lx = left
    else if (force) lx = right + w < MAP_W ? right : left
    if (lx === null) return

    placed.push({ x: lx, y: ly, w })
    out.push({ key: pin.name, x: lx, y: ly, name: pin.name, selected: c.selected })
  }

  for (const c of clusters) if (c.members.length === 1 && !c.selected) place(c, false)
  // The selected pin is always named, and drawn last so it sits on top.
  for (const c of clusters) if (c.selected) place(c, true)
  return out
}

export default function PlacesMap() {
  const [selected, setSelected] = useState(null)
  const pins = places.pins

  // Two pieces of state, with a strict division of labour.
  //
  //   view      what we have told the map to do. Drives the controlled
  //             center/zoom props, and drives the morph.
  //   transform what the map is actually showing, as { x, y, k }. Drives
  //             clustering and label placement, nothing else.
  //
  // During a gesture d3 owns the transform and `view` sits still. At every
  // other time `view` leads and the transform is derived from it.
  const [view, setView] = useState({ center: [0, FRAME_CENTER_LAT_VIEW], zoom: 1 })
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 })

  // Derived from the commanded zoom, NOT from transform.k. Feeding this from
  // the live transform reintroduces a feedback loop between the projection and
  // the re-anchor, which can sit and oscillate at a quantisation boundary.
  const t = morphT(view.zoom)
  const projection = useMemo(() => morphProjection(t), [t])
  const translateExtent = useMemo(() => sphereBounds(projection), [projection])

  const transformRef = useRef(transform)
  transformRef.current = transform
  const projectionRef = useRef(projection)
  projectionRef.current = projection

  // react-simple-maps suppresses onMove while it applies a controlled
  // transform, so a fly-to, a zoom button or a cluster click would otherwise
  // leave `transform` stale and the pins stranded where they were. Derive it
  // instead. This cannot loop: `t` does not depend on `transform`.
  useEffect(() => {
    const [px, py] = projection(view.center)
    setTransform({
      x: MAP_W / 2 - px * view.zoom,
      y: MAP_H / 2 - py * view.zoom,
      k: view.zoom,
    })
  }, [view, projection])

  const clusters = useMemo(() => {
    const cs = buildClusters(pins, projection, transform, CLUSTER_PX)
    for (const c of cs) c.selected = !!selected && c.members.some(m => m.name === selected.name)
    return cs
  }, [pins, projection, transform.x, transform.y, transform.k, selected])

  const labels = useMemo(() => layoutLabels(clusters, selected?.name), [clusters, selected])

  // Grouped for the eye only. The buttons stay a flat sequence in the DOM, so a
  // screen reader gets exactly the reading order it got before.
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

  const equatorY = projection([0, 0])[1]
  const meridianX = projection([0, 0])[0]

  // The nudge is load-bearing, however silly it looks.
  //
  // rsm's own handleZoomEnd writes lastPosition from this same transform
  // *before* calling us, so pushing the identical centre straight back would
  // hit the guard at dist/index.js:757 and skip the re-derivation entirely --
  // and when the gesture has crossed a morph step, that leaves the new
  // projection's geometry sitting under the old transform. The lurch. An
  // alternating 1e-9 degree offset, about 0.1mm on the ground, keeps the guard
  // open. It is invisible and it is cheaper than forking the library.
  //
  // What shipped: the morph band is T_START = 1.15 to T_END = 2.2, unchanged
  // from Task 2 -- the button path steps through it cleanly, with no jump. A
  // live pinch holds its shape and reprojects on release, which is the
  // documented consequence of driving `t` from the commanded zoom.
  const nudge = useRef(1)
  const onMoveEnd = useCallback(({ coordinates, zoom }) => {
    nudge.current = -nudge.current
    setView({ center: [coordinates[0] + nudge.current * 1e-9, coordinates[1]], zoom })
  }, [])

  const zoomBy = useCallback(factor => {
    setView({
      center: centerOf(projectionRef.current, transformRef.current),
      zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, transformRef.current.k * factor)),
    })
  }, [])

  const resetView = useCallback(() => {
    setSelected(null)
    setView({ center: [0, FRAME_CENTER_LAT_VIEW], zoom: 1 })
  }, [])

  // A cluster opens; a single pin selects. Zooming to a cluster's own extent
  // rather than a fixed step means one click always separates its members.
  const onClusterClick = useCallback(cluster => {
    if (cluster.members.length === 1) {
      const pin = cluster.members[0]
      setSelected(s => (s?.name === pin.name ? null : pin))
      return
    }
    const lons = cluster.members.map(m => m.lon)
    const lats = cluster.members.map(m => m.lat)
    const spanLon = Math.max(...lons) - Math.min(...lons)
    const spanLat = Math.max(...lats) - Math.min(...lats)
    // Cities sharing a coordinate give no span to fit to, so step in rather
    // than dividing by ~zero and slamming straight to MAX_ZOOM.
    const zoom = (spanLon < 0.01 && spanLat < 0.01)
      ? Math.min(MAX_ZOOM, transformRef.current.k * 2.5)
      : Math.min(MAX_ZOOM, Math.max(
        transformRef.current.k * 1.5,
        Math.min(240 / Math.max(spanLon, 0.5), 100 / Math.max(spanLat, 0.5)),
      ))
    setView({
      center: [(Math.min(...lons) + Math.max(...lons)) / 2,
        (Math.min(...lats) + Math.max(...lats)) / 2],
      zoom,
    })
  }, [])

  return (
    <Section id="placesmap" eyebrow={places.eyebrow} signal={places.signal} title={places.title}>
      <div className="map-container">
        <p className="map-intro">{places.intro}</p>

        <div className="map-wrapper">
          <ComposableMap
            projection={projection}
            width={MAP_W}
            height={MAP_H}
            className="map-svg"
            aria-hidden="true"
          >
            <ZoomableGroup
              center={view.center}
              zoom={view.zoom}
              minZoom={MIN_ZOOM}
              maxZoom={MAX_ZOOM}
              translateExtent={translateExtent}
              filterZoomEvent={filterZoomEvent}
              onMove={({ x, y, zoom }) => setTransform({ x, y, k: zoom })}
              onMoveEnd={onMoveEnd}
            >
              {/* Equator and prime meridian only. A full graticule would compete
                  with the ruled page showing through behind the map. They are in
                  plane coordinates, so they belong inside the group and scale
                  with the land. */}
              <line className="map-grid" x1={0} y1={equatorY} x2={MAP_W} y2={equatorY} />
              <line className="map-grid" x1={meridianX} y1={0} x2={meridianX} y2={MAP_H} />

              <Land />
            </ZoomableGroup>

            {/* Marks and labels are placed in screen space -- buildClusters has
                already folded the transform in -- so they sit outside the group,
                not inside its scaled coordinate system. */}
            <g className="map-marks">
              {clusters.map((c, i) => (
                <g key={i} transform={`translate(${c.x} ${c.y})`}
                   className={`map-pin map-pin-${c.kind}${c.selected ? ' is-selected' : ''}`}
                   onClick={() => onClusterClick(c)}
                   style={{ cursor: 'pointer' }}>
                  {c.members.length > 1 ? (
                    <>
                      <circle className="map-pin-ring" r={10} />
                      <text className="map-pin-count" y={3.5}>{c.members.length}</text>
                    </>
                  ) : (
                    <>
                      <circle className="map-pin-ring" r={c.selected ? 11 : 7} />
                      <circle className="map-pin-dot" r={c.selected ? 5 : 3.2} />
                    </>
                  )}
                </g>
              ))}
            </g>

            <g className="map-labels">
              {labels.map(l => (
                <text key={l.key} x={l.x} y={l.y}
                      className={`map-label${l.selected ? ' is-selected' : ''}`}>
                  {l.name}
                </text>
              ))}
            </g>
          </ComposableMap>

          {/* Absolutely positioned inside a fixed-height frame, so these cost
              the 28px grid nothing. */}
          <div className="map-zoom">
            <button type="button" className="map-zoom-btn" aria-label={places.controls.zoomIn}
                    onClick={() => zoomBy(1.8)}>
              <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true" focusable="false">
                <path d="M6.5 1v11M1 6.5h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>
            <button type="button" className="map-zoom-btn" aria-label={places.controls.zoomOut}
                    onClick={() => zoomBy(1 / 1.8)}>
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

        {/* The map is decorative. These buttons are the real control, so the
            section works by keyboard and on a touchscreen, where hover does not
            exist. */}
        <div className="map-pins">
          {groups.map(g => (
            <Fragment key={g.country}>
              <span className="map-pin-country" aria-hidden="true">{g.country}</span>
              {g.items.map(p => (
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
                {selected.type === 'home' && <span className="map-red-pen">[ home ] </span>}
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

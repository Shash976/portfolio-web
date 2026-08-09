import { Fragment, memo, useMemo, useState } from 'react'
import { ComposableMap, Geographies, Geography } from 'react-simple-maps'
import Section from './Section'
import { places } from '../content/places'
import { land } from '../data/land'
import { MAP_W, MAP_H, morphProjection } from './places/morphProjection'
import { buildClusters, clusterLabel } from './places/clusters'

const CLUSTER_PX = 18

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

  // Task 5 replaces the frozen values below with live zoom state.
  const projection = useMemo(() => morphProjection(0), [])
  const transform = { x: 0, y: 0, k: 1 }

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
            {/* Equator and prime meridian only. A full graticule would compete
                with the ruled page showing through behind the map. */}
            <line className="map-grid" x1={0} y1={equatorY} x2={MAP_W} y2={equatorY} />
            <line className="map-grid" x1={meridianX} y1={0} x2={meridianX} y2={MAP_H} />

            <Land />

            <g className="map-marks">
              {clusters.map((c, i) => (
                <g key={i} transform={`translate(${c.x} ${c.y})`}
                   className={`map-pin map-pin-${c.kind}${c.selected ? ' is-selected' : ''}`}>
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

// Generates src/data/coastlines.js from Natural Earth 110m land polygons.
// Run with: node gen-coastlines.mjs > ../../src/data/coastlines.js
import { writeFileSync } from 'node:fs'

const URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson'

// Map crops Antarctica; anything entirely below this is dropped.
const LAT_FLOOR = -58
const TOLERANCE = 0.7        // degrees, roughly 1.4px on a 700px-wide map
const MIN_SPAN  = 2.2        // degrees; drops specks that render as one dot

function perpDist([x, y], [x1, y1], [x2, y2]) {
  const dx = x2 - x1, dy = y2 - y1
  if (dx === 0 && dy === 0) return Math.hypot(x - x1, y - y1)
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy))
}

function simplify(points, tol) {
  if (points.length < 3) return points
  let maxD = 0, idx = 0
  for (let i = 1; i < points.length - 1; i++) {
    const d = perpDist(points[i], points[0], points[points.length - 1])
    if (d > maxD) { maxD = d; idx = i }
  }
  if (maxD <= tol) return [points[0], points[points.length - 1]]
  return [
    ...simplify(points.slice(0, idx + 1), tol).slice(0, -1),
    ...simplify(points.slice(idx), tol),
  ]
}

const res = await fetch(URL)
const geo = await res.json()

const rings = []
for (const f of geo.features) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  for (const poly of polys) rings.push(poly[0])   // exterior ring only
}

const out = []
for (const ring of rings) {
  const lats = ring.map(p => p[1]), lons = ring.map(p => p[0])
  const latMax = Math.max(...lats), latMin = Math.min(...lats)
  const lonSpan = Math.max(...lons) - Math.min(...lons)
  if (latMax < LAT_FLOOR) continue
  if (Math.max(lonSpan, latMax - latMin) < MIN_SPAN) continue

  const s = simplify(ring, TOLERANCE).map(([lon, lat]) => [
    Math.round(lon * 10) / 10,
    Math.round(lat * 10) / 10,
  ])
  // Drop consecutive duplicates introduced by rounding
  const dedup = s.filter((p, i) => i === 0 || p[0] !== s[i - 1][0] || p[1] !== s[i - 1][1])
  if (dedup.length < 4) continue
  out.push(dedup)
}

out.sort((a, b) => b.length - a.length)

const total = out.reduce((n, r) => n + r.length, 0)
const body = out.map(r => '  [' + r.map(p => `[${p[0]},${p[1]}]`).join(',') + '],').join('\n')

writeFileSync(process.argv[2], `// GENERATED FILE -- do not hand-edit.
//
// Simplified world coastlines from Natural Earth 110m land polygons, as closed
// rings of [lon, lat]. Regenerate with scripts/gen-coastlines.mjs if you ever
// need more or less detail; TOLERANCE there is in degrees.
//
// ${out.length} rings, ${total} points.
export const coastlines = [
${body}
]
`)
console.error(`rings=${out.length} points=${total}`)

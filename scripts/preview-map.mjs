// Renders the Places map to a standalone SVG so you can check the outlines
// without opening the site. Uses the same projection as PlacesMap.jsx.
//
//   node scripts/preview-map.mjs map-preview.svg
import { writeFileSync } from 'node:fs'
import { coastlines } from '../src/data/coastlines.js'
import { places } from '../src/content/places.js'

const W = 700, H = 288, LAT_TOP = 84
const LAT_SPAN = 360 * (H / W)
const project = (lat, lon) => ({
  x: (lon + 180) * (W / 360),
  y: (LAT_TOP - lat) * (H / LAT_SPAN),
})

const path = coastlines.map(ring =>
  ring.map(([lon, lat], i) => {
    const { x, y } = project(lat, lon)
    return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`
  }).join('') + 'Z'
).join(' ')

const eq = project(0, 0)
const pins = places.pins.map(p => {
  const { x, y } = project(p.lat, p.lon)
  const c = p.type === 'home' ? '#B8431A' : '#2B4B9E'
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${c}"/>
  <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="none" stroke="${c}" stroke-width="1.2"/>
  <text x="${(x + 14).toFixed(1)}" y="${(y + 4).toFixed(1)}" font-family="monospace" font-size="10" fill="#6E6154">${p.name}</text>`
}).join('\n  ')

writeFileSync(process.argv[2] ?? 'map-preview.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#FDFCF8"/>
  <g stroke="rgba(30,80,180,0.10)" stroke-width="1" stroke-dasharray="3 5">
    <line x1="0" y1="${eq.y.toFixed(1)}" x2="${W}" y2="${eq.y.toFixed(1)}"/>
    <line x1="${W / 2}" y1="0" x2="${W / 2}" y2="${H}"/>
  </g>
  <path d="${path}" fill="rgba(28,25,23,0.055)" fill-rule="evenodd"
        stroke="rgba(28,25,23,0.38)" stroke-width="0.9" stroke-linejoin="round"/>
  ${pins}
</svg>
`)
console.error('wrote', process.argv[2])

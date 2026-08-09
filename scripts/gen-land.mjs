// Fetches Natural Earth 110m *land* (no country borders, by design) from
// world-atlas and writes it as an ES module.
//
//   node scripts/gen-land.mjs
//
// Land only is a deliberate choice: a portfolio page has nothing to gain from
// drawing a boundary. Do not swap this for countries-110m.json.
//
// land-50m.json is the next step up in detail at ten times the size. It was
// considered and rejected -- the coastline here is scenery, not content.
import { writeFile } from 'node:fs/promises'
import { URL } from 'node:url'

const FETCH_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json'
const OUT = new URL('../src/data/land.js', import.meta.url)

const res = await fetch(FETCH_URL)
if (!res.ok) throw new Error(`${FETCH_URL} -> ${res.status} ${res.statusText}`)
const topology = await res.json()

const object = topology.objects?.land
if (object?.type !== 'GeometryCollection') {
  // react-simple-maps' getFeatures reads .features off topojson.feature(),
  // which is only defined for a GeometryCollection. See the spec.
  throw new Error(`expected objects.land to be a GeometryCollection, got ${object?.type}`)
}

const points = topology.arcs.reduce((n, arc) => n + arc.length, 0)

await writeFile(OUT, `// GENERATED FILE -- do not hand-edit.
//
// Natural Earth 110m land, as TopoJSON. Land only: there are no country
// borders in this file. Regenerate with \`node scripts/gen-land.mjs\`.
//
// ${topology.arcs.length} arcs, ${points} points.
export const land = ${JSON.stringify(topology)}
`, 'utf8')

console.log(`wrote src/data/land.js -- ${topology.arcs.length} arcs, ${points} points`)

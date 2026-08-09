// node scripts/check-land.mjs
import assert from 'node:assert/strict'
import { land } from '../src/data/land.js'

assert.equal(land.type, 'Topology', 'must be a TopoJSON topology')
assert.deepEqual(Object.keys(land.objects), ['land'], 'exactly one object, named land')
assert.equal(land.objects.land.type, 'GeometryCollection',
  'react-simple-maps getFeatures requires a GeometryCollection')
assert.ok(land.objects.land.geometries.length >= 1, 'at least one geometry')

const points = land.arcs.reduce((n, arc) => n + arc.length, 0)
assert.ok(points > 4000, `expected the full 110m outline, got ${points} points`)

// No borders. A land-only topology has no per-feature country identity.
for (const g of land.objects.land.geometries) {
  assert.ok(!g.id, `geometry carries an id (${g.id}) -- this looks like countries data`)
  assert.ok(!g.properties?.name, 'geometry carries a name -- this looks like countries data')
}

console.log(`ok -- ${land.arcs.length} arcs, ${points} points, land only`)

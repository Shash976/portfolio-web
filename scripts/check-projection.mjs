// node scripts/check-projection.mjs
//
// The inverse in morphProjection.js rests on two properties of the Equal
// Earth / equirectangular pair. Neither is guaranteed by d3's API, so both are
// asserted here rather than assumed. If d3-geo ever changes, this is what
// catches it.
import assert from 'node:assert/strict'
import { geoPath } from 'd3-geo'
import {
  MAP_W, MAP_H, morphRaw, morphProjection, morphT, sphereBounds, centerOf,
} from '../src/components/places/morphProjection.js'

const SPHERE = { type: 'Sphere' }
const TS = [0, 0.25, 0.5, 0.75, 1]

// 1. x is exactly linear in lambda, and y does not depend on lambda at all.
for (const t of TS) {
  const raw = morphRaw(t)
  for (const phi of [-1.5, -1.2, -0.5, 0, 0.5, 1.2, 1.5]) {
    const [x1, y1] = raw(1, phi)
    const [x2, y2] = raw(2, phi)
    assert.ok(Math.abs(x2 / x1 - 2) < 1e-12, `t=${t} phi=${phi}: x not linear in lambda`)
    assert.equal(y1, y2, `t=${t} phi=${phi}: y depends on lambda`)
  }
}

// 2. y is strictly increasing in phi, which is what makes bisection valid.
for (const t of TS) {
  const raw = morphRaw(t)
  let prev = -Infinity
  for (let i = 0; i <= 2000; i++) {
    const phi = -Math.PI / 2 + (i / 2000) * Math.PI
    const y = raw(0, phi)[1]
    assert.ok(y > prev, `t=${t}: y not strictly increasing at phi=${phi}`)
    prev = y
  }
}

// 3. Round trip, through the fitted projection rather than the raw one.
const PLACES = [
  [78.49, 17.38], [-86.92, 40.42], [151.21, -33.87], [-122.42, 37.77],
  [77.58, 34.15], [36.82, -1.29], [139.76, 35.68], [0, 0],
  [179.9, 84], [-179.9, -84],
]
for (const t of TS) {
  const p = morphProjection(t)
  for (const c of PLACES) {
    const back = p.invert(p(c))
    const err = Math.max(Math.abs(back[0] - c[0]), Math.abs(back[1] - c[1]))
    assert.ok(err < 1e-9, `t=${t} ${JSON.stringify(c)}: round-trip error ${err}`)
  }
}

// 4. Framing. t=1 must reproduce the canvas map's hand-picked crop of
//    84N..64.1S, and every pin must be inside the frame at both extremes.
const edges = t => {
  const p = morphProjection(t)
  return [p.invert([MAP_W / 2, 0])[1], p.invert([MAP_W / 2, MAP_H])[1]]
}
const [top1, bot1] = edges(1)
assert.ok(Math.abs(top1 - 84.1) < 0.2, `t=1 top edge ${top1}, expected ~84.1`)
assert.ok(Math.abs(bot1 + 64.1) < 0.2, `t=1 bottom edge ${bot1}, expected ~-64.1`)

const LATS = [17.38, 40.42, 42.36, 25.43, 37.77, 35.68, 34.39, 35.01, 13.75,
  12.93, 46.56, 46.05, 50.08, 48.21, 41.90, 43.77, 45.44, 34.05, 41.88, -1.29,
  -33.87, -37.81, -27.47, 4.17, 1.35, 3.14, -6.21, -8.65, 13.08, 28.61, 19.07,
  9.97, 34.15, 49.28, 39.77, 40.71, 35.23, 7.88, 15.49]
for (const t of [0, 1]) {
  const p = morphProjection(t)
  for (const lat of LATS) {
    const y = p([0, lat])[1]
    assert.ok(y >= 0 && y <= MAP_H, `t=${t}: pin at ${lat}N projects to y=${y}, outside 0..${MAP_H}`)
  }
}

// 5. fitWidth means the sphere spans the frame horizontally at every t.
for (const t of TS) {
  const [[x0, y0], [x1, y1]] = sphereBounds(morphProjection(t))
  assert.ok(Math.abs(x0) < 0.5 && Math.abs(x1 - MAP_W) < 0.5, `t=${t}: x bounds ${x0}..${x1}`)
  assert.ok(y1 - y0 > MAP_H, `t=${t}: sphere shorter than the frame, nothing would be cropped`)
}

// 6. morphT is clamped, quantised and monotonic.
assert.equal(morphT(1), 0)
assert.equal(morphT(1.15), 0)
assert.equal(morphT(0.5), 0, 'below the band, clamps to Equal Earth')
assert.equal(morphT(2.2), 1)
assert.equal(morphT(8), 1, 'above the band, clamps to equirectangular')
let prevT = -1
const seen = new Set()
for (let z = 1; z <= 8; z += 0.001) {
  const t = morphT(z)
  assert.ok(t >= prevT - 1e-12, `morphT not monotonic at zoom=${z}`)
  assert.ok(t >= 0 && t <= 1, `morphT out of range at zoom=${z}: ${t}`)
  prevT = t
  seen.add(t)
}
assert.ok(seen.size <= 16, `expected at most 16 distinct t values, got ${seen.size}`)

// 7. centerOf must invert the transform react-simple-maps applies.
//
//    The transform is constructed here from a centre and a zoom, the way rsm
//    constructs it, rather than from arbitrary x/y. That is deliberate. A plane
//    point can sit inside the sphere's bounding box and still be off the map --
//    Equal Earth spans only x 122..578 at 74N, against a bbox of 0..700 -- and
//    inverting a point that is off the map is meaningless. The real map never
//    reaches those states because translateExtent confines the frame centre to
//    x 58..642 at k=6. An earlier version of this check asserted against
//    { x: 300, y: 90, k: 6 }, which is exactly such an unreachable state, and
//    failed on correct code.
for (const t of [0, 0.5, 1]) {
  const p = morphProjection(t)
  for (const centre of [[0, 10], [-86.92, 40.42], [78.49, 17.38], [151.21, -33.87]]) {
    for (const k of [1, 2.5, 6]) {
      const [px, py] = p(centre)
      const transform = { x: MAP_W / 2 - px * k, y: MAP_H / 2 - py * k, k }
      const got = centerOf(p, transform)
      assert.ok(Math.abs(got[0] - centre[0]) < 1e-9,
        `t=${t} k=${k}: centerOf lon ${got[0]}, expected ${centre[0]}`)
      assert.ok(Math.abs(got[1] - centre[1]) < 1e-9,
        `t=${t} k=${k}: centerOf lat ${got[1]}, expected ${centre[1]}`)
    }
  }
}

// 8. The sphere path must actually render. A projection whose path is empty
//    draws a blank map, which is the failure mode that is easiest to miss.
for (const t of TS) {
  const d = geoPath(morphProjection(t))(SPHERE)
  assert.ok(d && d.length > 100, `t=${t}: sphere path is empty`)
}

console.log('ok -- projection separable, monotonic, invertible and framed')

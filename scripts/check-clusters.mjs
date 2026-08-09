// node scripts/check-clusters.mjs
import assert from 'node:assert/strict'
import { buildClusters, clusterLabel } from '../src/components/places/clusters.js'

// A trivial projection: one degree to one unit, so the arithmetic below can be
// read off by hand.
const project = ([lon, lat]) => [lon, -lat]
const IDENTITY = { x: 0, y: 0, k: 1 }
const pin = (name, lon, lat, type = 'visited') => ({ name, lon, lat, type })

// 1. Far-apart pins never merge.
{
  const pins = [pin('A', 0, 0), pin('B', 100, 0), pin('C', -100, 0)]
  const cs = buildClusters(pins, project, IDENTITY, 18)
  assert.equal(cs.length, 3)
  assert.ok(cs.every(c => c.members.length === 1))
}

// 2. Pins inside the radius merge, and the cluster sits at their mean.
{
  const pins = [pin('A', 0, 0), pin('B', 10, 0)]
  const cs = buildClusters(pins, project, IDENTITY, 18)
  assert.equal(cs.length, 1)
  assert.equal(cs[0].members.length, 2)
  assert.ok(Math.abs(cs[0].x - 5) < 1e-9, `cluster x ${cs[0].x}, expected 5`)
  assert.ok(Math.abs(cs[0].y - 0) < 1e-9)
}

// 3. Zooming pulls a cluster apart -- the whole point of clustering in screen
//    space rather than in world space.
{
  const pins = [pin('A', 0, 0), pin('B', 10, 0)]
  assert.equal(buildClusters(pins, project, { x: 0, y: 0, k: 1 }, 18).length, 1)
  assert.equal(buildClusters(pins, project, { x: 0, y: 0, k: 4 }, 18).length, 2)
}

// 4. The transform is applied: plane * k + translate.
{
  const cs = buildClusters([pin('A', 10, -20)], project, { x: 7, y: 3, k: 2 }, 18)
  assert.equal(cs[0].x, 10 * 2 + 7)
  assert.equal(cs[0].y, 20 * 2 + 3)
}

// 5. Kind precedence: home beats current beats visited, so a cluster holding
//    the one red pin still reads red.
{
  const near = (n, type) => pin(n, n.length, 0, type)
  assert.equal(buildClusters([near('a', 'visited')], project, IDENTITY, 18)[0].kind, 'visited')
  assert.equal(
    buildClusters([pin('a', 0, 0, 'visited'), pin('b', 1, 0, 'current')], project, IDENTITY, 18)[0].kind,
    'current')
  assert.equal(
    buildClusters([pin('a', 0, 0, 'current'), pin('b', 1, 0, 'home')], project, IDENTITY, 18)[0].kind,
    'home')
}

// 6. Every pin ends up in exactly one cluster, always.
{
  const pins = Array.from({ length: 40 }, (_, i) => pin(`p${i}`, (i % 9) * 3, i % 7))
  for (const k of [1, 1.5, 2, 4, 8]) {
    const cs = buildClusters(pins, project, { x: 0, y: 0, k }, 18)
    const names = cs.flatMap(c => c.members.map(m => m.name))
    assert.equal(names.length, pins.length, `k=${k}: lost or duplicated pins`)
    assert.equal(new Set(names).size, pins.length, `k=${k}: a pin is in two clusters`)
  }
}

// 7. Empty input is not a crash.
assert.deepEqual(buildClusters([], project, IDENTITY, 18), [])

// 8. clusterLabel prefers the selected member, so a selected pin riding inside
//    a cluster is never reduced to a bare count.
{
  const cs = buildClusters([pin('A', 0, 0), pin('B', 1, 0)], project, IDENTITY, 18)
  assert.equal(clusterLabel(cs[0], 'B').name, 'B')
  assert.equal(clusterLabel(cs[0], null).name, 'A')
  assert.equal(clusterLabel(cs[0], 'Nowhere').name, 'A', 'unknown selection falls back to the first member')
}

console.log('ok -- clustering merges, splits on zoom and never loses a pin')

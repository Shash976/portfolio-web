// Greedy clustering of pins, in screen space.
//
// Screen space rather than world space is the whole trick: because the pass
// runs against the live zoom transform, zooming pulls clusters apart for free.
// The seven cities inside five degrees of central Europe are one mark at 1x and
// seven separate pins at 8x, with no extra machinery.
//
// No imports, no React, no DOM. Checked by `node scripts/check-clusters.mjs`.

// Red and blue carry meaning on this page, so a cluster takes the strongest
// meaning any of its members carry rather than the first one it happened to see.
const kindOf = members =>
  members.some(m => m.type === 'home') ? 'home'
    : members.some(m => m.type === 'current') ? 'current'
      : 'visited'

/**
 * @param pins      [{ name, lat, lon, type }]
 * @param project   ([lon, lat]) => [x, y] in projection plane units
 * @param transform { x, y, k } as applied by react-simple-maps' ZoomableGroup
 * @param radius    merge distance in screen px
 * @returns [{ x, y, members, kind }]
 */
export function buildClusters(pins, project, transform, radius) {
  const { x: tx, y: ty, k } = transform
  const out = []

  for (const pin of pins) {
    const [px, py] = project([pin.lon, pin.lat])
    const x = px * k + tx
    const y = py * k + ty
    const hit = out.find(c => Math.hypot(c.x - x, c.y - y) < radius)
    if (hit) {
      hit.members.push(pin)
      // Running mean, so a cluster sits at the centroid of its members rather
      // than on whichever one arrived first.
      const n = hit.members.length
      hit.x += (x - hit.x) / n
      hit.y += (y - hit.y) / n
    } else {
      out.push({ x, y, members: [pin] })
    }
  }

  for (const c of out) c.kind = kindOf(c.members)
  return out
}

/** Which member gives a cluster its name. The selected place wins, so the one
 *  pin that says "here, now" is never reduced to a bare count. */
export function clusterLabel(cluster, selectedName) {
  return cluster.members.find(m => m.name === selectedName) || cluster.members[0]
}

// The projection the Places map draws in: Equal Earth when zoomed out,
// equirectangular when zoomed in, blended in between.
//
// No React and no DOM in this file. Everything here is checked by
// `node scripts/check-projection.mjs`.
import { geoEqualEarthRaw, geoEquirectangularRaw, geoPath, geoProjection } from 'd3-geo'

export const MAP_W = 700
export const MAP_H = 288

// The frame is shorter than the projected sphere, so something gets cropped.
// Putting 10N at the frame's midpoint reproduces the crop the canvas map chose
// by hand -- 84N down to 64.1S at t=1 -- which keeps a few degrees off the
// Arctic and most of Antarctica off the bottom.
const FRAME_CENTER_LAT = 10

const SPHERE = { type: 'Sphere' }
const HALF_PI = Math.PI / 2

// Where the morph happens, in zoom units, and how many discrete steps it is
// quantised into. Quantising is what keeps the land path from being rebuilt on
// every frame: it is regenerated at most T_STEPS + 1 times across the whole
// transition.
const T_START = 1.15
const T_END = 2.2
const T_STEPS = 14

/**
 * A d3 raw projection linearly blending Equal Earth (t=0) into equirectangular
 * (t=1).
 *
 * Both are pseudocylindrical: x is exactly linear in lambda, and y depends only
 * on phi. A linear blend keeps both properties, and that is the only reason
 * this thing can be inverted cheaply. react-simple-maps calls
 * `projection.invert()` at every gesture end, so an invert is not optional.
 */
export function morphRaw(t) {
  const raw = (lambda, phi) => {
    const [ax, ay] = geoEqualEarthRaw(lambda, phi)
    const [bx, by] = geoEquirectangularRaw(lambda, phi)
    return [ax + (bx - ax) * t, ay + (by - ay) * t]
  }

  // y is strictly increasing in phi at every t -- a convex combination of two
  // strictly increasing functions -- so phi falls out of a bisection. x is
  // lambda * h(phi), so lambda is then a single division. 60 halvings of a
  // pi-wide interval is past the point where doubles can tell the difference;
  // measured worst round-trip error is about 1e-13 degrees.
  raw.invert = (x, y) => {
    let lo = -HALF_PI
    let hi = HALF_PI
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2
      if (raw(0, mid)[1] < y) lo = mid
      else hi = mid
    }
    const phi = (lo + hi) / 2
    const h = raw(1, phi)[0]
    return [h === 0 ? 0 : x / h, phi]
  }

  return raw
}

/** The blended projection, fitted to the width of the frame and vertically
 *  placed on FRAME_CENTER_LAT. */
export function morphProjection(t) {
  const projection = geoProjection(morphRaw(t)).fitWidth(MAP_W, SPHERE)
  const [tx, ty] = projection.translate()
  const [, cy] = projection([0, FRAME_CENTER_LAT])
  return projection.translate([tx, ty + MAP_H / 2 - cy])
}

/** Zoom level to blend factor: 0 below T_START, 1 above T_END, smoothstepped
 *  and quantised between. */
export function morphT(zoom) {
  const u = Math.min(1, Math.max(0, (zoom - T_START) / (T_END - T_START)))
  return Math.round(u * u * (3 - 2 * u) * T_STEPS) / T_STEPS
}

/** Plane bounds of the whole sphere, which is what d3-zoom's translateExtent
 *  wants so the world cannot be dragged off into space. */
export function sphereBounds(projection) {
  return geoPath(projection).bounds(SPHERE)
}

/**
 * The [lon, lat] currently under the middle of the frame.
 *
 * react-simple-maps renders `translate(x y) scale(k)`, so the plane point at
 * the viewport centre is ((MAP_W/2 - x)/k, (MAP_H/2 - y)/k). That is `getCoords`
 * from the library's own source, algebraically simplified; using the same
 * formula it uses internally is deliberate.
 */
export function centerOf(projection, { x, y, k }) {
  return projection.invert([(MAP_W / 2 - x) / k, (MAP_H / 2 - y) / k])
}

# Places map: move to react-simple-maps

Date: 2026-08-09
Component: `src/components/PlacesMap.jsx`, `src/styles/components/places.css`,
`src/data/`, `scripts/`

Supersedes the projection, drawing and interaction decisions in
`2026-07-30-places-map-zoom-pan-design.md`. That document's non-goal "a mapping
library -- the coastline canvas is hand-rolled and stays that way" is reversed
here. Its accessibility and grid decisions stand unchanged.

## Problem

The hand-rolled canvas map is slow, slow to respond to interaction, and its
zoom behaves badly. Three concrete causes:

1. **The draw effect rebuilds on every hover.** `PlacesMap.jsx:449` lists
   `selected` in the dep array. `onPointerMove` calls `setSelected` on hover, so
   moving the cursor across the map tears down and reconstructs the
   `IntersectionObserver` and the `requestAnimationFrame` loop. This is the
   "takes time to switch".
2. **The rAF loop re-strokes the world every frame.** 988 coastline points are
   re-traced and re-filled at 60fps for the sole purpose of making one pin
   breathe.
3. **Pan and zoom are hand-written.** `clampView`, `zoomAt`, `centerOn`, pointer
   capture, drag-slop and a two-pointer pinch are all bespoke, and each is a
   place for the zoom to feel wrong.

The coastline data is also poor. `src/data/coastlines.js` is Natural Earth 110m
land crushed to 988 points by a tolerance pass, which is visibly polygonal by
2x and worse by 8x.

## Goals

1. Replace the canvas with `react-simple-maps`, already at `^3.0.0` in
   `package.json` and React 18 compatible.
2. Better geography data, land only.
3. A projection that is Equal Earth when zoomed out and rectangular when zoomed
   in, transitioning the way Google Maps transitions between globe and plane.
4. Keep the notebook aesthetic, the pin clustering, the 36px grid, and every
   accessibility invariant.

## Non-goals

- Country borders. Land only, deliberately: a portfolio page has nothing to gain
  from taking a position on a boundary.
- Mercator, in any regime.
- Keyboard panning of the map surface. The SVG stays `aria-hidden`; the button
  list under it remains the real control.
- Changing any copy in `src/content/places.js`.

## Decisions

### Geography: Natural Earth 110m land

`world-atlas@2`'s `land-110m.json`. 55,207 bytes raw, roughly 18KB gzipped.
`objects.land` is a GeometryCollection holding exactly one MultiPolygon -- no
borders in the file at all -- across 130 arcs and **5,129 points**, against the
988 points in today's `coastlines.js`.

The GeometryCollection detail matters: `getFeatures`
(`dist/index.js:345`) takes the first key of `objects` and reads `.features` off
the result of `topojson.feature()`. That is only defined for a
GeometryCollection. A topology whose first object were a bare MultiPolygon
would yield `undefined` and render nothing. This file is safe; a hand-rolled
substitute might not be.

Vendored, not depended on: the `world-atlas` package unpacks to 8.2MB and we
want one file from it. `scripts/gen-land.mjs` fetches and writes
`src/data/land.js`, replacing `scripts/gen-coastlines.mjs` and the file it
generated.

`land-50m.json` is 546KB, ten times the size, for finer detail on scenery. Not
taken.

### Projection: a blend of Equal Earth and equirectangular, driven by zoom

`t = 0` is Equal Earth, `t = 1` is equirectangular.

```
t = smoothstep(clamp((k - 1.15) / (2.2 - 1.15), 0, 1))
```

then quantised as `round(t * 14) / 14`, so the land path regenerates at most 15
times across the whole transition rather than once per frame. Below `k = 1.15`
the projection is frozen at Equal Earth and above `k = 2.2` at equirectangular;
in both frozen regimes every pan is a plain SVG transform.

Two properties of the pair make this tractable, and both need to hold:

- **λ is separable in both.** Equal Earth is `x = λ·h(φ)`, `y = g(φ)`;
  equirectangular is `x = λ`, `y = φ`. The linear blend of the two raw
  projections therefore also has the form `x = λ·h_t(φ)`, `y = g_t(φ)`.
- **`g_t` is strictly monotonic in φ.** Both `g` functions are, and a convex
  combination of two strictly increasing functions is strictly increasing.

So the inverse is a 1-D root find on φ alone, then `λ = x / h_t(φ)` exactly.
`h_t(φ)` is obtained by evaluating the blended raw projection at `λ = 1`, so the
module never needs to know either projection's internals.

Both properties were checked against the installed `d3-geo@2.0.2` before this
spec was finalised, not assumed: `x(2λ)/x(λ) = 2.000000000000` at every latitude
tested, `y` is bit-identical across λ, `y` is strictly increasing over 2000
samples of φ at `t` = 0, 0.25, 0.5, 0.75 and 1, and a 60-step bisection gives a
worst round-trip error of **1.4e-13 degrees**.

This inverse is not optional. `react-simple-maps` calls `projection.invert()` at
every gesture end (`node_modules/react-simple-maps/dist/index.js:725`) and a
`geoProjection` built from a raw function without `.invert` throws there.

### Anchoring the morph (correction to an earlier reading of this design)

The map must not lurch when the projection changes underneath a pan transform.
An earlier draft of this spec claimed react-simple-maps solves this for free,
because `projection` is in the dep array of the controlled-transform effect at
`node_modules/react-simple-maps/dist/index.js:774`. **That is wrong**, and the
implementation must not rely on it. The effect opens with a guard at
`dist/index.js:757`:

```js
if (lon === lastPosition.current.x && lat === lastPosition.current.y
    && zoom === lastPosition.current.k) return;
```

Mid-gesture the `center` and `zoom` props are still at their pre-gesture values
and so is `lastPosition`, so the guard early-returns and the transform is never
re-derived. The geometry would reproject under a stale transform, which is
precisely the lurch.

So the re-anchor is ours to push. Whenever quantised `t` changes, compute the
geographic centre from the live transform under the **outgoing** projection and
set it as the controlled `center`, together with the live `zoom`:

```js
const centre = projection.invert([
  (MAP_W / 2 - x) / k,
  (MAP_H / 2 - y) / k,
])
```

That formula is `getCoords` from `dist/index.js:322-326`, algebraically
simplified; using the same one rsm uses internally is deliberate. Because `k`
must have changed for `t` to change, `zoom` differs from `lastPosition.k`, the
guard opens, and rsm re-derives the transform from that centre under the
incoming projection.

**Known risk.** The controlled effect reaches for
`svg.call(zoomRef.current.transform, ...)`, and a projection change also re-runs
`dist/index.js:755`, re-binding d3-zoom via `svg.call(zoom)`. Doing either
during a live pinch or drag can make d3's in-flight gesture state disagree with
the transform it finds on the node. This is the one thing in this design that
cannot be settled on paper.

Verify separately for wheel, trackpad pinch and drag through the
`k = 1.15 .. 2.2` band. Fallbacks, in order of preference:

1. Update `t` only when `onMove` reports `dragging` falsy, so the morph runs for
   wheel and settles after a drag.
2. Update `t` in `onMoveEnd` only. Note that this alone is not sufficient: by
   the time `onMoveEnd` fires, `handleZoomEnd` has already written
   `lastPosition`, so the guard closes again and the re-anchor needs a nudge --
   offset the pushed centre longitude by `1e-9` degrees, alternating sign, to
   force the guard open. That is roughly 0.1mm on the ground.

Record which one shipped, here and in `CLAUDE.md`.

### Framing: both projections fitted to width, frame stays 8 line-units

`.map-wrapper` stays `calc(var(--line-unit) * 8)` = 288px, max-width 700px.

Measured, not estimated. `fitWidth(700)` on a sphere gives a projected height of
340.7 at `t = 0`, 345.7 at `t = 0.5` and 350.0 at `t = 1`, against a 288 frame.

Vertical placement is set by a single constant, `FRAME_CENTER_LAT = 10`: the
projection is translated so 10°N sits at the frame's vertical midpoint. That is
not arbitrary. It puts the frame edges at:

| t | top | bottom |
|---|---|---|
| 0 (Equal Earth) | 87.6°N | 48.1°S |
| 0.5 | 84.5°N | 56.6°S |
| 1 (equirectangular) | 84.1°N | 64.1°S |

The `t = 1` row reproduces the hand-picked framing of the canvas map -- `LAT_TOP
= 84` over a 148.1° span, so 84°N to 64.1°S -- to within a tenth of a degree.
The crop stays biased the way it already is: a few degrees off the Arctic, most
of Antarctica off the bottom.

All 39 pins sit inside the frame at both extremes, spanning y 48.2..265.3 at
`t = 0` and 66.1..237.0 at `t = 1`, so no pin is ever clipped at zoom 1.

Equal Earth is widest at the equator, where it spans the full 0..700. The ruled
page therefore shows through at the **corners** -- high latitude, extreme
longitude -- not down the left and right sides. That is intended: it reads as a
world traced onto notebook paper rather than a printed one.

The older invariant "the world always covers the viewport" no longer holds, and
`clampView` does not carry over. Extent is handled by `translateExtent`, set per
projection from that projection's own sphere bounds.

### Fly-to: a 450ms tween

Selecting a place from the button list animates `center` and `zoom` on an
ease-out curve rather than snapping. Under `prefers-reduced-motion` it jumps,
checked in JS as well as CSS per the house rule.

The tween and the morph compose safely, and this is the safest path through the
morph band: during a tween the map is fully controlled, so `center`, `zoom`,
`t` and the projection are all derived from the same tick and stay consistent.

### Clustering: kept, reimplemented in projected screen space

Same greedy pass at an 18px screen-space radius, so zooming still pulls clusters
apart for free. It runs against the live `{x, y, k}` delivered by `onMove`
instead of a canvas transform. 39 pins is 1521 distance checks per frame.

Land is wrapped in `React.memo` so a pan re-renders roughly 40 marker groups and
not the land path. The land path re-renders only when quantised `t` changes.

### Aesthetic

Unchanged ink, better mechanism.

- Land wash `--land` under a `--coast` coastline; both tokens already exist in
  `src/theme.js` for light and dark.
- `vector-effect: non-scaling-stroke` replaces the manual `lineWidth / scale`.
- Dashed equator and prime meridian, as now. No full graticule -- it would
  compete with the ruling behind the map.
- Pins: `home` red, `current` blue, `visited` pencil. Clusters carry a count.
- Labels are 10px JetBrains Mono, so label width is `name.length * 6` px
  exactly. No `getComputedTextLength()` per frame. The existing placement rule
  ports unchanged: try right, then left, then drop, and the selected pin is
  always named and drawn last.
- The pulse on the current pin becomes a CSS `@keyframes`, gated on
  `prefers-reduced-motion` in CSS. The rAF loop and the `IntersectionObserver`
  are both deleted.

### Interaction

- Drag pans, pinch zooms, both from d3-zoom via `ZoomableGroup`.
- `filterZoomEvent` rejects wheel events, preserving the existing rule that a
  mid-page map must never capture page scroll.
- `minZoom` 1, `maxZoom` 8. 8 still separates Venice from Florence.
- Clicking a cluster zooms to fit its members. Clicking a single pin selects it.
- The three zoom buttons keep their positions, labels and behaviour.

## Files

| | |
|---|---|
| rewritten | `src/components/PlacesMap.jsx` |
| new | `src/components/places/morphProjection.js` |
| new | `src/components/places/clusters.js` |
| new | `src/data/land.js` (generated), `scripts/gen-land.mjs` |
| updated | `src/styles/components/places.css` |
| deleted | `src/data/coastlines.js`, `scripts/gen-coastlines.mjs`, `scripts/preview-map.mjs` |
| unchanged | `src/content/places.js`, `src/theme.js` |

`src/components/places/` is a new directory. Two modules, each with one job and
no React in it, so both can be reasoned about and checked in isolation:

- `morphProjection.js` -- `morphProjection(t)` returns a d3 projection with a
  working `invert`. Depends on `d3-geo` only.
- `clusters.js` -- `buildClusters(pins, project, transform, radius)` returns
  positioned clusters. Depends on nothing.

## Verification

There is no test runner in this project, so all of this is browser-side.

1. **The structural check from CLAUDE.md must return `[]`** at 375, 600, 810,
   1000 and 1440, in both themes. The map frame is fixed-height so it should be
   untouched, but the check is the gate and it gets run.
2. **Baseline deltas** stay consistent with each other. `.map-intro` is in the
   list; it should still read what the other selectors read.
3. **The morph.** Wheel and pinch through `k = 1.15 .. 2.2` in both directions
   and confirm the map does not jump, and that the point under the cursor stays
   under the cursor. This is the risk noted above.
4. **Inverse correctness.** In the console, round-trip a spread of lon/lat
   through `morphProjection(t)` and back at `t` = 0, 0.5, 1 and confirm the
   error is negligible.
5. **Reduced motion.** With `prefers-reduced-motion: reduce` emulated: no pulse,
   and list selection jumps rather than glides.
6. **Accessibility.** SVG still `aria-hidden`, skip link still first focusable,
   every pin button still at least 24px in both dimensions, nothing rendered
   below 12px.
7. **Load.** Confirm `land.js` parses once at module load and the section paints
   without a visible gap.

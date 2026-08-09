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

`world-atlas@2`'s `land-110m.json`. 55KB raw, roughly 18KB gzipped. A single
land MultiPolygon -- no borders in the file at all.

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

This inverse is not optional. `react-simple-maps` calls `projection.invert()` at
every gesture end (`node_modules/react-simple-maps/dist/index.js:725`) and a
`geoProjection` built from a raw function without `.invert` throws there.

The anchoring problem -- the map lurching when the projection changes underneath
a pan transform -- is already solved upstream. `projection` is in the dep array
of the controlled-transform effect
(`node_modules/react-simple-maps/dist/index.js:774`), so a projection change
re-derives the transform from the current geographic centre under the new
projection.

**Known risk.** A projection change also re-runs the effect at
`dist/index.js:755`, which re-binds d3-zoom via `svg.call(zoom)`. d3 stores the
transform on the node as `__zoom`, so it should survive a mid-gesture rebind,
but this is the one thing in this design that cannot be settled on paper.
Verify by pinching and by wheel-zooming through the `k = 1.15 .. 2.2` band. If
it stutters, fall back to recomputing `t` in `onMoveEnd` only, which makes the
map un-curve on release instead of continuously. Record which one shipped.

### Framing: both projections fitted to width, frame stays 8 line-units

`.map-wrapper` stays `calc(var(--line-unit) * 8)` = 288px, max-width 700px.

Equal Earth at 700px wide wants about 340px of height, so roughly 26px of Arctic
and 26px of Antarctic fall outside the frame. Nothing in `places.pins` is in
either band, and the current map already crops Antarctica on purpose.

At `t = 0` the ruled page shows through at the curved left and right edges. That
is intended: it reads as a world traced onto notebook paper rather than a
printed map. It does mean the older invariant "the world always covers the
viewport" no longer holds and `clampView` does not carry over; extent is handled
by `translateExtent`, recomputed per projection.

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

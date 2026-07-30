# Places map: zoom, pan and pin clustering

Date: 2026-07-30
Component: `src/components/PlacesMap.jsx`, `src/styles/components/places.css`,
`src/content/places.js`

## Problem

`places.js` holds 39 pins. The map is a 700x288 equirectangular canvas, so
central Europe is about 80px wide and holds 7 pins (Maribor, Ljubljana, Prague,
Vienna, Rome, Florence, Venice). India holds 8, south-east Asia 7. The labels
physically do not fit, and the existing dodge loop responds by pushing each
colliding label down 12px without limit, stacking text into columns that have
no relationship to the pins they name.

There is also no way to look closer. Below 760px the frame is a horizontal
scroll container, which is the only concession to size anywhere in the section.

## Goals

1. Zoom and pan the map.
2. Make the world view legible at 39 pins without shrinking the map or growing
   the page.
3. Do not regress the 36px baseline grid or the accessibility invariants.

## Non-goals

- A mapping library. The coastline canvas is hand-rolled and stays that way.
- Finer coastline data. See "Coastline detail" below.
- Keyboard panning of the canvas. The canvas is `aria-hidden` decoration; the
  button list under it is the real control and gains a zoom-to-pin behaviour.

## Bugs folded into this work

- `PlacesMap.jsx` colours every non-`home` pin with `palette.bluePen`, but the
  info card labels `visited` as pencil. 30 visited pins currently draw in the
  "current" colour. Blue and red carry meaning on this page, so the canvas is
  wrong: `home` -> red, `current` -> blue, `visited` -> pencil.
- `places.js` `intro` reads "Three places this work has come out of so far."
  with 39 pins beneath it.
- `places.js` `scrollHint` reads "Drag the map sideways", which describes the
  scroll-container hack this design removes.

---

## 1. Viewport and transform

`.map-wrapper` stops being a horizontal scroll container. It becomes a fixed
8-line-unit viewport with `overflow: hidden`, and the canvas fills the
wrapper's measured width rather than being locked to 700px. A `ResizeObserver`
on the wrapper drives canvas resize; the DPR handling already in the effect is
unchanged.

The projection keeps a fixed **world** of `MAP_W = 700` by `MAP_H = 288` at
scale 1. `project()` is unchanged, so label sizes and pin spacing stay honest
in world units.

View state is `{ scale, tx, ty }`:

```
screenX = worldX * scale + tx
screenY = worldY * scale + ty
```

- `scale` clamped to `[1, 8]`. 8x separates Venice from Florence (1.1 degrees
  apart, ~17px at 8x).
- `tx`, `ty` clamped so the world always covers the viewport:
  - `Ws = 700 * scale`, `Vw` = viewport width.
  - If `Ws <= Vw`, `tx = (Vw - Ws) / 2`; otherwise `tx` is clamped to
    `[Vw - Ws, 0]`.
  - Same rule on the y axis with `Hs = 288 * scale` and `Vh = 288`.
- There is no fit-to-width. At scale 1 on a 375px viewport you see 375 of the
  700 world units and pan for the rest. Fitting the world into 375px would take
  the 10px canvas labels to about 5px, which is what the scroll hack existed to
  avoid.

Geometry (coastlines, graticule) draws under `ctx.setTransform`, with coastline
`lineWidth` divided by `scale` so the ink stays 0.9px at every zoom. Pins,
labels and cluster marks are computed to screen coordinates and drawn
**unscaled**, so a pin is the same size at 1x and 8x.

### Default view and reset

On mount, and on the reset control, the view is `scale = 1` with `tx`, `ty`
chosen to centre the pin whose `type` is `current` (West Lafayette), then
clamped by the rule above.

At scale 1 with `Vw = 375` this resolves to `tx = 0`: West Lafayette sits at
world x = 181, so the clamped result already places it near the centre of a
narrow viewport, with the Americas filling the frame. The rule is stated
explicitly so it also holds when reset is pressed from a zoomed state, and at
viewport widths where the arithmetic does not land on the clamp.

Resize does not re-centre an already-panned view. Centring applies on mount and
on reset only.

---

## 2. Clustering

Recomputed every frame in **screen space**, so zoom splits clusters with no
extra machinery. Greedy, single pass in pin order:

- For each pin, if its screen position is within **18px** of an existing
  cluster's centroid, join that cluster and update the centroid; otherwise
  start a new cluster.
- A 1-pin cluster draws exactly as a pin does today, including the pulse.
- A multi-pin cluster draws as a slightly larger ring with its member count at
  the centre, in the same `10px "JetBrains Mono"` already used for labels. No
  glyph, no badge shape beyond the ring.
- Cluster colour by priority: any `home` member -> red pen; else any `current`
  member -> blue pen; else pencil.

At scale 1 this collapses central Europe to one mark reading 7. At 8x the seven
cities are separate pins with their own labels.

---

## 3. Labels

Replace the unbounded downward dodge with a bounded placement:

1. Try the right side of the pin (`x + 14`).
2. If that collides with a placed label box or overprints another pin, try the
   left side (`x - 14 - width`).
3. If that also collides, **drop the label**.

A dropped label costs nothing: the pin is still drawn, the country-grouped
button list is still below, and zooming in frees the space.

Clusters of more than one pin get no label. The selected pin's label is always
drawn, last, on top of everything else.

---

## 4. Controls

An absolutely positioned overlay in the bottom-right of `.map-wrapper`. Because
it is out of flow inside a fixed-height frame it adds **zero** flow height, so
the 36px invariant is untouched.

Three real `<button>` elements at 28x28 (above the 24px minimum): zoom in, zoom
out, reset. Marks are inline SVG strokes, not text glyphs and not dingbats.
Each carries an `aria-label` sourced from `places.js`.

Canvas interactions, via Pointer Events:

- **Drag** pans.
- **Double-click** zooms in one step, anchored at the cursor.
- **Click a multi-pin cluster** zooms to fit that cluster: compute the members'
  world bounding box, pick the scale that fits it with padding, clamp to 8, and
  centre. If the bounding box is degenerate, step to `min(scale * 2.5, 8)`
  centred on the cluster.
- **Click a single pin** selects it, as today.
- **Pinch** zooms on touch, tracked as two active pointers.
- A pointer-up that travelled more than 4px from pointer-down is a drag, not a
  selection.
- **No wheel handler.** Page scroll is never captured when the cursor crosses
  the map.

`touch-action: pan-y` on the canvas, so vertical page scroll continues to work
on touch while horizontal drag pans the map.

Hover hit-testing accounts for the transform: the existing screen-space
`Math.hypot` test is fed transformed pin positions rather than raw
`project()` output.

`prefers-reduced-motion` gates the existing pulse loop as it does today. Any
zoom-to-pin or zoom-to-cluster movement is instant under reduced motion.

---

## 5. Copy and the pin list

### Layout

The list stays **one wrapping flex row** with `line-height: var(--line-unit)`
and no `row-gap`. Its height is then a whole number of rules by construction,
which is the only arrangement that is safe here -- a grid or a column layout
would need its row heights pinned by hand.

Country grouping happens inside that flow: an inline uppercase mono `<span>`
labelling the country, followed by that country's pin buttons, then the next
country. The country spans are `aria-hidden` decoration, so the flat sequence
of buttons a screen reader sees is unchanged and the accessibility invariant
cannot regress.

15 countries, 39 pins. Order: the `home` country first, then the `current`
country, then the remaining countries in the order they first appear in the
`pins` array, so Hyderabad and West Lafayette lead. Ordering reads the array
position, not the `label` text -- the labels are prose ("visited in 2023") and
parsing a year out of them would break the first time one is reworded.

### Behaviour

Clicking a name selects that pin **and** moves the map to it: scale steps to 4
(enough to separate neighbours without leaving the pin's region), centred on
the pin, clamped. Clicking the active name deselects and resets the view, which
is the existing toggle behaviour extended.

### Content

`places.js` gains:

- a rewritten `intro` reflecting 39 places,
- a rewritten `scrollHint` describing drag and pinch, now shown at every width
  rather than only under 760px, and occupying exactly one line-unit,
- `aria-label` strings for the three zoom controls,
- the country group labels, derived from the existing `country` fields rather
  than typed twice.

No prose moves into the component. State strings stay in content, per the
existing split.

---

## Coastline detail

Kept as generated: Natural Earth 110m, 63 rings, 988 points, roughly one vertex
every 1-2 degrees. At 8x that is a corner every 15-30px and Italy reads as a
polygon.

This is deliberate. A traced map in a notebook is polygonal, the coastline is
scenery rather than content here, and a smooth coastline would fight the
pencil-and-pen treatment of the rest of the page. It also avoids adding 5-10k
points to the bundle for a decorative canvas.

---

## Verification

Both checks from `CLAUDE.md`, at 375, 600, 810, 1000 and 1440, in both themes.

1. **Structural.** Must return `[]` at every width. The two risks are the
   overlay controls (must stay out of flow) and the grouped pin list (must stay
   a single wrapping flex row with no row-gap).
2. **Baseline deltas.** `.map-intro` must still read `5`, consistent with the
   other prose selectors.

Manual checks:

- Wheel over the map scrolls the page and does not zoom.
- Vertical page scroll works on touch while the map is under the finger.
- Panning cannot produce empty space at any zoom, at any viewport width.
- At 8x, central Europe shows 7 separate labelled pins.
- At 1x on 375px, the Americas fill the frame with West Lafayette near centre.
- Reset returns to that same view from any state.
- Every visited pin draws in pencil, `current` in blue, `home` in red.

// Handwriting, parsed out of the Illustrator export.
//
// GENERATED-ADJACENT: nothing here is authored. The artwork lives in
// src/assets/handwriting/name.svg and this file only lifts the path data out of
// it, the way src/data/coastlines.js holds geometry rather than design.
//
// Document order is writing order -- Illustrator writes paths out in the order
// they were drawn, and HandwrittenName replays them in that order. If a stroke
// ever animates backwards it was drawn backwards in Illustrator; reverse it
// here rather than redrawing the artwork.

import nameSvg from '../assets/handwriting/name.svg?raw'

/** Pull the `d` of every <path>, in document order, plus the source viewBox. */
function parseStrokes(source, label) {
  const doc = new DOMParser().parseFromString(source, 'image/svg+xml')
  const bad = doc.querySelector('parsererror')

  // Say so out loud. A silent failure here empties the name off the page, and
  // the usual cause is a stray `--` in an XML comment, which is not obvious.
  if (bad) {
    console.warn(`[handwriting] ${label} did not parse as SVG:`, bad.textContent?.trim())
    return { strokes: [], viewBox: '' }
  }

  const strokes = [...doc.querySelectorAll('path')].map(p => p.getAttribute('d')).filter(Boolean)
  if (!strokes.length) console.warn(`[handwriting] ${label} has no <path> strokes`)

  return { strokes, viewBox: doc.documentElement.getAttribute('viewBox') || '' }
}

export const { strokes: nameStrokes, viewBox: nameViewBox } = parseStrokes(nameSvg, 'name.svg')

/** False if the artwork is missing or unreadable, so callers can fall back to type. */
export const hasHandwriting = nameStrokes.length > 0

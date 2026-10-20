// ═══════════════════════════════════════════════════════════════════════════
// DESIGN TOKENS  —  the single file to edit for colors, fonts, and spacing.
// All CSS custom properties are injected from here at runtime, so changes
// here propagate to every component automatically.
// ═══════════════════════════════════════════════════════════════════════════

// ─── FONTS ───────────────────────────────────────────────────────────────────
// Three roles:
//   hand     — section headings (h2), the hero subtitle, and things written
//              *on* the page rather than set in it: margin notes, print
//              captions, the index card, the signature, the cassette label.
//              Item titles are serif, chips and tags are mono. The real hand
//              (the SVG name) is the star; the more Caveat there is, the less
//              it stands out. Caveat is the placeholder.
//   body     — paragraphs, descriptions, bullet points. A serif that sits
//              comfortably next to handwritten SVG headings. Swap freely.
//   readable — overrides BOTH hand and body when the user toggles readable mode.
export const fonts = {
  hand:     "'Caveat', cursive",
  body:     "Georgia, 'Times New Roman', serif",
  mono:     "'JetBrains Mono', monospace",
  readable: "'Inter', 'Segoe UI', system-ui, sans-serif",
}

// ─── GRID ─────────────────────────────────────────────────────────────────────
// The ruled-line system. Every vertical measurement is a multiple of lineUnit.
//
// pageW / pageX / marginX define the SHEET. The ruled page is a physical piece
// of paper centred on a desk, not a full-bleed background -- that is what keeps
// the rules, the red margin, the nav and the content on a single left edge at
// every viewport width.
//
//   |<-- marginX -->|
//   |               |
//   |  red rule     | <-- pageX --> body text starts here
//

// Where the first baseline actually falls inside a block, measured in the
// browser with every block starting on the grid. Georgia lands at 23.4px (16px
// text) to 24.0px (16.8px text). Re-measure after any body-font swap -- the
// check is written out in CLAUDE.md.
const baselineIntoBlock = 20

// How much air sits between the text and the rule beneath it. 0 puts the
// baseline exactly on the line; a few px lets the writing float just above it,
// the way it does when you are writing quickly and not being careful. This is
// the knob to turn if the text ever looks like it is sitting too low or riding
// too high off the ruling.
const baselineLift = 4

export const grid = {
  lineUnit:   28,   // px — gap between ruled lines (college rule is ~27px)
  baselineIntoBlock,
  baselineLift,
  lineOffset: baselineIntoBlock + baselineLift,
  pageW:      900,  // px — sheet width
  pageX:      88,   // px — content left edge, measured from the sheet
  marginX:    56,   // px — red margin rule, measured from the sheet
  pageXSm:    44,   // px — content left edge below 680px
  marginXSm:  22,   // px — red margin rule below 680px
}

// ─── THE DESK ─────────────────────────────────────────────────────────────────
// The band of desk either side of the sheet, and the prints taped to it.
//
// Below minViewport there is no room for a print beside the page, so the desk
// layer is not mounted at all -- prints move into the page instead. The number
// is not arbitrary: pageW + 2 * (printW + gutter) = 1324, and 1340 leaves the
// common 1366px laptop inside the feature rather than one pixel outside it.
export const desk = {
  printW:      192,   // px — print width in the margin
  gutter:      20,    // px — air between the sheet edge and the print
  minViewport: 1340,  // px — below this the desk layer never renders
  sag:         18,    // px — how far a thread dips between print and pin
}

// ─── LIGHT MODE  (cream paper on a warm desk, dark ink) ──────────────────────
export const light = {
  desk:        '#EFEBE0',
  paper:       '#FDFCF8',
  paper2:      '#F6F3EB',
  paper3:      '#EDE9DF',
  ink:         '#1C1917',
  ink2:        '#5C5750',
  ink3:        '#756757',  // 5.34:1 on paper, 4.94:1 on paper2
  rule:        'rgba(30, 80, 180, 0.11)',
  marginLn:    'rgba(180, 60, 40, 0.34)',
  redPen:      '#B8431A',  // 5.31:1 on paper, 4.91:1 on paper2
  bluePen:     '#2B4B9E',  // 7.86:1 on paper
  pencil:      '#6E6154',  // 5.84:1 on paper, 5.41:1 on paper2
  border:      'rgba(28, 25, 23, 0.16)',
  navBg:       'rgba(253, 252, 248, 0.98)',
  highlighter: 'rgba(253, 224, 71, 0.55)',
  // Map: land wash and coastline ink
  land:        'rgba(28, 25, 23, 0.055)',
  coast:       'rgba(28, 25, 23, 0.38)',
}

// ─── DARK MODE  (aged paper on a dark desk, warm ink) ────────────────────────
export const dark = {
  desk:        '#0B0A08',
  paper:       '#1A1712',
  paper2:      '#241F18',
  paper3:      '#12100C',
  ink:         '#EAE4D4',
  ink2:        '#9A9080',
  ink3:        '#9B8F7E',  // 5.64:1 on paper
  rule:        'rgba(120, 158, 224, 0.15)',
  marginLn:    'rgba(224, 96, 60, 0.32)',
  redPen:      '#E0603C',  // 5.03:1 on paper
  bluePen:     '#6B8FE8',  // 5.72:1 on paper
  pencil:      '#9A8F7C',  // 5.61:1 on paper, 5.13:1 on paper2
  border:      'rgba(234, 228, 212, 0.17)',
  navBg:       'rgba(26, 23, 18, 0.98)',
  highlighter: 'rgba(234, 179, 8, 0.28)',
  land:        'rgba(234, 228, 212, 0.055)',
  coast:       'rgba(234, 228, 212, 0.34)',
}

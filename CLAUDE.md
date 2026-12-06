# CLAUDE.md

Shashwat Goel's portfolio. A single ruled sheet of notebook paper on a desk, with
eight sections written onto it. (Places and Built are unmounted for now --
see below.)

**Featured vs. Previous Work.** Research and Experience show only items with
`featured: true`. Every other project and role is a one-line row in Previous
Work (`PreviousWork.jsx`), built from that item's `brief` and `when` (or
`date`). Items live in one place each; moving one is a flag change. Row order
is `order` in `content/previous.js`.

Vite + React 18. No Tailwind, no CSS modules, no TypeScript, no test runner.

```bash
npm run dev
```

`npm run build`, `npm run preview`. There is no lint, test or typecheck script --
the checks that matter here are run in the browser console and are written out
below.

---

## The one rule that matters

**Every block-level height in the page flow must be a whole multiple of
`--line-unit` (28px).**

The ruled lines are painted on `.notebookPage` as a repeating gradient. They do
not know what the text is doing. If any element in the flow is 29px tall, every
line of copy below it sits 1px off its rule, and the error accumulates down the
page. Before July 2026 the drift reached 16px by mid-page.

It degrades silently. It is invisible in a diff and invisible in code review. It
has to be measured in a browser. Run the structural check below after touching
any layout CSS.

### The four traps

1. **1px borders in the flow.** A border adds height. Draw dividers from an
   absolutely positioned `::after`, and card frames from
   `box-shadow: 0 0 0 1px`. See `.exp-card`, `.pub-item`, `.personal-card`.
2. **`display: inline-block` on a shrink-to-fit heading.** The parent's line-box
   strut descends below the element and adds ~2px. Use `display: table`
   (`.lab-name`, `.pub-doi-link`) or `display: block; width: fit-content`
   (`h2`). **Never `table` on anything rendered through `AnimatedText`:**
   Chromium drops whitespace-only text nodes between inline children of a
   table box, so the word gaps vanish and "Write Back" renders as "WriteBack".
   That shipped unnoticed from July to October 2026.
3. **Caveat's content area is ~2.1em.** A Caveat element above ~13px inside a
   28px line box overflows it. Pin those rows with an explicit `height`.
4. **Baseline-aligned flex rows with mixed font sizes** grow past 28px. Pin the
   height or use `align-items: center`. See `.eyebrow-row`, `.about-card-row`.

### Where growth is free

Three places are exempt because their height does not follow their content:

- **`.nav`** -- fixed at `calc(var(--line-unit) * 2)`, `align-items: center`.
- **`.loader`** -- `position: fixed`, outside the flow entirely. (Unmounted
  since October 2026: the hero writes the name in place instead. `Loader.jsx`
  is kept.)
- **`.personal-grid`** -- `grid-auto-rows: calc(var(--line-unit) * 9)`, so the
  cassette internals (the only rows on the page not on a 28px line-height) cannot
  reach the ruling. 9 units is 252px, the same cell the old 7 x 36 gave.

---

## The checks

Run both in the browser console at **375, 600, 810, 1000 and 1440**, in both
themes. Resizing is enough; no reload needed for the structural one.

In `npm run dev`, `src/dev/gridCheck.js` runs check 1 for you on load, after
fonts land and on every resize, and prints `[grid]` to the console -- a warning
with the offending blocks, or an info line when the sheet is clean. It is still
worth sweeping the five widths by hand before a merge.

### 1. Structural -- this is the real gate

Every direct child of the sheet, modulo the line unit. **Must return `[]` at
every width.**

```js
(U => [...document.querySelector('.notebookPage').children]
  .map(c => ({ cls: String(c.className), h: +c.getBoundingClientRect().height.toFixed(2),
               mod: +(c.getBoundingClientRect().height % U).toFixed(2) }))
  .filter(o => o.mod > 0.5 && o.mod < U - 0.5)
)(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--line-unit')))
```

### 2. Baseline deltas -- a consistency check, not a pass/fail

How far each prose block's first baseline sits from the nearest rule.

```js
(() => {
  const cs = getComputedStyle(document.documentElement);
  const UNIT = parseFloat(cs.getPropertyValue('--line-unit'));
  const OFFSET = parseFloat(cs.getPropertyValue('--line-offset'));
  const pageTop = document.querySelector('.notebookPage').getBoundingClientRect().top + scrollY;
  const delta = sel => {
    const el = document.querySelector(sel);
    if (!el) return 'MISSING';
    const probe = document.createElement('span');
    probe.style.cssText = 'display:inline-block;width:0;height:0;';
    el.insertBefore(probe, el.firstChild);
    const baseline = probe.getBoundingClientRect().bottom + scrollY;
    probe.remove();
    let d = (((baseline - pageTop - OFFSET) % UNIT) + UNIT) % UNIT;
    if (d > UNIT / 2) d -= UNIT;
    return +d.toFixed(2);
  };
  return ['.hero-paragraph', '.about-text', '.lab-project-desc', '.exp-summary',
          '.pub-citation', '.proj-desc', '.map-intro'].map(s => [s, delta(s)]);
})()
```

**Current readings, measured 2026-10-20 at 1440px on the 28px rule:**
`.hero-paragraph` and `.about-text` read **`-4`**, `.lab-project-desc`,
`.pub-citation` read **`-4.57`**. (`.proj-desc` and `.map-intro` are
unmounted.) The same pattern held on the old 36px rule.

Two things make this check lie, so control for both before trusting a number:

- **`.reveal` transitions.** A section that has not finished sliding in sits
  10px low. If the pane is in the background the transition never runs. Inject
  `*{transition:none!important}` before measuring.
- **Tilted cards.** `.exp-summary` sits inside a rotated `.exp-card`, so its
  reading depends on the tilt (about `0.2`; with the card's `transform` set to
  `none` it reads `-4.57` like the rest). That is not drift: the tilted cards
  have their own `--paper-2` surface precisely so no rule runs under tilted
  text.

Record what it prints, do not chase a target. The number is not meant to be
zero -- `grid.baselineIntoBlock` in `src/theme.js` is a measured property of
Georgia, not a setting. What matters is that the readings stay **consistent with
each other**; one selector drifting away from the others is the signal. If you
change `fonts.body` or `baselineIntoBlock`, re-measure and update this section.

Older notes claimed these should all print about `-4`. They never did. Ignore
that.

---

## Facts

Every claim on the page -- dates, numbers, titles, who did what -- comes from
the Profile & Facts Vault in Shashwat's Notion (Adulting -> Profile & Facts
Vault). If a sentence is not supported there, it does not go on the page; ask
instead. The vault records corrections that override older wording, e.g. the
ParaScalr accelerator RTL was not his design and "taped out" is not accurate.

## Where things live

Three separate things, three separate places. If you find yourself opening a
component to change a sentence or a colour, the split has been violated.

| You want to change | Go to |
|---|---|
| Any word on the page | `src/content/<section>.js` |
| How a section looks | `src/styles/components/<section>.css` |
| A colour, font or metric | `src/theme.js` |

- **Copy.** One file per section, plain string exports. Components hold no prose
  at all -- including every state string for the live-data cards
  (`error`, `empty`, `idle`, `loading`) in `personal.js`.
- **Styles.** Plain global CSS, prefixed class names, one file per component,
  stitched by `src/styles/index.css` in a fixed order (base, then type, then
  components). Not CSS modules.
- **Tokens.** `src/theme.js` is the only file where a colour or a metric is
  written. `src/hooks/useTheme.jsx` injects them as custom properties on
  `<html>`. The values in `base.css` are fallbacks for the moment before JS
  runs -- do not treat them as the source.

Content files use a small inline markup parsed by `src/components/Rich.jsx`:
`**bold**`, `{blue|term}`, `{red|the point}`. `parseRich` returns an array rather
than a fragment so `AnimatedText` can still split it into per-word spans.

Identity and handles are in `src/config.js`.

---

## Type roles

Three voices, each with one job. Keep them apart.

- **Handwriting (`--font-hand`)** -- section `h2`s, the hero subtitle, and
  things written *on* the page: margin notes, print captions, the About index
  card, the signature, the cassette label. Nothing else. The real hand (the SVG
  name) is the star; every extra line of Caveat dims it.
- **Serif (`--font-body`)** -- prose, and item titles (lab, project, company,
  skill group, Off Hours card). Sub-items are italic.
- **Mono (`--font-mono`)** -- eyebrows, dates, meta, chips, tags, badges.

## House rules

- **No emoji, and no Unicode dingbats either.** A `✓` bullet was rejected on the
  same grounds. Use inline SVG, or a CSS mask so the mark takes its colour from
  the palette -- see `--tick-mask` and `--clip-mask` in `base.css`.
- **No em-dashes in rendered text.** Use `--` or nothing.
- **No Tailwind. No CSS modules.**
- **Never a bare `<img>`.** Use `src/components/Snapshot.jsx`, which keeps the
  frame on the 28px grid and removes itself if the file is missing. Every image
  on this site is optional and additive; none is configured by default.
- **No empty frames on the live page.** A margin print with `src: null` is left
  out entirely (`content/marginalia.js`). Set `VITE_PRINT_PLACEHOLDERS=on` in
  `.env` to see the placeholder frames while placing photos.
- **Red and blue pen mean something.** On a tag, blue is "published" and red
  is "patent filed". In prose, red is the correction pen -- "this is the
  point". Neither is ever decorative.
- **No section numbering.** The sections are not a sequence. They carry a signal
  glyph instead (`src/components/SignalGlyph.jsx`).
- **Live data stays honest.** A card with no data says why and links to the real
  profile. It never shows a number it did not fetch.
- **Nothing readable may depend on an animation completing.** Every reveal has a
  fallback timer (`useScrollReveal` 4s, `useWriteIn` 2.5s, `AnimatedText` 4s),
  and every rAF loop checks `prefers-reduced-motion` in JS as well as CSS. This
  has already caused a text-disappears bug once.

---

## Accessibility invariants

Established 2026-07-30; do not regress them.

- `<main id="content">` is the page wrapper, and the skip link is the first
  focusable element in the document.
- Sections are named via `aria-labelledby` pointing at their `h2`, which
  `Section.jsx` gives an `id` of `<section-id>-title`.
- **`AnimatedText` must emit inter-word gaps as bare text nodes.** They were
  once `<span aria-hidden="true">`, which left the word spans with nothing
  between them and made screen readers read each heading as one run-on word.
- **No rendered text below 12px** (`.75rem` at a 16px root). The only exception
  is `.nav-aa`, the "Aa" glyph inside the writing-mode toggle, which is
  `aria-hidden` and functions as an icon.
- Interactive targets are at least 24px in both dimensions.
- The nav's scroll offset lives in exactly one place: `scroll-margin-top` on
  `section[id]` in `base.css`. `Nav.jsx` calls a bare `el.scrollIntoView()` --
  no offset maths, and no `behavior` argument, so it defers to the CSS
  `scroll-behavior` that is already gated on `prefers-reduced-motion`.
- The Places canvas is `aria-hidden` decoration. The button list under it is the
  real control, and must stay. (Places is currently unmounted: `PlacesMap.jsx`
  and `content/places.js` are kept untouched. To restore it, re-import
  `PlacesMap` in `App.jsx`, mount it between two `Divider`s after `Personal`,
  and put `{ id: 'placesmap', label: 'Places' }` back in `content/site.js`.
  Its pin labels need checking before it goes back up.)
- Built (`Projects.jsx`, `content/projects.js`) is unmounted the same way.
  Research projects and Experience roles carry their own `links`
  (`[{ label, href }]`, rendered by `LinkRow.jsx`), so the Built cards only
  repeated them. Restore it in `App.jsx` after `Experience` and in
  `content/site.js` if it comes back for side projects.

### The nav does not fit

At a 12px label the nine nav links (eight right now: Places and Built are unmounted, Previous
Work was added), the logo
and the two toggles need about 107px more than an 88px margin either side
leaves on a 900px sheet. Resolved by
halving the **right** padding above 1001px only. The left edge is the page's
spine -- the logo, the rules, the dividers and every heading resolve from it --
so it never moves.

The gap between links (`.nav-links`, 12px) must stay clearly wider than the
word space inside a two-word label (`word-spacing: -.25em` on `.nav-link`,
about 4.3px). At the old 6.4px gap, "OFF HOURS WRITE BACK" read as four links.

Free space between the last link and the toggles, measured 2026-11-08 at
1001px and 1440px: **49px** (`.nav-right` left minus `.nav-links` right; the
container's own 9.6px gap is inside that figure). If you add a nav item or
lengthen a label, re-measure.

---

## Live data

Four cards in Off Hours. Three cannot work from a static origin.

```
GET {base}/leetcode?user=<handle>   -> { easy, medium, hard, total }
GET {base}/anilist?user=<handle>    -> { entries: [{ title, progress, episodes }] }
GET {base}/spotify/now-playing      -> { playing, title, artist, progressMs, durationMs }
```

Set `VITE_PROXY_BASE` in `.env`, no trailing slash.

- **LeetCode** -- `leetcode.com/graphql` sends no CORS headers, so a browser call
  fails on every load regardless of the handle. Proxy only.
- **Spotify** -- needs a refresh-token exchange that cannot live in public client
  code. Proxy only. Polls every 30s, and only while the tab is visible.
- **AniList** -- allows browser requests, so it calls directly and uses the proxy
  only if one is configured.
- **GitHub** -- fine as-is via the jogruber contributions API. Needs no proxy,
  and so has no `unconfigured` state.

**With no proxy configured, the LeetCode and Spotify cards are not rendered at
all** (`hasProxy` in `Personal.jsx`), and Off Hours shows two cards. The hooks
still report `unconfigured`, but nothing displays it: explaining CORS to a
visitor read as a broken page. (Changed 2026-11-08.)

---

## Handwriting font

`src/assets/handwriting/name.svg` is Shashwat's actual hand, replayed stroke by
stroke by `HandwrittenName.jsx`. The body handwriting font is currently Caveat.
To swap in a real one: drop `shashwat.woff2` into `public/fonts/`, uncomment the
`@font-face` block at the top of `base.css`, set `fonts.hand` in `theme.js`, then
**re-measure `grid.baselineIntoBlock`** with check 2 above.

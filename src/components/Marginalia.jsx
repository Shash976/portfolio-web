import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import MarginPrint from './MarginPrint'
import { useAnchorRects } from '../hooks/useAnchorRects'
import { marginalia } from '../content/marginalia'
import { grid, desk } from '../theme'

const DRAW_MS = 720
const FALLBACK_MS = 4000

/**
 * The desk either side of the sheet: prints taped down, each threaded back to
 * the thing on the page it is a photo of.
 *
 * Mounted only above `desk.minViewport` -- see App.jsx. Below that there is no
 * desk to tape anything to, and the prints render inside the page instead.
 *
 * The layer is an absolutely positioned child of `.desk-frame`, which is
 * full-width, so it scrolls with the document and needs no scroll listener.
 * It sits above the sheet so a thread reads as string laid over the paper and
 * the pin lands visibly on the page, but below the paper grain, so the grain
 * falls across the prints too and the whole desk shares one texture.
 */
export default function Marginalia({ frameRef, pageRef }) {
  const rects = useAnchorRects(frameRef, pageRef, true)
  const [hovered, setHovered] = useState(null)
  const [failed, setFailed] = useState(() => new Set())
  const svgRef = useRef(null)

  const placed = useMemo(() => {
    if (!rects) return []

    const usable = marginalia.prints.filter(
      p => !failed.has(p.id) && rects.anchors[p.anchor],
    )

    let autoFlip = 0
    const laid = usable.map(print => {
      const anchor = rects.anchors[print.anchor]
      let side = print.side
      if (side !== 'left' && side !== 'right') {
        side = autoFlip++ % 2 === 0 ? 'left' : 'right'
      }

      const units = print.units ?? 4
      const height = units * grid.lineUnit + (print.caption ? grid.lineUnit : 0)
      const x = side === 'left'
        ? rects.sheetLeft - desk.gutter - desk.printW
        : rects.sheetRight + desk.gutter

      // A right-hand thread pins at the edge of the text column. If the anchor
      // stops well short of it the pin lands out over whatever sits to the right
      // of the heading -- a date, an empty line -- instead of on the heading.
      // Say so rather than letting it look like a placement bug.
      if (side === 'right' && import.meta.env?.DEV) {
        const columnRight = rects.sheetRight - grid.pageX
        if (anchor.left + anchor.width < columnRight - 40) {
          console.warn(
            `[marginalia] "${print.id}" is on the right, but its anchor "${print.anchor}" ` +
            `does not reach the right edge of the column, so the pin will not land on it. ` +
            `Put this print on the left, or anchor it to something full-width.`,
          )
        }
      }

      return {
        print,
        side,
        height,
        x,
        y: anchor.top + (print.offset ?? 0) * grid.lineUnit,
        anchor,
      }
    })

    // Two prints landing on the same stretch of desk would overlap. Push the
    // later one down by whole rules, never a fraction, so a print always keeps
    // its top edge on the ruling. This is what lets several prints be added to
    // one section later without hand-tuning every offset.
    for (const side of ['left', 'right']) {
      const column = laid.filter(p => p.side === side).sort((a, b) => a.y - b.y)
      let floor = -Infinity
      for (const item of column) {
        while (item.y < floor) item.y += grid.lineUnit
        floor = item.y + item.height + grid.lineUnit
      }
    }

    return laid
  }, [rects, failed])

  // Threads: a curve from the print's inner edge to a pin on the page.
  //
  // A left thread lands on the left edge of its anchor and a right thread on the
  // right gutter, so a thread only ever crosses the empty margin of the sheet --
  // never the text column.
  const threads = useMemo(() => placed.map(item => {
    const { print, side, height, x, y, anchor } = item
    const px = side === 'left' ? x + desk.printW : x
    const py = y + 24
    // A thread lands on the near edge of the writing and crosses only the empty
    // gutter of the sheet. On the left that is always the anchor's own edge. On
    // the right it is the edge of the text column, which is the anchor's edge
    // only when the anchor spans the column -- see the note in marginalia.js.
    const columnRight = rects.sheetRight - grid.pageX
    const pinX = side === 'left'
      ? anchor.left
      : Math.max(anchor.left + anchor.width, columnRight)
    const pinY = anchor.top + grid.lineUnit / 2
    const cx = (px + pinX) / 2
    const cy = (py + pinY) / 2 + desk.sag
    return {
      id: print.id,
      d: `M ${px} ${py} Q ${cx} ${cy} ${pinX} ${pinY}`,
      pinX,
      pinY,
    }
  }), [placed, rects])

  // Mark the thing a print points at while the print is hovered, so a long
  // thread still reads. An absolutely positioned ::after, so it costs the grid
  // no height.
  useEffect(() => {
    if (!hovered || !rects) return
    const print = marginalia.prints.find(p => p.id === hovered)
    const el = print && rects.anchors[print.anchor]?.el
    if (!el) return
    el.dataset.lit = '1'
    return () => { delete el.dataset.lit }
  }, [hovered, rects])

  // The thread draws itself when its print scrolls in. The drawn state is the
  // resting state -- the CSS carries no dash properties and this effect is the
  // only thing that ever sets them, so a thread cannot be left half-drawn. If
  // anything goes wrong the fallback clears the inline styles and the thread is
  // simply there.
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    const paths = [...svg.querySelectorAll('.mthread-line')]
    if (!paths.length) return

    const clear = path => {
      path.style.strokeDasharray = ''
      path.style.strokeDashoffset = ''
    }

    const timers = []
    const frames = []
    let observer = null

    const draw = path => {
      const len = path.getTotalLength?.()
      if (!len) { clear(path); return }
      const start = performance.now()
      const step = now => {
        const t = Math.min(1, (now - start) / DRAW_MS)
        const eased = 1 - Math.pow(1 - t, 3)
        path.style.strokeDashoffset = `${len * (1 - eased)}`
        if (t < 1) frames.push(requestAnimationFrame(step))
        else clear(path)
      }
      frames.push(requestAnimationFrame(step))
    }

    paths.forEach(path => {
      const len = path.getTotalLength?.()
      if (!len) return
      path.style.strokeDasharray = `${len}`
      path.style.strokeDashoffset = `${len}`
      timers.push(setTimeout(() => clear(path), FALLBACK_MS))
    })

    if (typeof IntersectionObserver === 'undefined') {
      paths.forEach(clear)
    } else {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return
          draw(entry.target)
          observer.unobserve(entry.target)
        })
      }, { threshold: 0.1 })
      paths.forEach(p => observer.observe(p))
    }

    return () => {
      observer?.disconnect()
      timers.forEach(clearTimeout)
      frames.forEach(cancelAnimationFrame)
    }
  }, [threads])

  if (!rects || !placed.length) return null

  const onFail = id => setFailed(prev => new Set(prev).add(id))

  return (
    <div className="marginalia" aria-hidden="true">
      {/* No viewBox: the coordinates above are already layer pixels, and a
          viewBox would rescale them the moment the window resized. */}
      <svg
        ref={svgRef}
        className="mthreads"
        width={rects.frameWidth}
        height={rects.frameHeight}
        focusable="false"
      >
        <defs>
          {/* A hairline drawn straight reads as a vector. A little displacement
              is the difference between a plotted curve and a pencil line. */}
          <filter id="thread-wobble" x="-5%" y="-20%" width="110%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.022 0.03" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        {threads.map(t => (
          <g
            key={t.id}
            className={`mthread${hovered === t.id ? ' mthread-lit' : ''}`}
            filter="url(#thread-wobble)"
          >
            <path className="mthread-line" d={t.d} />
            <circle className="mthread-pin" cx={t.pinX} cy={t.pinY} r="2.6" />
            <path
              className="mthread-pin-tick"
              d={`M ${t.pinX - 4} ${t.pinY - 4} L ${t.pinX + 4} ${t.pinY + 4}`}
            />
          </g>
        ))}
      </svg>

      {placed.map(item => (
        <MarginPrint
          key={item.print.id}
          print={item.print}
          x={item.x}
          y={item.y}
          onFail={onFail}
          onHover={setHovered}
        />
      ))}
    </div>
  )
}

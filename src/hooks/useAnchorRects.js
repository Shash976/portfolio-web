import { useCallback, useEffect, useState } from 'react'

/**
 * Measures every `[data-anchor]` on the page into coordinates relative to the
 * desk frame, so the margin layer can put a print beside one and draw a thread
 * back to it.
 *
 * There is deliberately no scroll handling. The layer is an absolutely
 * positioned child of a full-width wrapper, so it scrolls with the document on
 * its own -- measuring on scroll would be work done to arrive back where we
 * started.
 *
 * Positions come from offsetTop, not getBoundingClientRect. Sections carry
 * `.reveal`, which holds a translateY(10px) until they scroll in; a transform
 * moves the painted box but not the layout box, so offsets are stable and rects
 * taken mid-transition would not be.
 *
 * Re-measures on:
 *   - document.fonts.ready   Caveat and Inter arrive late and reflow the page
 *   - resize                 the sheet edges move
 *   - a ResizeObserver on the page, which catches anything else that changes
 *     the height of the flow (a revealed print, a font swap, readable mode)
 */
export function useAnchorRects(frameRef, pageRef, enabled) {
  const [rects, setRects] = useState(null)

  const measure = useCallback(() => {
    const frame = frameRef.current
    const page = pageRef.current
    if (!frame || !page) return

    // Offsets accumulate through offsetParent chains, which is the only way to
    // get a document-relative top that a transform cannot disturb.
    const absTop = el => {
      let top = 0
      let node = el
      while (node) { top += node.offsetTop; node = node.offsetParent }
      return top
    }
    const absLeft = el => {
      let left = 0
      let node = el
      while (node) { left += node.offsetLeft; node = node.offsetParent }
      return left
    }

    const frameTop = absTop(frame)
    const frameLeft = absLeft(frame)
    const pageLeft = absLeft(page) - frameLeft
    const next = {}

    frame.querySelectorAll('[data-anchor]').forEach(el => {
      const id = el.dataset.anchor
      if (!id || next[id]) return
      next[id] = {
        el,
        top: absTop(el) - frameTop,
        left: absLeft(el) - frameLeft,
        width: el.offsetWidth,
        height: el.offsetHeight,
      }
    })

    setRects({
      anchors: next,
      sheetLeft: pageLeft,
      sheetRight: pageLeft + page.offsetWidth,
      frameWidth: frame.offsetWidth,
      frameHeight: frame.offsetHeight,
    })
  }, [frameRef, pageRef])

  useEffect(() => {
    if (!enabled) { setRects(null); return }

    let alive = true
    const run = () => { if (alive) measure() }

    run()

    // Fonts land after first paint and shift every baseline under them.
    if (document.fonts?.ready) document.fonts.ready.then(run).catch(() => {})

    window.addEventListener('resize', run)

    let ro = null
    if (typeof ResizeObserver !== 'undefined' && pageRef.current) {
      ro = new ResizeObserver(run)
      ro.observe(pageRef.current)
    }

    return () => {
      alive = false
      window.removeEventListener('resize', run)
      ro?.disconnect()
    }
  }, [enabled, measure, pageRef])

  return rects
}

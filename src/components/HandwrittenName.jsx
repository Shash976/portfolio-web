import { useLayoutEffect, useRef, useState } from 'react'
import { nameStrokes, nameViewBox } from '../data/handwriting'

/**
 * The name, in Shashwat's own hand, replayed stroke by stroke.
 *
 * The same component serves the loader and the hero: the loader mounts it with
 * `animate` and the hero mounts it at rest, so the name is written once and then
 * simply stays written. Animating it twice would spend the same moment in two
 * places and land neither.
 *
 * Styling comes from the caller. Give the element a class and set its height in
 * whole line-units there -- see src/styles/components/handwritten-name.css.
 */

const PRE_ROLL_MS = 200   // pen hovers before it touches down
const DRAW_MS     = 2000  // ink time, shared across strokes by length
const LIFT_MS     = 200    // pen off the page between strokes
const PAD         = 16    // viewBox units of air around the measured ink

/** How long a full write takes, so callers can time what happens after it. */
export const nameWriteMs =
  PRE_ROLL_MS + DRAW_MS + LIFT_MS * Math.max(0, nameStrokes.length - 1)

export default function HandwrittenName({ animate = false, onDone, className = '' }) {
  const inkRef   = useRef(null)
  const nibRef   = useRef(null)
  const pathRefs = useRef([])
  const doneRef  = useRef(onDone)
  doneRef.current = onDone

  // The artwork sits wherever it landed on the Illustrator artboard, so the
  // source viewBox would render it small and off to one side. Measure the ink
  // instead. useLayoutEffect, so the crop is in place before the first paint,
  // and measured rather than hardcoded so a re-export still centres itself.
  const [box, setBox] = useState(null)
  const boxRef = useRef(null)
  useLayoutEffect(() => {
    const ink = inkRef.current
    if (!ink) return
    let b
    try { b = ink.getBBox() } catch { return }
    if (!b || !b.width || !b.height) return
    boxRef.current = { x: b.x - PAD, y: b.y - PAD, w: b.width + PAD * 2, h: b.height + PAD * 2 }
    setBox(boxRef.current)
  }, [])

  // A layout effect, so the strokes are hidden before the first paint. In the
  // hero the name is on screen at load, and a plain effect would flash the
  // finished name for a frame before rubbing it out and writing it.
  useLayoutEffect(() => {
    if (!animate) return
    const finish = () => doneRef.current?.()

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const paths   = pathRefs.current.filter(Boolean)
    // Nothing to replay, or nobody asked for motion: the resting state is the
    // finished name, which is already on screen. Hand straight over.
    if (reduced || !paths.length) { finish(); return }

    let lengths
    try { lengths = paths.map(p => p.getTotalLength()) } catch { finish(); return }
    const total = lengths.reduce((sum, l) => sum + l, 0)
    if (!total) { finish(); return }

    // Each stroke gets a slice of the ink time proportional to its length, so
    // the pen moves at one speed throughout instead of racing the long strokes.
    const schedule = []
    let cursor = PRE_ROLL_MS
    lengths.forEach(len => {
      const dur = DRAW_MS * (len / total)
      schedule.push({ start: cursor, end: cursor + dur })
      cursor += dur + LIFT_MS
    })
    const endsAt = cursor - LIFT_MS

    // Read the crop through the ref, not through state: the layout effect above
    // has already run by now, and depending on the state would restart the write
    // the moment the measurement lands.
    const nib  = nibRef.current
    const nibR = boxRef.current ? boxRef.current.h * 0.024 : 8
    paths.forEach((p, i) => {
      p.style.strokeDasharray  = `${lengths[i]} ${lengths[i]}`
      p.style.strokeDashoffset = String(lengths[i])
    })

    let raf = 0
    const t0 = performance.now()

    const frame = now => {
      const elapsed = now - t0
      let tip = null

      paths.forEach((p, i) => {
        const { start, end } = schedule[i]
        const at = elapsed <= start ? 0
                 : elapsed >= end   ? 1
                 : (elapsed - start) / (end - start)
        p.style.strokeDashoffset = String(lengths[i] * (1 - at))
        if (at > 0 && at < 1) tip = p.getPointAtLength(lengths[i] * at)
      })

      if (nib) {
        // The nib lives in the same user space as the paths, so the point comes
        // straight from the path with no conversion. It shows only while ink is
        // actually being laid down -- not during the pre-roll or a pen lift.
        if (tip) {
          nib.setAttribute('cx', tip.x)
          nib.setAttribute('cy', tip.y)
          nib.setAttribute('r', nibR)
          nib.style.opacity = '1'
        } else {
          nib.style.opacity = '0'
        }
      }

      if (elapsed < endsAt) { raf = requestAnimationFrame(frame); return }

      // Drop back to the declared resting state rather than leaving the final
      // frame's inline values in place, so the name cannot end up part-drawn.
      paths.forEach(p => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = '' })
      if (nib) nib.style.opacity = '0'
      finish()
    }

    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      paths.forEach(p => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = '' })
      if (nib) nib.style.opacity = '0'
    }
  }, [animate])

  // No artwork, no element. The caller falls back to type -- see Hero -- and an
  // empty box left in the flow would push that fallback off the ruling.
  if (!nameStrokes.length) return null

  const viewBox = box ? `${box.x} ${box.y} ${box.w} ${box.h}` : nameViewBox

  return (
    <svg
      className={`handName ${className}`.trim()}
      viewBox={viewBox}
      style={box ? { aspectRatio: `${box.w} / ${box.h}` } : undefined}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <g ref={inkRef}>
        {nameStrokes.map((d, i) => (
          <path key={i} ref={el => { pathRefs.current[i] = el }} className="handName-stroke" d={d} />
        ))}
      </g>
      <circle ref={nibRef} className="handName-nib" cx="0" cy="0" r="0" />
    </svg>
  )
}

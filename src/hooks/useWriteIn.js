import { useEffect, useRef } from 'react'

/**
 * Returns a ref to attach to a `.writeIn` element. Adding the `visible` class
 * triggers the CSS write-in animation defined in globals.css.
 *
 * Two rules, both learned the hard way:
 *
 * 1. Never observe the `.writeIn` node itself. It starts at
 *    `clip-path: inset(0 100% 0 0)`, and browsers compute IntersectionObserver
 *    area AFTER clip-path, so a fully clipped element can report a ratio of 0
 *    forever. Observing it is a deadlock: the class that lifts the clip can
 *    never be added. This hook observes the unclipped parent.
 *
 * 2. Never gate above-the-fold text on an observer at all. Pass
 *    `immediate: true` for anything already on screen at load. If the observer
 *    does not deliver -- a throttled or non-compositing frame, an environment
 *    without IntersectionObserver -- the text is simply never revealed, and the
 *    element stays clipped to nothing. That is how the hero name went missing.
 *
 * @param {number} delay - ms to wait before triggering
 * @param {{immediate?: boolean}} options
 */
export function useWriteIn(delay = 0, { immediate = false } = {}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let timer = null
    const reveal = () => { timer = setTimeout(() => el.classList.add('visible'), delay) }

    if (immediate || typeof IntersectionObserver === 'undefined') {
      reveal()
      return () => clearTimeout(timer)
    }

    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      reveal()
      obs.disconnect()
    }, { threshold: 0.1 })

    obs.observe(el.parentElement ?? el)

    // Safety net: if the observer never delivers, the text must still appear.
    const fallback = setTimeout(() => { obs.disconnect(); reveal() }, 2500)

    return () => { obs.disconnect(); clearTimeout(timer); clearTimeout(fallback) }
  }, [delay, immediate])

  return ref
}

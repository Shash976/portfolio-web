import { useEffect, useRef } from 'react'

/**
 * Adds `visible` when the element scrolls into view.
 *
 * `.reveal` starts at opacity 0, so if the observer never delivers, the section
 * is invisible and unrecoverable. Content is never allowed to depend on an
 * animation firing: there is a fallback timer, and no observer at all when
 * IntersectionObserver is missing.
 */
export function useScrollReveal(delay = 0) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let timer = null
    const show = () => { timer = setTimeout(() => el.classList.add('visible'), delay) }

    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('visible')
      return
    }

    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      show()
      obs.disconnect()
    }, { threshold: 0.08 })
    obs.observe(el)

    const fallback = setTimeout(() => { obs.disconnect(); show() }, 4000)

    return () => { obs.disconnect(); clearTimeout(timer); clearTimeout(fallback) }
  }, [delay])

  return ref
}

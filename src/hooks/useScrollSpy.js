import { useEffect, useMemo, useState } from 'react'

/**
 * Tracks which section is currently in view.
 *
 * Uses IntersectionObserver rather than a scroll listener: reading `offsetTop`
 * on every section on every scroll event forces a layout per element per frame,
 * which is the most expensive thing this page could do while scrolling.
 *
 * The top margin matches the sticky nav height (2 line-units) so a section
 * counts as active once it clears the nav.
 */
export function useScrollSpy(ids) {
  const [active, setActive] = useState('')
  const key = ids.join('|')
  const list = useMemo(() => key.split('|'), [key])

  useEffect(() => {
    const visible = new Map()

    const obs = new IntersectionObserver(
      entries => {
        entries.forEach(e => visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0))
        // The section nearest the top of the reading area wins.
        let next = ''
        for (const id of list) {
          if ((visible.get(id) ?? 0) > 0) { next = id; break }
        }
        if (next) setActive(next)
      },
      { rootMargin: '-72px 0px -55% 0px', threshold: [0, 0.01] }
    )

    const els = list.map(id => document.getElementById(id)).filter(Boolean)
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [list])

  return active
}

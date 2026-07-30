import { useEffect, useState } from 'react'

/**
 * Tracks a media query in JS.
 *
 * Used where a CSS media query is not enough: the desk layer must not be
 * *mounted* below the cutoff, not merely hidden. A hidden layer would still be
 * measuring anchors and drawing threads for a margin that does not exist.
 *
 * Returns false during server render or before the first effect, so callers
 * should treat false as "not yet" rather than "definitely not".
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia(query)
    const sync = () => setMatches(mq.matches)

    sync()
    mq.addEventListener('change', sync)

    // A backstop. `change` is the right signal and normally the only one that
    // fires, but a window resized programmatically -- devtools, an automated
    // browser, some embedded webviews -- can cross the breakpoint without
    // delivering it, and a stale answer here means the desk layer stays mounted
    // for a margin that is no longer there.
    window.addEventListener('resize', sync)

    return () => {
      mq.removeEventListener('change', sync)
      window.removeEventListener('resize', sync)
    }
  }, [query])

  return matches
}

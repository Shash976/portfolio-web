import { useEffect, useState } from 'react'
import { PROXY_BASE } from '../config'

/**
 * Spotify now-playing.
 *
 * Reading now-playing needs a refresh-token exchange that cannot live in public
 * client code, so this only ever talks to the proxy. When nothing is playing the
 * card says nothing is playing -- it never invents a track, and the reels only
 * turn when something is actually turning them.
 *
 * status: 'loading' | 'playing' | 'idle' | 'unconfigured' | 'error'
 */
export function useSpotify({ pollMs = 30000 } = {}) {
  const [track, setTrack] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    if (!PROXY_BASE) { setStatus('unconfigured'); return }

    let cancelled = false
    let timer = null
    const ctrl = new AbortController()

    const load = () => {
      fetch(`${PROXY_BASE}/spotify/now-playing`, { signal: ctrl.signal })
        .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
        .then(d => {
          if (cancelled) return
          if (!d.playing || !d.title) { setTrack(null); setStatus('idle'); return }
          setTrack({
            title:      d.title,
            artist:     d.artist ?? '',
            progressMs: d.progressMs ?? 0,
            durationMs: d.durationMs ?? 0,
          })
          setStatus('playing')
        })
        .catch(err => { if (!cancelled && err.name !== 'AbortError') setStatus('error') })
    }

    load()
    // Only poll while the tab is actually being looked at.
    const onVisibility = () => {
      clearInterval(timer)
      if (document.visibilityState === 'visible') {
        load()
        timer = setInterval(load, pollMs)
      }
    }
    onVisibility()
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelled = true
      ctrl.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [pollMs])

  return { track, status }
}

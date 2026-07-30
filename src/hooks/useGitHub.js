import { useEffect, useState } from 'react'

/**
 * GitHub contribution counts for the last year.
 *
 * The only one of the four Off Hours sources that needs no proxy: the jogruber
 * contributions API sends CORS headers, so the browser can call it directly and
 * there is no 'unconfigured' state to report.
 *
 * status: 'loading' | 'loaded' | 'error'
 */
export function useGitHub(username) {
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    if (!username) { setStatus('error'); return }

    let cancelled = false
    const ctrl = new AbortController()

    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then(d => {
        if (cancelled) return
        setData(d)
        setStatus('loaded')
      })
      .catch(err => { if (!cancelled && err.name !== 'AbortError') setStatus('error') })

    return () => { cancelled = true; ctrl.abort() }
  }, [username])

  return { data, status }
}

import { useEffect, useState } from 'react'
import { PROXY_BASE } from '../config'

/**
 * LeetCode solve counts.
 *
 * leetcode.com/graphql sends no Access-Control-Allow-Origin header, so calling
 * it from the browser fails on every load regardless of the handle. This hook
 * only ever talks to the proxy; when no proxy is configured it reports
 * 'unconfigured' and makes no request. Personal.jsx does not render the card
 * at all in that case.
 *
 * status: 'loading' | 'loaded' | 'unconfigured' | 'error'
 */
export function useLeetCode(username) {
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    if (!username) { setStatus('error'); return }
    if (!PROXY_BASE) { setStatus('unconfigured'); return }

    let cancelled = false
    const ctrl = new AbortController()

    fetch(`${PROXY_BASE}/leetcode?user=${encodeURIComponent(username)}`, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then(d => {
        if (cancelled) return
        setData({
          easy:   d.easy   ?? 0,
          medium: d.medium ?? 0,
          hard:   d.hard   ?? 0,
          total:  d.total  ?? 0,
        })
        setStatus('loaded')
      })
      .catch(err => { if (!cancelled && err.name !== 'AbortError') setStatus('error') })

    return () => { cancelled = true; ctrl.abort() }
  }, [username])

  return { data, status }
}

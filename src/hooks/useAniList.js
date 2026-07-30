import { useEffect, useState } from 'react'
import { PROXY_BASE } from '../config'

const QUERY = `{MediaListCollection(userName:"%U",type:ANIME,status:CURRENT){lists{entries{progress media{title{english romaji}episodes}}}}}`

/**
 * Currently-watching list.
 *
 * graphql.anilist.co does allow browser requests, so this talks to it directly
 * and only routes through the proxy when one is configured. An empty list is a
 * real state ("nothing on the go"), not an error.
 *
 * status: 'loading' | 'loaded' | 'empty' | 'error'
 */
export function useAniList(username) {
  const [entries, setEntries] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    if (!username) { setStatus('error'); return }

    let cancelled = false
    const ctrl = new AbortController()

    const request = PROXY_BASE
      ? fetch(`${PROXY_BASE}/anilist?user=${encodeURIComponent(username)}`, { signal: ctrl.signal })
          .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
          .then(d => d.entries ?? [])
      : fetch('https://graphql.anilist.co', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: QUERY.replace('%U', username) }),
          signal: ctrl.signal,
        })
          .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
          .then(d => {
            if (d.errors?.length) throw new Error(d.errors[0].message)
            const lists = d.data?.MediaListCollection?.lists ?? []
            return lists.flatMap(l => l.entries ?? []).map(e => ({
              title:    e.media?.title?.english || e.media?.title?.romaji || 'Untitled',
              progress: e.progress ?? 0,
              episodes: e.media?.episodes ?? null,
            }))
          })

    request
      .then(list => {
        if (cancelled) return
        setEntries(list.slice(0, 3))
        setStatus(list.length ? 'loaded' : 'empty')
      })
      .catch(err => { if (!cancelled && err.name !== 'AbortError') setStatus('error') })

    return () => { cancelled = true; ctrl.abort() }
  }, [username])

  return { entries, status }
}

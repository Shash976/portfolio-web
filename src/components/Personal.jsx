import Section from './Section'
import { useGitHub }   from '../hooks/useGitHub'
import { useLeetCode } from '../hooks/useLeetCode'
import { useAniList }  from '../hooks/useAniList'
import { useSpotify }  from '../hooks/useSpotify'
import { personal } from '../content/personal'
import { GH_USER, LC_USER, AL_USER, LC_PROFILE_URL, AL_PROFILE_URL, PROXY_BASE } from '../config'

// LeetCode and Spotify can only be reached through the proxy. Without one they
// have nothing true to show, so they stay off the page rather than explaining
// the plumbing to a visitor. GitHub and AniList work from the browser.
const hasProxy = Boolean(PROXY_BASE)

function Skeleton({ rows = 3 }) {
  return (
    <div className="personal-skeleton" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} style={{ width: `${90 - i * 18}%` }} />
      ))}
    </div>
  )
}

function Fallback({ message, href, linkLabel }) {
  return (
    <div className="personal-container">
      <p className="personal-feedback">{message}</p>
      <a className="personal-fallback-link" href={href} target="_blank" rel="noopener noreferrer">
        {linkLabel}
      </a>
    </div>
  )
}

/**
 * Every card states what it actually knows. A card that cannot load says why and
 * points at the real profile; it never says "offline" and leaves the reader to
 * guess, and it never shows a number it did not fetch.
 *
 * Copy lives in src/content/personal.js. Styles in components/personal.css.
 */
export default function Personal() {
  const github   = useGitHub(GH_USER)
  const leetcode = useLeetCode(LC_USER)
  const anilist  = useAniList(AL_USER)
  const spotify  = useSpotify()
  const t = personal

  // Whole weeks only, so the 7-row grid never ends on a ragged partial column.
  const days = github.data?.contributions ?? []
  const shown = Math.min(days.length - (days.length % 7), 26 * 7)
  const weeks = shown > 0 ? days.slice(days.length - shown) : []

  return (
    <Section id="personal" eyebrow={t.eyebrow} signal={t.signal} title={t.title}>
      <div className="personal-grid">

        {/* GitHub */}
        <div className="personal-card">
          <h3 className="personal-card-title">{t.github.title}</h3>
          {github.status === 'loading' && <Skeleton rows={3} />}
          {github.status === 'error' && (
            <Fallback
              message={t.github.error}
              href={`https://github.com/${GH_USER}`}
              linkLabel={t.github.link}
            />
          )}
          {github.status === 'loaded' && github.data && (
            <div className="personal-container">
              <p className="personal-caption">
                <span className="ink-blue">{github.data.total?.lastYear ?? 0}</span>{' '}
                {t.github.totalSuffix}
              </p>
              <div className="git-grid">
                {weeks.map((day, i) => (
                  <div
                    key={day.date || i}
                    className={`git-cell git-level-${day.level || 0}`}
                    title={`${day.date}: ${day.count} contributions`}
                  />
                ))}
              </div>
              <p className="personal-annotation">{t.github.note}</p>
            </div>
          )}
        </div>

        {/* LeetCode */}
        {hasProxy && (
        <div className="personal-card">
          <h3 className="personal-card-title">{t.leetcode.title}</h3>
          {leetcode.status === 'loading' && <Skeleton rows={4} />}
          {leetcode.status === 'error' && (
            <Fallback
              message={t.leetcode.error}
              href={LC_PROFILE_URL}
              linkLabel={t.leetcode.link}
            />
          )}
          {leetcode.status === 'loaded' && leetcode.data && (
            <div className="personal-container">
              <div className="lc-row"><span>{t.leetcode.rows[0]}</span><span className="lc-count">{leetcode.data.easy}</span></div>
              <div className="lc-row"><span>{t.leetcode.rows[1]}</span><span className="lc-count lc-count-medium">{leetcode.data.medium}</span></div>
              <div className="lc-row"><span>{t.leetcode.rows[2]}</span><span className="lc-count lc-count-hard">{leetcode.data.hard}</span></div>
              <div className="lc-row lc-total"><span>{t.leetcode.totalLabel}</span><span className="lc-count">{leetcode.data.total}</span></div>
            </div>
          )}
        </div>
        )}

        {/* AniList */}
        <div className="personal-card">
          <h3 className="personal-card-title">{t.anilist.title}</h3>
          {anilist.status === 'loading' && <Skeleton rows={3} />}
          {(anilist.status === 'empty' || anilist.status === 'error') && (
            <Fallback
              message={anilist.status === 'empty' ? t.anilist.empty : t.anilist.error}
              href={AL_PROFILE_URL}
              linkLabel={t.anilist.link}
            />
          )}
          {anilist.status === 'loaded' && (
            <div className="personal-container">
              {anilist.entries.map((entry, i) => (
                <div key={i} className="anime-item">
                  <p className="anime-title">{entry.title}</p>
                  <p className="anime-progress">{t.anilist.progress(entry.progress, entry.episodes)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Spotify */}
        {hasProxy && (
        <div className="personal-card">
          <h3 className="personal-card-title">{t.spotify.title}</h3>
          <div className={`cassette${spotify.status === 'playing' ? ' cassette-playing' : ''}`}>
            <div className="cassette-header">
              <span className="cassette-screw">&times;</span>
              <span className="cassette-type">C-90</span>
              <span className="cassette-screw">&times;</span>
            </div>
            <div className="cassette-label">
              {spotify.status === 'playing' && spotify.track ? (
                <>
                  <p className="cassette-song">{spotify.track.title}</p>
                  <p className="cassette-artist">{spotify.track.artist}</p>
                </>
              ) : (
                <p className="cassette-idle">{t.spotify[spotify.status] ?? t.spotify.error}</p>
              )}
            </div>
            <div className="cassette-spindles">
              <div className="cassette-spindle"><div className="cassette-gear" /></div>
              <div className="cassette-spindle"><div className="cassette-gear" /></div>
            </div>
            <div className="cassette-track">
              <div
                className="cassette-fill"
                style={{
                  width: spotify.track?.durationMs
                    ? `${Math.min(100, (spotify.track.progressMs / spotify.track.durationMs) * 100)}%`
                    : '0%',
                }}
              />
            </div>
          </div>
        </div>
        )}

      </div>
    </Section>
  )
}

// Update these before deploying
export const GH_USER       = 'Shash976'
export const LINKEDIN_USER = 'shashwat-goel'
export const LC_USER       = 'shashg'
export const AL_USER       = 'TheUchihaOtaku'
export const EMAIL         = 'goel171@purdue.edu'

// Google Analytics 4 Measurement ID (e.g. 'G-XXXXXXXXXX')
// Can also be set in your .env file as VITE_GA_MEASUREMENT_ID
export const GA_MEASUREMENT_ID = ''

// ─── DATA PROXY ──────────────────────────────────────────────────────────────
// LeetCode's GraphQL endpoint sends no CORS headers, so a browser can never call
// it from this origin. Spotify needs a refresh-token exchange that cannot be
// done in public client code either. Both go through a small proxy you host.
//
// Set VITE_PROXY_BASE in .env (no trailing slash), e.g.
//   VITE_PROXY_BASE=https://api.yourdomain.com
//
// The proxy is expected to expose:
//   GET  {base}/leetcode?user=<handle>   -> { easy, medium, hard, total }
//   GET  {base}/anilist?user=<handle>    -> { entries: [{ title, progress, episodes }] }
//   GET  {base}/spotify/now-playing      -> { playing, title, artist, progressMs, durationMs }
//
// Until it is set, the LeetCode and Spotify cards are not rendered at all, and
// AniList calls its API directly from the browser.
export const PROXY_BASE = import.meta.env.VITE_PROXY_BASE ?? ''

export const LC_PROFILE_URL = `https://leetcode.com/u/${LC_USER}/`
export const AL_PROFILE_URL = `https://anilist.co/user/${AL_USER}/`

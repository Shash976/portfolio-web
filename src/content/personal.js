// Off hours.
//
// Every state below is one a card can actually be in. None of them is filler:
// a card that cannot load says why and points at the real profile, and no card
// ever shows a number it did not fetch.

export const personal = {
  eyebrow: 'outside the lab',
  title: 'Off Hours',
  signal: 'scatter',

  github: {
    title: 'Commits',
    totalSuffix: 'in the last year',   // the count is rendered before this, in blue
    note: '[ ink density maps to commits ]',
    error: 'Could not reach the contributions API.',
    link: 'see the profile',
  },

  leetcode: {
    title: 'LeetCode',
    rows: ['Easy', 'Medium', 'Hard'],
    totalLabel: 'Solved',
    unconfigured:
      'LeetCode does not allow browser requests, so these counts load through a ' +
      'proxy that is not connected yet.',
    error: 'The proxy did not answer.',
    link: 'see the profile',
  },

  anilist: {
    title: 'Watching',
    progress: (ep, total) => `episode ${ep}${total ? ` of ${total}` : ''}`,
    empty: 'Nothing on the go right now.',
    error: 'Could not reach AniList.',
    link: 'see the full list',
  },

  spotify: {
    title: 'Now Playing',
    loading: 'checking',
    idle: 'nothing playing',
    unconfigured: 'not connected',
    error: 'no answer',
  },
}

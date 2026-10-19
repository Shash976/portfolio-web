// Built. Markup: **bold**, {blue|term}, {red|the point}. See Rich.jsx.
//
// Every entry may carry an `image` -- see Snapshot.jsx. Set one and it appears
// as a taped-in print at the top of the card; leave it null and the card closes
// up around the text.
//
// `repo` is optional: a full URL. The card shows it as a link without the
// scheme.

// Projects is the code view: what you can go and look at, what it runs on, and
// how it is put together. Research and Experience cover why each one was worth
// building and what came out of it -- these descriptions must not repeat that,
// or a reader meets the same thing twice.
const items = [
  {
    id: 'eda-rl-project',
    title: 'eda-rl',
    status: 'Open source',
    tech: 'python / openroad / docker',
    repo: 'https://github.com/Shash976/eda-rl',
    image: null,
    desc: 'A command-line tool with doctor, optimize, report and dashboard commands. Campaigns can resume and run builds in parallel, and the doctor command catches broken tool setups before a multi-hour run starts.',
  },
  {
    id: 'eclstat-project',
    title: 'ECLStat',
    status: 'Published, patent filed',
    tech: 'python / pyqt5 / opencv',
    repo: 'https://github.com/Shash976/ECLInterface',
    image: null,
    desc: 'A standalone Windows app in three tabs: measure a batch of images, train a model on the results, then predict unknown samples. Trained models save to disk for reuse.',
  },
  {
    id: 'healthsense-project',
    title: 'HealthSense',
    status: 'Under review',
    tech: 'arduino / flutter / dart',
    repo: 'https://github.com/Shash976/health-sense',
    image: null,
    desc: 'Firmware for an Arduino Nano 33 IoT with a touchscreen, and a Flutter app for Android, iOS and Windows that talks to it over local Wi-Fi.',
  },
]

export const projects = {
  eyebrow: 'the things that exist',
  title: 'Built',
  signal: 'sine',
  items,
}

// Research. Markup: **bold**, {blue|term}, {red|the point}. See Rich.jsx.
//
// Every project may carry an `image` -- see Snapshot.jsx for the shape. Leave it
// out and the text takes the full width.
//
// Tag colours mean something: v:'red' = patent filed, v:'blue' = published.
// Plain tags have no v. Do not colour a tag decoratively.
//
// Facts here are checked against the Profile & Facts Vault in Notion. If a
// sentence is not in the vault, it does not go on the page.

const PAPER_ECLSTAT  = 'https://doi.org/10.1016/j.compbiomed.2024.109546'
const PAPER_FUELCELL = 'https://doi.org/10.1177/09544089221142427'

// `links` is optional: [{ label, href }], shown under the description. Only
// links that exist -- a project with no paper and no public repo has none.
//
// `featured: true` puts a project here, in full. Everything else goes to
// Previous Work as one short row, which reads `when` and `brief` -- so a
// project without `featured` needs both. A lab with no featured project is
// left out of this section entirely.
const labs = [
  {
    id: 'wu-lab',
    name: 'Wu Lab',
    meta: 'Purdue School of Industrial Engineering · Nov 2025 to present',
    status: 'active',
    projects: [
      {
        id: 'pulse-music',
        featured: true,
        name: 'Heart Rate and Music',
        accent: 'plain',
        desc: 'Fall 2026. Signal processing for a wearable pulse sensor: noise filtering and peak detection on recorded pulse data. Now setting up an experiment on how heart rate responds while the wearer listens to different songs.',
        tags: [{ label:'signal processing' },{ label:'peak detection' },{ label:'wearable sensors' }],
      },
      {
        id: 'avp',
        featured: true,
        name: 'Apple Vision Pro Reaction-Time App',
        accent: 'plain',
        desc: 'Spring 2026. visionOS hides raw gaze data, so the app uses gaze as the pointer and a pinch as the click, timing each response while wearables log heart rate. Tested with three participants.',
        tags: [{ label:'Swift / visionOS' },{ label:'wearable sensors' }],
      },
      {
        id: 'lig',
        when: 'Spring 2026',
        brief: 'Fabricated laser-induced graphene electrodes for a stretchable pulse sensor. Poster at Purdue\'s Spring 2026 research expo.',
        name: 'Stretchable Graphene Pulse Sensor',
        accent: 'plain',
        desc: 'A pulse sensor made from laser-induced graphene, meant to avoid the skin-tone and ambient-light problems of optical sensors. I developed the hydroxy-PDMS layer that lets the brittle graphene stretch and stick to skin. Poster at Purdue\'s Spring 2026 research expo.',
        tags: [{ label:'LIG fabrication' },{ label:'hydroxy-PDMS' },{ label:'triboelectric sensing' }],
      },
    ],
  },
  {
    id: 'vip',
    name: 'AI for Music (VIP)',
    meta: 'Purdue Vertically Integrated Projects · Jan 2026 to present',
    status: 'active',
    projects: [
      {
        id: 'demucs',
        featured: true,
        name: 'Evaluating Music Source Separation',
        accent: 'plain',
        desc: 'A pipeline that scores separated stems against MUSDB18. It showed the 6-stem Demucs model\'s stems add back to the mix about 8 dB worse than the 4-stem model\'s, and caught a DC-offset bug in Demucs\'s own CLI.',
        tags: [{ label:'PyTorch' },{ label:'Demucs' },{ label:'SI-SDR' }],
      },
      {
        id: 'cello',
        when: 'Spring 2026',
        brief: 'A Soft Actor-Critic policy that bowed a cello on a real UR5e arm, better than the hand-coded motion it replaced.',
        name: 'Robotic Cello Bowing (UR5e)',
        accent: 'plain',
        desc: 'Spring 2026. A Soft Actor-Critic policy for bow force and position on a UR5e arm, rewarded by a classifier listening to the note. Trained on the real arm, and it beat the hand-coded bowing.',
        tags: [{ label:'Soft Actor-Critic' },{ label:'Stable-Baselines3' },{ label:'UR5e' }],
      },
    ],
  },
  {
    id: 'mmne',
    name: 'MMNE Lab',
    meta: 'BITS Pilani Hyderabad · summers and breaks, 2022 to 2026',
    status: 'completed',
    projects: [
      {
        id: 'eclstat',
        featured: true,
        name: 'ECLStat',
        accent: 'red',
        desc: 'Finds the region of interest in electrochemiluminescence images with OpenCV and predicts analyte concentration with scikit-learn. Runs on Windows and on a Raspberry Pi, which processes images in real time. Matched manual ImageJ within 1% across 300 images.',
        links: [{ label:'paper', href: PAPER_ECLSTAT }, { label:'code', href:'https://github.com/Shash976/ECLInterface' }],
        tags: [{ label:'published', v:'blue' },{ label:'patent filed', v:'red' },{ label:'PyQt5 / OpenCV' },{ label:'Raspberry Pi' }],
      },
      {
        id: 'healthsense',
        when: 'Nov 2024 -- Jun 2025',
        brief: 'Firmware and a Flutter app for a wireless potentiostat that closely matched a benchtop instrument. Submitted to IEEE Embedded Systems Letters.',
        name: 'HealthSense Portable Potentiostat',
        accent: 'plain',
        desc: 'A wireless potentiostat led by a PhD researcher. I wrote the Arduino firmware and the Flutter app, which does calibration and concentration on the phone. Readings closely matched a benchtop instrument. Submitted to IEEE Embedded Systems Letters.',
        links: [{ label:'code', href:'https://github.com/Shash976/health-sense' }],
        tags: [{ label:'Arduino C++' },{ label:'Flutter / Dart' },{ label:'voltammetry' }],
      },
      {
        id: 'hsi',
        when: 'Summer 2026',
        brief: 'Finding defects in silicon wafers from hyperspectral scans with PCA and K-Means.',
        name: 'Wafer Defects from Hyperspectral Images',
        accent: 'plain',
        desc: 'Summer 2026. Finding defects in silicon wafers from hyperspectral scans with PCA and K-Means. Six wafers was too little data for deep learning.',
        tags: [{ label:'hyperspectral imaging' },{ label:'PCA / K-Means' }],
      },
      {
        id: 'fuelcell',
        when: '2022',
        brief: 'Design of experiments to optimize a paper-based microfluidic fuel cell and a microbial fuel cell.',
        name: 'Fuel Cells by Design of Experiments',
        accent: 'plain',
        desc: 'Design-of-experiments methods used to optimize a paper-based microfluidic fuel cell and a microbial fuel cell.',
        links: [{ label:'paper', href: PAPER_FUELCELL }],
        tags: [{ label:'published', v:'blue' },{ label:'design of experiments' }],
      },
    ],
  },
]
export const research = {
  eyebrow: 'the questions',
  title: 'Research',
  signal: 'pulse',
  openLabel: '[ open ]',
  closedLabel: '[ closed ]',
  labs,
}

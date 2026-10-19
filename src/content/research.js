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

const labs = [
  {
    id: 'wu-lab',
    name: 'Wu Lab',
    meta: 'Purdue School of Industrial Engineering · Nov 2025 to present',
    status: 'active',
    projects: [
      {
        id: 'lig',
        name: 'Stretchable Graphene Pulse Sensor',
        accent: 'plain',
        desc: 'A pulse sensor made from laser-induced graphene, as an alternative to the optical sensors in watches, which struggle with skin tone, ambient light and skin temperature. Laser-made graphene is brittle, so I developed a hydroxy-PDMS adhesive layer that lets the electrode stretch, stick to skin and breathe. The fabrication work was a poster at Purdue\'s Spring Undergraduate Research Expo in April 2026. This fall: how sensors made from different materials respond while the wearer listens to music.',
        tags: [{ label:'LIG fabrication' },{ label:'hydroxy-PDMS' },{ label:'triboelectric sensing' },{ label:'IE 490 independent study' }],
      },
      {
        id: 'avp',
        name: 'Apple Vision Pro Reaction-Time App',
        accent: 'plain',
        desc: 'Spring 2026. visionOS does not give third-party apps raw gaze data, so the app treats gaze as a pointer and a pinch as the click, and logs the latency between a stimulus and the response while wearable sensors record heart rate. We ran an experiment with three participants solving math problems of rising difficulty.',
        tags: [{ label:'Swift / visionOS' },{ label:'Apple Vision Pro' },{ label:'wearable sensors' }],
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
        name: 'Evaluating Music Source Separation',
        accent: 'plain',
        desc: 'A pipeline that scores separated stems against MUSDB18 ground truth. I used it to check whether the 6-stem Demucs model loses audio compared with the standard 4-stem one. It does: its stems add back up to the mix about 8 dB worse, and on some songs whole keyboard or synth parts go missing. Along the way I found a DC-offset bug, also in Demucs\'s own CLI, that made two tracks look 10 to 15 dB worse than they were.',
        tags: [{ label:'PyTorch' },{ label:'Demucs' },{ label:'SDR / SI-SDR' },{ label:'MUSDB18' }],
      },
      {
        id: 'cello',
        name: 'Robotic Cello Bowing (UR5e)',
        accent: 'plain',
        desc: 'Spring 2026. A Soft Actor-Critic policy that controls bow force and position on a UR5e arm, rewarded by an acoustic classifier listening to the note. Trained on the real arm rather than in simulation, and it bowed better than the hand-coded motion it replaced.',
        tags: [{ label:'Soft Actor-Critic' },{ label:'Stable-Baselines3' },{ label:'UR5e' },{ label:'acoustic classifier' }],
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
        name: 'ECLStat',
        accent: 'red',
        desc: 'Researchers measured electrochemiluminescence by hand-drawing a region of interest on each image in ImageJ. ECLStat finds the region automatically with OpenCV and predicts analyte concentration with scikit-learn regression models. It matched manual ImageJ measurement within 1% across 300 images, much faster.',
        tags: [{ label:'published', v:'blue' },{ label:'patent filed', v:'red' },{ label:'PyQt5 / OpenCV' },{ label:'scikit-learn' }],
      },
      {
        id: 'healthsense',
        name: 'HealthSense Portable Potentiostat',
        accent: 'plain',
        desc: 'A wireless potentiostat led by a PhD researcher at the lab. I wrote the Arduino firmware and the Flutter app, which does peak detection, calibration and concentration on the phone instead of exporting to desktop software. Its readings closely matched a benchtop instrument. Submitted to IEEE Embedded Systems Letters.',
        tags: [{ label:'Arduino C++' },{ label:'Flutter / Dart' },{ label:'voltammetry' },{ label:'on-device calibration' }],
      },
      {
        id: 'hsi',
        name: 'Wafer Defects from Hyperspectral Images',
        accent: 'plain',
        desc: 'Summer 2026. Finding defects in silicon wafers from hyperspectral scans with PCA and K-Means. Six wafers and one scan each is too little data for deep learning, so it stayed classical.',
        tags: [{ label:'hyperspectral imaging' },{ label:'PCA' },{ label:'K-Means' }],
      },
      {
        id: 'fuelcell',
        name: 'Fuel Cells by Design of Experiments',
        accent: 'plain',
        desc: 'Full factorial design, analysis of variance and desirability studies, used to optimize a paper-based microfluidic fuel cell and a microbial fuel cell.',
        tags: [{ label:'published', v:'blue' },{ label:'design of experiments' },{ label:'microfluidics' }],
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

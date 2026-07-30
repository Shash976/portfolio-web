// About. Markup: **bold**, {blue|term}, {red|the point}. See Rich.jsx.
export const about = {
  eyebrow: 'who is writing this',
  title: 'About',
  signal: 'flat',

  paragraphs: [
    'I am {blue|Shashwat Goel}, a computer science student at Purdue. Most of what ' +
    'I build sits where software meets a physical measurement: a sensor, a robot ' +
    'arm, a headset, something that has to survive contact with a real signal.',

    "That started at BITS Pilani's MMNE Lab in Hyderabad, where I wrote the " +
    'software for a set of low-cost biosensors -- an imaging tool that reads ' +
    'biomarker concentrations off electrochemiluminescence images, and a portable ' +
    'potentiostat that does the job of lab equipment costing ten times as much. ' +
    'Two papers and a patent came out of it.',

    'At Purdue I am building a biometrics pipeline on the Apple Vision Pro and ' +
    'training reinforcement learning agents to drive a UR5e arm. The through line ' +
    'is the same one: make the measurement trustworthy, then make it usable.',
  ],

  // The facts a reader scans for, lifted out of the prose so nobody has to read
  // three paragraphs to find them. Values must fit on one line -- see about.css.
  card: [
    { key: 'School', val: "Purdue CS '29" },
    { key: 'Based',  val: 'West Lafayette, IN' },
    { key: 'From',   val: 'Hyderabad, India' },
    { key: 'Lab',    val: 'Wu Lab, Purdue ISE' },
    { key: 'Also',   val: 'VIP AI for Music' },
    { key: 'Papers', val: '2 published, 1 patent' },
  ],

  // Optional. Drop a file in public/images/ and fill this in; leave it as null
  // and the layout simply closes up. See Snapshot.jsx.
  image: null,
  // image: { src: '/images/desk.jpg', alt: 'My bench at the Wu Lab', caption: 'the bench, most days', units: 5 },
}

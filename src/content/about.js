// About. Markup: **bold**, {blue|term}, {red|the point}. See Rich.jsx.
export const about = {
  eyebrow: 'who is writing this',
  title: 'About',
  signal: 'flat',

  paragraphs: [
    'I am {blue|Shashwat Goel}, a computer science student at Purdue with a minor ' +
    'in ECE. Most of what I build has to hold up against something physical: a ' +
    'sensor reading, a robot arm, a chip coming out of place-and-route.',

    "It started at BITS Pilani's MMNE Lab in Hyderabad, where I have spent " +
    'summers and school breaks since 2022 writing software for biosensors. Two ' +
    'papers and a filed patent came out of it.',

    'At Purdue I work on heart-rate signal processing in the Wu Lab and on ' +
    'music source separation in the AI for Music VIP. This summer I did RL for ' +
    'chip design at ParaScalr and model compression at Birla AI Labs.',
  ],

  // The facts a reader scans for, lifted out of the prose so nobody has to read
  // three paragraphs to find them. Values must fit on one line -- see about.css.
  card: [
    { key: 'School', val: "Purdue CS '29" },
    { key: 'Minor',  val: 'ECE' },
    { key: 'Based',  val: 'West Lafayette, IN' },
    { key: 'From',   val: 'Hyderabad, India' },
    { key: 'Lab',    val: 'Wu Lab, Purdue IE' },
    { key: 'Papers', val: '2 published, 1 patent' },
  ],

  // Optional. Drop a file in public/images/ and fill this in; leave it as null
  // and the layout simply closes up. See Snapshot.jsx.
  image: null,
  // image: { src: '/images/desk.jpg', alt: 'My bench at the Wu Lab', caption: 'the bench, most days', units: 5 },
}

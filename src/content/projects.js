// Built. Markup: **bold**, {blue|term}, {red|the point}. See Rich.jsx.
//
// Every entry may carry an `image` -- see Snapshot.jsx. Set one and it appears
// as a taped-in print at the top of the card; leave it null and the card closes
// up around the text.

// Projects is the artifact view: what exists, what it runs on, what state it is
// in. Research covers why each one was worth building -- these descriptions must
// not repeat that, or a reader meets the same four things twice.
const items = [
  {
    id: 'avp-project',
    title: 'Vision Pro Biometrics Pipeline',
    status: 'In progress',
    tech: 'swift / visionos / xcode',
    image: null,
    desc: 'Trial runner, stimulus timing and event log. Runs on device and exports NDJSON that lines up with an external biosensor stream.',
  },
  {
    id: 'cello-bowing',
    title: 'Robotic Cello Bowing Agent',
    status: 'In progress',
    tech: 'python / pytorch / ur-rtde',
    image: null,
    desc: 'Training environment, reward shaping and a deployment path from simulation onto the physical UR5e arm.',
  },
  {
    id: 'eclstat-imaging',
    title: 'ECLStat',
    status: 'Published, patent filed',
    tech: 'python / qt / opencv',
    image: null,
    desc: 'Desktop application, a Raspberry Pi capture rig and a printed enclosure. Ships as one instrument rather than a script.',
  },
  {
    id: 'healthsense-potentiostat',
    title: 'HealthSense',
    status: 'Complete',
    tech: 'arduino / flutter / custom pcb',
    image: null,
    desc: 'Handheld potentiostat: board, firmware, touchscreen interface and a phone app that talks to it over WiFi.',
  },
]

export const projects = {
  eyebrow: 'the things that exist',
  title: 'Built',
  signal: 'sine',
  items,
}

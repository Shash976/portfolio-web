// Experience. Markup: **bold**, {blue|term}, {red|the point}. See Rich.jsx.
//
// Every entry may carry an `image` -- see Snapshot.jsx for the shape. Leave it
// out and the text takes the full width.
//
// `featured: true` shows a role here in full. Any other role goes to Previous
// Work as one row, using `brief` and `date`.
//
// Newest first. Dates and numbers are checked against the Profile & Facts Vault
// in Notion; ParaScalr ran May to Jun 2026 and Birla AI Labs Jul to Aug 2026,
// with no overlap.
export const experience = {
  eyebrow: 'paid to ship it',
  title: 'Experience',
  signal: 'square',

  roles: [
    {
      id: 'birlaai',
      featured: true,
      company: 'Birla AI Labs',
      role: 'Software Engineering Intern',
      date: 'Jul -- Aug 2026',
      summary: 'Compressed time-series foundation models to save storage and memory.',
      items: [
        'Wrote a **PyTorch** pipeline that gives each layer 2 to 16 bits instead ' +
        'of 32, depending on how much that layer can take.',

        'Made **Chronos-2** 6x smaller (478 MB to 78 MB) with under 1% more error ' +
        'on 29 held-out datasets, and **TimesFM-2.5** about 4x smaller.',
      ],
      pills: ['PyTorch', 'Chronos-2', 'TimesFM', 'Mixed precision'],
      image: null,
    },
    {
      id: 'parascalr',
      featured: true,
      company: 'ParaScalr',
      role: 'Software Engineering Intern',
      date: 'May -- Jun 2026',
      summary: 'Built eda-rl, an open-source RL tool that tunes chip synthesis and place-and-route.',
      items: [
        'Tunes 27 **Yosys** and **OpenROAD** settings. Each candidate gets a ' +
        '15-second check, and only the best get the 17-minute full build.',

        'Caught the agent asking for slower clocks to fake lower power. Fixing the ' +
        'reward cut that fake power swing from 46% to 1.4%.',

        'Quantized two speech models to INT8, one running on a from-scratch C ' +
        'engine on a simulated **RISC-V** core.',
      ],
      links: [{ label: 'code', href: 'https://github.com/Shash976/eda-rl' }],
      image: null,
      pills: ['Python', 'Yosys / OpenROAD', 'Reinforcement learning', 'Docker'],
    },
    {
      id: 'sensome',
      brief: 'A Kotlin Android app that pairs with an ESP32 pesticide sensor over Wi-Fi.',
      company: 'Sensome Innovations',
      role: 'Software Engineering Intern',
      date: 'Dec 2023 -- Jan 2024',
      summary: "Android app for an agri-tech startup's portable pesticide sensor.",
      items: [
        '**Kotlin** and **Jetpack Compose**. Finds the ESP32 sensor over Wi-Fi, ' +
        'graphs readings live, and flags pesticide levels above FAO Codex limits.',
      ],
      pills: ['Kotlin', 'Jetpack Compose', 'Room / SQLite', 'ESP32'],
      image: null,
    },
  ],
}

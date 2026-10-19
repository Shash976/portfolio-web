// Experience. Markup: **bold**, {blue|term}, {red|the point}. See Rich.jsx.
//
// Every entry may carry an `image` -- see Snapshot.jsx for the shape. Leave it
// out and the text takes the full width.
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
      company: 'Birla AI Labs',
      role: 'Software Engineering Intern',
      date: 'Jul -- Aug 2026',
      summary:
        'Compressed time-series foundation models so they need less storage and ' +
        'memory without forecasting worse.',
      items: [
        'Wrote a **PyTorch** pipeline that stores each layer of a forecasting model ' +
        'at 2 to 16 bits instead of 32, depending on how much shrinking that layer ' +
        'hurts accuracy.',

        'Shrank **Amazon Chronos-2** about 6x, from 478 MB to 78 MB, while average ' +
        'error on 29 held-out datasets rose under 1%. The same pipeline cut ' +
        "**Google's TimesFM-2.5** about 4x.",
      ],
      pills: ['PyTorch', 'Chronos-2', 'TimesFM', 'Mixed precision', 'GIFT-Eval'],
      image: null,
    },
    {
      id: 'parascalr',
      company: 'ParaScalr',
      role: 'Software Engineering Intern',
      date: 'May -- Jun 2026',
      summary:
        'Built eda-rl, an open-source tool that uses reinforcement learning to ' +
        'tune how a chip gets synthesized, placed and routed.',
      items: [
        '**eda-rl** tunes 27 **Yosys** and **OpenROAD** settings for power, ' +
        'performance and area. Every candidate gets a 15-second synthesis check, ' +
        'and only the most promising get the 17-minute full build.',

        'Caught the agent asking for slower clocks to lower the power OpenROAD ' +
        'reports. Measuring power at one fixed clock cut the spurious spread ' +
        'across a controlled 8-build sweep from 46% to 1.4%.',

        'Quantized two speech models to INT8: QuartzNet, with word error rate ' +
        'moving from 4.44% to about 4.5%, and TinyVAD, through a from-scratch C ' +
        'inference engine on a simulated **PicoRV32 RISC-V** core that matches ' +
        'TFLite within 3 LSB.',
      ],
      image: null,
      pills: ['Python', 'Yosys / OpenROAD', 'Reinforcement learning', 'Docker', 'TFLite / ONNX Runtime'],
    },
    {
      id: 'sensome',
      company: 'Sensome Innovations',
      role: 'Software Engineering Intern',
      date: 'Dec 2023 -- Jan 2024',
      summary:
        'Built the Android app for an agri-tech startup\'s portable pesticide ' +
        'sensor in Hyderabad.',
      items: [
        'Wrote it in **Kotlin** and **Jetpack Compose**: the app finds the ESP32 ' +
        'sensor over Wi-Fi, graphs readings live, and stores them locally with ' +
        '**Room**.',

        'Flags readings that exceed the FAO Codex maximum residue limits for each ' +
        'pesticide.',
      ],
      pills: ['Kotlin', 'Jetpack Compose', 'Room / SQLite', 'ESP32'],
      image: null,
    },
  ],
}

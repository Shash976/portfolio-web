// Experience. Markup: **bold**, {blue|term}, {red|the point}. See Rich.jsx.
//
// Every entry may carry an `image` -- see Snapshot.jsx for the shape. Leave it
// out and the text takes the full width.
export const experience = {
  eyebrow: 'paid to ship it',
  title: 'Experience',
  signal: 'square',

  roles: [
    {
      id: 'parascalr',
      company: 'ParaScalr',
      role: 'Software Engineering Intern',
      date: 'Summer 2026 -- Active',
      summary:
        'Built an end-to-end EDA design-space-optimization framework and taped out a ' +
        'custom hardware accelerator for on-device voice activity detection.',
      items: [
        'Open-sourced **eda-rl**, a multi-fidelity RL environment that walks chip ' +
        'flow-configs through progressively expensive evaluation gates (static check ' +
        'to synthesis proxy to full RTL-to-GDS build), with a contextual-bandit ' +
        'promotion policy trading evaluation cost against expected reward.',

        'Designed and taped out a custom **INT8 MAC accelerator** in **Verilog**, ' +
        'verified bit-exact against a golden model via Verilator, achieving a ' +
        '**182 to 240x inference speedup** over a RISC-V software baseline and ' +
        'closing timing on Nangate45 (269 MHz) and ASAP7 (509 MHz) through the ' +
        'OpenROAD-flow-scripts ASIC flow.',

        'Quantized a TinyVAD voice-activity-detection model to INT8 and hand-wrote a ' +
        'from-scratch C inference engine to run it bare-metal on a simulated ' +
        '**PicoRV32 RISC-V** core.',
      ],
      image: null,
      pills: ['Verilog', 'OpenROAD / Yosys / OpenSTA', 'Reinforcement Learning', 'RISC-V', 'Verilator'],
    },
    {
      id: 'birlaai',
      company: 'BirlaAI',
      role: 'Software Engineering Intern',
      date: 'Summer 2026 -- Active',
      summary:
        'Working on inference-time optimization for Time Series Foundation Models ' +
        'applied to enterprise data.',
      items: [
        'Optimizing inference for Time Series Foundation Models, including ' +
        '**Amazon Chronos 2**, for enterprise data use cases.',
      ],
      pills: ['Time Series Foundation Models', 'Inference Optimization'],
      image: null,
    },
    {
      id: 'sensome',
      company: 'Sensome Innovations',
      role: 'Software Engineering Intern',
      date: 'May -- Jul 2024',
      summary:
        'Built the Android app for a portable electrochemical pesticide detection ' +
        'system, taking raw ESP32 voltage readings through to a chart a field user ' +
        'can act on.',
      items: [
        'Built a responsive Android application using **Kotlin** and **Jetpack ' +
        'Compose** featuring ESP32 WiFi auto-discovery, real-time voltage graphing, ' +
        'and 3-point on-device calibration with R² validation metrics.',

        'Parsed the FAO Codex pesticide database using **GSON** to implement ' +
        'localized Maximum Residue Limit (MRL) warning triggers, complete with ' +
        'colour-coded feedback screens.',

        'Structured local storage with **Room DB** across 5 relational tables, ' +
        'incorporating linear regression mapping for chemical concentrations, ' +
        '**Vico charting**, and multi-format CSV/JSON export.',
      ],
      pills: ['Kotlin', 'Jetpack Compose', 'Android SDK', 'Room Database', 'ESP32 Interfacing', 'Vico Charting'],
      image: null,
    },
  ],
}

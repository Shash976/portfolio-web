// Research. Markup: **bold**, {blue|term}, {red|the point}. See Rich.jsx.
//
// Every project may carry an `image` -- see Snapshot.jsx for the shape. Leave it
// out and the text takes the full width.
//
// Tag colours mean something: v:'red' = patent filed, v:'blue' = published.
// Plain tags have no v. Do not colour a tag decoratively.

const labs = [
  {
    id: 'wu-lab',
    name: 'Wu Lab',
    meta: 'Purdue School of Industrial Engineering · Oct 2025 to present',
    status: 'active',
    projects: [
      {
        id: 'avp',
        name: 'Apple Vision Pro Biometrics Pipeline',
        accent: 'blue',
        desc: 'Building a visionOS application in Swift that measures reaction time and cognitive load via pinch-gated paradigms. Apple blocks raw gaze APIs for third-party apps entirely, so the measurement approach had to be redesigned around pinch-triggered stimulus-response timing. NDJSON dual-timestamp event logging for sync with external biosensor streams.',
        tags: [{ label: 'Swift / visionOS', v:'blue' },{ label:'NDJSON event logging' },{ label:'dual-timestamp sync' },{ label:'Apple Vision Pro' }],
      },
      {
        id: 'lig',
        name: 'Stretchable Graphene Pulse Sensor',
        fullTitle: 'Facile Interfacial Engineering of Laser-Induced Graphene for Durable and Stretchable Cardiovascular Monitoring Devices',
        accent: 'plain',
        desc: 'A wearable, LIG-based triboelectric pulse-rate sensor built as an alternative to PPG sensors (like the Apple Watch), which have known accuracy problems tied to skin tone, ambient light, and skin temperature. LIG is normally brittle, so the core contribution is a hydroxy-PDMS adhesive layer sandwiching the electrode to make it stretchable, self-adhesive, and breathable enough for skin contact. Electrodes fabricated at 10x10mm and 20x20mm, targeting stable performance up to 80% strain. Signal-processing algorithms (noise filtration, peak extraction) tested on recorded pulse data while the PCB side is on hold this semester; a React Native app streams live data from a NodeMCU once that resumes. Presented as a poster at Purdue\'s Spring Undergraduate Research Expo, April 2026.',
        tags: [{ label:'LIG fabrication' },{ label:'hydroxy-PDMS adhesive' },{ label:'triboelectric pulse sensing' },{ label:'React Native / NodeMCU' },{ label:'IE 490 independent study' }],
      },
    ],
  },
  {
    id: 'vip',
    name: 'VIP — AI for Music',
    meta: 'Purdue Vertically Integrated Projects · Aug 2025 to present',
    status: 'active',
    projects: [
      {
        id: 'cello',
        name: 'RL-Based Robotic Cello Bowing (UR5e)',
        accent: 'plain',
        desc: 'Training a Soft Actor-Critic agent to control a UR5e robot arm to bow a cello with musically meaningful force. Designed full state/action space and reward shaping grounded in note accuracy from an in-house sound classifier. SAC vs PPO comparison across 200+ data points per run, real-hardware deployment via ur-rtde.',
        tags: [{ label:'Soft Actor-Critic' },{ label:'PPO comparison' },{ label:'UR5e / ur-rtde' },{ label:'reward shaping' },{ label:'audio classification' }],
      },
    ],
  },
  {
    id: 'mmne',
    name: 'MMNE Lab',
    meta: 'BITS Pilani Hyderabad Campus, India · 2022 to 2025',
    status: 'completed',
    projects: [
      {
        id: 'eclstat',
        name: 'ECLStat -- ML Imaging Tool for ECL Biosensing',
        accent: 'red',
        desc: 'Python Qt desktop app combining OpenCV ROI extraction with 10 ML models (XGBoost, RF, KNN, etc.) for predicting biomarker concentrations from ECL images. Random Forest and KNN outperformed across 1,000+ images for glucose and cortisol analytes. Raspberry Pi + Pi Camera integration, SolidWorks enclosure.',
        tags: [{ label:'published', v:'red' },{ label:'patent filed', v:'red' },{ label:'Python Qt / OpenCV' },{ label:'XGBoost / RF / KNN' },{ label:'Raspberry Pi' }],
      },
      {
        id: 'healthsense',
        name: 'HealthSense -- Portable Potentiostat',
        accent: 'plain',
        desc: 'Portable electrochemical analysis device: Arduino + DAC/ADC + touchscreen for cyclic voltammetry, replacing lab-grade instruments costing 10x more. Flutter mobile app over WiFi. Custom PCB assembly.',
        tags: [{ label:'Arduino / DAC/ADC' },{ label:'cyclic voltammetry' },{ label:'Flutter / WiFi' },{ label:'PCB assembly' }],
      },
      {
        id: 'fuelcell',
        name: 'Fuel Cell Optimization via Design of Experiments',
        accent: 'plain',
        desc: 'Full-factorial DOE using MATLAB and StatEase to optimize electrode positioning and channel geometry in microfluidic paper-based fuel cells.',
        tags: [{ label:'published', v:'red' },{ label:'MATLAB' },{ label:'DOE / StatEase' },{ label:'microfluidics' }],
      },
      {
        id: 'hsi',
        name: 'Hyperspectral Imaging for Semiconductor Wafer Defect Detection',
        accent: 'plain',
        desc: 'Ongoing collaboration with the lab: using hyperspectral imaging and classical ML to detect defects in semiconductor wafers under a severe data constraint of only 5-6 films, single scans only. Designed leave-one-film-out cross-validation (LOFO-CV) as the statistically correct approach given the tiny sample size, and chose classical ML (PCA/MNF + PLS-DA/RF/SVM) over deep learning accordingly. Evaluated NNLS + SAM (spectral angle mapper) for spectral unmixing.',
        tags: [{ label:'hyperspectral imaging' },{ label:'LOFO-CV' },{ label:'PLS-DA / RF / SVM' },{ label:'spectral unmixing' }],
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

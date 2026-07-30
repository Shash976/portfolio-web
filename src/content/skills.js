// Tools.
//
// Chips here are deliberately monochrome. Red means "patent filed" and blue
// means "published" everywhere else on this page; spending those colours on a
// random third of the skill list would empty them of meaning.

const groups = [
  { label: 'Languages',    pills: ['Python', 'C', 'Swift', 'TypeScript', 'JavaScript', 'Kotlin', 'Dart', 'Verilog'] },
  { label: 'ML / AI',      pills: ['PyTorch', 'scikit-learn', 'XGBoost', 'Stable-Baselines3', 'SAC / PPO', 'OpenCV', 'librosa'] },
  { label: 'Web / Mobile', pills: ['React', 'Next.js', 'FastAPI', 'React Native', 'Expo', 'Flutter', 'D3.js'] },
  { label: 'Hardware',     pills: ['Arduino', 'ESP32', 'ur-rtde', 'PCB assembly', 'BLE/I2C/SPI', 'LIG fab', 'SolidWorks'] },
  { label: 'EDA / RTL',    pills: ['OpenROAD (ORFS)', 'Yosys', 'OpenSTA', 'Verilator', 'Optuna'] },
  { label: 'Tools',        pills: ['visionOS / Xcode', 'Git', 'Linux', 'SQLite', 'LaTeX'] },
  { label: 'Learning',     pills: ['CUDA', 'ARIMA / TFT'] },
]
export const skills = {
  eyebrow: 'what i reach for',
  title: 'Tools',
  signal: 'sawtooth',
  groups,
}

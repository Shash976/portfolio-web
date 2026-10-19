// Tools.
//
// Chips here are deliberately monochrome. Red means "patent filed" and blue
// means "published" everywhere else on this page; spending those colours on a
// random third of the skill list would empty them of meaning.

const groups = [
  { label: 'Languages',    pills: ['Python', 'C / C++', 'Swift', 'Kotlin', 'Java', 'SQL', 'JavaScript', 'TypeScript', 'Dart', 'Verilog'] },
  { label: 'ML / AI',      pills: ['PyTorch', 'scikit-learn', 'Stable-Baselines3', 'SAC / PPO', 'XGBoost', 'OpenCV', 'TFLite', 'ONNX Runtime', 'librosa'] },
  { label: 'Web / Mobile', pills: ['React', 'React Native', 'Flutter', 'Jetpack Compose', 'FastAPI', 'Next.js', 'D3.js'] },
  { label: 'Hardware',     pills: ['Arduino', 'ESP32', 'UR5e / ur-rtde', 'LIG fabrication', 'BLE/I2C/SPI', 'SolidWorks'] },
  { label: 'EDA / RTL',    pills: ['OpenROAD (ORFS)', 'Yosys', 'OpenSTA', 'Verilator', 'Optuna'] },
  { label: 'Tools',        pills: ['Git', 'Linux / Bash', 'Docker', 'Azure', 'visionOS / Xcode', 'LaTeX'] },
  { label: 'Learning',     pills: ['CUDA', 'ARIMA / TFT'] },
]
export const skills = {
  eyebrow: 'what i reach for',
  title: 'Tools',
  signal: 'sawtooth',
  groups,
}

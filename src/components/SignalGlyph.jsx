// Small hand-inked waveform glyphs that sit beside each section's eyebrow.
// Each shape is a literal nod to what that section actually is (an EKG-style
// pulse for the biosensor research, a square wave for the EDA/software
// internships, a sine for the music-adjacent projects, etc) -- signal traces
// standing in for section numbers the way a real lab notebook margin would.
const PATHS = {
  flat:     'M0,8 L10,8 C12,8 12,3 14,3 C16,3 16,8 18,8 L44,8',
  pulse:    'M0,8 L10,8 L14,8 L17,1 L20,15 L23,4 L26,8 L44,8',
  square:   'M0,8 L6,8 L6,2 L16,2 L16,14 L26,14 L26,2 L36,2 L36,8 L44,8',
  sine:     'M0,8 C4,1 8,1 12,8 C16,15 20,15 24,8 C28,1 32,1 36,8 C38,11.5 41,11.5 44,8',
  dotted:   'M2,8 L2,8 M11,8 L11,8 M20,8 L20,8 M29,8 L29,8 M38,8 L38,8',
  sawtooth: 'M0,12 L8,3 L8,12 L16,3 L16,12 L24,3 L24,12 L32,3 L32,12 L40,3 L44,3',
  scatter:  'M3,10 L3,10 M9,5 L9,5 M15,11 L15,11 M21,4 L21,4 M27,9 L27,9 M33,6 L33,6 M39,10 L39,10',
  ping:     'M0,8 L16,8 M16,8 C16,4 20,4 20,8 C20,12 24,12 24,8 C24,3 28,3 28,8 L44,8',
  burst:    'M0,8 L14,8 M18,2 L18,14 M22,4 L22,12 M26,6 L26,10 M30,8 L44,8',
  // A ringing that dies away -- the work that came before.
  decay:    'M0,8 C3,0 6,0 9,8 C12,15 15,15 18,8 C20,4 22,4 24,8 C25.5,10.5 27,10.5 28,8 L44,8',
}

export default function SignalGlyph({ type = 'flat', className = '' }) {
  const d = PATHS[type] || PATHS.flat
  const isDotted = type === 'dotted' || type === 'scatter'
  return (
    <svg
      className={`signal-glyph ${className}`}
      width="44"
      height="16"
      viewBox="0 0 44 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d={d}
        stroke="currentColor"
        strokeWidth={isDotted ? 2.6 : 1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

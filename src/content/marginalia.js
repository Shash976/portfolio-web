// Prints taped to the desk either side of the sheet, each threaded back to the
// thing on the page it is a photo of.
//
// `anchor` is the id of the thing it points at. Section ids (about, research,
// experience...) and item ids (eclstat, avp, parascalr...) are the same ids that
// already live in the other content files -- nothing new is invented here. If an
// anchor does not exist on the page the print is skipped rather than floating
// unattached.
//
// `tier` decides what happens when the screen is too narrow for a desk:
//   'section'  the print moves into the page body, always visible
//   'item'     the print goes behind a tap on its sub-heading
//
// `src: null` renders a placeholder frame. Drop a file in public/images/ and set
// src to swap in the real photo -- nothing else changes. If src is set but the
// file is missing, the print AND its thread are removed together, so a typo can
// never leave a thread pointing at nothing.
//
// Fields, all optional except id / anchor / tier:
//   side    'left' | 'right' | 'auto'   which margin. 'auto' alternates.
//   units   frame height in 36px rules  default 4
//   tilt    degrees                     default -1.4
//   offset  extra whole rules down from the anchor, to fine-tune vertical placement
//
// WHICH SIDE. A thread must never cross the text column, so it lands on the near
// edge of the writing and crosses only the empty gutter of the sheet.
//
//   left    always safe. Every anchor starts at the left edge of the column.
//   right   only for an anchor that spans the whole column -- a card, not a
//           heading. A shrink-to-fit heading (an h2, or a company name sitting
//           in a flex row beside its date) ends well short of the right edge, so
//           the pin would land out over whatever is to the right of it.
//
// Marginalia warns to the console when a right-side print is attached to an
// anchor too narrow to carry one.

const prints = [
  {
    id: 'about-portrait',
    anchor: 'about',
    tier: 'section',
    side: 'left',
    src: null,
    alt: 'Shashwat, somewhere on campus',
    caption: 'me, more or less',
    units: 5,
    tilt: -1.8,
    offset: 1,
  },
  {
    id: 'avp-headset',
    anchor: 'avp',
    tier: 'item',
    side: 'right',
    src: null,
    alt: 'The Vision Pro app mid-session',
    caption: 'gaze to point, pinch to answer',
    units: 4,
    tilt: 1.6,
  },
  {
    id: 'lig-electrode',
    anchor: 'lig',
    tier: 'item',
    side: 'right',
    src: null,
    alt: 'A laser-induced graphene electrode on PDMS',
    caption: '20x20mm, before strain testing',
    units: 4,
    tilt: -2.1,
  },
  {
    id: 'cello-arm',
    anchor: 'cello',
    tier: 'item',
    side: 'left',
    src: null,
    alt: 'The UR5e arm holding a bow',
    caption: 'the arm, learning to bow',
    units: 4,
    tilt: 1.3,
  },
  {
    id: 'eclstat-rig',
    anchor: 'eclstat',
    tier: 'item',
    side: 'left',
    src: null,
    alt: 'ECLStat measuring an electrochemiluminescence image',
    caption: 'region of interest, found for you',
    units: 5,
    tilt: -1.4,
  },
  {
    id: 'healthsense-board',
    anchor: 'healthsense',
    tier: 'item',
    side: 'right',
    src: null,
    alt: 'The HealthSense potentiostat on the bench',
    caption: 'firmware talking to the app',
    units: 4,
    tilt: 1.9,
  },
  {
    id: 'parascalr-waveform',
    anchor: 'parascalr',
    tier: 'item',
    side: 'left',
    src: null,
    alt: 'An eda-rl campaign report',
    caption: 'one campaign, mid-run',
    units: 4,
    tilt: -1.6,
  },
  {
    id: 'sensome-field',
    anchor: 'sensome',
    tier: 'item',
    side: 'left',
    src: null,
    alt: 'The pesticide sensor paired with the app',
    caption: 'ESP32 talking to the phone',
    units: 4,
    tilt: 1.4,
  },
  {
    id: 'personal-desk',
    anchor: 'personal',
    tier: 'section',
    side: 'left',
    src: null,
    alt: 'The desk this was built on',
    caption: 'off hours',
    units: 4,
    tilt: 1.7,
    offset: 1,
  },
]

export const marginalia = { prints }

import { useState } from 'react'

/**
 * One print taped to the desk.
 *
 * Two states beyond the obvious one:
 *
 *   src: null      no file yet. Renders a placeholder frame. Such prints only
 *                  reach this component with VITE_PRINT_PLACEHOLDERS=on --
 *                  content/marginalia.js drops them otherwise.
 *   src set, 404   the print reports up and is removed along with its thread.
 *                  Snapshot removes itself the same way; here the thread has to
 *                  go with it, or a broken path leaves a line pointing at
 *                  nothing.
 *
 * The frame is `units * 28` and the caption exactly one more rule, so a print is
 * a whole number of rules tall and lines up with the ruling on the sheet beside
 * it even though it is off the page.
 */
export default function MarginPrint({ print, x, y, inline = false, onFail, onHover }) {
  const [failed, setFailed] = useState(false)
  const { id, src, alt = '', caption, units = 4, tilt = -1.4 } = print

  if (failed) return null

  const handleError = () => {
    setFailed(true)
    onFail?.(id)
  }

  return (
    <figure
      className={inline ? 'mprint mprint-inline' : 'mprint'}
      style={{
        ...(inline ? null : { left: `${x}px`, top: `${y}px` }),
        '--mprint-units': units,
        '--mprint-tilt': `${tilt}deg`,
      }}
      onMouseEnter={() => onHover?.(id)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="mprint-tape" aria-hidden="true" />
      <div className="mprint-frame">
        {src ? (
          <img
            className="mprint-img"
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            onError={handleError}
          />
        ) : (
          <PrintPlaceholder alt={alt} />
        )}
      </div>
      {caption && <figcaption className="mprint-caption">{caption}</figcaption>}
    </figure>
  )
}

/** A frame with nothing in it yet: two pencil diagonals and what the photo is of. */
function PrintPlaceholder({ alt }) {
  return (
    <div className="mprint-placeholder">
      <svg
        className="mprint-placeholder-mark"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M2 2 L98 98 M98 2 L2 98" />
      </svg>
      <span className="mprint-placeholder-label">{alt}</span>
    </div>
  )
}

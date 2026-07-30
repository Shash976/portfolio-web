import { useState } from 'react'

/**
 * A print taped onto the page.
 *
 * Add one to any item by giving it an `image` in its content file:
 *
 *   image: {
 *     src:     '/images/eclstat.jpg',   // put the file in public/images/
 *     alt:     'The ECLStat capture rig on a bench',
 *     caption: 'the rig, mid-calibration',   // optional
 *     units:   5,        // optional — frame height in 36px rules, default 5
 *     tilt:    -1.1,     // optional — degrees, default -1.1
 *   }
 *
 * If `image` is missing the component renders nothing and the text simply takes
 * the full width, so adding a photo is always additive and never breaks a
 * layout. If the file itself is missing the block removes itself rather than
 * showing broken alt text -- every image on this page once 404'd that way.
 */
export default function Snapshot({ image }) {
  const [failed, setFailed] = useState(false)

  if (!image?.src || failed) return null

  const { src, alt = '', caption, units = 5, tilt = -1.1, width } = image

  return (
    <figure
      className="snap"
      style={{
        '--snap-units': units,
        '--snap-tilt': `${tilt}deg`,
        ...(width ? { '--snap-w': `${width}px` } : null),
      }}
    >
      <div className="snap-tape" aria-hidden="true" />
      <div className="snap-frame">
        <img
          className="snap-img"
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      </div>
      {caption && <figcaption className="snap-caption">{caption}</figcaption>}
    </figure>
  )
}

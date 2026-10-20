import ExternalArrow from './ExternalArrow'

/**
 * The paper / code links under a project or role. `links` is
 * [{ label, href }] from the content file; no links, no row.
 *
 * One rule tall per line, like the chip rows: it is a .unit-row, so a wrap
 * adds exactly one more rule. Styles in type.css.
 */
export default function LinkRow({ links, className = '' }) {
  if (!links?.length) return null
  return (
    <div className={`unit-row link-row${className ? ` ${className}` : ''}`}>
      {links.map(l => (
        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="link-row-item">
          {l.label}<ExternalArrow />
        </a>
      ))}
    </div>
  )
}

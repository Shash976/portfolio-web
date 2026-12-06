import ExternalArrow from './ExternalArrow'

/**
 * The paper / code links under a project or role, and the contact row under
 * the hero. `links` is [{ label, href }] from the content file; no links, no
 * row. A mailto: link opens in place and carries no arrow -- it does not go
 * anywhere.
 *
 * One rule tall per line, like the chip rows: it is a .unit-row, so a wrap
 * adds exactly one more rule. Styles in type.css.
 */
export default function LinkRow({ links, className = '' }) {
  if (!links?.length) return null
  return (
    <div className={`unit-row link-row${className ? ` ${className}` : ''}`}>
      {links.map(l => {
        const external = !l.href.startsWith('mailto:')
        return (
          <a
            key={l.href}
            href={l.href}
            className="link-row-item"
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : null)}
          >
            {l.label}{external && <ExternalArrow />}
          </a>
        )
      })}
    </div>
  )
}

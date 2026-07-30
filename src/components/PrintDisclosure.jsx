import { useState } from 'react'
import MarginPrint from './MarginPrint'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { marginalia } from '../content/marginalia'
import { desk } from '../theme'

const DESK_QUERY = `(min-width: ${desk.minViewport}px)`

function printsFor(anchor, tier) {
  return marginalia.prints.filter(p => p.anchor === anchor && p.tier === tier)
}

/**
 * Wires one item to its print.
 *
 * Above the desk cutoff this only supplies the `data-anchor` the margin layer
 * measures -- the print is out on the desk, threaded back to the heading, and
 * nothing renders in the flow.
 *
 * Below the cutoff there is no desk, so the heading becomes the control:
 * tapping it brings that item's print into the card and tapping again puts it
 * away. Only the photo is behind the tap. Every word of the item stays visible
 * at every width -- hiding the writing on a phone would be the wrong trade on a
 * page whose whole job is to be read.
 *
 * Returns the heading attributes, a wrapper for the heading text, and the
 * revealed print, so a card can put the print in the slot it already has for
 * one rather than jamming it into the header:
 *
 *   const disc = usePrintDisclosure(role.id)
 *   <h3 className="exp-company" {...disc.anchorProps}>{disc.heading(role.company)}</h3>
 *   ...
 *   <Snapshot image={role.image} />
 *   {disc.reveal}
 *
 * Must be called from a component that renders exactly one item -- never inside
 * a .map callback, which would make the hook order depend on the list length.
 */
export function usePrintDisclosure(anchor) {
  const hasDesk = useMediaQuery(DESK_QUERY)
  const [open, setOpen] = useState(false)
  const prints = printsFor(anchor, 'item')
  const active = !hasDesk && prints.length > 0

  const heading = children => (active ? (
    <button
      type="button"
      className="print-toggle"
      aria-expanded={open}
      onClick={() => setOpen(o => !o)}
    >
      {children}
      <span className="print-toggle-mark" aria-hidden="true" />
    </button>
  ) : children)

  const reveal = active && open ? (
    <div className="print-reveal">
      {prints.map(print => <MarginPrint key={print.id} print={print} inline />)}
    </div>
  ) : null

  return { anchorProps: { 'data-anchor': anchor }, heading, reveal }
}

/**
 * Section-level prints in the page body, for screens with no desk. These belong
 * to a whole section rather than one item -- a portrait, a desk shot -- so they
 * stay visible rather than going behind a tap.
 */
export function InlinePrints({ anchor }) {
  const hasDesk = useMediaQuery(DESK_QUERY)
  const prints = printsFor(anchor, 'section')

  if (hasDesk || !prints.length) return null

  return (
    <div className="print-inline">
      {prints.map(print => <MarginPrint key={print.id} print={print} inline />)}
    </div>
  )
}

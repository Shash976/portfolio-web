import { useScrollReveal } from '../hooks/useScrollReveal'
import AnimatedText from './AnimatedText'
import SignalGlyph from './SignalGlyph'
import { InlinePrints } from './PrintDisclosure'

/**
 * Section marker: an inked signal trace plus a plain label.
 *
 * There are no 01 / 02 / 03 numbers. Numbering tells a reader the order matters,
 * and these sections are not a sequence -- you can read Publications before
 * Research and lose nothing. The trace carries the only thing that is actually
 * true about each section: the kind of signal the work in it deals with.
 */
export default function Section({ id, eyebrow, signal, title, children }) {
  const revealRef = useScrollReveal(50)
  return (
    <section
      id={id}
      ref={revealRef}
      className="reveal"
      aria-labelledby={title ? `${id}-title` : undefined}
    >
      <div className="wrap">
        {(eyebrow || signal) && (
          <div className="eyebrow-row">
            {signal && <SignalGlyph type={signal} />}
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          </div>
        )}
        {title && (
          <AnimatedText as="h2" id={`${id}-title`} charMs={38} delay={150} data-anchor={id}>
            {title}
          </AnimatedText>
        )}
        <div className="section-body">
          {/* Section-level prints live out on the desk on a wide screen. This
              renders only below the cutoff, where there is no desk. */}
          <InlinePrints anchor={id} />
          {children}
        </div>
      </div>
    </section>
  )
}

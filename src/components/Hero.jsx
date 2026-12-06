import { useWriteIn } from '../hooks/useWriteIn'
import AnimatedText from './AnimatedText'
import HandwrittenName from './HandwrittenName'
import { hasHandwriting } from '../data/handwriting'
import { parseRich } from './Rich'
import LinkRow from './LinkRow'
import { hero } from '../content/hero'

/**
 * The name writes itself here, once, in Shashwat's own hand. The subtitle and
 * the opening line do not wait for it: the ink is the flourish, the copy is
 * what a visitor came for, so both arrive together.
 *
 * Copy lives in src/content/hero.js. Styles in src/styles/components/hero.css.
 */
export default function Hero() {
  // Always on screen at load, so it writes on mount. Gating the hero on a
  // scroll observer is how it ended up invisible before.
  const subRef = useWriteIn(250, { immediate: true })

  return (
    <section id="hero" className="hero">
      <div className="wrap">
        {/* The text is always in the h1: hidden behind the ink when there is
            ink, and plainly set when there is not. The name is never allowed to
            be missing, whatever the artwork does. HandwrittenName skips the
            replay under reduced motion and shows the finished name. */}
        <h1 className={`hero-name${hasHandwriting ? '' : ' hero-name-typed'}`}>
          <HandwrittenName animate className="hero-name-mark" />
          <span className={hasHandwriting ? 'visually-hidden' : ''}>{hero.name}</span>
        </h1>
        <p className="hero-subtitle">
          <span ref={subRef} className="writeIn" style={{ '--write-dur': '1.1s' }}>
            {hero.subtitle}
          </span>
        </p>
        <div className="hero-bio measure">
          <p className="hero-annotation">{hero.annotation}</p>
          <AnimatedText as="p" className="hero-paragraph" charMs={6} delay={300}>
            {parseRich(hero.opening)}
          </AnimatedText>
          <LinkRow links={hero.links} className="hero-links" />
        </div>
      </div>
    </section>
  )
}

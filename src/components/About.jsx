import Section from './Section'
import AnimatedText from './AnimatedText'
import Snapshot from './Snapshot'
import { parseRich } from './Rich'
import { about } from '../content/about'

/**
 * Copy and the fact card live in src/content/about.js.
 * Styles in src/styles/components/about.css.
 */
export default function About() {
  return (
    <Section id="about" eyebrow={about.eyebrow} signal={about.signal} title={about.title}>
      <div className="about-container">
        <div className="about-content">
          {about.paragraphs.map((p, i) => (
            <AnimatedText key={i} as="p" className="about-text" charMs={5} delay={0}>
              {parseRich(p)}
            </AnimatedText>
          ))}
        </div>

        <aside className="about-sidebar">
          <Snapshot image={about.image} />
          <div className="about-card">
            {about.card.map(({ key, val }) => (
              <div key={key} className="about-card-row">
                <span className="about-card-key">{key}</span>
                <span className="about-card-val">{val}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </Section>
  )
}

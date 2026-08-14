import Section from './Section'
import AnimatedText from './AnimatedText'
import { parseRich } from './Rich'
import { privacy } from '../content/privacy'

export default function Privacy({ navigate }) {
  return (
    <Section id="privacy" eyebrow={privacy.eyebrow} title={privacy.title}>
      <div className="privacy-container">
        <p className="privacy-updated">{privacy.lastUpdated}</p>
        <div className="privacy-content">
          {privacy.paragraphs.map((p, i) => (
            <AnimatedText key={i} as="p" className="privacy-text" charMs={5} delay={0}>
              {parseRich(p)}
            </AnimatedText>
          ))}
        </div>
        <div className="privacy-actions">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              navigate('/')
            }}
            className="privacy-link"
          >
            {privacy.homeLink}
          </a>
        </div>
      </div>
    </Section>
  )
}

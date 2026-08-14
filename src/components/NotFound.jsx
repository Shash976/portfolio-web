import Section from './Section'
import AnimatedText from './AnimatedText'
import { parseRich } from './Rich'
import { notfound } from '../content/notfound'

export default function NotFound({ navigate }) {
  return (
    <Section id="notfound" eyebrow={notfound.eyebrow} title={notfound.title}>
      <div className="notfound-container">
        <div className="notfound-content">
          {notfound.paragraphs.map((p, i) => (
            <AnimatedText key={i} as="p" className="notfound-text" charMs={5} delay={0}>
              {parseRich(p)}
            </AnimatedText>
          ))}
        </div>
        <div className="notfound-actions">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              navigate('/')
            }}
            className="notfound-link"
          >
            {notfound.homeLink}
          </a>
        </div>
      </div>
    </Section>
  )
}

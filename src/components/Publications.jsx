import Section from './Section'
import ExternalArrow from './ExternalArrow'
import { publications } from '../content/publications'

/** Content lives in src/content/publications.js. Styles in components/publications.css. */
export default function Publications() {
  return (
    <Section
      id="publications"
      eyebrow={publications.eyebrow}
      signal={publications.signal}
      title={publications.title}
    >
      <div className="pub-list">
        {publications.items.map((pub, idx) => (
          <div key={pub.id} className="pub-item">
            <div className="pub-type-col">
              <span className="pub-index">[{idx + 1}]</span>
              <span className={`pub-type-badge ${pub.variant === 'patent' ? 'pub-patent-color' : 'pub-paper-color'}`}>
                {pub.type}
              </span>
            </div>
            <div className="pub-content-col">
              <p className="pub-citation">
                {pub.title}{' '}
                {pub.venue  && <span className="pub-venue">{pub.venue}</span>}
                {pub.detail && <span className="pub-detail">, {pub.detail}</span>}
              </p>
              {pub.doi && (
                <a href={pub.doi} target="_blank" rel="noopener noreferrer" className="pub-doi-link">
                  {pub.doiLabel} <ExternalArrow />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}

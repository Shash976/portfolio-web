import Section from './Section'
import LabBlock from './LabBlock'
import { research } from '../content/research'

/** Content lives in src/content/research.js. Styles in components/research.css. */
export default function Research() {
  const active    = research.labs.filter(l => l.status === 'active')
  const completed = research.labs.filter(l => l.status === 'completed')

  return (
    <Section
      id="research"
      eyebrow={research.eyebrow}
      signal={research.signal}
      title={research.title}
    >
      <div className="research-container">
        <div className="research-status-group">
          <div className="research-status-label">
            <span className="research-status-pencil">{research.openLabel}</span>
          </div>
          {active.map(lab => <LabBlock key={lab.id} {...lab} />)}
        </div>

        <div className="research-status-group">
          <div className="research-status-label">
            <span className="research-status-pencil">{research.closedLabel}</span>
          </div>
          {completed.map(lab => <LabBlock key={lab.id} {...lab} />)}
        </div>
      </div>
    </Section>
  )
}

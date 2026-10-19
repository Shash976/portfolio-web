import Section from './Section'
import LabBlock from './LabBlock'
import { research } from '../content/research'

/** Content lives in src/content/research.js. Styles in components/research.css. */
export default function Research() {
  // Only featured projects are shown here; the rest are rows in Previous Work.
  // A lab left with nothing featured drops out of this section.
  const labs = research.labs
    .map(l => ({ ...l, projects: l.projects.filter(p => p.featured) }))
    .filter(l => l.projects.length)
  const active    = labs.filter(l => l.status === 'active')
  const completed = labs.filter(l => l.status === 'completed')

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

        {completed.length > 0 && (
          <div className="research-status-group">
            <div className="research-status-label">
              <span className="research-status-pencil">{research.closedLabel}</span>
            </div>
            {completed.map(lab => <LabBlock key={lab.id} {...lab} />)}
          </div>
        )}
      </div>
    </Section>
  )
}

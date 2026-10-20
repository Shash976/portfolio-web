import Section from './Section'
import Snapshot from './Snapshot'
import Rich from './Rich'
import LinkRow from './LinkRow'
import { usePrintDisclosure } from './PrintDisclosure'
import { experience } from '../content/experience'

/** One role. Its own component so usePrintDisclosure is not called in a loop. */
function Role({ role }) {
  const disc = usePrintDisclosure(role.id)

  return (
    <article className="exp-card">
      <span className="exp-tape" aria-hidden="true" />
      <header className="exp-header">
        <div>
          <h3 className="exp-company" {...disc.anchorProps}>{disc.heading(role.company)}</h3>
          <span className="exp-role">{role.role}</span>
        </div>
        <div className="exp-date">
          <span className="exp-date-pencil">{role.date}</span>
        </div>
      </header>

      <div className="with-aside">
        <div className="with-aside-main">
          <p className="exp-summary"><Rich text={role.summary} /></p>

          <ul className="exp-list">
            {role.items.map((item, i) => (
              <li className="exp-item" key={i}><Rich text={item} /></li>
            ))}
          </ul>
          <LinkRow links={role.links} className="exp-links" />
        </div>
        <Snapshot image={role.image} />
        {disc.reveal}
      </div>

      <div className="exp-pills unit-row">
        {role.pills.map(pill => (
          <span className="chip" key={pill}>{pill}</span>
        ))}
      </div>
    </article>
  )
}

/** Content lives in src/content/experience.js. Styles in components/experience.css. */
export default function Experience() {
  return (
    <Section
      id="experience"
      eyebrow={experience.eyebrow}
      signal={experience.signal}
      title={experience.title}
    >
      {/* Only featured roles here; the rest are rows in Previous Work. */}
      {experience.roles.filter(r => r.featured).map(role => <Role key={role.id} role={role} />)}
    </Section>
  )
}

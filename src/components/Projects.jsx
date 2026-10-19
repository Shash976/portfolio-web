import Section from './Section'
import Snapshot from './Snapshot'
import Rich from './Rich'
import ExternalArrow from './ExternalArrow'
import { usePrintDisclosure } from './PrintDisclosure'
import { projects } from '../content/projects'

/** One card. Its own component so usePrintDisclosure is not called in a loop. */
function ProjectCard({ p }) {
  const disc = usePrintDisclosure(p.id)

  return (
    <article className="proj-card">
      {/* The tape belongs to whichever object is on top. */}
      {!p.image?.src && <div className="proj-tape" />}
      {p.image?.src && (
        <div className="proj-snap">
          <Snapshot image={{ units: 4, ...p.image }} />
        </div>
      )}
      <div className="proj-card-header">
        <span className="proj-badge">[ {p.status} ]</span>
      </div>
      <h3 className="proj-title" {...disc.anchorProps}>{disc.heading(p.title)}</h3>
      <p className="proj-tech">{p.tech}</p>
      <p className="proj-desc"><Rich text={p.desc} /></p>
      {p.repo && (
        <p className="proj-link-row">
          <a href={p.repo} target="_blank" rel="noopener noreferrer" className="proj-link">
            {p.repo.replace(/^https?:\/\//, '')}<ExternalArrow />
          </a>
        </p>
      )}
      {disc.reveal}
    </article>
  )
}

/**
 * Content lives in src/content/projects.js. Give an entry an `image` and it
 * appears as a taped-in print above the title; leave it null and the card
 * closes up around the text.
 */
export default function Projects() {
  return (
    <Section
      id="projects"
      eyebrow={projects.eyebrow}
      signal={projects.signal}
      title={projects.title}
    >
      <div className="proj-grid">
        {projects.items.map(p => <ProjectCard key={p.id} p={p} />)}
      </div>
    </Section>
  )
}

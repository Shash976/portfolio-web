import Snapshot from './Snapshot'
import Rich from './Rich'
import LinkRow from './LinkRow'
import { usePrintDisclosure } from './PrintDisclosure'

const ACCENT_CLASS = {
  red:  'lab-border-red',
  blue: 'lab-border-blue',
}

/** One project. Its own component so usePrintDisclosure is not called in a loop. */
function LabProject({ project }) {
  const disc = usePrintDisclosure(project.id)

  return (
    <div className={`lab-project-card ${ACCENT_CLASS[project.accent] ?? 'lab-border-plain'}`}>
      <div className="with-aside">
        <div className="with-aside-main">
          <h4 className="lab-project-name" {...disc.anchorProps}>
            {disc.heading(project.name)}
          </h4>
          {project.fullTitle && <p className="lab-full-title">{project.fullTitle}</p>}
          <p className="lab-project-desc"><Rich text={project.desc} /></p>
          <LinkRow links={project.links} />
          <div className="unit-row">
            {project.tags.map((tag, i) => {
              let cls = 'chip'
              if (tag.v === 'red')  cls = 'chip chipRed'
              if (tag.v === 'blue') cls = 'chip chipBlue'
              return <span key={i} className={cls}>{tag.label}</span>
            })}
          </div>
        </div>
        <Snapshot image={project.image} />
        {disc.reveal}
      </div>
    </div>
  )
}

/**
 * One lab and its projects. Content lives in src/content/research.js; give any
 * project an `image` and it appears beside the text.
 */
export default function LabBlock({ name, meta, projects }) {
  return (
    <div className="lab-block">
      <div>
        <h3 className="lab-name">{name}</h3>
        <p className="lab-meta">{meta}</p>
      </div>
      <div className="lab-projects">
        {projects.map(project => <LabProject key={project.id} project={project} />)}
      </div>
    </div>
  )
}

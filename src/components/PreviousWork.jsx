import Section from './Section'
import Rich from './Rich'
import LinkRow from './LinkRow'
import { usePrintDisclosure } from './PrintDisclosure'
import { previous } from '../content/previous'
import { research } from '../content/research'
import { experience } from '../content/experience'

/**
 * Everything that is not featured, one short row each. The rows are built from
 * research.js and experience.js, so an item lives in exactly one place and
 * moves between the top of the page and here with its `featured` flag.
 */
function rows() {
  const projects = research.labs.flatMap(lab =>
    lab.projects.filter(p => !p.featured).map(p => ({
      id: p.id, name: p.name, meta: `${lab.name} · ${p.when}`, brief: p.brief ?? p.desc, links: p.links,
    }))
  )
  const roles = experience.roles.filter(r => !r.featured).map(r => ({
    id: r.id, name: r.company, meta: `${r.role} · ${r.date}`, brief: r.brief ?? r.summary, links: r.links,
  }))
  const all = [...projects, ...roles]
  const rank = id => {
    const i = previous.order.indexOf(id)
    return i === -1 ? previous.order.length : i
  }
  return all.sort((a, b) => rank(a.id) - rank(b.id))
}

/** One row. Its own component so usePrintDisclosure is not called in a loop. */
function Row({ item }) {
  const disc = usePrintDisclosure(item.id)
  return (
    <article className="prev-item">
      <div className="prev-head">
        <h3 className="prev-name" {...disc.anchorProps}>{disc.heading(item.name)}</h3>
        <span className="prev-meta">{item.meta}</span>
      </div>
      <p className="prev-brief"><Rich text={item.brief} /></p>
      <LinkRow links={item.links} />
      {disc.reveal}
    </article>
  )
}

/** Content lives in src/content/previous.js. Styles in components/previous.css. */
export default function PreviousWork() {
  const items = rows()
  if (!items.length) return null
  return (
    <Section id="previous" eyebrow={previous.eyebrow} signal={previous.signal} title={previous.title}>
      <div className="prev-list">
        {items.map(item => <Row key={item.id} item={item} />)}
      </div>
    </Section>
  )
}

import Section from './Section'
import { skills } from '../content/skills'

/**
 * Chips here are monochrome on purpose. Red means "patent filed" and blue means
 * "published" everywhere else on this page; spending those colours on a random
 * third of the skill list would empty them of meaning.
 *
 * Content lives in src/content/skills.js. Styles in components/skills.css.
 */
export default function Skills() {
  return (
    <Section id="skills" eyebrow={skills.eyebrow} signal={skills.signal} title={skills.title}>
      <div className="skills-grid">
        {skills.groups.map(group => (
          <div key={group.label} className="skills-card">
            <div className="skills-card-header">
              <h3 className="skills-group-label">{group.label}</h3>
            </div>
            <div className="skills-pills unit-row">
              {group.pills.map(pill => (
                <span key={pill} className="chip">{pill}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}

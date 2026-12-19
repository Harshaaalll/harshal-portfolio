import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { skills, skillCategories } from '../lib/skills.js'
import { statusOf } from '../demos/registry.js'
import { useReveal } from '../lib/motion.js'

const catLabel = Object.fromEntries(skillCategories.map((c) => [c.id, c.label]))

export default function SkillsSection() {
  const [cat, setCat] = useState('all')
  const [selected, setSelected] = useState(skills[0]?.name)
  const ref = useReveal()

  const visible = useMemo(() => (cat === 'all' ? skills : skills.filter((s) => s.category === cat)), [cat])
  const current = skills.find((s) => s.name === selected) || visible[0]

  const pickCat = (id) => {
    setCat(id)
    const list = id === 'all' ? skills : skills.filter((s) => s.category === id)
    if (!list.some((s) => s.name === selected)) setSelected(list[0]?.name)
  }

  return (
    <section id="skills" className="section" aria-labelledby="skills-h">
      <div className="container">
        <div ref={ref} className="skills-panel">
          <div className="skills-head">
            <div>
              <span className="eyebrow skills-eyebrow">Toolbox</span>
              <h2 id="skills-h">Skills, traced to the work</h2>
              <p>Pick a skill to see which projects use it.</p>
            </div>
            <div className="tabs skills-tabs" role="group" aria-label="Filter skills">
              {skillCategories.map((c) => (
                <button key={c.id} type="button" className="tab" aria-pressed={cat === c.id} onClick={() => pickCat(c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="skills-body">
            <ul className="skill-cloud" aria-label="Skills">
              {visible.map((s, i) => (
                <li key={s.name} style={{ '--i': i % 7, '--d': `${(i * 0.37) % 3}s` }}>
                  <button
                    type="button"
                    className="skill-chip"
                    aria-pressed={current?.name === s.name}
                    onClick={() => setSelected(s.name)}
                  >
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>

            {current && (
              <aside className="skill-detail" aria-live="polite">
                <span className="skill-detail-cat">{catLabel[current.category]}</span>
                <h3>{current.name}</h3>
                <p className="skill-detail-lead">Used in:</p>
                <ul>
                  {current.projects.map((p) => (
                    <li key={p.slug}>
                      {statusOf(p) === 'upcoming' ? (
                        <span>{p.title}</span>
                      ) : (
                        <Link to={`/projects/${p.slug}`}>{p.title}</Link>
                      )}
                      <span className="skill-detail-role"> · {p.role}</span>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

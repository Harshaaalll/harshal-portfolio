import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { skills, skillCategories, groupedSkills } from '../lib/skills.js'
import { statusOf } from '../demos/registry.js'
import { useReveal } from '../lib/motion.js'

const catLabel = Object.fromEntries(skillCategories.map((c) => [c.id, c.label]))

/**
 * One skill chip: just the name. The count of projects lives in the detail column, next to the
 * list of those projects, so a row of "1"s never reads as "used once".
 */
function SkillChip({ skill, pressed, onPick }) {
  return (
    <button type="button" className="skill-chip" aria-pressed={pressed} onClick={() => onPick(skill.name)}>
      {skill.name}
    </button>
  )
}

const usedIn = (n) => `Used in ${n} ${n === 1 ? 'project' : 'projects'}:`

/**
 * Skills, traced to the work. By default: five compact rows of the tools that matter most.
 * "Show all N skills" opens the full explorer (category filter and every chip). Picking any chip,
 * in either view, shows where it is used in the detail column.
 */
export default function SkillsSection() {
  const [all, setAll] = useState(false)
  const [cat, setCat] = useState('all')
  const [selected, setSelected] = useState(groupedSkills[0]?.skills[0]?.name ?? skills[0]?.name)
  const ref = useReveal()
  const allId = useId()

  const visible = useMemo(() => (cat === 'all' ? skills : skills.filter((s) => s.category === cat)), [cat])
  const current = skills.find((s) => s.name === selected) || visible[0]

  const pickCat = (id) => {
    setCat(id)
    const list = id === 'all' ? skills : skills.filter((s) => s.category === id)
    if (!list.some((s) => s.name === selected)) setSelected(list[0]?.name)
  }

  return (
    <section id="skills" className="section skills-section" aria-labelledby="skills-h">
      <div className="container">
        <div ref={ref} className="skills-panel">
          <div className="skills-head">
            <div>
              <h2 id="skills-h">Skills, traced to the work</h2>
              <p>Pick a skill to see where it was used.</p>
            </div>
            {all && (
              <div className="tabs skills-tabs" role="group" aria-label="Filter skills">
                {skillCategories.map((c) => (
                  <button key={c.id} type="button" className="tab" aria-pressed={cat === c.id} onClick={() => pickCat(c.id)}>
                    {c.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="skills-body">
            <div className="skills-main">
              {all ? (
                <ul id={allId} className="skill-cloud" aria-label="All skills">
                  {visible.map((s) => (
                    <li key={s.name}>
                      <SkillChip skill={s} pressed={current?.name === s.name} onPick={setSelected} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div id={allId} className="skill-groups">
                  {groupedSkills.map((g) => (
                    <div key={g.id} className="skill-group">
                      <h3 className="skill-group-label" id={`${allId}-${g.id}`}>
                        {g.label}
                      </h3>
                      <ul className="skill-cloud" aria-labelledby={`${allId}-${g.id}`}>
                        {g.skills.map((s) => (
                          <li key={s.name}>
                            <SkillChip skill={s} pressed={current?.name === s.name} onPick={setSelected} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
              <button
                type="button"
                className={all ? 'btn btn-sm btn-text skills-toggle' : 'btn btn-sm btn-text skills-toggle skills-toggle-chips'}
                aria-expanded={all}
                aria-controls={allId}
                onClick={() => setAll((v) => !v)}
              >
                {all ? 'Show the short list' : `Show all ${skills.length} skills`}
              </button>
            </div>

            {current && (
              <aside className="skill-detail" aria-live="polite">
                <span className="skill-detail-cat">{catLabel[current.category]}</span>
                <h3>{current.name}</h3>
                <p className="skill-detail-lead">{usedIn(current.projects.length)}</p>
                <ul>
                  {current.projects.map((p) => (
                    <li key={p.slug}>
                      {statusOf(p) === 'upcoming' ? (
                        <span>{p.title}</span>
                      ) : (
                        <Link to={`/projects/${p.slug}`}>{p.title}</Link>
                      )}
                      <span className="skill-detail-role">{p.role}</span>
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

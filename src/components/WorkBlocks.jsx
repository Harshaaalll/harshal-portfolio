import { useEffect, useRef } from 'react'
import { workCovers } from '../covers/work/index.js'
import { useInView, useReducedMotion } from '../lib/motion/index.js'
import { playOnClock } from '../lib/motion/clock.js'

/** One moving picture. Like the project pictures it is paused in CSS and moved by the shared clock, only while on screen. */
function WorkPicture({ id }) {
  const ref = useRef(null)
  const inView = useInView(ref)
  const reduced = useReducedMotion()
  useEffect(() => (inView && !reduced ? playOnClock(ref.current) : undefined), [inView, reduced])
  const Picture = workCovers[id]
  return (
    <div ref={ref} className="project-cover work-cover">
      {Picture ? <Picture /> : null}
    </div>
  )
}

/** The pieces of one job: a picture, a title, one plain line and one number each. The pictures are decoration. */
export default function WorkBlocks({ company, work }) {
  return (
    <div className="work-wrap">
      <p className="work-lead">
        My work there, in {work.length} parts
      </p>
      <ul className={work.length === 3 ? 'work-grid work-grid-3' : 'work-grid'} aria-label={`${company}: pieces of work`}>
        {work.map((w) => (
          <li key={w.id} className="work">
            <WorkPicture id={w.id} />
            <div className="work-text">
              <h4 className="work-title">{w.title}</h4>
              <p className="work-line">{w.line}</p>
              <p className="metric">
                <strong>{w.value}</strong> {w.label}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

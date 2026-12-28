import { Component, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import * as coverModule from '../covers/index.js'
import { useInView, useReducedMotion } from '../lib/motion/index.js'
import { playOnClock } from '../lib/motion/clock.js'
import CoverFallback from './CoverFallback.jsx'
import './ProjectCover.css'

// Tolerant of the Designer's file: a missing or empty `covers` map falls back per slug.
const covers = coverModule.covers || {}

class CoverBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export default function ProjectCover({ project }) {
  const Cover = covers[project.slug]
  const fallback = <CoverFallback project={project} />
  return (
    <div className="project-cover">
      {Cover ? (
        <CoverBoundary fallback={fallback}>
          <Cover project={project} slug={project.slug} accent={project.accent} title={project.title} />
        </CoverBoundary>
      ) : (
        fallback
      )}
    </div>
  )
}

/**
 * The moving picture as a link to the demo; it pauses off screen. It is a bigger target for a link the card already has, so keyboards
 * and screen readers skip it. preventDefault on press keeps a mouse click from focusing a hidden link.
 */
export function CoverLink({ project }) {
  const ref = useRef(null)
  const inView = useInView(ref)
  const reduced = useReducedMotion()
  useEffect(() => (inView && !reduced ? playOnClock(ref.current) : undefined), [inView, reduced])
  return (
    <Link
      ref={ref}
      className="tile-cover"
      to={`/projects/${project.slug}`}
      tabIndex={-1}
      aria-hidden="true"
      onMouseDown={(e) => e.preventDefault()}
    >
      <ProjectCover project={project} />
    </Link>
  )
}

import { Component } from 'react'
import * as coverModule from '../covers/index.js'
import CoverFallback from './CoverFallback.jsx'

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

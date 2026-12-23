import { Component } from 'react'
import { Link } from 'react-router-dom'
import { Stepper } from './demo-kit.jsx'

export function Loading({ label = 'Loading the demo…' }) {
  return (
    <div className="demo-loading" role="status">
      <span className="demo-loading-label">{label}</span>
      <div className="demo-loading-shapes" aria-hidden="true">
        <span className="m-skeleton m-skeleton-line" style={{ width: '40%' }} />
        <span className="m-skeleton m-skeleton-block" />
        <span className="m-skeleton m-skeleton-line" style={{ width: '70%' }} />
      </div>
    </div>
  )
}

/** Friendly page for a project whose demo folder has not shipped yet. */
export function DemoInProgress({ project, steps }) {
  const planned = steps || [
    { title: 'Try a sample', body: 'Load a ready-made sample case with one click.' },
    { title: 'Watch it work', body: 'Follow each stage of the pipeline as it runs.' },
    { title: 'Read the result', body: 'See the output and a plain explanation of every step.' },
  ]
  return (
    <section className="demo-progress card">
      <span className="pill pill-building">Building</span>
      <h2>Demo in progress</h2>
      <p className="muted">
        The interactive demo for {project.title} is being built. When it ships, it will walk you through these steps:
      </p>
      <Stepper steps={planned} />
      <div className="demo-progress-links">
        <Link className="btn btn-primary" to="/#projects">
          <span aria-hidden="true">←</span> Back to all projects
        </Link>
        {project.liveApp && (
          <a className="btn" href={project.liveApp} target="_blank" rel="noopener noreferrer">
            Open live app <span aria-hidden="true">↗</span>
          </a>
        )}
        {project.repo && (
          <a className="btn" href={project.repo} target="_blank" rel="noopener noreferrer">
            Read the code <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </section>
  )
}

export function LoadError() {
  return (
    <div className="demo-error card" role="alert">
      <h2>This demo did not load</h2>
      <p className="muted">Check your connection and reload the page.</p>
      <button type="button" className="btn" onClick={() => window.location.reload()}>
        Reload
      </button>
    </div>
  )
}

/** Keeps a crashing demo from taking the whole page down. */
export class DemoBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidCatch(error) {
    console.error(error)
  }
  render() {
    if (this.state.error) {
      return (
        <div className="demo-error card" role="alert">
          <h2>Something went wrong in this demo</h2>
          <p className="muted">Reload the page to start again.</p>
          <button type="button" className="btn" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

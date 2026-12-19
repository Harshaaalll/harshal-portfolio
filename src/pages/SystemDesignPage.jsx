import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { projectBySlug } from '../data/projects.js'
import DemoLayout from '../components/DemoLayout.jsx'
import SystemDesign from '../components/SystemDesign.jsx'
import { Loading, LoadError } from '../components/DemoStatus.jsx'
import { useDemo } from '../lib/useDemo.js'
import NotFound from './NotFound.jsx'

export default function SystemDesignPage() {
  const { slug } = useParams()
  const project = projectBySlug[slug]
  const { state, mod } = useDemo(slug)

  useEffect(() => {
    if (project) document.title = `${project.title} system design | Harshal Bhambhani`
  }, [project])

  if (!project) return <NotFound />

  return (
    <DemoLayout project={project} view="design">
      {state === 'loading' && <Loading label="Loading the system design…" />}
      {state === 'error' && <LoadError />}
      {state === 'ready' && mod.design && <SystemDesign design={mod.design} />}
      {(state === 'missing' || (state === 'ready' && !mod.design)) && (
        <section className="demo-progress card">
          <span className="pill pill-building">Building</span>
          <h2>System design in progress</h2>
          <p className="muted">
            The diagrams for {project.title} ship together with its demo. {project.summary}
          </p>
          <div className="demo-progress-links">
            <Link className="btn btn-primary" to="/#projects">
              <span aria-hidden="true">←</span> Back to all projects
            </Link>
          </div>
        </section>
      )}
    </DemoLayout>
  )
}

import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { projectBySlug } from '../data/projects.js'
import DemoLayout from '../components/DemoLayout.jsx'
import { Stepper } from '../components/demo-kit.jsx'
import { DemoBoundary, DemoInProgress, Loading, LoadError } from '../components/DemoStatus.jsx'
import { useDemo } from '../lib/useDemo.js'
import NotFound from './NotFound.jsx'
import NowBuilding from '../components/reel/NowBuilding.jsx'

export default function DemoPage() {
  const { slug } = useParams()
  const project = projectBySlug[slug]
  const { state, mod } = useDemo(slug)

  useEffect(() => {
    if (project) document.title = `${project.title} demo | Harshal Bhambhani`
  }, [project])

  if (!project) return <NotFound />

  return (
    <DemoLayout project={project} view="demo">
      {state === 'loading' && <Loading />}
      {state === 'error' && <LoadError />}
      {state === 'missing' && <DemoInProgress project={project} />}
      {state === 'ready' && (
        <>
          <Stepper steps={mod.meta?.steps || []} />
          <div className="demo-stage">
            <DemoBoundary>
              <mod.Demo project={project} meta={mod.meta} />
            </DemoBoundary>
          </div>
        </>
      )}
      <NowBuilding variant="demo" />
    </DemoLayout>
  )
}

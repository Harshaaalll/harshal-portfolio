import { useEffect } from 'react'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import PageHead from '../components/PageHead.jsx'
import NextPage from '../components/NextPage.jsx'
import StartHere from '../components/motion/StartHere.jsx'
import Projector from '../components/reel/Projector.jsx'
import ProjectsSection from '../components/ProjectsSection.jsx'

const projectorStage = (slug) => <Projector slug={slug} />

export default function Projects() {
  useEffect(() => {
    document.title = 'Projects | Harshal Bhambhani'
  }, [])
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} aria-labelledby="page-h">
        <PageHead title="Projects">Four to try first, then the rest. Each opens as a demo with its system design.</PageHead>
        <StartHere stage={projectorStage} intro={false} />
        <ProjectsSection />
        <NextPage to="/about" label="About">Who I am and how to reach me</NextPage>
      </main>
      <Footer />
    </>
  )
}

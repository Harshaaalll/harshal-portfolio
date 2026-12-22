import { useEffect } from 'react'
import Nav from '../components/Nav.jsx'
import Hero from '../components/Hero.jsx'
import ExperienceSection from '../components/ExperienceSection.jsx'
import ProjectsSection from '../components/ProjectsSection.jsx'
import SkillsSection from '../components/SkillsSection.jsx'
import AboutSection from '../components/AboutSection.jsx'
import Footer from '../components/Footer.jsx'
import StartHere from '../components/motion/StartHere.jsx'
import CompanyNote from '../components/motion/CompanyNote.jsx'
import Projector from '../components/reel/Projector.jsx'
import NowBuilding from '../components/reel/NowBuilding.jsx'

const projectorStage = (slug) => <Projector slug={slug} />

export default function Home() {
  useEffect(() => {
    document.title = 'Harshal Bhambhani | AI Engineer'
  }, [])
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <CompanyNote />
        <Hero />
        <ExperienceSection />
        <StartHere stage={projectorStage} />
        <ProjectsSection />
        <SkillsSection />
        <AboutSection />
      </main>
      <Footer />
      <NowBuilding variant="home" />
    </>
  )
}

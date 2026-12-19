import { useEffect } from 'react'
import Nav from '../components/Nav.jsx'
import Hero from '../components/Hero.jsx'
import ProjectsSection from '../components/ProjectsSection.jsx'
import SkillsSection from '../components/SkillsSection.jsx'
import AboutSection from '../components/AboutSection.jsx'
import Footer from '../components/Footer.jsx'

export default function Home() {
  useEffect(() => {
    document.title = 'Harshal Bhambhani | AI Engineer'
  }, [])
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <ProjectsSection />
        <SkillsSection />
        <AboutSection />
      </main>
      <Footer />
    </>
  )
}

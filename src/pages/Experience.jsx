import { useEffect } from 'react'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import PageHead from '../components/PageHead.jsx'
import NextPage from '../components/NextPage.jsx'
import ExperienceSection from '../components/ExperienceSection.jsx'
import SkillsSection from '../components/SkillsSection.jsx'

export default function Experience() {
  useEffect(() => {
    document.title = 'Experience | Harshal Bhambhani'
  }, [])
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} aria-labelledby="page-h">
        <PageHead title="Experience">Where I worked, what I built, and the skills behind it.</PageHead>
        <ExperienceSection />
        <SkillsSection />
        <NextPage to="/projects" label="Projects">Try the demos</NextPage>
      </main>
      <Footer />
    </>
  )
}

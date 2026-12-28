import { useEffect } from 'react'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import PageHead from '../components/PageHead.jsx'
import NextPage from '../components/NextPage.jsx'
import ProjectsSection from '../components/ProjectsSection.jsx'

export default function Projects() {
  useEffect(() => {
    document.title = 'Projects | Harshal Bhambhani'
  }, [])
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} aria-labelledby="page-h">
        <PageHead title="Projects">Pick a topic, or look through them all. Each one opens as a demo.</PageHead>
        <ProjectsSection />
        <NextPage to="/about" label="About">Who I am and how to reach me</NextPage>
      </main>
      <Footer />
    </>
  )
}

import { useEffect } from 'react'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import PageHead from '../components/PageHead.jsx'
import AboutSection from '../components/AboutSection.jsx'

export default function About() {
  useEffect(() => {
    document.title = 'About | Harshal Bhambhani'
  }, [])
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} aria-labelledby="page-h">
        <PageHead title="About">Who I am and how to reach me.</PageHead>
        <AboutSection />
      </main>
      <Footer />
    </>
  )
}

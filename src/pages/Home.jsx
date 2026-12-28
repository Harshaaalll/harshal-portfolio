import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import Hero from '../components/Hero.jsx'
import ExperienceBrief from '../components/ExperienceBrief.jsx'
import Footer from '../components/Footer.jsx'
import StartHere from '../components/motion/StartHere.jsx'
import TryHere from '../components/motion/TryHere.jsx'
import CompanyNote from '../components/motion/CompanyNote.jsx'
import NowBuilding from '../components/reel/NowBuilding.jsx'
import { movedTo } from '../lib/pages.js'

/** A short front page: who, jobs in brief, four best projects. The rest has its own pages. */
export default function Home() {
  const moved = movedTo(useLocation().hash)
  useEffect(() => {
    if (!moved) document.title = 'Harshal Bhambhani | AI Engineer'
  }, [moved])
  if (moved) return <Navigate to={moved} replace />
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <CompanyNote />
        <Hero />
        <TryHere />
        <ExperienceBrief />
        <StartHere more />
      </main>
      <Footer />
      <NowBuilding variant="home" />
    </>
  )
}

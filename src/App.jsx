import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import ScrollManager from './components/ScrollManager.jsx'
import Canonical from './components/Canonical.jsx'
import CommandPalette from './components/CommandPalette.jsx'
import Kitten from './components/motion/Kitten.jsx'
import { Loading } from './components/DemoStatus.jsx'
import Home from './pages/Home.jsx'
import Projects from './pages/Projects.jsx'
import Experience from './pages/Experience.jsx'
import About from './pages/About.jsx'
import NotFound from './pages/NotFound.jsx'

const DemoPage = lazy(() => import('./pages/DemoPage.jsx'))
const SystemDesignPage = lazy(() => import('./pages/SystemDesignPage.jsx'))
const Colophon = lazy(() => import('./pages/Colophon.jsx'))

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <ScrollManager />
      <Canonical />
      <CommandPalette />
      <Kitten />
      <Suspense fallback={<div className="container page-loading"><Loading label="Loading…" /></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/hi/:company" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/about" element={<About />} />
          <Route path="/colophon" element={<Colophon />} />
          <Route path="/projects/:slug" element={<DemoPage />} />
          <Route path="/projects/:slug/system-design" element={<SystemDesignPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  )
}

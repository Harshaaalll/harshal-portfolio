import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import ScrollManager from './components/ScrollManager.jsx'
import CommandPalette from './components/CommandPalette.jsx'
import Kitten from './components/motion/Kitten.jsx'
import { Loading } from './components/DemoStatus.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'

const DemoPage = lazy(() => import('./pages/DemoPage.jsx'))
const SystemDesignPage = lazy(() => import('./pages/SystemDesignPage.jsx'))
const Colophon = lazy(() => import('./pages/Colophon.jsx'))

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <ScrollManager />
      <CommandPalette />
      <Kitten />
      <Suspense fallback={<div className="container page-loading"><Loading label="Loading…" /></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/hi/:company" element={<Home />} />
          <Route path="/colophon" element={<Colophon />} />
          <Route path="/projects/:slug" element={<DemoPage />} />
          <Route path="/projects/:slug/system-design" element={<SystemDesignPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  )
}

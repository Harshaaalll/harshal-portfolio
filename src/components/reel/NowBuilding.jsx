import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { projects } from '../../data/projects.js'
import { statusOf } from '../../demos/registry.js'
import { links } from '../../lib/links.js'
import { usePaletteOpen } from '../../lib/palette.js'
import { useInView } from '../../lib/motion/index.js'
import CopyEmail from './CopyEmail.jsx'
import './now-building.css'

// Corner widget "Now building" (F4): the in-progress project plus quick contact, on every screen.
// Everything comes from projects.js: no dates, percentages or "updated x ago" are invented.

const HIDE_KEY = 'hb-nowbuilding-hidden'

/** First project (projects.js order) whose dates run to the present and that is not upcoming. */
export function pickNowBuilding(list = projects) {
  return list.find((p) => /present/i.test(p.dates || '') && statusOf(p) !== 'upcoming') || null
}

export function firstSentence(text = '') {
  const m = text.match(/^.*?[.!?](?=\s|$)/)
  return (m ? m[0] : text).trim()
}

function readHidden() {
  try {
    return window.sessionStorage.getItem(HIDE_KEY) === '1'
  } catch {
    return false
  }
}

const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>

/** The expanded panel. Exported for tests. */
export function NowBuildingPanel({ project, id, headingId, onHide, panelRef }) {
  return (
    <div className="nb-panel" id={id} role="dialog" aria-labelledby={headingId} tabIndex={-1} ref={panelRef}>
      <p className="nb-heading" id={headingId}>
        What I&apos;m building now
      </p>
      <p className="nb-summary">
        <strong>{project.title}</strong>: {firstSentence(project.summary)}
      </p>
      <ul className="nb-links">
        <li>
          <Link className="btn btn-sm btn-primary" to={`/projects/${project.slug}`}>
            Run the demo
          </Link>
        </li>
        <li>
          <Link to={`/projects/${project.slug}/system-design`}>System design</Link>
        </li>
        <li>
          <Link to="/#start">Start here</Link>
        </li>
        <li>
          <a href={links.resume} target="_blank" rel="noopener noreferrer">
            Résumé (PDF) <span aria-hidden="true">↗</span>
            {NEW_TAB}
          </a>
        </li>
      </ul>
      <CopyEmail compact />
      <ul className="nb-links nb-social">
        <li>
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn <span aria-hidden="true">↗</span>
            {NEW_TAB}
          </a>
        </li>
        <li>
          <a href={links.github} target="_blank" rel="noopener noreferrer">
            GitHub <span aria-hidden="true">↗</span>
            {NEW_TAB}
          </a>
        </li>
        <li className="nb-hide-item">
          <button type="button" className="nb-hide" onClick={onHide}>
            Hide
          </button>
        </li>
      </ul>
    </div>
  )
}

// The hero section on the home page, read lazily so nothing touches `document` during render.
const heroRef = {
  get current() {
    if (typeof document === 'undefined') return null
    return document.getElementById('hero-h')?.closest('section') ?? null
  },
}

export default function NowBuilding({ variant = 'home' }) {
  const project = useMemo(() => pickNowBuilding(), [])
  const paletteOpen = usePaletteOpen()
  const heroVisible = useInView(heroRef, { initial: true })
  const [hidden, setHidden] = useState(readHidden)
  const [open, setOpen] = useState(false)
  // The hero mounts in the same commit, so it can only be looked up after the first render.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const rootRef = useRef(null)
  const pillRef = useRef(null)
  const panelRef = useRef(null)
  const panelId = useId()
  const headingId = useId()

  useEffect(() => {
    if (!open) return undefined
    panelRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        pillRef.current?.focus()
      }
    }
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  if (!project || hidden || paletteOpen) return null
  if (variant === 'home' && (!mounted || (heroVisible && heroRef.current))) return null

  const hide = () => {
    try {
      window.sessionStorage.setItem(HIDE_KEY, '1')
    } catch {
      // Storage blocked: hide for this page view only.
    }
    setOpen(false)
    setHidden(true)
  }

  const longName = project.title.length > 12

  return (
    <aside className="now-building" ref={rootRef} aria-label="Now building">
      {open && <NowBuildingPanel project={project} id={panelId} headingId={headingId} onHide={hide} panelRef={panelRef} />}
      <button
        type="button"
        className="nb-pill"
        ref={pillRef}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        Now building<span className={longName ? 'nb-name nb-name-long' : 'nb-name'}>: {project.title}</span>
      </button>
    </aside>
  )
}

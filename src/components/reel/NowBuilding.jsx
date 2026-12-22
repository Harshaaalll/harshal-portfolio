import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react'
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

// Sections the pill must never sit over, read lazily so nothing touches `document` during render.
const byId = (id, closest) => ({
  get current() {
    if (typeof document === 'undefined') return null
    const el = document.getElementById(id)
    return (closest ? el?.closest(closest) : el) ?? null
  },
})
const heroRef = byId('hero-h', 'section')
const startRef = byId('start')
const projectsRef = byId('projects')
const footerRef = {
  get current() {
    return typeof document === 'undefined' ? null : document.querySelector('.footer')
  },
}

/**
 * Whether the pill shows. Home: only after the hero has left the screen, and never while Start here,
 * All projects or the footer is on screen. Demo pages: until the footer comes into view.
 * Phones (below 720px) have no room for an overlay: on the home page it shows only while the footer is on
 * screen, where it sits in the footer's reserved bottom padding and covers nothing; on demo pages it never
 * shows, because there it would sit on the demo controls.
 */
export function pillShown({ variant, mounted, hero, heroExists, start, projects, footer, phone = false }) {
  if (!mounted) return false
  if (phone) return variant === 'home' && Boolean(footer)
  if (footer) return false
  if (variant !== 'home') return true
  return !(hero && heroExists) && !start && !projects
}

// Same breakpoint as now-building.css. False without matchMedia (SSR, tests), so the desktop rules apply there.
const PHONE = '(max-width: 719.98px)'
function subscribePhone(cb) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const mq = window.matchMedia(PHONE)
  mq.addEventListener?.('change', cb)
  return () => mq.removeEventListener?.('change', cb)
}
function isPhone() {
  try {
    return window.matchMedia(PHONE).matches
  } catch {
    return false
  }
}
const notPhone = () => false

function BuildIcon() {
  // A small wrench: decorative, the button carries the name.
  return (
    <svg className="nb-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path d="M14.5 5.5a4 4 0 0 0 4.9 4.9l-8.7 8.7a2 2 0 0 1-2.8-2.8l8.7-8.7a4 4 0 0 0-2.1-2.1z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  )
}

export default function NowBuilding({ variant = 'home' }) {
  const project = useMemo(() => pickNowBuilding(), [])
  const paletteOpen = usePaletteOpen()
  const heroVisible = useInView(heroRef, { initial: true })
  const startVisible = useInView(startRef)
  const projectsVisible = useInView(projectsRef)
  const footerVisible = useInView(footerRef)
  const phone = useSyncExternalStore(subscribePhone, isPhone, notPhone)
  const [hidden, setHidden] = useState(readHidden)
  const [open, setOpen] = useState(false)
  // The sections mount in the same commit, so they can only be looked up after the first render.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const rootRef = useRef(null)
  const pillRef = useRef(null)
  const panelRef = useRef(null)
  const panelId = useId()
  const headingId = useId()

  const shown = pillShown({
    variant,
    mounted,
    hero: heroVisible,
    heroExists: mounted && Boolean(heroRef.current),
    start: startVisible,
    projects: projectsVisible,
    footer: footerVisible,
    phone,
  })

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

  // Scrolling it away closes the panel too.
  useEffect(() => {
    if (!shown) setOpen(false)
  }, [shown])

  if (!project || hidden || paletteOpen) return null

  const hide = () => {
    try {
      window.sessionStorage.setItem(HIDE_KEY, '1')
    } catch {
      // Storage blocked: hide for this page view only.
    }
    setOpen(false)
    setHidden(true)
  }

  const name = `Now building: ${project.title}`

  // Stays in the DOM while hidden (so it can fade, and the footer keeps its room); `inert` takes it out of
  // the tab order and the accessibility tree meanwhile.
  return (
    <aside className="now-building" ref={rootRef} aria-label="Now building" data-variant={variant} data-shown={shown ? 'true' : 'false'} inert={!shown || undefined}>
      {open && shown && <NowBuildingPanel project={project} id={panelId} headingId={headingId} onHide={hide} panelRef={panelRef} />}
      <button
        type="button"
        className="nb-pill"
        ref={pillRef}
        aria-label={name}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <BuildIcon />
        <span className="nb-label" aria-hidden="true">
          {name}
        </span>
      </button>
    </aside>
  )
}

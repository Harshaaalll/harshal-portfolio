// Scroll-tracking for the System design "On this page" nav (SYSTEM_DESIGN_SPEC.md §2.1).
import { useEffect, useState } from 'react'

// The reading line sits 30% of the way down the screen.
const LINE = 0.3
const BAND_BOTTOM = '-70%'

/**
 * Pure picker, kept separate so it can be tested without a browser.
 * `tops`: each section's top edge in viewport pixels, in page order.
 * The active section is the last one whose top has passed `line`; the first one before that.
 * At the very bottom of the page the last section wins, even if it is too short to reach the line.
 */
export function pickActive(tops, { line, atBottom = false }) {
  if (!tops.length) return -1
  if (atBottom) return tops.length - 1
  let active = 0
  tops.forEach((top, i) => {
    if (top <= line) active = i
  })
  return active
}

/**
 * Returns [activeId, setActiveId]. `ids` are heading ids; each heading's <section> is watched
 * with IntersectionObserver (no scroll listener) and the active one is re-picked on every change.
 * `offset` is the height of the sticky page header.
 */
export function useActiveSection(ids, { offset = 96 } = {}) {
  const key = ids.join('|')
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    const list = key ? key.split('|') : []
    if (!list.length || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return undefined
    // Watch each heading's whole section, so long sections keep reporting while they scroll by.
    const els = list
      .map((id) => document.getElementById(id))
      .filter(Boolean)
      .map((h) => ({ id: h.id, box: h.closest('section') || h }))
    if (!els.length) return undefined

    const update = () => {
      const tops = els.map((e) => e.box.getBoundingClientRect().top)
      const doc = document.documentElement
      const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 2
      // A section becomes active once its top passes a line 30% of the way down the screen.
      const i = pickActive(tops, { line: window.innerHeight * LINE, atBottom })
      if (i >= 0) setActive(els[i].id)
    }

    // Band observer: fires exactly when a section edge crosses the line or the header edge.
    const band = new IntersectionObserver(update, { rootMargin: `-${offset}px 0px ${BAND_BOTTOM} 0px` })
    // Viewport observer: catches the end of the page, where a short last section never reaches the line.
    const view = new IntersectionObserver(update, { threshold: [0, 0.25, 0.5, 0.75, 1] })
    els.forEach((e) => {
      band.observe(e.box)
      view.observe(e.box)
    })
    update()
    return () => {
      band.disconnect()
      view.disconnect()
    }
  }, [key, offset])

  return [active, setActive]
}

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { projects } from '../data/projects.js'
import { statusOf } from '../demos/registry.js'
import { links } from '../lib/links.js'
import { switchTheme, useTheme } from '../lib/theme.js'
import {
  buildPaletteItems,
  closePalette,
  filterItems,
  groupItems,
  isPaletteShortcut,
  moveIndex,
  togglePalette,
  usePaletteOpen,
} from '../lib/palette.js'
import './CommandPalette.css'

/** Mounted once at the app root. Listens for Ctrl+K / Cmd+K everywhere and shows the dialog when open. */
export default function CommandPalette() {
  const open = usePaletteOpen()

  useEffect(() => {
    const onKey = (e) => {
      if (isPaletteShortcut(e)) {
        e.preventDefault()
        togglePalette()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return open ? <PaletteDialog /> : null
}

export function PaletteDialog() {
  const navigate = useNavigate()
  const [theme] = useTheme()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const uid = useId()
  const listId = `${uid}-list`
  const titleId = `${uid}-title`
  const optId = (item) => `${uid}-opt-${item.id}`

  const all = useMemo(() => buildPaletteItems({ projects, statusOf, links, theme }), [theme])
  const results = useMemo(() => filterItems(all, query), [all, query])
  const groups = useMemo(() => groupItems(results), [results])
  const current = results[active]

  // Remember what had focus, lock page scroll, focus the input; undo it all on close.
  useEffect(() => {
    const previous = document.activeElement
    const root = document.documentElement
    const prevOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    inputRef.current?.focus()
    return () => {
      root.style.overflow = prevOverflow
      if (previous && previous.isConnected && typeof previous.focus === 'function') previous.focus({ preventScroll: true })
    }
  }, [])

  // Keep the active option in view.
  useEffect(() => {
    if (!current) return
    document.getElementById(`${uid}-opt-${current.id}`)?.scrollIntoView?.({ block: 'nearest' })
  }, [current, uid])

  const run = (item) => {
    if (!item) return
    closePalette()
    if (item.action === 'theme-dark') switchTheme('dark')
    else if (item.action === 'theme-light') switchTheme('light')
    else if (item.href) window.open(item.href, '_blank', 'noopener,noreferrer')
    else if (item.to) navigate(item.to)
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      closePalette()
      return
    }
    if (e.key === 'Tab') {
      // Focus trap: cycle between the focusable controls inside the dialog.
      const nodes = [...dialogRef.current.querySelectorAll('input, button:not([disabled])')]
      if (!nodes.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
      return
    }
    if (e.target !== inputRef.current) return
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      if ((e.key === 'Home' || e.key === 'End') && query) return // let Home/End move the text cursor while typing
      e.preventDefault()
      setActive((i) => moveIndex(i, results.length, e.key))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      run(current)
    }
  }

  let n = -1
  return (
    <div className="palette-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closePalette()}>
      <div
        ref={dialogRef}
        className="palette card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
      >
        <h2 id={titleId} className="sr-only">Search the site</h2>
        <div className="palette-search">
          <svg className="palette-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="palette-input"
            placeholder="Search projects, pages and links…"
            aria-label="Search projects, pages and links"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={current ? optId(current) : undefined}
            autoComplete="off"
            spellCheck="false"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
          />
          <button type="button" className="palette-esc" onClick={closePalette}>
            Esc<span className="sr-only"> (close search)</span>
          </button>
        </div>

        <div id={listId} role="listbox" aria-label="Results" className="palette-list">
          {groups.map((g) => (
            <div key={g.group} role="group" aria-label={g.group} className="palette-group">
              <div className="palette-group-label" aria-hidden="true">{g.group}</div>
              {g.items.map((item) => {
                n += 1
                const idx = n
                const selected = idx === active
                return (
                  <div
                    key={item.id}
                    id={optId(item)}
                    role="option"
                    aria-selected={selected}
                    className="palette-option"
                    onMouseMove={() => !selected && setActive(idx)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => run(item)}
                  >
                    <span>{item.label}</span>
                    {(item.hint || item.href) && (
                      <span className="palette-meta">
                        {item.hint && <span className="palette-hint">{item.hint}</span>}
                        {item.href && <span aria-hidden="true">↗</span>}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
          {results.length === 0 && <p className="palette-empty">No matches. Try a project name, a tool or “theme”.</p>}
        </div>

        <p className="palette-foot" aria-hidden="true">
          <span><kbd>↑</kbd> <kbd>↓</kbd> move</span>
          <span><kbd>Enter</kbd> open</span>
          <span><kbd>Esc</kbd> close</span>
        </p>
        <p className="sr-only" role="status" aria-live="polite">
          {results.length === 1 ? '1 result' : `${results.length} results`}
        </p>
      </div>
    </div>
  )
}

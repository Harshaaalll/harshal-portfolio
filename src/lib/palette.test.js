import { describe, it, expect } from 'vitest'
import { projects } from '../data/projects.js'
import { statusOf } from '../demos/registry.js'
import { links } from './links.js'
import {
  buildPaletteItems, filterItems, groupItems, moveIndex, isPaletteShortcut, shortcutLabel,
  openPalette, closePalette, togglePalette, isPaletteOpen,
} from './palette.js'

const items = buildPaletteItems({ projects, statusOf, links })

describe('buildPaletteItems', () => {
  it('lists the site sections and a theme switch', () => {
    const labels = items.map((i) => i.label)
    expect(labels).toEqual(expect.arrayContaining(['Experience', 'Projects', 'Skills', 'About', 'Résumé', 'Switch to dark theme']))
    // On phones the palette is the menu: Experience comes right after Start here.
    expect(items[1]).toMatchObject({ id: 'sec-experience', label: 'Experience', to: '/#experience' })
    expect(filterItems(items, 'work').map((i) => i.id)).toContain('sec-experience')
    expect(items.find((i) => i.label === 'Résumé').href).toBe(links.resume)
  })

  it('links Start here first and the colophon page', () => {
    expect(items[0]).toMatchObject({ id: 'sec-start', label: 'Start here', to: '/#start' })
    expect(items.find((i) => i.id === 'sec-colophon')).toMatchObject({ label: 'How this site is built', to: '/colophon' })
    expect(filterItems(items, 'colophon').map((i) => i.id)).toEqual(['sec-colophon'])
    expect(filterItems(items, 'start here').map((i) => i.id)).toContain('sec-start')
  })

  it('offers the opposite theme', () => {
    const dark = buildPaletteItems({ projects, statusOf, links, theme: 'dark' })
    expect(dark.some((i) => i.action === 'theme-light')).toBe(true)
    expect(dark.some((i) => i.action === 'theme-dark')).toBe(false)
  })

  it('lists every project demo, system design, code repo and live app', () => {
    for (const p of projects) {
      const own = items.filter((i) => i.id.startsWith(`${p.slug}-`))
      const hasDemo = statusOf(p) !== 'upcoming'
      expect(own.some((i) => i.to === `/projects/${p.slug}`)).toBe(hasDemo)
      expect(own.some((i) => i.to === `/projects/${p.slug}/system-design`)).toBe(hasDemo)
      expect(own.some((i) => i.id === `${p.slug}-code` && i.href === p.repo)).toBe(Boolean(p.repo))
      expect(own.some((i) => i.id === `${p.slug}-live` && i.href === p.liveApp)).toBe(Boolean(p.liveApp))
    }
    expect(items.some((i) => i.href === 'https://voice-agent-audit-y1g9.vercel.app/#/')).toBe(true)
  })

  it('gives every item a unique id', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length)
  })
})

describe('filterItems', () => {
  it('returns everything for an empty query', () => {
    expect(filterItems(items, '  ')).toBe(items)
  })
  it('matches every word, case-insensitive, across label and keywords', () => {
    const r = filterItems(items, 'regrag DESIGN')
    expect(r.map((i) => i.id)).toEqual(['regrag-design'])
    expect(filterItems(items, 'theme').length).toBe(1)
    expect(filterItems(items, 'live app').map((i) => i.id)).toContain('voice-agent-audit-live')
  })
  it('returns nothing for nonsense', () => {
    expect(filterItems(items, 'zzqqxx')).toEqual([])
  })
})

describe('groupItems', () => {
  it('keeps first-seen group order', () => {
    const g = groupItems(items)
    expect(g[0].group).toBe('Sections')
    expect(g[1].group).toBe('Theme')
    expect(g.reduce((n, x) => n + x.items.length, 0)).toBe(items.length)
  })
})

describe('moveIndex', () => {
  it('wraps with arrows and jumps with Home/End', () => {
    expect(moveIndex(0, 3, 'ArrowDown')).toBe(1)
    expect(moveIndex(2, 3, 'ArrowDown')).toBe(0)
    expect(moveIndex(0, 3, 'ArrowUp')).toBe(2)
    expect(moveIndex(1, 3, 'Home')).toBe(0)
    expect(moveIndex(1, 3, 'End')).toBe(2)
    expect(moveIndex(1, 3, 'a')).toBe(1)
    expect(moveIndex(0, 0, 'ArrowDown')).toBe(-1)
  })
})

describe('shortcut', () => {
  it('accepts Ctrl+K and Cmd+K only', () => {
    expect(isPaletteShortcut({ key: 'k', ctrlKey: true })).toBe(true)
    expect(isPaletteShortcut({ key: 'K', metaKey: true })).toBe(true)
    expect(isPaletteShortcut({ key: 'k' })).toBe(false)
    expect(isPaletteShortcut({ key: 'k', ctrlKey: true, shiftKey: true })).toBe(false)
    expect(isPaletteShortcut({ key: 'j', ctrlKey: true })).toBe(false)
  })
  it('labels the shortcut for the platform', () => {
    expect(shortcutLabel('MacIntel')).toBe('⌘K')
    expect(shortcutLabel('macOS')).toBe('⌘K')
    expect(shortcutLabel('Win32')).toBe('Ctrl K')
    expect(shortcutLabel('')).toBe('Ctrl K')
  })
})

describe('open store', () => {
  it('opens, closes and toggles', () => {
    closePalette()
    openPalette()
    expect(isPaletteOpen()).toBe(true)
    togglePalette()
    expect(isPaletteOpen()).toBe(false)
    togglePalette()
    expect(isPaletteOpen()).toBe(true)
    closePalette()
    expect(isPaletteOpen()).toBe(false)
  })
})

// Command palette (Ctrl+K / Cmd+K): the item list, the filter and a tiny open/close store.
// Pure helpers live here so they can be tested without a browser.
import { useSyncExternalStore } from 'react'

/**
 * @typedef {Object} PaletteItem
 * @property {string} id        Unique, used for the option's DOM id.
 * @property {string} group     Heading the item is listed under.
 * @property {string} label     What the visitor reads.
 * @property {string} [hint]    Small grey text on the right (e.g. "Opens in a new tab").
 * @property {string} [to]      In-site route (react-router).
 * @property {string} [href]    Outside link; opens in a new tab.
 * @property {string} [action]  Named action: 'theme-light' | 'theme-dark'.
 * @property {string} keywords  Extra words the filter matches on.
 */

/** Builds every palette entry: site sections, theme switch, then each project's pages and links. */
export function buildPaletteItems({ projects, statusOf, links, theme = 'light' }) {
  const items = [
    { id: 'sec-start', group: 'Sections', label: 'Start here', to: '/#start', keywords: 'flagship best featured top projects first section' },
    { id: 'sec-experience', group: 'Sections', label: 'Experience', to: '/#experience', keywords: 'work jobs roles oto standard chartered section' },
    { id: 'sec-projects', group: 'Sections', label: 'Projects', to: '/#projects', keywords: 'work demos section' },
    { id: 'sec-skills', group: 'Sections', label: 'Skills', to: '/#skills', keywords: 'stack tools section' },
    { id: 'sec-about', group: 'Sections', label: 'About', to: '/#about', keywords: 'bio contact email section' },
    { id: 'sec-colophon', group: 'Sections', label: 'How this site is built', to: '/colophon', keywords: 'colophon design motion library credits' },
    { id: 'sec-resume', group: 'Sections', label: 'Résumé', hint: 'Opens in a new tab', href: links.resume, keywords: 'resume cv pdf' },
    theme === 'dark'
      ? { id: 'theme-light', group: 'Theme', label: 'Switch to light theme', action: 'theme-light', keywords: 'theme colour color mode light' }
      : { id: 'theme-dark', group: 'Theme', label: 'Switch to dark theme', action: 'theme-dark', keywords: 'theme colour color mode dark night' },
  ]

  for (const p of projects) {
    const hasDemo = statusOf(p) !== 'upcoming'
    const words = [p.title, p.role, p.category, ...(p.tags || []), ...(p.stack || [])].join(' ')
    const group = p.title
    if (hasDemo) {
      items.push({ id: `${p.slug}-demo`, group, label: `${p.title}: demo`, to: `/projects/${p.slug}`, keywords: `${words} launch demo` })
      items.push({
        id: `${p.slug}-design`,
        group,
        label: `${p.title}: system design`,
        to: `/projects/${p.slug}/system-design`,
        keywords: `${words} system design architecture`,
      })
    }
    if (p.liveApp) {
      items.push({
        id: `${p.slug}-live`,
        group,
        label: `${p.title}: live app`,
        hint: 'Opens in a new tab',
        href: p.liveApp,
        keywords: `${words} live app deployed`,
      })
    }
    if (p.repo) {
      items.push({
        id: `${p.slug}-code`,
        group,
        label: `${p.title}: code`,
        hint: 'Opens GitHub',
        href: p.repo,
        keywords: `${words} code repo github source`,
      })
    }
  }
  return items
}

/** Keeps items whose label or keywords contain every word of the query (case-insensitive). */
export function filterItems(items, query) {
  const words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return items
  return items.filter((it) => {
    const hay = `${it.label} ${it.group} ${it.keywords || ''}`.toLowerCase()
    return words.every((w) => hay.includes(w))
  })
}

/** Groups a flat list into `[{ group, items }]`, keeping first-seen order. */
export function groupItems(items) {
  const map = new Map()
  for (const it of items) {
    if (!map.has(it.group)) map.set(it.group, [])
    map.get(it.group).push(it)
  }
  return [...map].map(([group, list]) => ({ group, items: list }))
}

/** Next active index for a navigation key, wrapping at both ends. Returns `index` unchanged for other keys. */
export function moveIndex(index, length, key) {
  if (length <= 0) return -1
  if (key === 'ArrowDown') return (index + 1) % length
  if (key === 'ArrowUp') return (index - 1 + length) % length
  if (key === 'Home') return 0
  if (key === 'End') return length - 1
  return index
}

/** True for Ctrl+K (Windows/Linux) or Cmd+K (Mac). */
export function isPaletteShortcut(e) {
  return Boolean(e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && String(e.key).toLowerCase() === 'k'
}

/** "⌘K" on Apple devices, "Ctrl K" elsewhere. */
export function shortcutLabel(platform) {
  return /mac|iphone|ipad|ipod/i.test(String(platform || '')) ? '⌘K' : 'Ctrl K'
}

// ---- open / close store (shared by the nav button, the global shortcut and the dialog) ----
let open = false
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

export function openPalette() {
  if (!open) {
    open = true
    emit()
  }
}
export function closePalette() {
  if (open) {
    open = false
    emit()
  }
}
export function togglePalette() {
  open = !open
  emit()
}
export function isPaletteOpen() {
  return open
}

function subscribe(cb) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function usePaletteOpen() {
  return useSyncExternalStore(subscribe, isPaletteOpen, () => false)
}

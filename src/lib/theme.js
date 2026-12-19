// Theme store: 'light' | 'dark' on <html data-theme>. Saved in localStorage; default = system preference.
// index.html sets the attribute before first paint; this keeps React in sync with it.
import { useSyncExternalStore } from 'react'

const KEY = 'hb-theme'
const listeners = new Set()

function systemTheme() {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function getTheme() {
  if (typeof document === 'undefined') return 'light'
  const attr = document.documentElement.getAttribute('data-theme')
  return attr === 'dark' || attr === 'light' ? attr : systemTheme()
}

export function setTheme(next) {
  document.documentElement.setAttribute('data-theme', next)
  try {
    localStorage.setItem(KEY, next)
  } catch {
    /* storage blocked: theme still applies for this visit */
  }
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', next === 'dark' ? '#0f1418' : '#f4f7f8')
  listeners.forEach((l) => l())
}

function subscribe(cb) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'light')
  return [theme, setTheme]
}

// Theme store: 'light' | 'dark' on <html data-theme>. Saved in localStorage; default = system preference.
// index.html sets the attribute before first paint; this keeps React in sync with it.
import { useSyncExternalStore } from 'react'
import { prefersReducedMotion } from './motion/index.js'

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

// ---- Lights out + projector on (animated theme switch) ----
// Going dark: the old page dims like a room when the lights go off, the dark page fades up, then the projector
// in Start here "clicks on" (lamp flickers up, wall brightens). Going light: a quick crossfade.
// Styles: src/components/reel/lights.css. View Transitions API when the browser has it; otherwise the theme
// swaps at once and only the projector power-on plays. Under reduced motion: a plain swap, nothing else.
export const LIGHTS = { out: 'lights-out', up: 'lights-up', power: 'lights-power' }
// Cleanup only: the power-on animation itself runs on --dur-long in lights.css.
const POWER_CLEANUP_MS = 900

/**
 * Switch the theme with the lights-out effect.
 * @param {'light' | 'dark'} next
 * @param {{ doc?: Document, reduced?: boolean, apply?: (t: string) => void, timers?: typeof globalThis }} [opts]
 * @returns {ViewTransition | null} the transition when one was started
 */
export function switchTheme(next, { doc = globalThis.document, reduced = prefersReducedMotion(), apply = setTheme, timers = globalThis } = {}) {
  const root = doc?.documentElement
  if (!root || reduced || root.getAttribute('data-theme') === next) {
    apply(next)
    return null
  }
  root.classList.remove(LIGHTS.out, LIGHTS.up)
  const powerOn = () => {
    if (next !== 'dark') return
    root.classList.add(LIGHTS.power)
    timers.setTimeout(() => root.classList.remove(LIGHTS.power), POWER_CLEANUP_MS)
  }
  if (typeof doc.startViewTransition !== 'function') {
    apply(next)
    powerOn()
    return null
  }
  const cls = next === 'dark' ? LIGHTS.out : LIGHTS.up
  root.classList.add(cls)
  let t
  try {
    t = doc.startViewTransition(() => apply(next))
  } catch {
    root.classList.remove(cls)
    apply(next)
    powerOn()
    return null
  }
  const done = () => root.classList.remove(cls)
  Promise.resolve(t.finished).then(done, done).then(powerOn)
  return t
}

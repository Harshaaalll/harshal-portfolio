// Push-in to the demo (camera push-in). "Run the demo" in the projector band:
//   1. the projector wall scales up to fill the viewport (Web Animations, transform only, --dur-long / --ease),
//   2. the route changes inside document.startViewTransition, and the wall morphs into the demo page's
//      title row (both carry view-transition-name: pushin-wall while <html> has .is-pushin; pushin.css).
// The site uses <BrowserRouter> (declarative mode), where react-router's own `viewTransition` option does
// nothing, so the transition is started here. Without the API, under reduced motion, or for a modified or
// non-primary click (new tab, middle click) the link behaves as a plain link.

export const PUSHIN_CLASS = 'is-pushin'
export const PUSHING_CLASS = 'is-pushing'
export const PUSHIN_TARGET = '.pushin-target'

/** True when this click should play the push-in instead of the browser's default link handling. */
export function shouldPushIn(e, { doc = globalThis.document, reduced = false } = {}) {
  if (!e || e.defaultPrevented || reduced) return false
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false
  return typeof doc?.startViewTransition === 'function'
}

/** Transform that moves a rect's centre to the viewport centre and scales it to fit the viewport. */
export function fillTransform(rect, vw, vh) {
  if (!rect || !rect.width || !rect.height) return 'none'
  const s = Math.max(1, Math.min(vw / rect.width, vh / rect.height))
  const dx = Math.round(vw / 2 - (rect.left + rect.width / 2))
  const dy = Math.round(vh / 2 - (rect.top + rect.height / 2))
  return `translate(${dx}px, ${dy}px) scale(${s.toFixed(3)})`
}

/** Resolves true once `selector` is in the document, or false after `timeout` ms. */
export function waitFor(doc, selector, timeout = 1200, timers = globalThis) {
  return new Promise((resolve) => {
    if (doc.querySelector(selector)) {
      resolve(true)
      return
    }
    let obs = null
    let id = null
    const finish = (v) => {
      obs?.disconnect()
      timers.clearTimeout(id)
      resolve(v)
    }
    id = timers.setTimeout(() => finish(false), timeout)
    if (typeof MutationObserver !== 'undefined' && doc.body) {
      obs = new MutationObserver(() => {
        if (doc.querySelector(selector)) finish(true)
      })
      obs.observe(doc.body, { childList: true, subtree: true })
    }
  })
}

function token(doc, name, fallback) {
  try {
    const v = getComputedStyle(doc.documentElement).getPropertyValue(name).trim()
    return v || fallback
  } catch {
    return fallback
  }
}

/**
 * Plays the push-in and navigates. The caller has already called preventDefault().
 * @param {{ wall: HTMLElement, stage?: HTMLElement | null, navigate: (to: string) => void, to: string,
 *           doc?: Document, win?: Window, timeout?: number }} opts
 * @returns {Promise<void>}
 */
export async function pushIn({ wall, stage = null, navigate, to, doc = globalThis.document, win = globalThis.window, timeout = 1200 }) {
  const root = doc.documentElement
  const duration = parseFloat(token(doc, '--dur-long', '420')) || 420
  const easing = token(doc, '--ease', 'ease-out')
  const transform = fillTransform(wall.getBoundingClientRect(), root.clientWidth || win.innerWidth, win.innerHeight)

  stage?.classList.add(PUSHING_CLASS)
  let anim = null
  try {
    anim = wall.animate?.([{ transform: 'none' }, { transform }], { duration, easing, fill: 'forwards' }) ?? null
    if (anim) await anim.finished
  } catch {
    /* animation cancelled or unsupported: go on to the page */
  }

  const cleanup = () => {
    root.classList.remove(PUSHIN_CLASS)
    stage?.classList.remove(PUSHING_CLASS)
    anim?.cancel()
  }
  root.classList.add(PUSHIN_CLASS)
  try {
    const t = doc.startViewTransition(() => {
      navigate(to)
      return waitFor(doc, PUSHIN_TARGET, timeout)
    })
    await Promise.resolve(t.finished).catch(() => {})
  } catch {
    navigate(to)
  } finally {
    cleanup()
  }
}

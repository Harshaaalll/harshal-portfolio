// Pointer spotlight: a soft glow behind the page that follows the mouse.
// Sets --spot-x / --spot-y on <html> once per animation frame and toggles `.has-spotlight`
// (the CSS lives in global.css). Only for a fine pointer (mouse/trackpad) and never under
// prefers-reduced-motion. Returns a cleanup function.

const FINE = '(hover: hover) and (pointer: fine)'
const REDUCED = '(prefers-reduced-motion: reduce)'

function query(win, q) {
  try {
    return win.matchMedia ? win.matchMedia(q) : null
  } catch {
    return null
  }
}

export function initSpotlight(win = typeof window === 'undefined' ? undefined : window) {
  if (!win || !win.document) return () => {}
  const root = win.document.documentElement
  const fine = query(win, FINE)
  const reduced = query(win, REDUCED)
  const raf = win.requestAnimationFrame ? win.requestAnimationFrame.bind(win) : (cb) => win.setTimeout(cb, 16)
  const cancel = win.cancelAnimationFrame ? win.cancelAnimationFrame.bind(win) : (id) => win.clearTimeout(id)

  let frame = 0
  let x = 0
  let y = 0
  let on = false

  const paint = () => {
    frame = 0
    root.style.setProperty('--spot-x', `${x}px`)
    root.style.setProperty('--spot-y', `${y}px`)
    root.classList.add('spot-on')
  }
  const onMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
    x = Math.round(e.clientX)
    y = Math.round(e.clientY)
    if (!frame) frame = raf(paint)
  }
  const onLeave = () => root.classList.remove('spot-on')

  const start = () => {
    if (on) return
    on = true
    root.classList.add('has-spotlight')
    win.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerleave', onLeave)
  }
  const stop = () => {
    if (!on) return
    on = false
    if (frame) cancel(frame)
    frame = 0
    root.classList.remove('has-spotlight', 'spot-on')
    win.removeEventListener('pointermove', onMove)
    root.removeEventListener('pointerleave', onLeave)
  }
  const sync = () => (fine?.matches && !reduced?.matches ? start() : stop())

  sync()
  fine?.addEventListener?.('change', sync)
  reduced?.addEventListener?.('change', sync)
  return () => {
    stop()
    fine?.removeEventListener?.('change', sync)
    reduced?.removeEventListener?.('change', sync)
  }
}

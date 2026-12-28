// One slow clock for the project pictures. Left alone, the browser redraws a looping drawing 60 times a second;
// here every picture on screen moves together 20 times a second, like a GIF, for far less work.
// The CSS keeps these animations paused (ProjectCover.css) and the clock moves them along.
export const TICK = 50
const playing = new Set()
let timer = null
let last = 0

function tick() {
  const now = performance.now()
  const step = Math.min(now - last, TICK * 4) // after a sleeping tab, carry on instead of jumping
  last = now
  for (const animations of playing) {
    for (const a of animations) {
      // Idle means the page dropped it, for example when reduced motion was switched on: setting a time would revive it.
      if (a.playState !== 'idle') a.currentTime = (Number(a.currentTime) || 0) + step
    }
  }
}

/** Plays every CSS animation inside `el` until the returned function is called. */
export function playOnClock(el) {
  const animations = el?.getAnimations?.({ subtree: true }) ?? []
  if (!animations.length) return () => {}
  playing.add(animations)
  if (timer === null) {
    last = performance.now()
    timer = setInterval(tick, TICK)
  }
  return () => {
    playing.delete(animations)
    if (playing.size) return
    clearInterval(timer)
    timer = null
  }
}

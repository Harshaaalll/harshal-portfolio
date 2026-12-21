// usePausableLoop: steps through 0..steps-1 on a timer. One pass by default, then rests on the last step.
// Never runs under prefers-reduced-motion. The caller passes `running: false` to pause it
// (off screen, hovered, focused); `playing` is the visitor's own Play/Pause choice.
import { useCallback, useEffect, useState } from 'react'
import { prefersReducedMotion, useReducedMotion } from './reduced.js'

/** Index after `i`, or null when a one-pass loop is at its end. */
export function nextIndex(i, steps, loop = false) {
  if (steps < 1) return null
  if (i + 1 < steps) return i + 1
  return loop ? 0 : null
}

/**
 * Framework-free timer behind the hook (exported for tests and non-React use).
 * start(from) schedules ticks; onStep(i) after each advance; onEnd() when a one-pass run finishes.
 * Returns false from start() and schedules nothing under reduced motion or with fewer than 2 steps.
 */
export function createLoop({ steps, interval = 3000, loop = false, onStep, onEnd, timers = globalThis }) {
  let id = null
  let index = 0
  const clear = () => {
    if (id !== null) timers.clearTimeout(id)
    id = null
  }
  const tick = () => {
    id = null
    const n = nextIndex(index, steps, loop)
    if (n === null) {
      onEnd?.()
      return
    }
    index = n
    onStep?.(n)
    if (!loop && n >= steps - 1) {
      onEnd?.()
      return
    }
    id = timers.setTimeout(tick, interval)
  }
  return {
    start(from = 0) {
      clear()
      index = from
      if (prefersReducedMotion() || steps < 2) return false
      if (!loop && from >= steps - 1) {
        onEnd?.()
        return false
      }
      id = timers.setTimeout(tick, interval)
      return true
    },
    stop: clear,
    isRunning: () => id !== null,
  }
}

/**
 * @param {{ steps: number, interval?: number, running?: boolean, loop?: boolean, start?: number }} opts
 * @returns {{ index: number, setIndex: Function, playing: boolean, setPlaying: Function, next: Function, prev: Function }}
 *   playing is false under reduced motion and after a one-pass run ends. setPlaying(true) at the end restarts from 0.
 */
export function usePausableLoop({ steps, interval = 3000, running = true, loop = false, start = 0 }) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(start)
  const [wantPlay, setWantPlay] = useState(true)

  useEffect(() => {
    if (!wantPlay || !running || reduced) return undefined
    const c = createLoop({ steps, interval, loop, onStep: setIndex, onEnd: () => setWantPlay(false) })
    c.start(index)
    return c.stop
  }, [wantPlay, running, reduced, steps, interval, loop, index])

  const setPlaying = useCallback(
    (v) => {
      const val = typeof v === 'function' ? v(wantPlay) : Boolean(v)
      if (val && !loop && index >= steps - 1) setIndex(0)
      setWantPlay(val)
    },
    [wantPlay, loop, index, steps],
  )
  const next = useCallback(() => setIndex((i) => (steps > 0 ? (i + 1) % steps : 0)), [steps])
  const prev = useCallback(() => setIndex((i) => (steps > 0 ? (i - 1 + steps) % steps : 0)), [steps])

  return { index, setIndex, playing: wantPlay && !reduced, setPlaying, next, prev }
}

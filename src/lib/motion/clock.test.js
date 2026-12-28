import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { playOnClock, TICK } from './clock.js'

const picture = (...animations) => ({ getAnimations: () => animations })

describe('picture clock', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'performance'] }))
  afterEach(() => vi.useRealTimers())

  it('moves every animation along together and stops with the last picture', () => {
    const [a, b] = [{ currentTime: 0 }, { currentTime: 500 }]
    const stopA = playOnClock(picture(a))
    const stopB = playOnClock(picture(b))
    expect(vi.getTimerCount()).toBe(1)
    vi.advanceTimersByTime(TICK * 4)
    expect(a.currentTime).toBe(TICK * 4)
    expect(b.currentTime).toBe(500 + TICK * 4)
    stopA()
    vi.advanceTimersByTime(TICK)
    expect(a.currentTime).toBe(TICK * 4)
    expect(b.currentTime).toBe(500 + TICK * 5)
    stopB()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('never revives an animation the page has dropped', () => {
    const dropped = { currentTime: null, playState: 'idle' }
    const stop = playOnClock(picture(dropped))
    vi.advanceTimersByTime(TICK * 2)
    expect(dropped.currentTime).toBeNull()
    stop()
  })

  it('starts nothing when there is nothing to move (reduced motion, old browsers)', () => {
    playOnClock(picture())()
    playOnClock({})()
    playOnClock(null)()
    expect(vi.getTimerCount()).toBe(0)
  })
})

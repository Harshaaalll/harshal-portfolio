// A small ginger tabby kitten that follows the pointer around every page. Hand-drawn SVG, no library.
// It trots after the mouse (or walks to where you tap on a phone), sits beside it, falls asleep when
// you stop, and shows a heart when you hover or tap it. The frame loop runs only while it is walking.
// It never takes clicks (pointer-events: none), so it can't block anything under it.
// Reduced motion: it sits still in the corner and only turns its head and shows the heart.
import { useEffect, useId, useRef } from 'react'
import { useKittenOn } from '../../lib/kitten.js'
import { useReducedMotion } from '../../lib/motion/reduced.js'
import './kitten.css'

const W = 64 // drawn size in px (viewBox is 64 x 48, feet on the bottom line)
const H = 48
const SPEED = 210 // px a second; it trots faster when far behind
const GAP = 50 // how far from the pointer it stops (clear of its own box, so a small wiggle is not a pet)
const GET_UP = 30 // a sitting kitten ignores pointer moves smaller than this
const SLEEP_AFTER = 7000
const STEP_MS = 95 // four steps make one stride
const STEPS = 4

// Leg shapes, drawn once and reused for the near and far side.
const HIND = 'M15.2 25 C13.6 29.5 14.5 34 16.6 37.6 L15.8 45 C15.7 45.8 16.3 46.2 17 46.2 H19.6 C20.3 46.2 20.5 45.5 20 45 L19.3 38 C21 34 21.6 29 20.6 25 Z'
const FORE = 'M37.6 26 C37.4 32 37.5 38 37.8 45 C37.8 45.8 38.4 46.2 39 46.2 H41.6 C42.3 46.2 42.5 45.5 42 45 C41.6 38 41.9 32 42.6 26 Z'

/** Side view of a ginger tabby kitten facing right. Three poses (walk, sit, lie) share one head. */
export function KittenArt() {
  const id = `k${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const fur = `url(#${id}-fur)`
  return (
    <svg className="kitten-art" viewBox="0 0 64 48" width={W} height={H} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-fur`} x1="0" y1="0" x2="0" y2="1">
          <stop className="k-stop-back" offset="0" />
          <stop className="k-stop-side" offset="0.5" />
          <stop className="k-stop-belly" offset="1" />
        </linearGradient>
      </defs>
      <ellipse className="k-shadow" cx="31" cy="46.5" rx="17" ry="1.5" />

      <g className="k-pose k-walk">
        <g className="k-tail">
          <path fill={fur} className="k-skin" d="M16 22.5 C10 22 6.5 17 6.6 10.5 C6.7 8.4 9 8.3 9.1 10.4 C9.3 15.5 11.6 18.8 16.5 19.6 Z" />
          <path className="k-stripe" d="M6.8 13 h2.3 M7.4 16.2 l2.2 -0.7 M9.4 18.9 l1.7 -1.5" />
        </g>
        <g transform="translate(2.6 -0.4)">
          <path className="k-leg k-far k-hind-far" d={HIND} />
          <path className="k-leg k-far k-fore-far" d={FORE} />
        </g>
        <g className="k-torso">
          <path fill={fur} className="k-skin" d="M15 23 C15 19 20 17.5 27 18 C33 18.4 39 17 44 18.5 C47 20 47.5 26 45 30 C43 33.5 38 34 33 33.8 C27 33.6 22 34.6 18 32.5 C14.5 30.5 14 26.5 15 23 Z" />
          <path className="k-stripe" d="M20 19 q1 3.5 -0.4 6.5 M24.5 18.4 q1.2 3.6 0 6.8 M29 18.6 q1 3.4 0 6.4 M33.5 18.3 q0.9 3 0 5.8 M38 18 q0.8 2.6 0 5" />
        </g>
        <path className="k-leg k-near k-hind-near" d={HIND} />
        <path className="k-leg k-near k-fore-near" d={FORE} />
        <path className="k-stripe" d="M15.4 29 q2.4 0.8 4.6 -0.4 M15.6 32 q2.2 0.8 4.2 -0.2" />
      </g>

      <g className="k-pose k-sit">
        <path className="k-leg k-far" d="M37.6 31 L37.4 45 C37.4 45.8 37.9 46.2 38.5 46.2 H41 C41.7 46.2 41.9 45.5 41.5 45 L41.6 31 Z" />
        <path fill={fur} className="k-skin" d="M14 44 C12 36 16 28 24 27 C31 26.5 34 33 33 40 C32.5 44 30 46 26 46 H17 C15 46 14.4 45.2 14 44 Z" />
        <path fill={fur} className="k-skin" d="M24 31 C26 23 33 17.5 40 17 C45 17.2 47 21 46 27 C45 31 44.6 36 44.2 44 H33 C29.5 40 26 36 24 31 Z" />
        <ellipse className="k-bib" cx="43" cy="26" rx="2.6" ry="5.6" />
        <path className="k-leg k-near" d="M40.5 30 L40.3 45 C40.3 45.8 40.8 46.2 41.4 46.2 H44 C44.7 46.2 44.9 45.5 44.5 45 L44.6 30 Z" />
        <ellipse fill={fur} className="k-skin" cx="27" cy="45.2" rx="4.6" ry="1.5" />
        <path className="k-stripe" d="M18 33 q3 -1.2 5 0.8 M16.6 37 q3 -1.2 5.6 0.8 M27 22.5 q1.6 2.4 1 4.6 M30.4 20 q1.4 2.4 0.8 4.6" />
        <path fill={fur} className="k-skin" d="M16 43 C12 47 26 47.8 36 46.6 C38.5 46.3 38.4 44.8 36 45 C27 45.6 19 45.4 17.5 42 Z" />
        <path className="k-stripe" d="M22 46.2 v1 M27 46.4 v1 M32 46.2 v0.9" />
      </g>

      <g className="k-pose k-lie">
        <path fill={fur} className="k-skin" d="M12 41 C12 35 19 32 28 32 C37 32 44 34 46 39 C47 43 44 46 40 46 H16 C13.5 46 12 44 12 41 Z" />
        <path className="k-stripe" d="M19 33.4 q1 2.4 0 4.4 M24 32.6 q1 2.6 0 4.8 M29 32.4 q1 2.6 0 4.8 M34 32.8 q0.9 2.4 0 4.4" />
        <ellipse fill={fur} className="k-skin" cx="50" cy="45.4" rx="4" ry="1.4" />
        <path fill={fur} className="k-skin" d="M13 42 C8 47 30 48 42 46.6 C44 46.3 44 45 42 45 C30 45.8 16 45.5 14.5 41 Z" />
        <path className="k-stripe" d="M20 46.4 v1 M26 46.6 v1 M32 46.5 v1 M37 46.2 v0.9" />
      </g>

      <g className="k-head">
        <path className="k-ear k-far" d="M49.4 10 L53 3.4 L54.6 11.4 Z" />
        <path fill={fur} className="k-skin" d="M43.6 11.6 L45.2 3 L49.6 9 Z" />
        <path className="k-inner-ear" d="M45 9.6 L45.8 5.4 L48 8.6 Z" />
        <circle fill={fur} className="k-skin" cx="49" cy="17" r="8" />
        <ellipse fill={fur} cx="50.4" cy="20.2" rx="6.4" ry="4.6" />
        <ellipse className="k-muzzle" cx="55.2" cy="19.8" rx="3.8" ry="3" />
        <path className="k-stripe" d="M47 10.4 q0.6 2 0 3.6 M49.3 9.9 q0.5 2 0 3.8 M51.5 10.4 q0.2 1.6 -0.4 3 M44.4 18.2 q2 0.4 3.6 -0.4 M44.8 20.6 q1.8 0.4 3.2 -0.2" />
        <g className="k-eye-open">
          <ellipse className="k-iris" cx="52.6" cy="15.8" rx="2.1" ry="2.4" />
          <ellipse className="k-pupil" cx="52.9" cy="15.9" rx="0.85" ry="1.9" />
          <circle className="k-shine" cx="53.4" cy="15" r="0.55" />
          <path className="k-lid" d="M50.3 14.6 q2.3 -1.9 4.6 -0.2" />
        </g>
        <path className="k-eye-shut" d="M50.6 16.2 q2 1.4 4 0" />
        <path className="k-eye-happy" d="M50.6 16.8 q2 -1.8 4 0" />
        <path className="k-nose" d="M57.4 17.8 L59.1 18 L58.2 19.2 Z" />
        <path className="k-mouth" d="M58.2 19.3 q-0.6 1.5 -2.4 1.2" />
        <path className="k-whisker" d="M55.6 19.8 L63.4 18.2 M55.6 20.6 L63.6 20.9 M55.6 21.4 L62.8 23.4" />
      </g>
    </svg>
  )
}

export default function Kitten() {
  const on = useKittenOn()
  const reduced = useReducedMotion()
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const vw = () => document.documentElement.clientWidth || window.innerWidth
    const vh = () => window.innerHeight
    const clampX = (x) => Math.min(Math.max(x, W / 2 + 4), vw() - W / 2 - 4)
    const clampY = (y) => Math.min(Math.max(y, H + 8), vh() - 6)

    // Feet position (bottom centre). Starts in the bottom-left corner.
    const k = { x: clampX(40), y: clampY(vh() - 10), tx: 0, ty: 0, face: 1, mode: 'sit', step: 0, petted: false }
    k.tx = k.x
    k.ty = k.y
    let raf = 0
    let last = 0
    let sleepTimer = 0
    let petTimer = 0

    const paint = () => {
      el.style.transform = `translate3d(${Math.round(k.x - W / 2)}px, ${Math.round(k.y - H)}px, 0)`
      el.dataset.mode = k.mode
      el.dataset.step = String(k.step)
      el.dataset.face = k.face > 0 ? 'right' : 'left'
      el.dataset.petted = k.petted ? 'yes' : 'no'
    }

    const settle = () => {
      k.mode = 'sit'
      k.step = 0
      paint()
      clearTimeout(sleepTimer)
      sleepTimer = setTimeout(() => {
        k.mode = 'sleep'
        paint()
      }, SLEEP_AFTER)
    }

    const tick = (now) => {
      const dt = Math.min(50, now - (last || now)) / 1000
      last = now
      const dx = k.tx - k.x
      const dy = k.ty - k.y
      const d = Math.hypot(dx, dy)
      if (d < 1.5) {
        k.x = k.tx
        k.y = k.ty
        raf = 0
        last = 0
        settle()
        return
      }
      const v = Math.min(SPEED * (d > 280 ? 1.8 : 1) * dt, d)
      k.x += (dx / d) * v
      k.y += (dy / d) * v
      if (Math.abs(dx) > 2) k.face = dx > 0 ? 1 : -1
      k.mode = 'walk'
      k.step = Math.floor(now / STEP_MS) % STEPS
      paint()
      raf = requestAnimationFrame(tick)
    }

    const isOnKitten = (px, py) => Math.abs(px - k.x) < W / 2 && py > k.y - H && py < k.y + 2

    const pet = (yes) => {
      if (k.petted === yes) return
      k.petted = yes
      paint()
    }

    const goTo = (px, py) => {
      const side = k.x <= px ? 1 : -1
      const tx = clampX(px - side * GAP)
      const ty = clampY(py + 22)
      const resting = k.mode !== 'walk'
      if (resting && Math.hypot(tx - k.x, ty - k.y) < GET_UP) {
        // Close enough: stay put, just look at the pointer.
        const face = px >= k.x ? 1 : -1
        if (face !== k.face) {
          k.face = face
          paint()
        }
        return
      }
      k.tx = tx
      k.ty = ty
      if (reduced) return
      clearTimeout(sleepTimer)
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      if (isOnKitten(e.clientX, e.clientY)) {
        pet(true)
        k.tx = k.x
        k.ty = k.y
        if (k.mode === 'sleep') settle()
        return
      }
      pet(false)
      goTo(e.clientX, e.clientY)
    }

    const onDown = (e) => {
      if (e.pointerType !== 'touch') return
      if (isOnKitten(e.clientX, e.clientY)) {
        pet(true)
        clearTimeout(petTimer)
        petTimer = setTimeout(() => pet(false), 1400)
        if (k.mode === 'sleep') settle()
        return
      }
      goTo(e.clientX, e.clientY)
    }

    const onLeave = () => pet(false)

    const onResize = () => {
      k.x = clampX(k.x)
      k.y = clampY(k.y)
      k.tx = clampX(k.tx)
      k.ty = clampY(k.ty)
      paint()
    }

    paint()
    settle()
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', onResize)
    el.dataset.ready = 'yes'
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(sleepTimer)
      clearTimeout(petTimer)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', onResize)
    }
  }, [on, reduced])

  if (!on) return null
  return (
    <div ref={ref} className="kitten" data-mode="sit" data-step="0" data-face="right" data-petted="no" aria-hidden="true">
      <KittenArt />
      <svg className="kitten-heart" viewBox="0 0 12 11" width="14" height="13" aria-hidden="true" focusable="false">
        <path d="M6 10.5 C2.5 8 0.5 6 0.5 3.6 C0.5 1.8 1.9 0.5 3.5 0.5 C4.6 0.5 5.5 1.1 6 2 C6.5 1.1 7.4 0.5 8.5 0.5 C10.1 0.5 11.5 1.8 11.5 3.6 C11.5 6 9.5 8 6 10.5 Z" />
      </svg>
      <span className="kitten-z">z</span>
    </div>
  )
}

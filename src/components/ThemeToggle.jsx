import { useId } from 'react'
import { switchTheme, useTheme } from '../lib/theme.js'
import './reel/lights.css'

const RAYS = [0, 45, 90, 135, 180, 225, 270, 315]

/**
 * Sun that morphs into a moon (and back) when the theme changes. Decorative only:
 * the two buttons beside it carry the name and state for screen readers.
 */
export function ThemeIcon({ theme }) {
  const maskId = `ti-mask-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <svg className="theme-icon" data-mode={theme} viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
      <mask id={maskId}>
        <rect width="24" height="24" fill="white" />
        <circle className="ti-cut" cx="24" cy="4" r="6" fill="black" />
      </mask>
      <g mask={`url(#${maskId})`}>
        <circle className="ti-core" cx="12" cy="12" r="5" fill="currentColor" />
      </g>
      <g className="ti-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {RAYS.map((a) => (
          <line key={a} x1="12" y1="2.5" x2="12" y2="4.5" transform={`rotate(${a} 12 12)`} />
        ))}
      </g>
    </svg>
  )
}

/**
 * Light/Dark buttons. Switching to dark plays "lights out + projector on" (src/lib/theme.js, reel/lights.css).
 * Phones (640px and below, in the nav and the demo header) swap the labelled pair for one 44px
 * sun/moon button, so the bar has room for navigation. Its name stays "Dark theme" and
 * aria-pressed carries the state, so the label never changes under the visitor.
 */
export default function ThemeToggle() {
  const [theme] = useTheme()
  const dark = theme === 'dark'
  return (
    <>
      <div className="theme-toggle theme-seg" role="group" aria-label="Colour theme">
        <ThemeIcon theme={theme} />
        {['light', 'dark'].map((t) => (
          <button key={t} type="button" aria-pressed={theme === t} onClick={() => switchTheme(t)}>
            {t === 'light' ? 'Light' : 'Dark'}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="theme-switch"
        aria-label="Dark theme"
        aria-pressed={dark}
        onClick={() => switchTheme(dark ? 'light' : 'dark')}
      >
        <ThemeIcon theme={theme} />
      </button>
    </>
  )
}

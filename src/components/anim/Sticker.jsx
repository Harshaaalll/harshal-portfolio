import { usePopIn } from '../../lib/motion/index.js'
import './sticker.css'

// Small original stickers that pop in beside a key word the first time it scrolls into view, and
// wiggle once on hover. Decorative only: aria-hidden, no text, not focusable.
const ART = {
  rulebook: (
    <>
      <path className="st-fill st-ink" d="M10 8h12a1.5 1.5 0 0 1 1.5 1.5v14A1.5 1.5 0 0 1 22 25H10z" />
      <path className="st-ink" d="M10 8v17M14 12.5h6M14 16h6M14 19.5h4" />
    </>
  ),
  wave: <path className="st-ink" d="M8 15v2M12 12v8M16 8.5v15M20 11.5v9M24 14.5v3" />,
  check: (
    <>
      <circle className="st-fill st-ink" cx="16" cy="16" r="8" />
      <path className="st-ink" d="M12.5 16.2l2.4 2.4 4.6-5" />
    </>
  ),
}

/**
 * @param {{ kind: 'rulebook' | 'wave' | 'check', delay?: number, tilt?: number, enabled?: boolean }} props
 *   delay (ms) waits for a line that is still fading in; tilt is the resting angle in degrees.
 */
export default function Sticker({ kind, delay = 0, tilt = -6, enabled = true }) {
  const ref = usePopIn({ enabled })
  const style = { '--tilt': `${tilt}deg` }
  if (delay) style['--pop-delay'] = `${delay}ms`
  return (
    <span ref={ref} className={`a-sticker a-sticker-${kind}`} style={style} aria-hidden="true">
      <svg viewBox="0 0 32 32" focusable="false">
        <rect className="st-paper" x="2" y="2" width="28" height="28" rx="9" />
        {ART[kind]}
      </svg>
    </span>
  )
}

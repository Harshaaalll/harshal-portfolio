import './avatar.css'

// An original, flat, geometric illustration: a figure in a cap holding an open laptop toward the viewer.
// Not a likeness: no skin tones, two dots for eyes, no other features. Colours are classes in avatar.css
// (ink = --text, paper = --surface, shirt = --surface-2, cap = --accent), so both themes work.
// The laptop screen is real HTML (the profile card), placed under the hands, not text inside the SVG.

const LABEL = 'Illustration of Harshal at a laptop (not a likeness)'

function Figure() {
  return (
    <svg className="avatar-svg" viewBox="0 0 320 160" role="img" aria-label={LABEL} focusable="false">
      <path className="av-shirt av-line" d="M58 160C62 120 98 104 160 104S258 120 262 160Z" />
      <path className="av-arm av-arm-out" d="M84 118C58 126 38 138 30 150M236 118C262 126 282 138 290 150" />
      <path className="av-arm av-arm-in" d="M84 118C58 126 38 138 30 150M236 118C262 126 282 138 290 150" />
      <rect className="av-paper av-line" x="148" y="86" width="24" height="22" rx="4" />
      <circle className="av-paper av-line" cx="160" cy="62" r="32" />
      <circle className="av-ink" cx="149" cy="66" r="3" />
      <circle className="av-ink" cx="171" cy="66" r="3" />
      <path className="av-cap av-line" d="M127 56C127 22 193 22 193 56Z" />
      <path className="av-cap av-line" d="M160 52H214a6 6 0 0 1 0 12H160Z" />
      <circle className="av-ink" cx="160" cy="31" r="3" />
      <circle className="av-paper av-line" cx="30" cy="148" r="12" />
      <circle className="av-paper av-line" cx="290" cy="148" r="12" />
    </svg>
  )
}

/** A 48 px cap badge for small phones. Decorative: the role line next to it carries the meaning. */
function Badge() {
  return (
    <svg className="avatar-badge" viewBox="118 14 104 84" aria-hidden="true" focusable="false">
      <circle className="av-paper av-line" cx="160" cy="62" r="32" />
      <circle className="av-ink" cx="149" cy="66" r="3" />
      <circle className="av-ink" cx="171" cy="66" r="3" />
      <path className="av-cap av-line" d="M127 56C127 22 193 22 193 56Z" />
      <path className="av-cap av-line" d="M160 52H214a6 6 0 0 1 0 12H160Z" />
    </svg>
  )
}

/**
 * variant 'figure' (default): the figure with `children` as the laptop screen.
 * variant 'badge': the small decorative cap badge only.
 */
export default function Avatar({ variant = 'figure', children = null }) {
  if (variant === 'badge') return <Badge />
  return (
    <div className="avatar">
      <Figure />
      <div className="avatar-lid">{children}</div>
      <div className="avatar-deck" aria-hidden="true" />
    </div>
  )
}

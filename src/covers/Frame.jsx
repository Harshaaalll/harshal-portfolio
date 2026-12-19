// Shared poster frame for every project cover.
// Fixed paper/ink palette (independent of site theme), grain texture, heavy title lettering,
// scoped CSS motion. Base CSS state of every animated element is its finished state, so
// `prefers-reduced-motion: reduce` (animation: none) still shows a complete picture.

export const ACCENT = {
  teal: '#0e8a76',
  violet: '#6d5bd0',
  amber: '#c9862b',
  blue: '#2f6fbf',
  rose: '#c2546f',
}
// Lighter tints used on the dark field.
export const ACCENT_LIGHT = {
  teal: '#4fc7ad',
  violet: '#a99cf2',
  amber: '#eab565',
  blue: '#76a9ea',
  rose: '#ec8fa6',
}
export const PAPER = '#f2ebdd'
export const PAPER_2 = '#e7dcc8'
export const INK = '#1d1b17'
export const NIGHT = '#12181c'
export const NIGHT_2 = '#1c252b'
export const CREAM = '#f5efe2'

export const tone = (accent, dark) => (dark ? ACCENT_LIGHT[accent] : ACCENT[accent])

// Placeholder "text" lines: n bars with a repeating width rhythm (no real letters).
const RHYTHM = [1, 0.92, 0.97, 0.7, 1, 0.85, 0.95, 0.6]
export function Lines({ x, y, w, n, gap = 14, h = 5, fill, opacity = 1, start = 0 }) {
  return (
    <g fill={fill} opacity={opacity}>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x} y={y + i * gap} width={w * RHYTHM[(i + start) % RHYTHM.length]} height={h} rx={h / 2} />
      ))}
    </g>
  )
}

const FONT ="'Inter Variable', Inter, sans-serif"
const MONO = "ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace"

export function Cover({ id, accent, dark = false, title, sub, size = 64, css = '', children }) {
  const c = `cv-${id}`
  const a = tone(accent, dark)
  const bg = dark ? NIGHT : PAPER
  const fg = dark ? CREAM : INK
  const lines = Array.isArray(title) ? title : [title]
  const lh = size * 0.9
  const y0 = 366 - (lines.length - 1) * lh
  const base = `.${c} .a{transform-box:fill-box;transform-origin:center}
@media (prefers-reduced-motion: reduce){.${c} *{animation:none!important;transition:none!important}}`
  return (
    <svg
      className={c}
      viewBox="0 0 640 400"
      style={{ width: '100%', height: '100%', display: 'block' }}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <style>{base + css}</style>
      <defs>
        <filter id={`${c}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix
            type="matrix"
            values={dark ? '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .09 0' : '0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .1  0 0 0 .13 0'}
          />
        </filter>
        <radialGradient id={`${c}-vig`} cx="62%" cy="38%" r="75%">
          <stop offset="0" stopColor={dark ? NIGHT_2 : '#f8f3e8'} />
          <stop offset="1" stopColor={bg} />
        </radialGradient>
        <pattern id={`${c}-dots`} width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="1.3" fill={a} />
        </pattern>
        <filter id={`${c}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="640" height="400" fill={`url(#${c}-vig)`} />
      {children}
      <rect x="36" y="34" width="22" height="4" fill={a} />
      <text x="66" y="40" fontFamily={MONO} fontSize="13" letterSpacing="2.4" fill={a} fontWeight="600">
        {sub.toUpperCase()}
      </text>
      <g transform={`translate(34 ${y0}) scale(0.86 1)`}>
        {lines.map((t, i) => (
          <text
            key={t}
            y={i * lh}
            fontFamily={FONT}
            fontWeight="800"
            fontSize={size}
            letterSpacing={-size * 0.045}
            fill={fg}
            stroke={bg}
            strokeWidth="6"
            paintOrder="stroke"
          >
            {t}
          </text>
        ))}
      </g>
      <rect width="640" height="400" filter={`url(#${c}-grain)`} pointerEvents="none" />
    </svg>
  )
}

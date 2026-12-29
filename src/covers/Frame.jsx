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

// Materials: gradients that make flat shapes read as real objects, lit from the top left.
// No blur filters here: these objects move, and a filter would be worked out again on every frame.
const OK_TONES = ['#5fd3b8', '#0e8a76', '#075446']
const ACCENT_TONES = {
  teal: OK_TONES,
  violet: ['#cfc6ff', '#7c6ae0', '#41339a'],
  amber: ['#f7d08a', '#c9862b', '#7f4d10'],
  blue: ['#9cc6f5', '#2f6fbf', '#173f74'],
  rose: ['#f0a0b2', '#c2546f', '#7a2a3f'],
}
const mat = (id, name) => `url(#cv-${id}-${name})`

const Stops = ({ of }) => of.map(([at, color, o = 1]) => <stop key={at} offset={at} stopColor={color} stopOpacity={o} />)

function Materials({ c, accent }) {
  const [hi, mid, lo] = ACCENT_TONES[accent]
  const down = { x1: 0, y1: 0, x2: 0, y2: 1 }
  const across = { x1: 0, y1: 0, x2: 1, y2: 0 }
  const ball = { cx: '35%', cy: '28%', r: '80%' }
  return (
    <>
      <linearGradient id={`${c}-metal`} {...across}><Stops of={[[0, '#2b3238'], [0.18, '#8d989f'], [0.34, '#59646c'], [0.75, '#2a3137'], [1, '#14181b']]} /></linearGradient>
      <linearGradient id={`${c}-steel`} {...down}><Stops of={[[0, '#f4f6f7'], [0.3, '#c3cacf'], [0.62, '#8a949b'], [1, '#4d565d']]} /></linearGradient>
      <radialGradient id={`${c}-knob`} {...ball}><Stops of={[[0, '#ffffff'], [0.35, '#b9c1c6'], [0.8, '#59636a'], [1, '#2a3035']]} /></radialGradient>
      <linearGradient id={`${c}-tube`} {...down}><Stops of={[[0, '#d9d3c6'], [0.25, '#ffffff'], [0.6, '#ddd6c8'], [1, '#8f8878']]} /></linearGradient>
      <linearGradient id={`${c}-paper`} x1="0" y1="0" x2="1" y2="1"><Stops of={[[0, '#fffefa'], [0.6, '#f6f1e5'], [1, '#ddd3bd']]} /></linearGradient>
      <linearGradient id={`${c}-stone`} {...down}><Stops of={[[0, '#cfc7b8'], [1, '#a1988a']]} /></linearGradient>
      <linearGradient id={`${c}-dark`} {...down}><Stops of={[[0, '#4a4740'], [0.5, '#26241f'], [1, '#12110e']]} /></linearGradient>
      <linearGradient id={`${c}-acc`} {...down}><Stops of={[[0, hi], [0.45, mid], [1, lo]]} /></linearGradient>
      <radialGradient id={`${c}-accBall`} {...ball}><Stops of={[[0, hi], [0.5, mid], [1, lo]]} /></radialGradient>
      <radialGradient id={`${c}-okBall`} {...ball}><Stops of={[[0, OK_TONES[0]], [0.5, OK_TONES[1]], [1, OK_TONES[2]]]} /></radialGradient>
      <radialGradient id={`${c}-shadow`}><Stops of={[[0, '#000', 0.42], [0.55, '#000', 0.2], [1, '#000', 0]]} /></radialGradient>
      <linearGradient id={`${c}-bezel`} {...down}><Stops of={[[0, '#7b868e'], [0.06, '#3a434a'], [0.6, '#20272c'], [1, '#0e1214']]} /></linearGradient>
      <linearGradient id={`${c}-glass`} x1="0" y1="0" x2="1" y2="1"><Stops of={[[0, '#2a3842'], [0.45, '#17212a'], [1, '#0b1116']]} /></linearGradient>
      <linearGradient id={`${c}-wood`} {...down}><Stops of={[[0, '#c99a60'], [0.4, '#99693a'], [1, '#5b3a1a']]} /></linearGradient>
      <linearGradient id={`${c}-gloss`} {...down}><Stops of={[[0, '#fff', 0.6], [1, '#fff', 0.04]]} /></linearGradient>
    </>
  )
}

/** A soft contact shadow on the ground. */
export const Shadow = ({ id, x, y, rx, ry = 7 }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={mat(id, 'shadow')} />

/** A sheet with thickness: two edges below it, a soft shadow and light falling across it. */
export function Paper({ id, x, y, w, h, r = 3 }) {
  return (
    <>
      <ellipse cx={x + w / 2 + 6} cy={y + h - 1} rx={w * 0.62} ry="15" fill={mat(id, 'shadow')} />
      <rect x={x + 5} y={y + 6} width={w} height={h} rx={r} fill="#b3a78f" />
      <rect x={x + 2.5} y={y + 3} width={w} height={h} rx={r} fill="#d9cfba" />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={mat(id, 'paper')} stroke="#a99d84" strokeWidth=".8" />
    </>
  )
}

/** A device screen: metal edge, dark glass and a slanted reflection. The children are what it shows. */
export function Screen({ id, x, y, w, h, edge = 8, children }) {
  return (
    <>
      <ellipse cx={x + w / 2 + 4} cy={y + h + edge} rx={w * 0.6} ry="16" fill={mat(id, 'shadow')} />
      <rect x={x - edge} y={y - edge} width={w + edge * 2} height={h + edge * 2} rx={edge + 5} fill={mat(id, 'bezel')} />
      <rect x={x - edge + 1} y={y - edge + 1} width={w + edge * 2 - 2} height={h + edge * 2 - 2} rx={edge + 4} fill="none" stroke="#fff" strokeOpacity=".16" />
      <rect x={x} y={y} width={w} height={h} rx="5" fill={mat(id, 'glass')} stroke="#000" strokeOpacity=".6" />
      {children}
      <path d={`M${x + w * 0.62} ${y} H${x + w * 0.86} L${x + w * 0.56} ${y + h} H${x + w * 0.32} Z`} fill="#fff" opacity=".045" />
    </>
  )
}

/** An enamel pin with a tick or a cross. */
export function Pin({ id, ok = true, fill = ok ? 'okBall' : 'accBall' }) {
  const d = ok ? 'M-7 0 l5 5 l9 -10' : 'M-6 -6 l12 12 M6 -6 l-12 12'
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <ellipse cx="2" cy="5" rx="20" ry="19" fill={mat(id, 'shadow')} />
      <circle r="17" fill={mat(id, 'steel')} />
      <circle r="14.5" fill={mat(id, fill)} />
      <path d={d} transform="translate(0 1.2)" stroke="#000" strokeOpacity=".35" strokeWidth="3.4" />
      <path d={d} stroke="#fdfbf6" strokeWidth="3.4" />
      <path d="M-10 -5 a11 11 0 0 1 15 -5" stroke="#fff" strokeOpacity=".6" strokeWidth="2" />
    </g>
  )
}
export { mat }

const FONT ="'Inter Variable', Inter, sans-serif"
const MONO = "ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace"

// Paper grain: one small tile per tone, drawn once and repeated. As a filter on every cover it was drawn twenty
// times over and kept the page busy for seconds after loading.
const grain = (matrix) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='g' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='${matrix}'/></filter><rect width='160' height='160' filter='url(#g)'/></svg>`,
  ).replace(/'/g, '%27')}")`
const GRAIN = {
  dark: grain('0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .09 0'),
  light: grain('0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .1  0 0 0 .13 0'),
}

export function Cover({ id, accent, dark = false, title, sub, size = 64, css = '', children }) {
  const c = `cv-${id}`
  const a = tone(accent, dark)
  const bg = dark ? NIGHT : PAPER
  const fg = dark ? CREAM : INK
  // Without a title the picture fills the frame: the Experience work pictures carry their words as real text below.
  const lines = title ? [title].flat() : []
  const lh = size * 0.9
  const y0 = 366 - (lines.length - 1) * lh
  const base = `.${c} .a{transform-box:fill-box;transform-origin:center}
@media (prefers-reduced-motion: reduce){.${c} *{animation:none!important;transition:none!important}}`
  const svg = { viewBox: '0 0 640 400', 'aria-hidden': true, focusable: 'false', preserveAspectRatio: 'xMidYMid slice' }
  const size100 = { width: '100%', height: '100%', display: 'block' }
  return (
    <div style={{ position: 'relative' }}>
      <svg className={c} style={size100} {...svg}>
      <style>{base + css}</style>
      <defs>
        <Materials c={c} accent={accent} />
        <radialGradient id={`${c}-vig`} cx="62%" cy="38%" r="75%">
          <stop offset="0" stopColor={dark ? NIGHT_2 : '#f8f3e8'} />
          <stop offset="1" stopColor={bg} />
        </radialGradient>
        <pattern id={`${c}-dots`} width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="1.3" fill={a} />
        </pattern>
      </defs>
      <rect width="640" height="400" fill={`url(#${c}-vig)`} />
      {children}
      {sub && (
        <>
          <rect x="36" y="34" width="22" height="4" fill={a} />
          <text x="66" y="40" fontFamily={MONO} fontSize="14" fill={a} fontWeight="500">
            {sub}
          </text>
        </>
      )}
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
    </svg>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: GRAIN[dark ? 'dark' : 'light'] }} />
    </div>
  )
}

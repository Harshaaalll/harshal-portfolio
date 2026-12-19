import { Cover, ACCENT_LIGHT, CREAM } from './Frame.jsx'

const A = ACCENT_LIGHT.violet
// Abstract right-to-left script: connected bowls with ascenders and dots (not real words).
function word(x, y, n, seed) {
  let d = `M${x} ${y}`
  const dots = []
  let cx = x
  let cy = y
  for (let k = 0; k < n; k++) {
    if ((k + seed) % 3 === 1) d += ' v-20 v20'
    d += ' c-3 10 -16 10 -18 0'
    cx -= 18
    cy += 1.5
    d += ' l0 1.5'
    if ((k + seed) % 4 === 2) dots.push([cx + 9, cy + 13])
    if ((k + seed) % 5 === 0) dots.push([cx + 9, cy - 12])
  }
  d += ' c-6 0 -10 -6 -8 -12'
  return { d, dots, end: cx - 14 }
}
function line(xr, y, sizes, seed) {
  const out = []
  let x = xr
  sizes.forEach((n, i) => {
    const w = word(x, y, n, seed + i)
    out.push(w)
    x = w.end - 14
  })
  return out
}
const WORDS = [
  ...line(604, 104, [3, 4, 2], 0),
  ...line(604, 160, [5, 2, 3], 2),
  ...line(604, 216, [2, 4, 3], 4),
]
const css = `
.cv-urdu-asr .w{stroke-dasharray:1;animation:ua-w 8s ease-in-out infinite}
@keyframes ua-w{0%{stroke-dashoffset:1}12%,90%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
.cv-urdu-asr .bar{animation:ua-b 1.3s ease-in-out infinite}
@keyframes ua-b{50%{transform:scaleY(.35)}}
.cv-urdu-asr .chev{animation:ua-c 1.2s ease-in-out infinite}
@keyframes ua-c{0%,100%{opacity:.2}50%{opacity:1}}
`

export default function UrduAsrCover() {
  const bars = Array.from({ length: 22 }, (_, i) => 10 + 90 * Math.abs(Math.sin(i * 0.7) * Math.sin(i * 0.23 + 0.6)))
  return (
    <Cover id="urdu-asr" accent="violet" dark title={['Multilingual', 'ASR']} sub="Speech to script" size={62} css={css}>
      {bars.map((h, i) => (
        <rect
          key={i}
          className="a bar"
          x={44 + i * 8.5}
          y={150 - h / 2}
          width="5"
          height={h}
          rx="2.5"
          fill={i % 5 === 2 ? A : CREAM}
          opacity=".85"
          style={{ animationDelay: `${(i % 7) * -0.17}s` }}
        />
      ))}
      {[238, 252, 266].map((x, i) => (
        <path key={x} className="chev" d={`M${x} 136 l10 14 l-10 14`} fill="none" stroke={A} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
      <path d="M296 248 H608" stroke={CREAM} strokeOpacity=".12" />
      <g fill="none" stroke={CREAM} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        {WORDS.map((w, i) => (
          <path key={i} className="w" pathLength="1" d={w.d} style={{ animationDelay: `${(i * 0.45).toFixed(2)}s` }} />
        ))}
      </g>
      <g fill={A}>
        {WORDS.flatMap((w) => w.dots).map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3" />
        ))}
      </g>
    </Cover>
  )
}

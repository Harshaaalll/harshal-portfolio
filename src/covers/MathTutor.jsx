import { Cover, ACCENT, INK } from './Frame.jsx'

const A = ACCENT.teal
const PEN = '#2b3a55'
const loops = (x, y, n, s = 1) => {
  let d = `M${x} ${y}`
  for (let i = 0; i < n; i++) d += ` c${3 * s} ${-14 * s} ${12 * s} ${-14 * s} ${9 * s} 0 c-1 6 4 9 ${9 * s} 0`
  return d
}
const draw = (n, a, b) =>
  `@keyframes mt-d${n}{0%,${a}%{stroke-dashoffset:1}${b}%,94%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}.cv-math-tutor .d${n}{animation:mt-d${n} 8s ease-in-out infinite}`
const css = `
.cv-math-tutor .ink{stroke-dasharray:1;stroke-dashoffset:0}
${draw(0, 2, 18)}${draw(1, 18, 26)}${draw(2, 26, 40)}${draw(3, 42, 58)}${draw(4, 58, 64)}${draw(5, 64, 78)}
.cv-math-tutor .tick{animation:mt-t 8s ease-out infinite}
@keyframes mt-t{0%,40%{opacity:0;transform:scale(.3)}44%,94%{opacity:1;transform:scale(1)}100%{opacity:0}}
.cv-math-tutor .hint{animation:mt-h 8s ease-out infinite}
@keyframes mt-h{0%,80%{opacity:0;transform:translateY(8px)}85%,94%{opacity:1;transform:translateY(0)}100%{opacity:0}}
`
const STROKES = [
  loops(378, 124, 5),
  'M486 114 h18 M486 124 h18',
  loops(516, 124, 3),
  loops(378, 176, 4) + ' M458 160 v26',
  'M470 168 h18 M470 178 h18',
  loops(500, 176, 2) + ' m6 -10 h26',
]

export default function MathTutorCover() {
  return (
    <Cover id="math-tutor" accent="teal" title="Margin" sub="Hints, not answers" size={100} css={css}>
      <g transform="rotate(3 460 210)">
        <rect x="322" y="52" width="290" height="320" rx="6" fill={INK} opacity=".12" transform="translate(5 6)" />
        <rect x="322" y="52" width="290" height="320" rx="6" fill="#fdfbf5" stroke={INK} strokeOpacity=".2" />
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M322 ${100 + i * 26} H612`} stroke="#8fb3c7" strokeOpacity=".55" />
        ))}
        <path d="M370 52 V372" stroke={A} strokeWidth="2" strokeOpacity=".8" />
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={344 + i * 30} cy="70" r="5" fill="#e7dcc8" stroke={INK} strokeOpacity=".3" />
        ))}
        <g fill="none" stroke={PEN} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          {STROKES.map((d, i) => (
            <path key={i} className={`ink d${i}`} d={d} pathLength="1" />
          ))}
          <path d={loops(378, 230, 2)} opacity=".35" />
        </g>
        <g transform="translate(592 168)">
          <path className="a tick" d="M-9 0 l6 7 l12 -15" fill="none" stroke={A} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <g className="hint">
        <path d="M180 132 h96 a12 12 0 0 1 12 12 v40 a12 12 0 0 1 -12 12 h-64 l-16 16 v-16 h-16 a12 12 0 0 1 -12 -12 v-40 a12 12 0 0 1 12 -12z" fill={A} />
        <g transform="translate(212 164)" fill="none" stroke="#fdfbf5" strokeWidth="2.6" strokeLinecap="round">
          <path d="M-8 4 a12 12 0 1 1 16 0 v6 h-16z" />
          <path d="M-5 15 h10" />
        </g>
        <rect x="234" y="156" width="40" height="5" rx="2.5" fill="#fdfbf5" opacity=".85" />
        <rect x="234" y="168" width="28" height="5" rx="2.5" fill="#fdfbf5" opacity=".6" />
        <path d="M290 172 C 320 180, 340 214, 372 226" stroke={A} strokeWidth="2" strokeDasharray="3 5" fill="none" />
      </g>
    </Cover>
  )
}

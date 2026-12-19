import { Cover, ACCENT, INK } from './Frame.jsx'

const A = ACCENT.amber
const RED = '#b5453a'
const X0 = 320
const Y0 = 52
const S = 11
const COLS = 25
const ROWS = 15
const cells = []
for (let r = 0; r < ROWS; r++)
  for (let c = 0; c < COLS; c++) {
    const d = Math.abs((c % 10) - 5) + Math.abs((r % 10) - 5)
    const fill = d === 4 ? A : d === 1 ? RED : d === 0 ? INK : null
    if (fill) cells.push({ x: X0 + c * S, y: Y0 + r * S, fill })
  }
const css = `
.cv-hastkala-setu .cover{transform:translateY(170px);animation:hs-c 8s linear infinite}
@keyframes hs-c{0%{transform:translateY(0)}80%,100%{transform:translateY(170px)}}
.cv-hastkala-setu .shY{transform:translateY(165px);animation:hs-c2 8s linear infinite}
@keyframes hs-c2{0%{transform:translateY(0)}80%,100%{transform:translateY(165px)}}
.cv-hastkala-setu .shX{animation:hs-x .9s ease-in-out infinite alternate}
@keyframes hs-x{from{transform:translateX(0)}to{transform:translateX(250px)}}
.cv-hastkala-setu .arc{animation:hs-a 1.8s ease-out infinite}
@keyframes hs-a{0%{opacity:0}30%{opacity:1}100%{opacity:0}}
`

export default function HastkalaSetuCover() {
  const W = COLS * S
  const H = ROWS * S
  return (
    <Cover id="hastkala-setu" accent="amber" title={['Hastkala', 'Setu']} sub="Craft, by voice" size={76} css={css}>
      <defs>
        <clipPath id="cv-hastkala-setu-clip">
          <rect x={X0} y={Y0} width={W} height={H} />
        </clipPath>
      </defs>
      <rect x={X0 - 18} y={Y0 - 22} width={W + 36} height={H + 44} rx="6" fill="none" stroke="#7a5a33" strokeWidth="9" />
      <rect x={X0} y={Y0} width={W} height={H} fill="#f7efdc" />
      <rect x={X0} y={Y0} width={W} height={H} fill="url(#cv-hastkala-setu-dots)" opacity=".12" />
      {cells.map(({ x, y, fill }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={S} height={S} fill={fill} />
      ))}
      <g clipPath="url(#cv-hastkala-setu-clip)">
        <rect className="cover" x={X0} y={Y0} width={W} height={H} fill="#f2ebdd" />
      </g>
      <g stroke="#7a5a33" strokeOpacity=".45" strokeWidth="1.2">
        {Array.from({ length: COLS + 1 }, (_, c) => (
          <path key={c} d={`M${X0 + c * S} ${Y0 - 18} V${Y0 + H + 18}`} />
        ))}
      </g>
      <g className="shY">
        <g className="shX">
          <path d={`M${X0 - 4} ${Y0} q14 -9 28 0 q-14 9 -28 0Z`} fill="#7a5a33" />
        </g>
      </g>
      <g transform="translate(176 128)">
        <rect x="-18" y="-46" width="36" height="62" rx="18" fill={INK} />
        <path d="M-10 -30 h20 M-10 -20 h20 M-10 -10 h20" stroke="#f2ebdd" strokeOpacity=".35" strokeWidth="2" />
        <path d="M-30 0 a30 30 0 0 0 60 0 M0 30 v24 M-18 54 h36" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        {[42, 62, 82].map((r, i) => (
          <path
            key={r}
            className="arc"
            d={`M${r * 0.7} ${-r * 0.7} a${r} ${r} 0 0 1 0 ${r * 1.4}`}
            fill="none"
            stroke={A}
            strokeWidth="4"
            strokeLinecap="round"
            style={{ animationDelay: `${i * 0.3}s` }}
            transform="translate(0 -14)"
          />
        ))}
      </g>
    </Cover>
  )
}

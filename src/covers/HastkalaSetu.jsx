import { Cover, Shadow, mat, ACCENT, INK } from './Frame.jsx'

const ID = 'hastkala-setu'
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
    <Cover id={ID} accent="amber" title={['Hastkala', 'Setu']} sub="Craft, by voice" size={76} css={css}>
      <defs>
        <clipPath id="cv-hastkala-setu-clip">
          <rect x={X0} y={Y0} width={W} height={H} />
        </clipPath>
        <pattern id="hs-weave" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 1 h2 M2 3 h2" stroke="#000" strokeOpacity=".2" /><path d="M0 0 h2 M2 2 h2" stroke="#fff" strokeOpacity=".35" strokeWidth=".7" />
        </pattern>
        <pattern id="hs-mesh" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0 h4.5 M0 0 v4.5" stroke="#1a2024" strokeWidth="1.5" />
        </pattern>
        <linearGradient id="hs-fold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopOpacity=".2" /><stop offset=".12" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".18" /><stop offset=".85" stopOpacity="0" /><stop offset="1" stopOpacity=".24" />
        </linearGradient>
      </defs>
      {/* wooden loom */}
      <ellipse cx={X0 + W / 2 + 6} cy={Y0 + H + 30} rx="180" ry="14" fill={mat(ID, 'shadow')} />
      <rect x={X0} y={Y0} width={W} height={H} fill="#f7efdc" />
      <rect x={X0} y={Y0} width={W} height={H} fill="url(#cv-hastkala-setu-dots)" opacity=".12" />
      {cells.map(({ x, y, fill }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={S} height={S} fill={fill} />
      ))}
      <rect x={X0} y={Y0} width={W} height={H} fill="url(#hs-weave)" />
      <rect x={X0} y={Y0} width={W} height={H} fill="url(#hs-fold)" />
      <g clipPath="url(#cv-hastkala-setu-clip)">
        <rect className="cover" x={X0} y={Y0} width={W} height={H} fill="#f2ebdd" />
      </g>
      <g stroke="#7a5a33" strokeOpacity=".45" strokeWidth="1.2">
        {Array.from({ length: COLS + 1 }, (_, c) => (
          <path key={c} d={`M${X0 + c * S} ${Y0 - 18} V${Y0 + H + 18}`} />
        ))}
      </g>
      {[X0 - 24, X0 + W + 11].map((x) => (
        <g key={x}>
          <rect x={x} y={Y0 - 28} width="13" height={H + 58} rx="4" fill="#7a4f27" />
          <rect x={x + 1.5} y={Y0 - 27} width="4" height={H + 56} rx="2" fill="#d6a76c" opacity=".75" />
          <path d={`M${x + 8} ${Y0 - 20} v60 M${x + 10} ${Y0 + 60} v80`} stroke="#43270d" strokeOpacity=".5" />
        </g>
      ))}
      {[Y0 - 27, Y0 + H + 13].map((y) => (
        <g key={y}>
          <rect x={X0 - 32} y={y} width={W + 64} height="14" rx="7" fill={mat(ID, 'wood')} />
          <path d={`M${X0} ${y + 8} h110 M${X0 + 130} ${y + 10} h120`} stroke="#43270d" strokeOpacity=".45" />
        </g>
      ))}
      <g className="shY">
        <g className="shX">
          <path d={`M${X0 - 8} ${Y0 + 4} q22 -11 44 0 q-22 11 -44 0Z`} fill="#000" opacity=".3" />
          <path d={`M${X0 - 8} ${Y0} q22 -12 44 0 q-22 12 -44 0Z`} fill={mat(ID, 'wood')} />
          <rect x={X0 + 4} y={Y0 - 2.5} width="20" height="5" rx="2.5" fill={RED} />
        </g>
      </g>
      <g transform="translate(176 128)">
        <Shadow id={ID} x={3} y={60} rx={44} ry={9} />
        <path d="M-30 0 a30 30 0 0 0 60 0" fill="none" stroke="#2a3137" strokeWidth="6" strokeLinecap="round" />
        <path d="M-31 0 a30 30 0 0 0 12 23" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="-3.5" y="29" width="7" height="24" fill={mat(ID, 'metal')} />
        <path d="M-24 58 a24 9 0 0 1 48 0 z" fill={mat(ID, 'steel')} />
        <rect x="-19" y="-48" width="38" height="66" rx="19" fill={mat(ID, 'knob')} />
        <rect x="-19" y="-48" width="38" height="66" rx="19" fill="url(#hs-mesh)" />
        <rect x="-19.5" y="-12" width="39" height="6" fill={mat(ID, 'acc')} />
        <path d="M-12 -28 a13 13 0 0 1 9 -13" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="4" strokeLinecap="round" />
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

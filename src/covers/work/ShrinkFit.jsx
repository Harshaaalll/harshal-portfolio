import { Cover, Screen, Shadow, mat, tone, CREAM, INK } from '../Frame.jsx'
import { Desk, Screw } from './parts.jsx'

// A bench press squeezes a big block down to a third of its height. The small block is then set on a plain
// laptop, which starts running it. A dashed outline in the press shows how big it was.
// Base state is the finished picture: the press open and empty, the small block on the laptop, the screen busy.
const ID = 'work-shrink'
const c = `cv-${ID}`
const A = tone('amber', true)
const BX = 170 // middle of the block
const BASE = 330 // the bed of the press
const TALL = 120 // the block before pressing; it ends a third as tall
const TRAVEL = (TALL * 2) / 3 // so the plate comes down this far
const TO = '316px,-42px' // from the press to the laptop

const css = `
.${c} .ram{animation:wsh-ram 9s ease-in-out infinite}
@keyframes wsh-ram{0%,8%{transform:translateY(0)}34%,40%{transform:translateY(${TRAVEL}px)}48%,100%{transform:translateY(0)}}
.${c} .squash{transform-origin:${BX}px ${BASE}px;transform:scaleY(.3333);animation:wsh-squash 9s ease-in-out infinite}
@keyframes wsh-squash{0%,8%{transform:scaleY(1)}34%,94%{transform:scaleY(.3333)}95%,100%{transform:scaleY(1)}}
.${c} .move{transform:translate(${TO});animation:wsh-move 9s ease-in-out infinite}
@keyframes wsh-move{0%,48%{opacity:1;transform:translate(0,0)}58%{transform:translate(150px,-124px)}68%,91%{opacity:1;transform:translate(${TO})}94%{opacity:0;transform:translate(${TO})}95%{opacity:0;transform:translate(0,0)}100%{opacity:1;transform:translate(0,0)}}
.${c} .spin{transform-box:fill-box;transform-origin:center;animation:wsh-spin 9s ease-in-out infinite}
@keyframes wsh-spin{0%,8%{transform:scaleX(1)}12%{transform:scaleX(-1)}16%{transform:scaleX(1)}20%{transform:scaleX(-1)}24%{transform:scaleX(1)}28%{transform:scaleX(-1)}32%,40%{transform:scaleX(1)}43%{transform:scaleX(-1)}46%,100%{transform:scaleX(1)}}
${[0, 1, 2].map((i) => `.${c} .r${i}{animation:wsh-r${i} 9s ease-out infinite}
@keyframes wsh-r${i}{0%,${70 + i * 3}%{opacity:0}${72 + i * 3}%,92%{opacity:1}100%{opacity:0}}`).join('\n')}
.${c} .cur{animation:wsh-cur 1s steps(1) infinite}
@keyframes wsh-cur{0%{opacity:1}50%{opacity:0}}
`

export default function ShrinkFit() {
  const top = BASE - TALL
  return (
    <Cover id={ID} accent="amber" css={css}>
      <Desk id={ID} y={296} />

      {/* the press: screw, handle and pressure plate move together */}
      <Shadow id={ID} x={BX + 4} y={350} rx={150} ry={9} />
      <g className="ram">
        <rect x={BX - 6} y="26" width="12" height={top - 26 - 10} fill={mat(ID, 'metal')} />
        <path d={`M${BX} 30 V${top - 14}`} stroke="#000" strokeOpacity=".35" strokeWidth="12" strokeDasharray="1.5 4" />
        <g className="spin">
          <rect x={BX - 52} y="18" width="104" height="8" rx="4" fill={mat(ID, 'steel')} />
          <circle cx={BX - 52} cy="22" r="8.5" fill={mat(ID, 'knob')} />
          <circle cx={BX + 52} cy="22" r="8.5" fill={mat(ID, 'knob')} />
        </g>
        <circle cx={BX} cy="22" r="7" fill={mat(ID, 'dark')} />
        <rect x={BX - 20} y={top - 24} width="40" height="12" rx="3" fill={mat(ID, 'dark')} />
        <rect x={BX - 74} y={top - 14} width="148" height="14" rx="3" fill={mat(ID, 'dark')} />
        <rect x={BX - 74} y={top - 14} width="148" height="3" rx="1.5" fill="#fff" opacity=".3" />
      </g>
      {/* frame: two columns, the top beam, the bed */}
      {[BX - 96, BX + 84].map((x) => (
        <g key={x}>
          <rect x={x} y="112" width="12" height={BASE - 112} fill={mat(ID, 'metal')} />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={x} y={BASE - 20 - i * 20} width={i % 3 ? 5 : 8} height="1.6" fill="#fff" opacity=".55" />)}
        </g>
      ))}
      <rect x={BX - 110} y="110" width="220" height="26" rx="5" fill={mat(ID, 'dark')} />
      <rect x={BX - 110} y="110" width="220" height="3.5" rx="1.7" fill="#fff" opacity=".3" />
      <rect x={BX - 16} y="106" width="32" height="34" rx="4" fill={mat(ID, 'steel')} />
      <Screw id={ID} x={BX - 90} y={123} r={5} turn={20} />
      <Screw id={ID} x={BX + 90} y={123} r={5} turn={-35} />
      <rect x={BX - 116} y={BASE} width="232" height="16" rx="4" fill={mat(ID, 'dark')} />
      <rect x={BX - 116} y={BASE} width="232" height="3" rx="1.5" fill="#fff" opacity=".3" />
      <rect x={BX - 104} y={BASE + 16} width="26" height="6" rx="2" fill="#12110e" />
      <rect x={BX + 78} y={BASE + 16} width="26" height="6" rx="2" fill="#12110e" />
      {/* how big the block was */}
      <rect x={BX - 60} y={top} width="120" height={TALL} rx="4" fill="none" stroke={INK} strokeOpacity=".3" strokeWidth="2.4" strokeDasharray="8 7" />

      {/* laptop */}
      <Shadow id={ID} x={490} y={300} rx={156} ry={9} />
      <Screen id={ID} x={392} y={124} w={196} h={132} edge={7}>
        <circle cx="404" cy="136" r="3" fill="#4fc7ad" />
        <rect x="412" y="133.5" width="40" height="5" rx="2.5" fill={CREAM} opacity=".5" />
        {[[150, 128], [166, 150], [182, 96]].map(([y, w], i) => (
          <g key={y} className={`r${i}`}>
            <rect x="404" y={y} width="12" height="6" rx="3" fill={A} />
            <rect x="422" y={y} width={w} height="6" rx="3" fill={CREAM} opacity=".75" />
            {i === 2 ? <rect className="cur" x={422 + w + 5} y={y - 2} width="2.2" height="10" fill={CREAM} /> : null}
          </g>
        ))}
      </Screen>
      <path d="M366 268 h248 l16 24 h-280 z" fill={mat(ID, 'steel')} />
      <g stroke="#59646c" strokeWidth="4" strokeDasharray="9 3">
        <path d="M376 274 H604" />
        <path d="M372 281 H608" />
      </g>
      <rect x="350" y="290" width="280" height="7" rx="3.5" fill="#59646c" />
      <rect x="350" y="295" width="280" height="2" rx="1" fill="#000" opacity=".45" />

      {/* the block: three layers, strapped */}
      <g className="move">
        <g className="squash">
          <rect x={BX - 57} y={top + 3} width="120" height={TALL} rx="4" fill="#000" opacity=".25" />
          <rect x={BX - 60} y={top} width="120" height={TALL} rx="4" fill={mat(ID, 'acc')} />
          <rect x={BX - 60} y={top} width="120" height="5" rx="2.5" fill="#fff" opacity=".4" />
          <rect x={BX - 60} y={top} width="7" height={TALL} rx="3" fill="#fff" opacity=".18" />
          {[1, 2].map((i) => <rect key={i} x={BX - 60} y={top + (i * TALL) / 3 - 1.5} width="120" height="3" fill="#000" opacity=".3" />)}
          <rect x={BX - 42} y={top} width="14" height={TALL} fill="#3b2a12" opacity=".8" />
          <rect x={BX + 28} y={top} width="14" height={TALL} fill="#3b2a12" opacity=".8" />
          <rect x={BX - 60} y={BASE - 6} width="120" height="6" rx="3" fill="#000" opacity=".25" />
        </g>
      </g>
    </Cover>
  )
}

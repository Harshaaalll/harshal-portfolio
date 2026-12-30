import { Cover, Shadow, mat, tone, ACCENT, INK } from '../Frame.jsx'
import { Desk } from './parts.jsx'

// A thick loan agreement leans on the wall in a binder clip. Three clauses get highlighted and tabbed, while the
// alarm clock beside it uses only a thin slice of its dial.
// Base state is the finished picture: three clauses tabbed, the hand stopped early.
const ID = 'work-clause'
const c = `cv-${ID}`
const A = tone('teal', false)
const TABS = [ACCENT.teal, ACCENT.amber, ACCENT.rose]
const ROWS = [1, 5, 8] // lines that hold a clause
const STARTS = [0, 3, 7] // lines that start a numbered section
const WIDTHS = [1, 0.92, 0.6, 1, 0.97, 0.9, 0.5, 1, 0.94, 0.72]
const Y0 = 124
const GAP = 21
const CX = 474
const CY = 186

const css = `
.${c} .hl{transform-box:fill-box;transform-origin:left center}
${[4, 19, 34].map((at, i) => `.${c} .hl${i}{animation:wc-hl${i} 8s ease-out infinite}
@keyframes wc-hl${i}{0%,${at}%{transform:scaleX(0)}${at + 7}%,90%{transform:scaleX(1)}100%{transform:scaleX(0)}}
.${c} .tab${i}{animation:wc-tab${i} 8s ease-out infinite}
@keyframes wc-tab${i}{0%,${at + 5}%{transform:translateX(-44px)}${at + 10}%,90%{transform:translateX(0)}100%{transform:translateX(-44px)}}`).join('\n')}
.${c} .hand{transform-origin:${CX}px ${CY}px;transform:rotate(36deg);animation:wc-hand 8s ease-in-out infinite}
@keyframes wc-hand{0%,6%{transform:rotate(0)}45%,90%{transform:rotate(36deg)}100%{transform:rotate(0)}}
.${c} .slice{animation:wc-slice 8s ease-out infinite}
@keyframes wc-slice{0%,44%{opacity:0}52%,90%{opacity:1}100%{opacity:0}}
`

function Agreement() {
  return (
    <g transform="rotate(-2 186 350)">
      {/* sticky tabs slide out from behind the pages */}
      {ROWS.map((row, i) => (
        <g key={row} className={`tab${i}`}>
          <rect x="290" y={Y0 + row * GAP - 7} width="46" height="20" rx="3" fill={TABS[i]} />
          <rect x="290" y={Y0 + row * GAP - 7} width="46" height="5" rx="2.5" fill="#fff" opacity=".35" />
          <rect x="316" y={Y0 + row * GAP + 1} width="14" height="3.5" rx="1.7" fill="#fff" opacity=".7" />
        </g>
      ))}
      {/* a thick wad of pages: the edges of the ones behind show at the right and the bottom */}
      {[10, 8, 6, 4, 2].map((d) => (
        <rect key={d} x={74 + d} y={50 + d} width="222" height="294" rx="2" fill={d % 4 ? '#e4dbc7' : '#cbbfa6'} stroke="#a99d84" strokeWidth=".5" />
      ))}
      <rect x="74" y="50" width="222" height="294" rx="2" fill={mat(ID, 'paper')} stroke="#a99d84" strokeWidth=".8" />
      {/* title, then numbered sections */}
      <rect x="130" y="80" width="110" height="8" rx="4" fill={INK} opacity=".55" />
      <rect x="152" y="95" width="66" height="5" rx="2.5" fill={INK} opacity=".28" />
      {ROWS.map((row, i) => (
        <rect key={row} className={`hl hl${i}`} x="104" y={Y0 + row * GAP - 7} width="180" height="20" rx="3" fill={TABS[i]} opacity=".42" />
      ))}
      <g fill={INK}>
        {WIDTHS.map((w, i) => <rect key={i} x="110" y={Y0 + i * GAP} width={166 * w} height="6" rx="3" opacity=".36" />)}
        {STARTS.map((row) => <rect key={row} x="90" y={Y0 + row * GAP - 1} width="9" height="8" rx="2" opacity=".5" />)}
      </g>
      <path d="M296 322 L274 344 L277 325 Z" fill="#d6cbb4" stroke="#a99d84" strokeWidth=".6" />
      {/* binder clip: wire handles and the black spring */}
      <g fill="none" stroke={mat(ID, 'steel')} strokeWidth="3">
        <path d="M166 40 V22 a9 9 0 0 1 18 0 V40" />
        <path d="M190 40 V22 a9 9 0 0 1 18 0 V40" />
      </g>
      <path d="M146 36 h82 l8 28 h-98 z" fill={mat(ID, 'dark')} />
      <path d="M146 36 h82 l1.5 5 h-85 z" fill="#fff" opacity=".28" />
      <rect x="138" y="60" width="98" height="5" rx="2" fill="#000" opacity=".3" />
    </g>
  )
}

function Clock() {
  return (
    <g>
      <Shadow id={ID} x={CX} y={310} rx={104} ry={9} />
      {/* legs, bells and the hammer between them */}
      <path d={`M${CX - 52} ${CY + 74} l-18 46 M${CX + 52} ${CY + 74} l18 46`} stroke={mat(ID, 'metal')} strokeWidth="9" strokeLinecap="round" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${CX + s * 54} ${CY - 84}) rotate(${s * 32})`}>
          <rect x="-3" y="2" width="6" height="16" fill={mat(ID, 'metal')} />
          <path d="M-30 6 a30 26 0 0 1 60 0 z" fill={mat(ID, 'steel')} />
          <path d="M-22 0 a24 20 0 0 1 18 -15" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <rect x={CX - 3} y={CY - 124} width="6" height="34" rx="3" fill={mat(ID, 'metal')} />
      <circle cx={CX} cy={CY - 126} r="7" fill={mat(ID, 'knob')} />
      {/* case, dial and glass */}
      <circle cx={CX} cy={CY} r="96" fill={mat(ID, 'steel')} />
      <circle cx={CX} cy={CY} r="96" fill="none" stroke="#000" strokeOpacity=".25" />
      <circle cx={CX} cy={CY} r="86" fill="#3d454b" />
      <circle cx={CX} cy={CY} r="82" fill={mat(ID, 'paper')} />
      {Array.from({ length: 60 }, (_, i) => (
        <rect key={i} x={CX - (i % 5 ? 0.6 : 2.2)} y={CY - 76} width={i % 5 ? 1.2 : 4.4} height={i % 15 ? (i % 5 ? 5 : 10) : 16} rx={i % 5 ? 0.6 : 2.2} fill={INK} opacity={i % 5 ? 0.35 : 0.6} transform={`rotate(${i * 6} ${CX} ${CY})`} />
      ))}
      <path className="slice" d={`M${CX} ${CY} V${CY - 60} A60 60 0 0 1 ${CX + 35.3} ${CY - 48.5} Z`} fill={A} fillOpacity=".55" />
      <rect x={CX - 3.5} y={CY - 40} width="7" height="48" rx="3.5" fill={INK} transform={`rotate(-60 ${CX} ${CY})`} />
      <g className="hand">
        <rect x={CX - 2.5} y={CY - 66} width="5" height="78" rx="2.5" fill={INK} />
      </g>
      <circle cx={CX} cy={CY} r="7" fill={mat(ID, 'knob')} />
      <path d={`M${CX - 60} ${CY - 44} a76 76 0 0 1 46 -30`} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${CX + 58} ${CY + 38} a70 70 0 0 1 -22 26`} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

// A highlighter left on the desk.
function Highlighter() {
  return (
    <g transform="rotate(4 180 374)">
      <ellipse cx="184" cy="384" rx="78" ry="4" fill="#000" opacity=".2" />
      <path d="M106 370 l12 -3 v14 l-12 -3 z" fill={A} />
      <rect x="118" y="365" width="20" height="18" rx="2" fill="#2b2823" />
      <rect x="138" y="363" width="96" height="22" rx="5" fill={mat(ID, 'acc')} />
      <rect x="138" y="364" width="96" height="5" rx="2.5" fill="#fff" opacity=".4" />
      <rect x="234" y="365" width="22" height="18" rx="5" fill="#2b2823" />
      <rect x="160" y="371" width="44" height="7" rx="3.5" fill="#fff" opacity=".55" />
    </g>
  )
}

export default function ClauseClock() {
  return (
    <Cover id={ID} accent="teal" css={css}>
      <Desk id={ID} y={304} />
      <Shadow id={ID} x={196} y={350} rx={150} ry={9} />
      <Agreement />
      <Highlighter />
      <Clock />
    </Cover>
  )
}

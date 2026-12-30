import { Cover, Shadow, mat, tone } from '../Frame.jsx'
import { Brass, Screw } from './parts.jsx'

// A knife switch on a workshop board, thrown from the old lamp to the new one. There is a small spark as the blade
// lands, the new lamp flickers on, and the old one stays faintly lit: it is the backup.
// Base state is the finished picture: the new lamp on, the old one dim.
const ID = 'work-switch'
const c = `cv-${ID}`
const A = tone('violet', true)
const WARM = '#f2b860'
const PX = 320 // the blade's hinge
const PY = 316
const REACH = 79.2 // each jaw sits this far out and up from the hinge
const GLOBE = 'M0 -46 C26 -46 46 -26 46 -2 C46 20 30 30 22 50 V60 H-22 V50 C-30 30 -46 20 -46 -2 C-46 -26 -26 -46 0 -46 Z'
const COIL = 'M-16 -8 l4 -9 l4 9 l4 -9 l4 9 l4 -9 l4 9 l4 -9 l4 9'

const css = `
.${c} .blade{transform-origin:${PX}px ${PY}px;transform:rotate(45deg);animation:wsw-blade 8s ease-in-out infinite}
@keyframes wsw-blade{0%,16%{transform:rotate(-45deg)}25%{transform:rotate(48deg)}28%,91%{transform:rotate(45deg)}99%,100%{transform:rotate(-45deg)}}
.${c} .new{animation:wsw-new 8s linear infinite}
@keyframes wsw-new{0%,25.5%{opacity:0}26.5%{opacity:1}28%{opacity:.35}30%,91%{opacity:1}95%,100%{opacity:0}}
.${c} .old{opacity:.45;animation:wsw-old 8s ease-out infinite}
@keyframes wsw-old{0%,17%{opacity:1}22%,98.5%{opacity:.45}99.5%,100%{opacity:1}}
.${c} .spark{opacity:0;animation:wsw-spark 8s linear infinite}
@keyframes wsw-spark{0%,24.5%{opacity:0;transform:scale(.4)}25.5%{opacity:1;transform:scale(1.1)}27.5%,100%{opacity:0;transform:scale(.6)}}
`

// A clear bulb in a porcelain holder. `k` is "old" or "new": it picks the light's colour and which group fades.
function Lamp({ x, k }) {
  return (
    <g transform={`translate(${x} 112)`}>
      <circle className={k} r="118" fill={`url(#${c}-${k}Halo)`} />
      {/* brass cap with its thread */}
      <rect x="-20" y="58" width="40" height="30" rx="3" fill={mat(ID, 'brass')} />
      <path d="M-20 66 H20 M-20 73 H20 M-20 80 H20" stroke="#000" strokeOpacity=".32" strokeWidth="2" />
      {/* the glass, dark when off */}
      <path d={GLOBE} fill="#141b20" opacity=".72" />
      <path className={k} d={GLOBE} fill={`url(#${c}-${k}Glass)`} />
      {/* glass stem, two support wires, the filament */}
      <path d="M0 58 V16" stroke="#cfd8dd" strokeOpacity=".3" strokeWidth="6" strokeLinecap="round" />
      <path d="M-2 16 L-16 -8 M2 16 L16 -8" stroke="#c9cfd3" strokeOpacity=".65" strokeWidth="1.2" />
      <path d={COIL} fill="none" stroke="#8a7458" strokeWidth="2" strokeLinejoin="round" />
      <g className={k} fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={COIL} stroke={k === 'new' ? A : WARM} strokeOpacity=".6" strokeWidth="8" />
        <path d={COIL} stroke="#fffbea" strokeWidth="2.6" />
      </g>
      <path d={GLOBE} fill="none" stroke="#9aa7b0" strokeOpacity=".8" strokeWidth="1.4" />
      <path d="M-34 -12 a37 37 0 0 1 22 -24" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M33 10 a36 36 0 0 1 -9 16" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" />
      {/* porcelain holder */}
      <path d="M-27 82 H27 L33 112 H-33 Z" fill={`url(#${c}-china)`} />
      <path d="M-27 82 H27" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
      <rect x="-40" y="110" width="80" height="12" rx="4" fill={`url(#${c}-china)`} />
      <rect x="-40" y="118" width="80" height="4" rx="2" fill="#000" opacity=".25" />
      <Screw id={ID} x={-31} y={116} r={3} turn={20} />
      <Screw id={ID} x={31} y={116} r={3} turn={-50} />
    </g>
  )
}

// One pair of spring jaws on its brass foot, turned to face the hinge. The blade slides in between the two leaves.
function Jaw({ side }) {
  return (
    <g transform={`translate(${PX + side * REACH} ${PY - REACH}) rotate(${side * 45})`}>
      <rect x="-15" y="-26" width="30" height="52" rx="5" fill="#000" opacity=".35" transform="translate(2 3)" />
      <rect x="-15" y="-26" width="30" height="52" rx="5" fill="#8a6a1f" />
      <rect x="-12" y="-23" width="5.5" height="46" rx="2" fill={mat(ID, 'brass')} />
      <rect x="6.5" y="-23" width="5.5" height="46" rx="2" fill={mat(ID, 'brass')} />
      <rect x="-6.5" y="-23" width="13" height="46" fill="#000" opacity=".5" />
      <circle cx="0" cy="-33" r="5.5" fill={mat(ID, 'knob')} />
    </g>
  )
}

export default function ModelSwitch() {
  return (
    <Cover id={ID} accent="violet" dark css={css}>
      <defs>
        {[['new', A], ['old', WARM]].map(([k, colour]) => (
          <radialGradient key={k} id={`${c}-${k}Halo`}>
            <stop offset="0" stopColor={colour} stopOpacity=".55" />
            <stop offset=".45" stopColor={colour} stopOpacity=".17" />
            <stop offset="1" stopColor={colour} stopOpacity="0" />
          </radialGradient>
        ))}
        {[['new', A], ['old', WARM]].map(([k, colour]) => (
          <radialGradient key={k} id={`${c}-${k}Glass`} cx="50%" cy="42%" r="60%">
            <stop offset="0" stopColor="#fff" stopOpacity=".95" />
            <stop offset=".4" stopColor={colour} stopOpacity=".85" />
            <stop offset="1" stopColor={colour} stopOpacity=".3" />
          </radialGradient>
        ))}
        <linearGradient id={`${c}-china`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a9a394" />
          <stop offset=".3" stopColor="#fbf8f0" />
          <stop offset="1" stopColor="#8f8878" />
        </linearGradient>
        <linearGradient id={`${c}-board`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d2e22" />
          <stop offset="1" stopColor="#1e1610" />
        </linearGradient>
        <linearGradient id={`${c}-slate`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6a757d" />
          <stop offset="1" stopColor="#2e363c" />
        </linearGradient>
        <radialGradient id={`${c}-flash`}>
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".3" stopColor="#ffe9a3" stopOpacity=".7" />
          <stop offset="1" stopColor="#ffd166" stopOpacity="0" />
        </radialGradient>
        <Brass id={ID} />
      </defs>

      {/* stained wooden backboard */}
      <rect x="40" y="30" width="568" height="352" rx="12" fill="#000" opacity=".35" />
      <rect x="34" y="24" width="572" height="352" rx="12" fill={`url(#${c}-board)`} />
      <rect x="34.5" y="24.5" width="571" height="351" rx="11.5" fill="none" stroke="#fff" strokeOpacity=".12" />
      <g fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="1.2">
        <path d="M34 92 C 200 84, 420 100, 606 90" />
        <path d="M34 176 C 180 186, 440 168, 606 180" />
        <path d="M34 262 C 220 254, 400 272, 606 260" />
        <path d="M34 330 C 160 338, 460 322, 606 334" />
      </g>
      {[[52, 42], [588, 42], [52, 358], [588, 358]].map(([x, y], i) => <Screw key={i} id={ID} x={x} y={y} r={5} turn={i * 40 + 15} />)}

      {/* cloth-covered wires, held by staples */}
      {['M150 232 C 176 262, 200 258, 232 246', 'M490 232 C 464 262, 440 258, 408 246', `M${PX} ${PY + 18} V376`].map((d) => (
        <g key={d} fill="none" strokeLinecap="round">
          <path d={d} stroke="#000" strokeOpacity=".4" strokeWidth="8" transform="translate(1 3)" />
          <path d={d} stroke="#b59c6e" strokeWidth="6" />
          <path d={d} stroke="#5d4a2a" strokeOpacity=".7" strokeWidth="6" strokeDasharray="1.5 4" strokeLinecap="butt" />
        </g>
      ))}
      <path d="M186 244 v14 M454 244 v14" stroke={mat(ID, 'steel')} strokeWidth="3" strokeLinecap="round" transform="translate(0 -1)" />

      <Lamp x={128} k="old" />
      <Lamp x={512} k="new" />

      {/* slate base of the switch */}
      <Shadow id={ID} x={PX} y={352} rx={150} ry={10} />
      <rect x="198" y="198" width="244" height="150" rx="9" fill={`url(#${c}-slate)`} />
      <rect x="198.5" y="198.5" width="243" height="149" rx="8.5" fill="none" stroke="#fff" strokeOpacity=".25" />
      <rect x="198" y="338" width="244" height="10" rx="5" fill="#000" opacity=".3" />
      {[[212, 212], [428, 212], [212, 334], [428, 334]].map(([x, y], i) => <Screw key={i} id={ID} x={x} y={y} r={4.5} turn={i * 55} />)}
      <Jaw side={-1} />
      <Jaw side={1} />
      {/* hinge post */}
      <rect x={PX - 17} y={PY - 13} width="34" height="34" rx="5" fill="#8a6a1f" />
      <rect x={PX - 14} y={PY - 10} width="28" height="28" rx="4" fill={mat(ID, 'brass')} />
      <g className="blade">
        <rect x={PX - 4} y={PY - 126} width="12" height="130" rx="2" fill="#000" opacity=".35" />
        <rect x={PX - 6} y={PY - 128} width="12" height="132" rx="2" fill={mat(ID, 'brass')} />
        <rect x={PX - 9} y={PY - 137} width="18" height="11" rx="2" fill={mat(ID, 'steel')} />
        <rect x={PX - 13} y={PY - 182} width="26" height="48" rx="11" fill={mat(ID, 'dark')} stroke="#6b665b" strokeWidth="1.2" />
        <path d={`M${PX - 13} ${PY - 166} h26 M${PX - 13} ${PY - 158} h26 M${PX - 13} ${PY - 150} h26`} stroke="#000" strokeOpacity=".5" strokeWidth="1.5" />
        <rect x={PX - 8} y={PY - 177} width="5" height="36" rx="2.5" fill="#fff" opacity=".28" />
      </g>
      <circle cx={PX} cy={PY} r="8" fill={mat(ID, 'knob')} />
      <circle cx={PX} cy={PY} r="2.6" fill="#000" opacity=".5" />
      {/* the spark where the blade lands */}
      <g transform={`translate(${PX + REACH} ${PY - REACH})`}>
        <g className="a spark">
          <circle r="22" fill={`url(#${c}-flash)`} />
          <path d="M-3 -9 L-9 -24 M6 -8 L17 -19 M9 2 L25 4 M-8 3 L-21 11" stroke="#fff3c4" strokeWidth="1.6" strokeLinecap="round" />
          <circle r="3.5" fill="#fff" />
        </g>
      </g>
    </Cover>
  )
}

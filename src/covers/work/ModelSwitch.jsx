import { Cover, Shadow, mat, tone } from '../Frame.jsx'

// A brass knife switch thrown from the old lamp to the new one. The old lamp stays faintly lit: it is the backup.
// Base state is the finished picture: the new lamp on, the old one dim.
const ID = 'work-switch'
const A = tone('violet', true)
const WARM = '#eab565'
const PX = 320 // pivot
const PY = 304

const css = `
.cv-work-switch .blade{transform-origin:${PX}px ${PY}px;transform:rotate(50deg);animation:wsw-blade 8s ease-in-out infinite}
@keyframes wsw-blade{0%,18%{transform:rotate(-50deg)}27%{transform:rotate(54deg)}30%,88%{transform:rotate(50deg)}98%,100%{transform:rotate(-50deg)}}
.cv-work-switch .new{animation:wsw-new 8s ease-out infinite}
@keyframes wsw-new{0%,26%{opacity:0}30%,88%{opacity:1}93%,100%{opacity:0}}
.cv-work-switch .old{opacity:.62;animation:wsw-old 8s ease-out infinite}
@keyframes wsw-old{0%,24%{opacity:1}32%,90%{opacity:.62}97%,100%{opacity:1}}
`

function Lamp({ x, lit, glow }) {
  const y = 132
  return (
    <g>
      <rect x={x - 17} y={y + 36} width="34" height="34" rx="4" fill={mat(ID, 'steel')} />
      {[46, 54, 62].map((d) => <rect key={d} x={x - 17} y={y + d} width="34" height="2.5" fill="#000" opacity=".3" />)}
      <circle className={lit} cx={x} cy={y} r="84" fill={`url(#cv-${ID}-${glow}Halo)`} />
      <circle cx={x} cy={y} r="42" fill="#232b31" stroke="#6c7780" strokeWidth="2" />
      <circle className={lit} cx={x} cy={y} r="42" fill={`url(#cv-${ID}-${glow}Bulb)`} />
      <path d={`M${x - 14} ${y + 30} l6 -28 l8 14 l8 -14 l6 28`} fill="none" stroke="#fdf6e3" strokeOpacity=".8" strokeWidth="2.5" strokeLinejoin="round" />
      <path d={`M${x - 26} ${y - 16} a30 30 0 0 1 22 -17`} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" />
    </g>
  )
}

const Clip = ({ x }) => (
  <>
    <rect x={x - 15} y="222" width="30" height="34" rx="4" fill={mat(ID, 'steel')} />
    <rect x={x - 4} y="222" width="8" height="24" fill="#000" opacity=".45" />
  </>
)

export default function ModelSwitch() {
  return (
    <Cover id={ID} accent="violet" dark css={css}>
      <defs>
        {[['new', A], ['old', WARM]].map(([k, c]) => (
          <radialGradient key={k} id={`cv-${ID}-${k}Halo`}>
            <stop offset="0" stopColor={c} stopOpacity=".5" /><stop offset=".5" stopColor={c} stopOpacity=".16" /><stop offset="1" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
        {[['new', A], ['old', WARM]].map(([k, c]) => (
          <radialGradient key={k} id={`cv-${ID}-${k}Bulb`} cx="42%" cy="38%" r="70%">
            <stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor={c} /><stop offset="1" stopColor={c} stopOpacity=".75" />
          </radialGradient>
        ))}
        <linearGradient id={`cv-${ID}-brass`}>
          <stop offset="0" stopColor="#7f5a14" /><stop offset=".35" stopColor="#f7d98a" /><stop offset=".6" stopColor="#c9962b" /><stop offset="1" stopColor="#6b4a10" />
        </linearGradient>
      </defs>
      {/* wires */}
      <g fill="none" stroke="#8d989f" strokeWidth="5" strokeLinecap="round">
        <path d="M243 240 C 190 240, 124 262, 124 204" />
        <path d="M397 240 C 450 240, 516 262, 516 204" />
        <path d={`M${PX} ${PY + 12} v54`} />
      </g>
      <Lamp x={124} lit="old" glow="old" />
      <Lamp x={516} lit="new" glow="new" />
      {/* slate base */}
      <Shadow id={ID} x={PX} y={350} rx={150} ry={12} />
      <rect x="186" y="204" width="268" height="140" rx="10" fill={mat(ID, 'stone')} />
      <rect x="186" y="204" width="268" height="5" rx="2.5" fill="#fff" opacity=".5" />
      {[200, 440].map((x) => [218, 330].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" fill={mat(ID, 'knob')} />))}
      <Clip x={243} />
      <Clip x={397} />
      <g className="blade">
        <rect x={PX - 8} y={PY - 122} width="16" height="124" rx="3" fill={`url(#cv-${ID}-brass)`} />
        <rect x={PX - 17} y={PY - 168} width="34" height="56" rx="13" fill={mat(ID, 'dark')} stroke="#6b665b" strokeWidth="1.2" />
        <rect x={PX - 11} y={PY - 162} width="7" height="38" rx="3.5" fill="#fff" opacity=".3" />
      </g>
      <rect x={PX - 22} y={PY - 14} width="44" height="30" rx="5" fill={mat(ID, 'steel')} />
      <circle cx={PX} cy={PY} r="9" fill={mat(ID, 'knob')} />
    </Cover>
  )
}

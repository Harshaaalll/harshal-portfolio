import { Cover, Shadow, mat, ACCENT_LIGHT, CREAM } from '../Frame.jsx'
import { Screw } from './parts.jsx'

// Five phones on a wall shelf, one borrower type on each. They ring in turn, buzz, get answered and go quiet:
// calls that need no real phone. Base state is the finished picture: five phones lit, each with a caller waiting.
const ID = 'work-sim'
const c = `cv-${ID}`
const TONES = [ACCENT_LIGHT.blue, ACCENT_LIGHT.amber, ACCENT_LIGHT.rose, ACCENT_LIGHT.teal, ACCENT_LIGHT.violet]
const TOP = 108
const SCALE = 1.08
const LOOP = 7.5 // seconds for one phone's turn to come round again
const GREEN = '#2fb37f'

const css = `
.${c} .vib{transform-box:fill-box;transform-origin:center bottom;animation:ws-vib ${LOOP}s linear infinite}
@keyframes ws-vib{0%,4%{transform:rotate(0)}5%{transform:rotate(-2.2deg)}6.5%{transform:rotate(2.2deg)}8%{transform:rotate(-2.2deg)}9.5%{transform:rotate(2.2deg)}11%{transform:rotate(-2deg)}12.5%{transform:rotate(2deg)}14%{transform:rotate(-1.4deg)}15.5%,100%{transform:rotate(0)}}
.${c} .dim{opacity:0;animation:ws-dim ${LOOP}s ease-in-out infinite}
@keyframes ws-dim{0%{opacity:.84}3%,46%{opacity:0}52%,100%{opacity:.84}}
.${c} .ring{opacity:0;animation:ws-ring ${LOOP}s ease-out infinite}
@keyframes ws-ring{0%,3%{opacity:0}5%,15%{opacity:1}18%,100%{opacity:0}}
.${c} .on{opacity:0;animation:ws-on ${LOOP}s ease-out infinite}
@keyframes ws-on{0%,17.9%{opacity:0}18%,47%{opacity:1}47.1%,100%{opacity:0}}
`

// One phone, 84 by 164, with its top left corner at 0,0. `i` picks the caller's colour.
function Phone({ i }) {
  const fill = TONES[i]
  // Each phone starts its turn 1.5 seconds after the one before. A negative delay keeps them in step for ever.
  const turn = { animationDelay: `${(i - 5) * (LOOP / 5)}s` }
  return (
    <g>
      <g className="ring" style={turn} fill="none" stroke={mat(ID, 'acc')} strokeOpacity=".75" strokeWidth="3.5" strokeLinecap="round">
        <path d="M24 -14 a26 26 0 0 1 36 0" />
        <path d="M11 -27 a44 44 0 0 1 62 0" />
      </g>
      <g className="vib" style={turn}>
        {/* body: metal frame, side buttons, glass */}
        <rect x="84" y="40" width="2.6" height="24" rx="1.2" fill="#59646c" />
        <rect x="-2.6" y="34" width="2.6" height="13" rx="1.2" fill="#59646c" />
        <rect x="-2.6" y="52" width="2.6" height="13" rx="1.2" fill="#59646c" />
        <rect width="84" height="164" rx="15" fill={mat(ID, 'bezel')} />
        <rect x=".6" y=".6" width="82.8" height="162.8" rx="14.4" fill="none" stroke="#fff" strokeOpacity=".3" />
        <rect x="4" y="4" width="76" height="156" rx="11.5" fill={mat(ID, 'glass')} />
        <rect x="4" y="4" width="76" height="156" rx="11.5" fill={`url(#${c}-wall${i})`} />
        {/* status bar and camera */}
        <rect x="11" y="10" width="13" height="3" rx="1.5" fill={CREAM} opacity=".7" />
        <rect x="60" y="9" width="12" height="5.5" rx="1.6" fill="none" stroke={CREAM} strokeOpacity=".7" />
        <rect x="61.2" y="10.2" width="7" height="3.1" rx=".8" fill={CREAM} opacity=".7" />
        <circle cx="42" cy="12" r="3.2" fill="#05080a" />
        <circle cx="41.2" cy="11.2" r=".9" fill="#5b7386" />
        {/* the caller */}
        <circle cx="42" cy="58" r="21" fill={fill} />
        <circle cx="42" cy="58" r="21" fill={mat(ID, 'gloss')} opacity=".35" />
        <circle cx="42" cy="51" r="7.5" fill="#12181c" opacity=".62" />
        <path d="M27.5 72 a14.5 12.5 0 0 1 29 0 a21 21 0 0 1 -29 0 z" fill="#12181c" opacity=".62" />
        <rect x="20" y="89" width="44" height="6" rx="3" fill={CREAM} opacity=".92" />
        <rect x="28" y="101" width="28" height="4" rx="2" fill={CREAM} opacity=".45" />
        {/* decline and answer */}
        <circle cx="22" cy="134" r="11.5" fill="#d9534f" />
        <path d="M16.5 136 q5.5 -6.5 11 0" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="62" cy="134" r="11.5" fill={GREEN} />
        <path d="M56.5 136 q5.5 -6.5 11 0" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" transform="rotate(-42 62 134)" />
        <circle className="ring" style={turn} cx="62" cy="134" r="15.5" fill="none" stroke={GREEN} strokeWidth="1.6" />
        {/* answered: one green bar with the voice moving in it */}
        <g className="on" style={turn}>
          <rect x="9" y="121" width="66" height="26" rx="13" fill={GREEN} />
          <g fill="#fff">
            {[5, 11, 16, 9, 14, 7, 12].map((h, k) => <rect key={k} x={22 + k * 6} y={134 - h / 2} width="3" height={h} rx="1.5" />)}
          </g>
        </g>
        <rect x="30" y="152" width="24" height="3" rx="1.5" fill={CREAM} opacity=".5" />
        <rect className="dim" style={turn} x="4" y="4" width="76" height="156" rx="11.5" fill="#05080a" />
        <path d="M52 4 H72 L44 160 H24 Z" fill="#fff" opacity=".05" />
      </g>
    </g>
  )
}

export default function SimPhones() {
  const shelf = TOP + 164 * SCALE + 10
  return (
    <Cover id={ID} accent="blue" css={css}>
      <defs>
        {TONES.map((t, i) => (
          <linearGradient key={t} id={`${c}-wall${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={t} stopOpacity=".5" />
            <stop offset="1" stopColor={t} stopOpacity=".08" />
          </linearGradient>
        ))}
        <linearGradient id={`${c}-plank`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c99a60" />
          <stop offset="1" stopColor="#8a5c2e" />
        </linearGradient>
      </defs>
      {/* shelf: brackets, shadow on the wall, plank */}
      <rect x="14" y={shelf + 20} width="612" height="16" fill="#000" opacity=".1" />
      {[[96, 1], [544, -1]].map(([x, way]) => (
        <g key={x}>
          <path d={`M${x - 5} ${shelf + 18} h10 v58 q0 8 -5 8 q-5 0 -5 -8 z`} fill={mat(ID, 'steel')} />
          <path d={`M${x} ${shelf + 70} l${way * 34} -52`} stroke={mat(ID, 'metal')} strokeWidth="6" strokeLinecap="round" />
          <Screw id={ID} x={x} y={shelf + 34} r={3.4} turn={40} />
          <Screw id={ID} x={x} y={shelf + 62} r={3.4} turn={-20} />
        </g>
      ))}
      <path d={`M22 ${shelf} H618 L626 ${shelf + 6} H14 Z`} fill="#e0b987" />
      <rect x="14" y={shelf + 6} width="612" height="16" rx="2" fill={`url(#${c}-plank)`} />
      <g fill="none" stroke="#5b3a1a" strokeOpacity=".3">
        <path d={`M14 ${shelf + 11} C 180 ${shelf + 8}, 300 ${shelf + 15}, 626 ${shelf + 10}`} />
        <path d={`M14 ${shelf + 17} C 220 ${shelf + 20}, 420 ${shelf + 14}, 626 ${shelf + 18}`} />
      </g>
      <rect x="14" y={shelf + 6} width="612" height="1.6" fill="#fff" opacity=".45" />
      {TONES.map((t, i) => {
        const x = 30 + i * 122.4
        return (
          <g key={t}>
            <Shadow id={ID} x={x + 48} y={shelf + 1} rx={52} ry={5} />
            {/* dock */}
            <rect x={x + 12} y={shelf - 14} width="66" height="15" rx="6" fill={mat(ID, 'dark')} />
            <rect x={x + 12} y={shelf - 14} width="66" height="2.5" rx="1.2" fill="#fff" opacity=".25" />
            <g transform={`translate(${x} ${TOP}) scale(${SCALE})`}>
              <Phone i={i} />
            </g>
            <rect x={x + 8} y={shelf - 8} width="74" height="9" rx="4.5" fill={mat(ID, 'dark')} />
            <rect x={x + 8} y={shelf - 8} width="74" height="2" rx="1" fill="#fff" opacity=".3" />
          </g>
        )
      })}
    </Cover>
  )
}

import { Cover, Shadow, mat, tone, ACCENT_LIGHT, CREAM, INK } from '../Frame.jsx'
import { Brass, Desk } from './parts.jsx'

// A file box of client documents beside a laptop. A question is typed, one folder lifts out with the passage
// marked, the chat shows it is thinking, and the answer follows. Then a follow-up does the same with another folder.
// Base state is the finished picture: two questions answered, every folder back in the box.
const ID = 'work-pdfchat'
const c = `cv-${ID}`
const A = tone('blue', true)
const TABS = [ACCENT_LIGHT.amber, ACCENT_LIGHT.teal, ACCENT_LIGHT.rose, ACCENT_LIGHT.violet, ACCENT_LIGHT.blue]
// [class, x, y, width, height, a question?]
const TALK = [['q0', 458, 108, 106, 24, 1], ['a0', 376, 138, 150, 36, 0], ['q1', 484, 180, 80, 24, 1], ['a1', 376, 210, 128, 30, 0]]
const STARTS = [9, 24, 48, 63] // when each bubble appears, in % of the loop

const css = `
.${c} .d1{animation:wpc-d1 9s ease-in-out infinite}
@keyframes wpc-d1{0%,11%{transform:translateY(0)}18%,27%{transform:translateY(-52px)}34%,100%{transform:translateY(0)}}
.${c} .d3{animation:wpc-d3 9s ease-in-out infinite}
@keyframes wpc-d3{0%,50%{transform:translateY(0)}57%,66%{transform:translateY(-52px)}73%,100%{transform:translateY(0)}}
${STARTS.map((at, i) => `.${c} .${TALK[i][0]}{animation:wpc-${i} 9s ease-out infinite}
@keyframes wpc-${i}{0%,${at}%{opacity:0;transform:translateY(8px)}${at + 4}%,92%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(0)}}`).join('\n')}
${[[13, 24], [52, 63]].map(([from, to], i) => `.${c} .t${i}{opacity:0;animation:wpc-t${i} 9s linear infinite}
@keyframes wpc-t${i}{0%,${from}%{opacity:0}${from + 2}%,${to - 1}%{opacity:1}${to}%,100%{opacity:0}}`).join('\n')}
.${c} .cur{animation:wpc-cur 1s steps(1) infinite}
@keyframes wpc-cur{0%{opacity:1}50%{opacity:0}}
`

// A manila folder standing in the box, with a coloured tab and a sheet showing above it. The marked passage on
// its front is hidden by the box until the folder is lifted.
function Folder({ i }) {
  const x = 74 + i * 43
  return (
    <g className={i === 1 ? 'd1' : i === 3 ? 'd3' : undefined}>
      <rect x={x + 4} y="112" width="32" height="150" rx="1.5" fill={mat(ID, 'paper')} stroke="#8f8878" strokeWidth=".8" />
      <rect x={x + 9} y="119" width="18" height="2.5" rx="1.2" fill={INK} opacity=".3" />
      <rect x={x + (i % 2 ? 20 : 2)} y="110" width="20" height="16" rx="3" fill={TABS[i]} />
      <rect x={x + (i % 2 ? 24 : 6)} y="114" width="12" height="3" rx="1.5" fill="#fff" opacity=".7" />
      <rect x={x} y="124" width="40" height="182" rx="2.5" fill={`url(#${c}-manila)`} stroke="#8a6f3c" strokeWidth=".8" />
      <rect x={x} y="124" width="40" height="3" rx="1.5" fill="#fff" opacity=".5" />
      <rect x={x + 5} y="224" width="30" height="34" rx="1.5" fill={mat(ID, 'paper')} />
      <rect x={x + 8} y="229" width="24" height="3" rx="1.5" fill={INK} opacity=".35" />
      <rect x={x + 7} y="235.5" width="26" height="6" rx="1.5" fill={TABS[i]} opacity=".7" />
      <rect x={x + 8} y="237" width="22" height="3" rx="1.5" fill={INK} opacity=".45" />
      <rect x={x + 8} y="245" width="16" height="3" rx="1.5" fill={INK} opacity=".35" />
    </g>
  )
}

export default function PdfChat() {
  return (
    <Cover id={ID} accent="blue" dark css={css}>
      <defs>
        <linearGradient id={`${c}-manila`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e9d3a0" />
          <stop offset="1" stopColor="#c9a966" />
        </linearGradient>
        <Brass id={ID} />
      </defs>
      <Desk id={ID} y={300} dark />

      {/* file box: dark inside, folders, then the front panel with a hand hole and a label holder */}
      <Shadow id={ID} x={184} y={330} rx={154} ry={10} />
      <rect x="56" y="170" width="250" height="156" rx="6" fill="#241d15" />
      {TABS.map((_, i) => <Folder key={i} i={i} />)}
      <rect x="56" y="212" width="250" height="114" rx="6" fill={mat(ID, 'wood')} />
      <rect x="56" y="212" width="250" height="4" rx="2" fill="#fff" opacity=".35" />
      <g fill="none" stroke="#5b3a1a" strokeOpacity=".3">
        <path d="M56 246 C 120 240, 220 252, 306 244" />
        <path d="M56 296 C 140 302, 230 290, 306 298" />
      </g>
      <rect x="152" y="228" width="58" height="18" rx="9" fill="#17110b" />
      <rect x="152" y="243" width="58" height="2" rx="1" fill="#fff" opacity=".25" />
      <rect x="146" y="266" width="70" height="30" rx="3" fill={mat(ID, 'brass')} />
      <rect x="151" y="271" width="60" height="20" rx="1.5" fill={mat(ID, 'paper')} />
      <rect x="158" y="278" width="40" height="5" rx="2.5" fill={INK} opacity=".4" />
      <rect x="56" y="318" width="250" height="8" rx="4" fill="#000" opacity=".3" />

      {/* laptop: lid, chat window, keyboard deck */}
      <Shadow id={ID} x={470} y={316} rx={158} ry={10} />
      <rect x="352" y="72" width="236" height="204" rx="11" fill={mat(ID, 'bezel')} />
      <rect x="352.5" y="72.5" width="235" height="203" rx="10.5" fill="none" stroke="#fff" strokeOpacity=".2" />
      <circle cx="470" cy="77.5" r="1.8" fill="#05080a" />
      <rect x="360" y="82" width="220" height="186" rx="4" fill={mat(ID, 'glass')} stroke="#000" strokeOpacity=".6" />
      {/* header: who you are talking to */}
      <path d="M360 86 a4 4 0 0 1 4 -4 h212 a4 4 0 0 1 4 4 v16 h-220 z" fill="#000" opacity=".35" />
      <circle cx="374" cy="92" r="5.5" fill={A} />
      <rect x="386" y="89" width="46" height="5.5" rx="2.7" fill={CREAM} opacity=".7" />
      <circle cx="568" cy="92" r="2.4" fill="#4fc7ad" />
      {TALK.map(([k, x, y, w, h, q]) => (
        <g key={k} className={k}>
          <rect x={x} y={y} width={w} height={h} rx="11" fill={q ? A : CREAM} opacity={q ? 1 : 0.93} />
          <rect x={x + 11} y={y + 8.5} width={w - 26} height="5" rx="2.5" fill="#12181c" opacity=".55" />
          {q ? null : <rect x={x + 11} y={y + 19} width={w - 54} height="5" rx="2.5" fill="#12181c" opacity=".55" />}
        </g>
      ))}
      {/* "thinking" dots, shown until each answer arrives */}
      {[138, 210].map((y, i) => (
        <g key={y} className={`t${i}`}>
          <rect x="376" y={y} width="44" height="22" rx="11" fill={CREAM} opacity=".5" />
          {[0, 1, 2].map((d) => <circle key={d} cx={389 + d * 9} cy={y + 11} r="2.6" fill="#12181c" opacity=".6" />)}
        </g>
      ))}
      {/* the box you type in */}
      <rect x="368" y="246" width="204" height="16" rx="8" fill="#000" opacity=".4" stroke={CREAM} strokeOpacity=".2" />
      <rect className="cur" x="378" y="250" width="1.8" height="8" fill={CREAM} />
      <circle cx="562" cy="254" r="6" fill={A} />
      <path d="M559.5 254 h5 m-2 -2 l2 2 l-2 2" fill="none" stroke="#12181c" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M508 82 H556 L486 268 H438 Z" fill="#fff" opacity=".035" />
      <rect x="452" y="276" width="36" height="6" fill={mat(ID, 'metal')} />
      <path d="M340 282 h260 l20 26 h-300 z" fill={mat(ID, 'steel')} />
      <g stroke="#3d454b" strokeWidth="4" strokeDasharray="9 3">
        <path d="M352 288 H588" />
        <path d="M348 294.5 H592" />
      </g>
      <rect x="436" y="299" width="68" height="7" rx="2" fill="#000" opacity=".18" />
      <rect x="320" y="306" width="300" height="7" rx="3.5" fill="#59646c" />
      <rect x="320" y="311" width="300" height="2" rx="1" fill="#000" opacity=".5" />
    </Cover>
  )
}

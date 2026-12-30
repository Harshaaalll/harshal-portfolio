import { Cover, mat, INK } from '../Frame.jsx'
import { Brass, Desk } from './parts.jsx'

// Two requests arrive on a desk blotter. One stamp approves the first, the other refuses the second, and each
// goes back to its ink pad. Base state is the finished picture: both slips stamped, both stamps at rest.
const ID = 'work-gate'
const c = `cv-${ID}`
const GREEN = '#0e8a76'
const RED = '#b5453a'
// cx: the slip's centre. side: which half of it the mark lands on. at: when its stamp starts, in % of the loop.
const SIDES = [
  { cx: 178, side: 1, ink: GREEN, ok: true, at: 8 },
  { cx: 462, side: -1, ink: RED, ok: false, at: 44 },
]
const REST = 210 // the stamp's face while it stands on its pad
const DROP = 136 // from the pad down to the slip
const HOVER = DROP - 46

const css = SIDES.map(({ at }, k) => `
.${c} .st${k}{animation:wg-st${k} 10s ease-in-out infinite}
@keyframes wg-st${k}{0%,${at}%{transform:translateY(0)}${at + 4}%{transform:translateY(-30px)}${at + 10}%{transform:translateY(${HOVER}px)}${at + 13}%,${at + 17}%{transform:translateY(${DROP}px)}${at + 21}%{transform:translateY(${HOVER}px)}${at + 27}%{transform:translateY(-30px)}${at + 31}%,100%{transform:translateY(0)}}
.${c} .mk${k}{animation:wg-mk${k} 10s linear infinite}
@keyframes wg-mk${k}{0%,${at + 18.6}%{opacity:0}${at + 18.8}%,100%{opacity:1}}
.${c} .sh${k}{opacity:0;animation:wg-sh${k} 10s ease-in-out infinite}
@keyframes wg-sh${k}{0%,${at + 6}%{opacity:0;transform:scale(1.5)}${at + 13}%,${at + 17}%{opacity:.5;transform:scale(1)}${at + 24}%,100%{opacity:0;transform:scale(1.5)}}
.${c} .sl${k}{animation:wg-sl${k} 10s ease-in-out infinite}
@keyframes wg-sl${k}{0%{transform:translate(${k ? 330 : -330}px,0)}6%,92%{transform:translate(0,0)}98%,100%{transform:translate(0,190px)}}`).join('')

// A sheet lying on the desk gets wider towards the viewer: half its width at height y.
const half = (y) => 88 + (y - 262) * 0.17

function Slip({ cx, side, ink, ok, k }) {
  const row = (y, w, from = -1) => {
    const x = from < 0 ? cx - half(y) + 13 : cx + half(y) - 13 - w
    return <rect key={y} x={x} y={y} width={w} height="5" rx="2.5" />
  }
  return (
    <g className={`sl${k}`}>
      <ellipse cx={cx + 6} cy="360" rx="118" ry="9" fill={mat(ID, 'shadow')} />
      <path d={`M${cx - 84} 266 H${cx + 92} L${cx + 109} 361 H${cx - 100} Z`} fill="#8f8570" />
      <path d={`M${cx - 88} 262 H${cx + 88} L${cx + 104} 356 H${cx - 104} Z`} fill={mat(ID, 'paper')} stroke="#a99d84" strokeWidth=".8" />
      {/* letterhead, then the request in a few lines */}
      <rect x={cx - half(271) + 13} y="270" width="52" height="7" rx="3.5" fill={mat(ID, 'acc')} />
      <g fill={INK} opacity=".3">
        {row(271, 30, 1)}
        {row(287, half(287) * 2 - 26)}
        {row(299, half(299) * 1.7)}
        {row(313, 54, -side)}
        {row(325, 68, -side)}
        {row(337, 42, -side)}
      </g>
      <path d={`M${cx - half(281) + 10} 281.5 H${cx + half(281) - 10}`} stroke={INK} strokeOpacity=".16" />
      {/* the stamp's mark: a frame, a tick or a cross, and two words */}
      <g transform={`translate(${cx + side * 38} 328) rotate(${side * -6})`} opacity=".88">
        <g className={`mk${k}`} fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
          <rect x="-46" y="-17" width="92" height="34" rx="5" strokeWidth="3.2" />
          <rect x="-41" y="-12.5" width="82" height="25" rx="3" strokeWidth="1.1" />
          <path d={ok ? 'M-33 0 l6 6 l11 -12' : 'M-32 -6 l12 12 M-20 -6 l-12 12'} strokeWidth="4" />
          <path d="M-7 -4 H32 M-7 5 H19" strokeWidth="4.4" />
          {/* places where the ink did not take */}
          <g stroke="none" fill="#f6f1e5">
            <circle cx="-45" cy="7" r="2.1" />
            <circle cx="12" cy="-17" r="1.9" />
            <circle cx="24" cy="-4" r="1.5" />
            <circle cx="41" cy="15" r="2.2" />
            <circle cx="-2" cy="5" r="1.3" />
          </g>
        </g>
      </g>
    </g>
  )
}

// An open ink-pad tin: the lid stands up behind, the pad lies in the base.
function Tin({ x, ink }) {
  const pad = `M${x - 58} 213 L${x - 51} 201 H${x + 51} L${x + 58} 213 Z`
  return (
    <g>
      <ellipse cx={x + 5} cy="231" rx="80" ry="8" fill={mat(ID, 'shadow')} />
      <rect x={x - 62} y="160" width="124" height="48" rx="9" fill={mat(ID, 'steel')} />
      <rect x={x - 57} y="165" width="114" height="38" rx="6" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="1.5" />
      <rect x={x - 34} y="175" width="68" height="18" rx="9" fill={ink} opacity=".8" />
      <rect x={x - 22} y="181.5" width="44" height="5" rx="2.5" fill="#fff" opacity=".6" />
      <rect x={x - 62} y="160" width="124" height="3" rx="1.5" fill="#fff" opacity=".7" />
      {[-38, 38].map((d) => <rect key={d} x={x + d - 9} y="203" width="18" height="7" rx="2" fill={mat(ID, 'metal')} />)}
      <rect x={x - 66} y="207" width="132" height="23" rx="5" fill={mat(ID, 'steel')} />
      <rect x={x - 66} y="222" width="132" height="8" rx="4" fill="#000" opacity=".25" />
      <path d={pad} fill={ink} />
      <path d={pad} fill="#000" opacity=".35" />
      <path d={`M${x - 51} 201.6 H${x + 51}`} stroke="#fff" strokeOpacity=".35" />
    </g>
  )
}

// A turned wooden handle on a brass collar, a dark mount and the rubber die. Drawn with its face at 0,0.
function Stamp({ ink }) {
  return (
    <g>
      <path d="M0 -134 C22 -134 33 -118 33 -103 C33 -87 19 -75 9 -70 L-9 -70 C-19 -75 -33 -87 -33 -103 C-33 -118 -22 -134 0 -134 Z" fill={`url(#${c}-knobWood)`} />
      <g fill="none" stroke="#5b3716" strokeOpacity=".28" strokeWidth="1.2">
        <path d="M-27 -92 C-12 -84 12 -84 27 -92" />
        <path d="M-31 -106 C-12 -97 12 -97 31 -106" />
        <path d="M-24 -121 C-10 -114 10 -114 24 -121" />
      </g>
      <ellipse cx="-13" cy="-113" rx="6" ry="12" transform="rotate(24 -13 -113)" fill="#fff" opacity=".38" />
      <path d="M-9 -70 C-9 -62 -12 -56 -12 -43 H12 C12 -56 9 -62 9 -70 Z" fill={mat(ID, 'wood')} />
      <path d="M-9 -70 H9 l1 7 h-11 z" fill="#000" opacity=".25" />
      <rect x="-18" y="-45" width="36" height="14" rx="2.5" fill={mat(ID, 'brass')} />
      <path d="M-18 -38 H18" stroke="#000" strokeOpacity=".25" />
      <rect x="-50" y="-32" width="100" height="24" rx="4" fill={mat(ID, 'dark')} />
      <rect x="-50" y="-32" width="100" height="3" rx="1.5" fill="#fff" opacity=".28" />
      <circle cx="0" cy="-20" r="5.5" fill={ink} stroke="#fff" strokeOpacity=".5" />
      <rect x="-48" y="-9" width="96" height="9" rx="2" fill={ink} />
      <rect x="-48" y="-9" width="96" height="9" rx="2" fill="#000" opacity=".45" />
    </g>
  )
}

export default function GateStamp() {
  return (
    <Cover id={ID} accent="rose" css={css}>
      <defs>
        <radialGradient id={`${c}-knobWood`} cx="35%" cy="28%" r="80%">
          <stop offset="0" stopColor="#f0c992" />
          <stop offset=".5" stopColor="#b57a41" />
          <stop offset="1" stopColor="#5b3716" />
        </radialGradient>
        <linearGradient id={`${c}-leather`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a5c54" />
          <stop offset="1" stopColor="#2a3631" />
        </linearGradient>
        <Brass id={ID} />
      </defs>
      <Desk id={ID} y={186} />
      {/* leather blotter with a stitched edge */}
      <path d="M58 244 H582 L632 400 H8 Z" fill="#000" opacity=".18" transform="translate(0 4)" />
      <path d="M58 244 H582 L632 400 H8 Z" fill={`url(#${c}-leather)`} />
      <path d="M70 253 H570 L612 392 H28 Z" fill="none" stroke="#e9dfc8" strokeOpacity=".45" strokeWidth="1.4" strokeDasharray="6 5" />
      <path d="M58 244 H582" stroke="#fff" strokeOpacity=".25" strokeWidth="1.5" />
      {SIDES.map((s) => <Tin key={s.cx} x={s.cx + s.side * 38} ink={s.ink} />)}
      {SIDES.map((s, k) => <Slip key={s.cx} k={k} {...s} />)}
      {SIDES.map((s, k) => (
        <ellipse key={s.cx} className={`a sh${k}`} cx={s.cx + s.side * 38} cy="347" rx="58" ry="8" fill="#000" />
      ))}
      {SIDES.map((s, k) => (
        <g key={s.cx} transform={`translate(${s.cx + s.side * 38} ${REST})`}>
          <g className={`st${k}`}>
            <Stamp ink={s.ink} />
          </g>
        </g>
      ))}
    </Cover>
  )
}

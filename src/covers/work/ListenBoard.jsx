import { Cover, Lines, Shadow, mat, tone, INK } from '../Frame.jsx'
import { Desk } from './parts.jsx'

// Headphones on their stand, plugged into a recorder that is still playing a call, and a cork board where each
// thing heard gets pinned up. A thread joins two notes that turned out to be one defect.
// Base state is the finished picture: every note pinned.
const ID = 'work-listen'
const c = `cv-${ID}`
const A = tone('amber', true)
const BARS = [10, 19, 27, 16, 23, 9]
// Six notes on the board: index cards and sticky notes in turn, each a little crooked.
const NOTES = [-3, 2, -2, 3, -1, 2].map((r, i) => ({ r, i, x: 348 + (i % 3) * 82, y: 68 + Math.floor(i / 3) * 106, sticky: i % 2 === 1 }))
// Flecks in the cork, placed by a fixed rule so the picture is the same every time.
const FLECKS = Array.from({ length: 34 }, (_, i) => ({ x: 342 + ((i * 67) % 246), y: 60 + ((i * 41) % 214), r: 1.2 + (i % 3) * 0.7, dark: i % 2 }))

const css = `
.${c} .bar{transform-box:fill-box;transform-origin:center bottom;animation:wl-bar 1.5s ease-in-out infinite}
.${c} .bar:nth-child(2n){animation-duration:1.1s}
.${c} .bar:nth-child(3n){animation-duration:1.9s}
@keyframes wl-bar{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
.${c} .rec{animation:wl-rec 1.2s steps(1) infinite}
@keyframes wl-rec{0%{opacity:1}50%{opacity:.15}}
.${c} .thread{animation:wl-th 9s ease-out infinite}
@keyframes wl-th{0%,72%{opacity:0}77%,94%{opacity:1}100%{opacity:0}}
${NOTES.map(({ i }) => {
  const at = 5 + i * 11
  return `.${c} .n${i}{animation:wl-n${i} 9s ease-out infinite}
@keyframes wl-n${i}{0%,${at}%{opacity:0;transform:translate(-14px,-26px) rotate(-9deg) scale(1.12)}${at + 5}%,94%{opacity:1;transform:translate(0,0) rotate(0deg) scale(1)}100%{opacity:0;transform:translate(0,0) rotate(0deg) scale(1)}}
.${c} .p${i}{animation:wl-p${i} 9s ease-out infinite}
@keyframes wl-p${i}{0%,${at + 4}%{opacity:0;transform:translateY(-22px) scale(1.5)}${at + 7}%{opacity:1;transform:translateY(0) scale(.88)}${at + 9}%,100%{opacity:1;transform:translateY(0) scale(1)}}`
}).join('\n')}
`

// One ear cup seen edge-on: the shell outside, the soft cushion inside, on a steel fork.
function Cup({ flip }) {
  return (
    <g transform={flip ? 'translate(280 0) scale(-1 1)' : undefined}>
      <rect x="64" y="170" width="14" height="46" rx="4" fill={mat(ID, 'steel')} />
      <path d="M71 212 C52 214 46 226 48 246" fill="none" stroke={mat(ID, 'steel')} strokeWidth="6" strokeLinecap="round" />
      <rect x="44" y="198" width="36" height="96" rx="15" fill={mat(ID, 'dark')} stroke="#6b665b" strokeWidth="1.2" />
      <rect x="46" y="204" width="6" height="84" rx="3" fill="#fff" opacity=".12" />
      <rect x="51" y="214" width="6" height="64" rx="3" fill={mat(ID, 'acc')} opacity=".9" />
      <rect x="52.2" y="218" width="1.8" height="36" rx=".9" fill="#fff" opacity=".55" />
      <path d="M62 206 v80 M70 202 v88" stroke="#000" strokeOpacity=".35" strokeWidth="1" />
      <rect x="76" y="204" width="24" height="84" rx="12" fill="#211f1b" />
      <rect x="76" y="204" width="24" height="84" rx="12" fill={mat(ID, 'gloss')} opacity=".16" />
      <path d="M88 214 v64 M94 222 v48" stroke="#000" strokeOpacity=".45" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="55" cy="246" r="3" fill={mat(ID, 'knob')} />
    </g>
  )
}

// A small field recorder standing on the desk, its meter moving.
function Recorder() {
  const x = 246
  const y = 214
  return (
    <g>
      <Shadow id={ID} x={x + 32} y={322} rx={44} ry={7} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${x + 29 + s * 13} ${y - 2}) rotate(${s * 22})`}>
          <rect x="-6" y="-18" width="12" height="22" rx="5" fill={mat(ID, 'steel')} />
          <path d="M-6 -10 h12 M-6 -5 h12 M-6 0 h12" stroke="#000" strokeOpacity=".4" />
        </g>
      ))}
      <rect x={x} y={y} width="58" height="106" rx="9" fill={mat(ID, 'bezel')} />
      <rect x={x + 0.5} y={y + 0.5} width="57" height="105" rx="8.5" fill="none" stroke="#fff" strokeOpacity=".2" />
      <rect x={x + 7} y={y + 10} width="44" height="42" rx="3" fill={mat(ID, 'glass')} stroke="#000" strokeOpacity=".7" />
      <g>
        {BARS.map((h, i) => (
          <rect key={i} className="bar" x={x + 11 + i * 6.4} y={y + 46 - h} width="4" height={h} rx="1.5" fill={A} />
        ))}
      </g>
      <circle className="rec" cx={x + 45} cy={y + 16} r="2.4" fill="#e0524a" />
      <circle cx={x + 29} cy={y + 72} r="9.5" fill={mat(ID, 'steel')} />
      <circle cx={x + 29} cy={y + 72} r="6" fill="#e0524a" />
      <circle cx={x + 27} cy={y + 70} r="2" fill="#fff" opacity=".5" />
      {[11, 47].map((d) => <rect key={d} x={x + d - 4} y={y + 68} width="8" height="8" rx="2" fill="#59646c" />)}
      <g fill="#000" opacity=".55">
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={x + 14 + i * 6} cy={y + 94} r="1.5" />)}
      </g>
    </g>
  )
}

function Note({ x, y, r, i, sticky }) {
  return (
    <g transform={`rotate(${r} ${x + 33} ${y + 10})`}>
      <g className={`a n${i}`}>
        <path d={`M${x + 4} ${y + 6} h66 v82 h-66 z`} fill="#000" opacity=".3" />
        {sticky ? (
          <>
            <path d={`M${x} ${y} h66 v70 l-14 14 h-52 z`} fill={`url(#${c}-sticky)`} />
            <path d={`M${x + 66} ${y + 70} l-14 14 l2 -12 z`} fill="#b99a32" />
            <Lines x={x + 9} y={y + 28} w={46} n={3} gap={14} h={5} fill={INK} opacity=".45" start={i} />
          </>
        ) : (
          <>
            <rect x={x} y={y} width="66" height="84" rx="1.5" fill={mat(ID, 'paper')} />
            <path d={`M${x} ${y + 22} h66`} stroke="#c2546f" strokeOpacity=".7" strokeWidth="1.2" />
            <path d={`M${x} ${y + 36} h66 M${x} ${y + 50} h66 M${x} ${y + 64} h66`} stroke="#2f6fbf" strokeOpacity=".28" />
            <Lines x={x + 8} y={y + 29} w={48} n={4} gap={14} h={4.5} fill={INK} opacity=".5" start={i + 2} />
          </>
        )}
        <g transform={`translate(${x + 33} ${y + 11})`}>
          <g className={`a p${i}`}>
            <ellipse cx="4" cy="6" rx="10" ry="7" fill="#000" opacity=".35" />
            <circle r="8.5" fill={mat(ID, i === 1 || i === 5 ? 'okBall' : 'accBall')} />
            <circle r="3.4" fill="#000" opacity=".16" />
            <circle cx="-3" cy="-3.2" r="2.6" fill="#fff" opacity=".8" />
          </g>
        </g>
      </g>
    </g>
  )
}

export default function ListenBoard() {
  const band = 'M72 206 C72 60 208 60 208 206'
  return (
    <Cover id={ID} accent="amber" dark css={css}>
      <defs>
        <linearGradient id={`${c}-sticky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7e08a" />
          <stop offset="1" stopColor="#e2bf4c" />
        </linearGradient>
        <linearGradient id={`${c}-frame`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c99a60" />
          <stop offset="1" stopColor="#6e4620" />
        </linearGradient>
      </defs>
      <Desk id={ID} y={316} dark />

      {/* cork board hanging from a nail */}
      <path d="M430 42 L465 20 L500 42" fill="none" stroke="#8d989f" strokeWidth="1.6" />
      <circle cx="465" cy="20" r="3.5" fill={mat(ID, 'knob')} />
      <rect x="330" y="48" width="286" height="256" rx="6" fill="#000" opacity=".3" />
      <rect x="322" y="40" width="286" height="256" rx="6" fill={`url(#${c}-frame)`} />
      <path d="M322 40 l14 14 M608 40 l-14 14 M322 296 l14 -14 M608 296 l-14 -14" stroke="#000" strokeOpacity=".3" strokeWidth="1.2" />
      <rect x="322.5" y="40.5" width="285" height="255" rx="5.5" fill="none" stroke="#fff" strokeOpacity=".22" />
      <rect x="336" y="54" width="258" height="228" rx="2" fill="#b98a57" />
      <rect x="336" y="54" width="258" height="228" rx="2" fill={`url(#${c}-dots)`} opacity=".14" />
      {FLECKS.map(({ x, y, r, dark }, i) => <ellipse key={i} cx={x} cy={y} rx={r * 1.4} ry={r} fill={dark ? '#6e4620' : '#e3bd8b'} opacity=".5" />)}
      <rect x="336" y="54" width="258" height="7" fill="#000" opacity=".25" />
      <rect x="336" y="54" width="5" height="228" fill="#000" opacity=".16" />
      {NOTES.map((n) => <Note key={n.i} {...n} />)}
      <path className="thread" d="M381 79 C 420 150, 470 150, 545 185" fill="none" stroke="#d9647e" strokeWidth="1.8" strokeLinecap="round" />

      {/* headphone stand */}
      <Shadow id={ID} x={144} y={338} rx={96} ry={9} />
      <ellipse cx="140" cy="334" rx="56" ry="9" fill={mat(ID, 'metal')} />
      <ellipse cx="140" cy="331" rx="56" ry="8" fill={mat(ID, 'steel')} />
      <rect x="135" y="98" width="10" height="234" fill={mat(ID, 'metal')} />
      <path d="M112 106 Q140 84 168 106" fill="none" stroke={mat(ID, 'steel')} strokeWidth="11" strokeLinecap="round" />
      {/* headphones: padded band, steel sliders, two cups */}
      <path d={band} fill="none" stroke="#17150f" strokeWidth="19" strokeLinecap="round" />
      <path d={band} fill="none" stroke="#3b372f" strokeWidth="15" strokeLinecap="round" />
      <path d="M84 150 C96 92 184 92 196 150" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="3" strokeLinecap="round" />
      <path d={band} fill="none" stroke="#e9dfc8" strokeOpacity=".45" strokeWidth="1.1" strokeDasharray="4 5" />
      <Cup />
      <Cup flip />
      {/* lead to the recorder */}
      <path d="M222 292 C 222 346, 258 350, 266 320" fill="none" stroke="#0c0d0d" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M222 292 C 222 346, 258 350, 266 320" fill="none" stroke="#6b665b" strokeWidth="1.2" strokeLinecap="round" />
      <Recorder />
    </Cover>
  )
}

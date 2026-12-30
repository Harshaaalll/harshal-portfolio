import { Cover, mat } from '../Frame.jsx'
import { Brass, Desk } from './parts.jsx'

// A velvet-lined sorting tray, seen from above: plain steel beads with three cut stones among them. A magnifying
// glass moves over the tray and a brass ring is dropped round each stone it finds.
// Base state is the finished picture: all three ringed, the glass set down.
const ID = 'work-rare'
const c = `cv-${ID}`
const COLS = 10
const ROWS = 5
// A fixed small nudge per bead, so they do not sit in perfect rows.
const at = (col, row) => [118 + col * 45 + (((col * 7 + row * 3) % 5) - 2), 104 + row * 48 + (((col * 3 + row * 5) % 5) - 2)]
const RARE = [[2, 1], [6, 3], [8, 0]]
const isRare = (col, row) => RARE.some(([x, y]) => x === col && y === row)
const stop = (i) => at(...RARE[i]).map((n) => `${n}px`).join(',')
const REST = '522px,292px'
const hex = (r, turn = 0) => Array.from({ length: 6 }, (_, i) => {
  const a = ((i * 60 + turn) * Math.PI) / 180
  return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`
}).join(' ')

const css = `
.${c} .glass{transform:translate(${REST});animation:wr-glass 9s ease-in-out infinite}
@keyframes wr-glass{0%{transform:translate(120px,276px)}12%,20%{transform:translate(${stop(0)})}34%,42%{transform:translate(${stop(1)})}56%,64%{transform:translate(${stop(2)})}78%,92%{transform:translate(${REST})}100%{transform:translate(120px,276px)}}
${[14, 36, 58].map((start, i) => `.${c} .r${i}{animation:wr-r${i} 9s ease-out infinite}
@keyframes wr-r${i}{0%,${start}%{opacity:0;transform:scale(1.7)}${start + 4}%{opacity:1;transform:scale(.94)}${start + 7}%,94%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1)}}`).join('\n')}
`

function Stone({ i }) {
  return (
    <g>
      <ellipse cx="4" cy="5" rx="15" ry="13" fill="#000" opacity=".45" />
      <polygon points={hex(15)} fill={mat(ID, 'acc')} />
      <polygon points={hex(8, 30)} fill="#e2dcff" />
      <g stroke="#fff" strokeOpacity=".4" strokeWidth=".8">
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const a = (k * 60 * Math.PI) / 180
          const b = ((k * 60 + 30) * Math.PI) / 180
          return <path key={k} d={`M${(15 * Math.cos(a)).toFixed(1)} ${(15 * Math.sin(a)).toFixed(1)} L${(8 * Math.cos(b)).toFixed(1)} ${(8 * Math.sin(b)).toFixed(1)}`} />
        })}
      </g>
      <path d="M-6 -4 l4 -4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      {/* the brass ring dropped round it, and a glint off the stone */}
      <g className={`a r${i}`}>
        <circle cx="3" cy="4" r="23" fill="none" stroke="#000" strokeOpacity=".4" strokeWidth="5" />
        <circle r="23" fill="none" stroke={mat(ID, 'brass')} strokeWidth="5" />
        <circle r="25" fill="none" stroke="#fff" strokeOpacity=".3" />
        <path d="M13 -22 l2 -7 l2 7 l7 2 l-7 2 l-2 7 l-2 -7 l-7 -2 z" fill="#fff" />
      </g>
    </g>
  )
}

export default function RareFind() {
  return (
    <Cover id={ID} accent="violet" dark css={css}>
      <defs>
        <linearGradient id={`${c}-frame`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a5632" />
          <stop offset="1" stopColor="#3a2513" />
        </linearGradient>
        <radialGradient id={`${c}-lens`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#e8f1fb" stopOpacity=".34" />
          <stop offset=".6" stopColor="#cfe1f2" stopOpacity=".12" />
          <stop offset="1" stopColor="#cfe1f2" stopOpacity=".22" />
        </radialGradient>
        <Brass id={ID} />
      </defs>
      <Desk id={ID} y={0} dark />
      {/* the tray: wooden frame with mitred corners, velvet inside */}
      <rect x="62" y="58" width="528" height="300" rx="10" fill="#000" opacity=".4" />
      <rect x="52" y="46" width="536" height="304" rx="10" fill={`url(#${c}-frame)`} />
      <rect x="52.5" y="46.5" width="535" height="303" rx="9.5" fill="none" stroke="#fff" strokeOpacity=".18" />
      <path d="M52 46 l18 18 M588 46 l-18 18 M52 350 l18 -18 M588 350 l-18 -18" stroke="#000" strokeOpacity=".35" strokeWidth="1.2" />
      <rect x="70" y="64" width="500" height="268" rx="3" fill="#1d1728" />
      <rect x="70" y="64" width="500" height="268" rx="3" fill={`url(#${c}-dots)`} opacity=".07" />
      <rect x="70" y="64" width="500" height="9" fill="#000" opacity=".4" />
      <rect x="70" y="64" width="7" height="268" fill="#000" opacity=".28" />
      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const [col, row] = [i % COLS, Math.floor(i / COLS)]
        const [x, y] = at(col, row)
        return isRare(col, row) ? null : (
          <g key={i}>
            <ellipse cx={x + 3} cy={y + 4} rx="12" ry="11" fill="#000" opacity=".45" />
            <circle cx={x} cy={y} r="11.5" fill={mat(ID, 'knob')} />
          </g>
        )
      })}
      {RARE.map(([col, row], i) => (
        <g key={i} transform={`translate(${at(col, row).join(' ')})`}>
          <Stone i={i} />
        </g>
      ))}
      {/* magnifying glass: brass rim, turned handle, its shadow on the tray */}
      <g className="glass">
        <ellipse cx="9" cy="12" rx="46" ry="45" fill="#000" opacity=".28" />
        <path d="M34 34 L88 88" stroke="#000" strokeOpacity=".3" strokeWidth="18" strokeLinecap="round" transform="translate(5 7)" />
        <path d="M34 34 L88 88" stroke={mat(ID, 'wood')} strokeWidth="16" strokeLinecap="round" />
        <path d="M50 44 L84 78" stroke="#fff" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" />
        <path d="M30 30 L46 46" stroke={mat(ID, 'brass')} strokeWidth="17" />
        <circle r="42" fill={`url(#${c}-lens)`} />
        <circle r="42" fill="none" stroke={mat(ID, 'brass')} strokeWidth="8" />
        <circle r="38" fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="1.2" />
        <circle r="46" fill="none" stroke="#fff" strokeOpacity=".25" />
        <path d="M-27 -12 a30 30 0 0 1 22 -19" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="5" strokeLinecap="round" />
        <path d="M24 16 a30 30 0 0 1 -10 12" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="3" strokeLinecap="round" />
      </g>
    </Cover>
  )
}

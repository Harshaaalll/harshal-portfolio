import { Cover, Lines, Shadow, mat, tone, INK } from '../Frame.jsx'

// Headphones on the desk, sound still playing, and a cork board where each thing heard gets pinned up.
// Base state is the finished picture: every note pinned.
const ID = 'work-listen'
const A = tone('amber', true)
const BARS = [30, 54, 72, 46, 26]
const NOTES = [-3, 2, -2, 3, -1, 2].map((r, i) => ({ r, x: 338 + (i % 3) * 82, y: 86 + Math.floor(i / 3) * 118, i }))

const css = `
.cv-work-listen .bar{transform-box:fill-box;transform-origin:center bottom;animation:wl-bar 1.6s ease-in-out infinite}
@keyframes wl-bar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
.cv-work-listen .pin{animation:wl-pin 9s ease-out infinite both}
@keyframes wl-pin{0%,3%{opacity:0;transform:translateY(-28px) scale(1.5)}8%{opacity:1;transform:translateY(0) scale(.9)}11%,90%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(0) scale(1)}}
`

function Cup({ x, flip }) {
  return (
    <g transform={flip ? `translate(${x * 2 + 52} 0) scale(-1 1)` : undefined}>
      <rect x={x + 18} y="192" width="16" height="34" rx="3" fill={mat(ID, 'steel')} />
      <rect x={x + 44} y="220" width="18" height="84" rx="9" fill="#4a453c" />
      <rect x={x} y="214" width="52" height="96" rx="22" fill={mat(ID, 'dark')} stroke="#6b665b" strokeWidth="1.5" />
      <rect x={x + 7} y="226" width="32" height="72" rx="16" fill={mat(ID, 'acc')} />
      <rect x={x + 11} y="231" width="8" height="40" rx="4" fill="#fff" opacity=".4" />
    </g>
  )
}

export default function ListenBoard() {
  return (
    <Cover id={ID} accent="amber" dark css={css}>
      {/* headphones */}
      <Shadow id={ID} x={170} y={318} rx={128} ry={12} />
      <path d="M84 222 A86 96 0 0 1 256 222" fill="none" stroke={mat(ID, 'steel')} strokeWidth="18" strokeLinecap="round" />
      <path d="M97 214 A73 82 0 0 1 243 214" fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="5" />
      <Cup x={58} />
      <Cup x={230} flip />
      {BARS.map((h, i) => (
        <rect key={h} className="bar" style={{ animationDelay: `${-i * 0.27}s` }} x={133 + i * 15} y={296 - h} width="10" height={h} rx="5" fill={A} />
      ))}
      {/* cork board */}
      <Shadow id={ID} x={458} y={346} rx={160} ry={12} />
      <rect x="312" y="56" width="284" height="284" rx="8" fill={mat(ID, 'wood')} />
      <rect x="324" y="68" width="260" height="260" rx="3" fill="#b98a57" />
      <rect x="324" y="68" width="260" height="260" rx="3" fill={`url(#cv-${ID}-dots)`} opacity=".16" />
      <rect x="324" y="68" width="260" height="6" fill="#000" opacity=".22" />
      {NOTES.map(({ x, y, r, i }) => (
        <g key={i} transform={`rotate(${r} ${x + 34} ${y + 10})`}>
          <rect x={x + 3} y={y + 4} width="68" height="86" rx="2" fill="#000" opacity=".28" />
          <rect x={x} y={y} width="68" height="86" rx="2" fill={mat(ID, 'paper')} />
          <Lines x={x + 10} y={y + 30} w={48} n={3} gap={15} h={6} fill={INK} opacity=".38" start={i} />
          <g transform={`translate(${x + 34} ${y + 12})`}>
            <g className="a pin" style={{ animationDelay: `${i * 0.9}s` }}>
              <ellipse cx="3" cy="5" rx="11" ry="9" fill="#000" opacity=".35" />
              <circle r="10" fill={mat(ID, 'accBall')} />
              <circle cx="-3.5" cy="-3.5" r="3" fill="#fff" opacity=".75" />
            </g>
          </g>
        </g>
      ))}
    </Cover>
  )
}

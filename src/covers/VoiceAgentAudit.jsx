import { Cover, Pin, Shadow, mat, ACCENT_LIGHT, CREAM } from './Frame.jsx'

const ID = 'voice-agent-audit'
const A = ACCENT_LIGHT.violet
const SEGS = [
  [0, 18],
  [21, 39],
  [42, 59],
]
const bx = (i) => 40 + i * 9.5
const pct = (i) => Math.round(((bx(i) - 40) / 560) * 80)
const tk = (n, p) =>
  `@keyframes vaa-t${n}{0%,${p}%{opacity:0;transform:scale(.3)}${p + 4}%{opacity:1;transform:scale(1.15)}${p + 7}%,94%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1)}}.cv-voice-agent-audit .t${n}{animation:vaa-t${n} 6s ease-out infinite}`
const css = `
.cv-voice-agent-audit .bar{animation:vaa-b 1.6s ease-in-out infinite}
@keyframes vaa-b{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.45)}}
.cv-voice-agent-audit .ph{animation:vaa-ph 6s linear infinite}
@keyframes vaa-ph{0%{transform:translateX(0)}80%,100%{transform:translateX(560px)}}
${SEGS.map(([, e], n) => tk(n, pct(e))).join('\n')}
`
const bars = Array.from({ length: 60 }, (_, i) => {
  const seg = SEGS.findIndex(([s, e]) => i >= s && i <= e)
  const h = seg < 0 ? 4 : 12 + 110 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.17 + 0.4))
  return { i, h, seg }
})

// A studio microphone: steel body, woven grille, accent ring.
function Microphone() {
  return (
    <g transform="translate(524 306) rotate(24)">
      <ellipse cx="14" cy="24" rx="62" ry="96" fill={mat(ID, 'shadow')} />
      <path d="M-27 4 h54 l-8 104 h-38 z" fill={mat(ID, 'metal')} />
      <rect x="-31" y="-8" width="62" height="15" rx="4" fill={mat(ID, 'steel')} />
      <rect x="-31" y="-2" width="62" height="4" fill={A} />
      <path d="M-30 -8 v-24 a30 30 0 0 1 60 0 v24 z" fill={mat(ID, 'knob')} />
      <path d="M-30 -8 v-24 a30 30 0 0 1 60 0 v24 z" fill="url(#vaa-mesh)" />
      <path d="M-30 -34 h60" stroke="#e6eaec" strokeWidth="3" opacity=".8" />
      <path d="M-20 -40 a22 22 0 0 1 14 -14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" />
      <rect x="-9" y="26" width="18" height="30" rx="9" fill="#0b0e10" />
      <rect x="-6" y="29" width="12" height="13" rx="6" fill={mat(ID, 'accBall')} />
    </g>
  )
}

export default function VoiceAgentAuditCover() {
  return (
    <Cover id={ID} accent="violet" dark title={['Voice Agent', 'Audit']} sub="Every turn checked" size={74} css={css}>
      <defs>
        <pattern id="vaa-mesh" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0 h5 M0 0 v5" stroke="#1a2024" strokeWidth="1.8" />
        </pattern>
        <linearGradient id="vaa-lit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9e4ff" /><stop offset=".5" stopColor="#8f7df0" /><stop offset="1" stopColor="#4c3cb0" />
        </linearGradient>
        <linearGradient id="vaa-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".5" stopColor="#c9c3b6" /><stop offset="1" stopColor="#76716a" />
        </linearGradient>
      </defs>
      {bars.map(({ i, h, seg }) => (
        <rect
          key={i}
          className="a bar"
          x={bx(i)}
          y={124 - h / 2}
          width="6"
          height={h}
          rx="3"
          fill={seg === 1 ? 'url(#vaa-lit)' : 'url(#vaa-bar)'}
          style={{ animationDelay: `${(i % 12) * -0.13}s` }}
        />
      ))}
      <g className="ph">
        <rect x="33" y="58" width="12" height="134" rx="6" fill={A} opacity=".18" />
        <rect x="38" y="58" width="2.5" height="134" fill={A} />
      </g>
      {SEGS.map(([s, e], n) => (
        <g key={n}>
          <path
            d={`M${bx(s)} 194 v8 H${bx(e) + 5.5} v-8`}
            fill="none"
            stroke={n === 1 ? A : CREAM}
            strokeOpacity=".5"
            strokeWidth="2"
          />
          <g transform={`translate(${(bx(s) + bx(e)) / 2 + 2} 214)`}>
            <g className={`a t${n}`}><Pin id={ID} fill="accBall" /></g>
          </g>
        </g>
      ))}
      <Shadow id={ID} x={500} y={396} rx={90} ry={14} />
      <Microphone />
    </Cover>
  )
}

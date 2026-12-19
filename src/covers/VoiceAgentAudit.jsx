import { Cover, ACCENT_LIGHT, CREAM } from './Frame.jsx'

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

export default function VoiceAgentAuditCover() {
  return (
    <Cover id="voice-agent-audit" accent="violet" dark title={['Voice Agent', 'Audit']} sub="Every turn checked" size={74} css={css}>
      {bars.map(({ i, h, seg }) => (
        <rect
          key={i}
          className="a bar"
          x={bx(i)}
          y={124 - h / 2}
          width="5.5"
          height={h}
          rx="2.75"
          fill={seg === 1 ? A : CREAM}
          opacity={seg === 1 ? 1 : 0.75}
          style={{ animationDelay: `${(i % 12) * -0.13}s` }}
        />
      ))}
      <rect className="ph" x="38" y="58" width="2.5" height="134" fill={A} filter="url(#cv-voice-agent-audit-glow)" />
      {SEGS.map(([s, e], n) => (
        <g key={n}>
          <path
            d={`M${bx(s)} 194 v8 H${bx(e) + 5.5} v-8`}
            fill="none"
            stroke={n === 1 ? A : CREAM}
            strokeOpacity=".5"
            strokeWidth="2"
          />
          <g transform={`translate(${(bx(s) + bx(e)) / 2 + 2} 196)`}>
            <g className={`a t${n}`}>
              <circle cx="0" cy="18" r="15" fill={A} />
              <path d="M-7 18 l5 5 l9 -10" stroke="#12181c" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        </g>
      ))}
    </Cover>
  )
}

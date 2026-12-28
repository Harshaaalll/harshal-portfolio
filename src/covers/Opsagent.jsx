import { Cover, Pin, Screen, mat, ACCENT_LIGHT, CREAM } from './Frame.jsx'

const ID = 'opsagent'
const A = ACCENT_LIGHT.blue
const ROWS = [118, 158, 198]
const AT = [14, 32, 50, 66] // keyframe % when each step completes
const on = (n, p) =>
  `@keyframes oa-c${n}{0%,${p}%{opacity:0;transform:scale(.3)}${p + 5}%,95%{opacity:1;transform:scale(1)}100%{opacity:0}}.cv-opsagent .c${n}{animation:oa-c${n} 7s ease-out infinite}`
const fill = (n, p) =>
  `@keyframes oa-f${n}{0%,${p}%{transform:scaleX(0)}${p + 8}%,95%{transform:scaleX(1)}100%{transform:scaleX(0)}}.cv-opsagent .f${n}{transform-origin:left center;animation:oa-f${n} 7s ease-out infinite}`
const css = `
.cv-opsagent .cur{transform:translate(525px,251px);animation:oa-cur 7s ease-in-out infinite}
@keyframes oa-cur{0%{transform:translate(590px,300px)}10%,16%{transform:translate(440px,129px)}28%,34%{transform:translate(440px,169px)}46%,52%{transform:translate(440px,209px)}63%,100%{transform:translate(525px,251px)}}
.cv-opsagent .btn{animation:oa-btn 7s ease-out infinite}
@keyframes oa-btn{0%,64%,70%,100%{transform:scale(1)}66%{transform:scale(.92)}}
${AT.map((p, n) => on(n, p)).join('\n')}
${AT.slice(0, 3).map((p, n) => fill(n, p)).join('\n')}
${on(9, 76)}
`

export default function OpsagentCover() {
  return (
    <Cover id={ID} accent="blue" dark title="OpsAgent" sub="Plan, act, verify" size={96} css={css}>
      {AT.map((_, n) => (
        <g key={n} transform={`translate(40 ${96 + n * 40})`}>
          <rect x="-2" y="-2" width="24" height="24" rx="6" fill={mat(ID, 'steel')} />
          <rect width="20" height="20" rx="4.5" fill={mat(ID, 'glass')} />
          <path className={`a c${n}`} d="M4 10 l4 4 l8 -9" fill="none" stroke={A} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="32" y="7" width={[120, 96, 132, 84][n]} height="6" rx="3" fill={CREAM} opacity=".55" />
        </g>
      ))}
      <path d="M210 106 C 228 106, 232 90, 250 90" stroke={A} strokeOpacity=".5" strokeWidth="2" fill="none" strokeDasharray="3 5" />
      <Screen id={ID} x={250} y={62} w={350} h={214}>
        <path d="M250 88 H600" stroke={CREAM} strokeOpacity=".15" />
        {[266, 280, 294].map((x) => (
          <circle key={x} cx={x} cy="75" r="4.5" fill={mat(ID, 'knob')} />
        ))}
        <rect x="314" y="69" width="200" height="12" rx="6" fill={CREAM} opacity=".12" />
        {ROWS.map((y, n) => (
          <g key={y}>
            <rect x="270" y={y + 8} width="58" height="6" rx="3" fill={CREAM} opacity=".4" />
            <rect x="345" y={y} width="200" height="22" rx="5" fill="#05090c" fillOpacity=".7" stroke={CREAM} strokeOpacity=".25" />
            <rect className={`a f${n}`} x="353" y={y + 7} width={[150, 120, 164][n]} height="8" rx="4" fill={mat(ID, 'acc')} />
          </g>
        ))}
        <g className="a btn">
          <rect x="470" y="240" width="110" height="27" rx="13.5" fill="#000" opacity=".5" />
          <rect x="470" y="237" width="110" height="27" rx="13.5" fill={mat(ID, 'acc')} />
          <rect x="477" y="239" width="96" height="10" rx="5" fill={mat(ID, 'gloss')} opacity=".7" />
        </g>
      </Screen>
      <g transform="translate(600 62)">
        <g className="a c9"><g transform="scale(1.45)"><Pin id={ID} fill="accBall" /></g></g>
      </g>
      <g className="cur">
        <path d="M3 4 L3 26 L9 20 L14 31 L18 29 L13 18 L21 18 Z" fill="#000" opacity=".4" />
        <path d="M0 0 L0 22 L6 16 L11 27 L15 25 L10 14 L18 14 Z" fill={mat(ID, 'tube')} stroke="#12181c" strokeWidth="1.5" strokeLinejoin="round" />
      </g>
    </Cover>
  )
}

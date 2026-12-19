import { Cover, ACCENT, INK } from './Frame.jsx'

const A = ACCENT.rose
const BADGES = [80, 150, 220, 290]
const AT = BADGES.map((y) => Math.round(((y - 50) / 310) * 70))
const ICONS = [
  'M-12 9 h24 M-9 9 v-6 M-3 9 v-4 M3 9 v-18 M9 9 v-5',
  'M-12 -5 h9 M-7.5 -9.5 v9 M2 -7 h10 M2 -2 h10 M-12 8 h24',
  'M-10 -7 h12 v17 h-12z M-4 -12 h12 v17 h-2',
  'M-9 -9 h4 v4 h-4z M-2 -9 h4 v4 h-4z M5 -9 h4 v4 h-4z M-9 -2 h4 v4 h-4z M5 -2 h4 v4 h-4z M-2 5 h4 v4 h-4z',
]
const on = (n, p) =>
  `@keyframes mbo-b${n}{0%,${p}%{opacity:0}${p + 3}%,92%{opacity:1}100%{opacity:0}}.cv-medical-bill-ocr .b${n}{animation:mbo-b${n} 6s ease-out infinite}`
const css = `
.cv-medical-bill-ocr .scan{animation:mbo-s 6s linear infinite}
@keyframes mbo-s{0%{transform:translateY(0);opacity:0}4%{opacity:1}70%{transform:translateY(310px);opacity:1}74%,100%{transform:translateY(310px);opacity:0}}
${AT.map((p, n) => on(n, p)).join('\n')}
`
let zig = 'M362 40 H512 V352'
for (let x = 512; x > 362; x -= 15) zig += ` l-7.5 9 l-7.5 -9`
zig += 'Z'

export default function MedicalBillOcrCover() {
  const rows = [118, 138, 158, 178, 198, 218, 238]
  return (
    <Cover id="medical-bill-ocr" accent="rose" title={['Medical', 'Bill OCR']} sub="Scan, then screen" size={66} css={css}>
      <path d={zig} fill={INK} opacity=".12" transform="translate(6 7)" />
      <path d={zig} fill="#fffdf8" stroke={INK} strokeOpacity=".25" />
      <rect x="402" y="58" width="70" height="9" rx="2" fill={INK} opacity=".8" />
      <rect x="414" y="74" width="46" height="4" rx="2" fill={INK} opacity=".35" />
      <path d="M376 96 H498 M376 262 H498" stroke={INK} strokeOpacity=".4" strokeDasharray="3 3" />
      {rows.map((y, i) => (
        <g key={y}>
          {i === 3 && <rect x="370" y={y - 6} width="134" height="16" rx="2" fill={A} opacity=".22" />}
          <rect x="378" y={y} width={[62, 48, 70, 54, 40, 66, 50][i]} height="4.5" rx="2" fill={INK} opacity=".55" />
          <rect x={496 - [22, 18, 24, 30, 18, 20, 16][i]} y={y} width={[22, 18, 24, 30, 18, 20, 16][i]} height="4.5" rx="2" fill={INK} opacity=".7" />
        </g>
      ))}
      <rect x="378" y="278" width="44" height="7" rx="2" fill={INK} opacity=".85" />
      <rect x="458" y="278" width="38" height="7" rx="2" fill={INK} opacity=".85" />
      <rect x="378" y="302" width="118" height="22" fill="url(#cv-medical-bill-ocr-dots)" opacity=".5" />
      <g className="scan">
        <rect x="348" y="46" width="178" height="8" fill={A} opacity=".25" />
        <rect x="348" y="49" width="178" height="2.5" fill={A} filter="url(#cv-medical-bill-ocr-glow)" />
      </g>
      {BADGES.map((y, n) => (
        <g key={y} transform={`translate(578 ${y})`}>
          <path d={`M-52 0 H-26`} stroke={A} strokeOpacity=".5" strokeDasharray="2 4" strokeWidth="2" />
          <rect x="-24" y="-24" width="48" height="48" rx="12" fill="#fffdf8" stroke={INK} strokeOpacity=".35" strokeWidth="2" />
          <path d={ICONS[n]} fill="none" stroke={INK} strokeOpacity=".55" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <g className={`b${n}`}>
            <rect x="-24" y="-24" width="48" height="48" rx="12" fill={A} />
            <path d={ICONS[n]} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="20" cy="-20" r="10" fill={INK} />
            <path d="M15 -20 l4 4 l6 -7" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      ))}
    </Cover>
  )
}

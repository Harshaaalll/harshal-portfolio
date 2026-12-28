import { Cover, Pin, mat, ACCENT, INK } from './Frame.jsx'

const ID = 'medical-bill-ocr'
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
    <Cover id={ID} accent="rose" title={['Medical', 'Bill OCR']} sub="Scan, then screen" size={66} css={css}>
      <ellipse cx="444" cy="356" rx="100" ry="16" fill={mat(ID, 'shadow')} />
      <path d={zig} fill="#000" opacity=".16" transform="translate(7 6)" />
      <path d={zig} fill="#cfc4ad" transform="translate(2 2.5)" />
      <path d={zig} fill={mat(ID, 'paper')} stroke="#a99d84" strokeWidth=".8" />
      {/* the paper bends a little, so the light falls in bands */}
      <path d="M362 150 H512 V200 H362 Z" fill="#000" opacity=".025" />
      <path d="M362 96 H512 V112 H362 Z M362 240 H512 V262 H362 Z" fill="#fff" opacity=".6" />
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
        <rect x="352" y="36" width="170" height="28" fill={A} opacity=".1" />
        <rect x="350" y="44" width="174" height="12" rx="6" fill={A} opacity=".22" />
        <rect x="346" y="48.5" width="182" height="3" rx="1.5" fill="#ff5d7a" />
      </g>
      {BADGES.map((y, n) => (
        <g key={y} transform={`translate(578 ${y})`}>
          <path d={`M-52 0 H-26`} stroke={A} strokeOpacity=".5" strokeDasharray="2 4" strokeWidth="2" />
          <ellipse cx="3" cy="25" rx="32" ry="9" fill={mat(ID, 'shadow')} />
          <rect x="-26" y="-26" width="52" height="52" rx="14" fill={mat(ID, 'steel')} />
          <rect x="-23" y="-23" width="46" height="46" rx="11.5" fill={mat(ID, 'paper')} />
          <path d={ICONS[n]} fill="none" stroke={INK} strokeOpacity=".55" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <g className={`b${n}`}>
            <rect x="-23" y="-23" width="46" height="46" rx="11.5" fill={mat(ID, 'acc')} />
            <rect x="-19" y="-21" width="38" height="16" rx="8" fill={mat(ID, 'gloss')} opacity=".6" />
            <path d={ICONS[n]} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <g transform="translate(20 -20) scale(.72)"><Pin id={ID} /></g>
          </g>
        </g>
      ))}
    </Cover>
  )
}

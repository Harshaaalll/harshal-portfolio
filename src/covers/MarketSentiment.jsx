import { Cover, ACCENT_LIGHT, CREAM, NIGHT_2 } from './Frame.jsx'

const A = ACCENT_LIGHT.amber
const UP = '#62c592'
const DN = '#e9806e'
const MOOD = [1, -1, 1, 0, -1, 1]
const css = `
.cv-market-sentiment .tape{animation:ms-t 12s linear infinite}
@keyframes ms-t{to{transform:translateX(-640px)}}
.cv-market-sentiment .feed{animation:ms-f 9s linear infinite}
@keyframes ms-f{to{transform:translateY(-348px)}}
.cv-market-sentiment .needle{transform-origin:170px 220px;transform:rotate(30deg);animation:ms-n 6s ease-in-out infinite}
@keyframes ms-n{0%,100%{transform:rotate(-50deg)}40%{transform:rotate(38deg)}60%{transform:rotate(22deg)}80%{transform:rotate(-12deg)}}
`
const arc = (r, a0, a1) => {
  const p = (a) => [170 + r * Math.cos(a), 220 - r * Math.sin(a)].map((v) => v.toFixed(1)).join(' ')
  return `M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}`
}

export default function MarketSentimentCover() {
  return (
    <Cover id="market-sentiment" accent="amber" dark title={['Market', 'Sentiment']} sub="Headlines, scored" size={66} css={css}>
      <defs>
        <clipPath id="cv-market-sentiment-clip">
          <rect x="336" y="96" width="276" height="232" />
        </clipPath>
      </defs>
      <rect x="0" y="54" width="640" height="28" fill={NIGHT_2} />
      <g className="tape">
        {Array.from({ length: 16 }, (_, i) => {
          const m = MOOD[i % 6]
          const x = i * 80 + 20
          return (
            <g key={i}>
              <path d={m >= 0 ? `M${x} 73 l6 -10 l6 10z` : `M${x} 63 l6 10 l6 -10z`} fill={m > 0 ? UP : m < 0 ? DN : A} />
              <rect x={x + 18} y="65" width={[34, 26, 40, 30][i % 4]} height="6" rx="3" fill={CREAM} opacity=".55" />
            </g>
          )
        })}
      </g>
      <path d={arc(100, Math.PI, Math.PI * 0.62)} stroke={DN} strokeWidth="16" fill="none" />
      <path d={arc(100, Math.PI * 0.6, Math.PI * 0.4)} stroke={A} strokeWidth="16" fill="none" />
      <path d={arc(100, Math.PI * 0.38, 0)} stroke={UP} strokeWidth="16" fill="none" />
      <path d={arc(78, Math.PI, 0)} stroke={CREAM} strokeOpacity=".2" strokeWidth="1.5" strokeDasharray="2 6" fill="none" />
      <g className="needle">
        <path d="M166 220 L170 136 L174 220Z" fill={CREAM} />
      </g>
      <circle cx="170" cy="220" r="10" fill={CREAM} />
      <g clipPath="url(#cv-market-sentiment-clip)">
        <g className="feed">
          {Array.from({ length: 12 }, (_, i) => {
            const m = MOOD[i % 6]
            const y = 100 + i * 58
            const c = m > 0 ? UP : m < 0 ? DN : A
            return (
              <g key={i}>
                <rect x="336" y={y} width="276" height="50" rx="8" fill={NIGHT_2} stroke={CREAM} strokeOpacity=".12" />
                <rect x="336" y={y} width="4" height="50" fill={c} />
                <rect x="352" y={y + 13} width={[150, 120, 170, 136, 110, 160][i % 6]} height="7" rx="3" fill={CREAM} opacity=".85" />
                <rect x="352" y={y + 29} width={[100, 130, 84, 116, 140, 96][i % 6]} height="4" rx="2" fill={CREAM} opacity=".35" />
                <circle cx="586" cy={y + 25} r="12" fill={c} opacity=".2" />
                <path d={m > 0 ? `M580 ${y + 29} l6 -9 l6 9z` : m < 0 ? `M580 ${y + 21} l6 9 l6 -9z` : `M579 ${y + 25} h14`} fill={c} stroke={c} strokeWidth={m ? 0 : 3} />
              </g>
            )
          })}
        </g>
      </g>
    </Cover>
  )
}

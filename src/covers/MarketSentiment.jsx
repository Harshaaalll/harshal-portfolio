import { Cover, mat, ACCENT_LIGHT, CREAM } from './Frame.jsx'

const ID = 'market-sentiment'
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
    <Cover id={ID} accent="amber" dark title={['Market', 'Sentiment']} sub="Headlines, scored" size={66} css={css}>
      <defs>
        <clipPath id="cv-market-sentiment-clip">
          <rect x="336" y="96" width="276" height="232" />
        </clipPath>
      </defs>
      <rect x="0" y="51" width="640" height="34" fill={mat(ID, 'bezel')} />
      <rect x="0" y="55" width="640" height="26" fill="#070b0e" />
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
      {/* a dial in a steel rim */}
      <ellipse cx="176" cy="240" rx="136" ry="15" fill={mat(ID, 'shadow')} />
      <path d="M46 220 a124 124 0 0 1 248 0 v8 a8 8 0 0 1 -8 8 h-232 a8 8 0 0 1 -8 -8 z" fill={mat(ID, 'steel')} />
      <path d="M53 220 a117 117 0 0 1 234 0 v6 a4 4 0 0 1 -4 4 h-226 a4 4 0 0 1 -4 -4 z" fill={mat(ID, 'glass')} />
      <path d={arc(100, Math.PI, Math.PI * 0.62)} stroke={DN} strokeWidth="16" fill="none" />
      <path d={arc(100, Math.PI * 0.6, Math.PI * 0.4)} stroke={A} strokeWidth="16" fill="none" />
      <path d={arc(100, Math.PI * 0.38, 0)} stroke={UP} strokeWidth="16" fill="none" />
      <path d={arc(105, Math.PI, 0)} stroke="#fff" strokeOpacity=".28" strokeWidth="4" fill="none" />
      <path d={arc(94, Math.PI, 0)} stroke="#000" strokeOpacity=".28" strokeWidth="4" fill="none" />
      <path d={arc(78, Math.PI, 0)} stroke={CREAM} strokeOpacity=".2" strokeWidth="1.5" strokeDasharray="2 6" fill="none" />
      <g className="needle">
        <path d="M169 224 L174 140 L179 224Z" fill="#000" opacity=".4" />
        <path d="M165 222 L170 132 L175 222Z" fill={mat(ID, 'tube')} />
        <path d="M170 132 L175 222 H170Z" fill="#000" opacity=".25" />
      </g>
      <circle cx="170" cy="220" r="14" fill={mat(ID, 'knob')} />
      <circle cx="170" cy="220" r="5" fill={mat(ID, 'metal')} />
      <path d="M72 176 a104 104 0 0 1 70 -58 a150 150 0 0 0 -70 58z" fill="#fff" opacity=".12" />
      <g clipPath="url(#cv-market-sentiment-clip)">
        <g className="feed">
          {Array.from({ length: 12 }, (_, i) => {
            const m = MOOD[i % 6]
            const y = 100 + i * 58
            const c = m > 0 ? UP : m < 0 ? DN : A
            return (
              <g key={i}>
                <rect x="336" y={y + 3} width="276" height="49" rx="8" fill="#05080a" />
                <rect x="336" y={y} width="276" height="49" rx="8" fill={mat(ID, 'bezel')} />
                <rect x="337" y={y + 1} width="274" height="47" rx="7" fill={mat(ID, 'glass')} />
                <rect x="341" y={y + 8} width="4" height="33" rx="2" fill={c} />
                <rect x="352" y={y + 13} width={[150, 120, 170, 136, 110, 160][i % 6]} height="7" rx="3" fill={CREAM} opacity=".85" />
                <rect x="352" y={y + 29} width={[100, 130, 84, 116, 140, 96][i % 6]} height="4" rx="2" fill={CREAM} opacity=".35" />
                <circle cx="586" cy={y + 25} r="14" fill={mat(ID, 'metal')} />
                <circle cx="586" cy={y + 25} r="11.5" fill="#0b1014" />
                <path d={m > 0 ? `M580 ${y + 29} l6 -9 l6 9z` : m < 0 ? `M580 ${y + 21} l6 9 l6 -9z` : `M579 ${y + 25} h14`} fill={c} stroke={c} strokeWidth={m ? 0 : 3} />
              </g>
            )
          })}
        </g>
      </g>
    </Cover>
  )
}

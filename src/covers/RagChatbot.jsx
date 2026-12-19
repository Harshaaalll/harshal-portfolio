import { Cover, Lines, ACCENT, INK, PAPER_2 } from './Frame.jsx'

const A = ACCENT.teal
const pop = (n, a, b) =>
  `@keyframes rc-${n}{0%,${a}%{opacity:0;transform:translateY(10px)}${b}%,92%{opacity:1;transform:translateY(0)}100%{opacity:0}}.cv-rag-chatbot .${n}{animation:rc-${n} 7s ease-out infinite}`
const css = `
${pop('u', 2, 8)}${pop('b', 36, 42)}${pop('hl', 46, 52)}
.cv-rag-chatbot .ty{opacity:0;animation:rc-ty 7s linear infinite}
@keyframes rc-ty{0%,12%{opacity:0}14%,34%{opacity:1}36%,100%{opacity:0}}
.cv-rag-chatbot .dt{animation:rc-dt .9s ease-in-out infinite}
@keyframes rc-dt{50%{transform:translateY(-4px)}}
.cv-rag-chatbot .cl{stroke-dasharray:4 5;animation:rc-cl 1s linear infinite}
@keyframes rc-cl{to{stroke-dashoffset:-18}}
`

function Sheet({ x, y, r, hl }) {
  return (
    <g transform={`rotate(${r} ${x + 75} ${y + 100}) translate(${x} ${y})`}>
      <path d="M4 6 h118 l28 28 v172 h-146z" fill={INK} opacity=".12" />
      <path d="M0 0 h120 l30 30 v170 h-150z" fill={hl ? '#fffdf8' : PAPER_2} stroke={INK} strokeOpacity=".25" />
      <path d="M120 0 v30 h30" fill="none" stroke={INK} strokeOpacity=".25" />
      <rect x="14" y="16" width="64" height="8" rx="2" fill={INK} opacity=".7" />
      {hl && <rect className="hl" x="8" y="82" width="134" height="30" rx="3" fill={A} opacity=".3" />}
      <Lines x={14} y={44} w={120} n={10} gap={14} h={4} fill={INK} opacity=".3" />
    </g>
  )
}

export default function RagChatbotCover() {
  return (
    <Cover id="rag-chatbot" accent="teal" title={['Document', 'Chatbot']} sub="Ask your files" size={66} css={css}>
      <Sheet x={478} y={92} r={8} />
      <Sheet x={448} y={74} r={-2} />
      <Sheet x={418} y={64} r={-9} hl />
      <g className="u">
        <path d="M206 64 h170 a14 14 0 0 1 14 14 v18 a14 14 0 0 1 -14 14 h-150 l-12 12 v-12 h-8 a14 14 0 0 1 -14 -14 v-18 a14 14 0 0 1 14 -14z" fill={INK} />
        <rect x="216" y="80" width="130" height="5" rx="2.5" fill="#f2ebdd" opacity=".85" />
        <rect x="216" y="91" width="86" height="5" rx="2.5" fill="#f2ebdd" opacity=".6" />
      </g>
      <g className="ty">
        <rect x="60" y="136" width="74" height="34" rx="17" fill={A} opacity=".9" />
        {[80, 97, 114].map((x, i) => (
          <circle key={x} className="dt" cx={x} cy="153" r="4.5" fill="#fffdf8" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </g>
      <g className="b">
        <path d="M74 130 h244 a14 14 0 0 1 14 14 v50 a14 14 0 0 1 -14 14 h-244 a14 14 0 0 1 -14 -14 v-62 l-6 -16 l20 14z" fill={A} />
        <Lines x={76} y={148} w={230} n={3} gap={14} h={5} fill="#fffdf8" opacity=".9" />
        <rect x="76" y="190" width="40" height="10" rx="5" fill="#fffdf8" />
      </g>
      <path className="cl" d="M118 196 C 220 250, 360 210, 426 160" fill="none" stroke={A} strokeWidth="2.2" />
    </Cover>
  )
}

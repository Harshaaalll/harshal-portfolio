import { Cover, Lines, Shadow, mat, ACCENT, INK } from './Frame.jsx'

const ID = 'rag-chatbot'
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
      <ellipse cx="82" cy="200" rx="94" ry="14" fill={mat(ID, 'shadow')} />
      <path d="M5 6 h118 l30 30 v170 h-148z" fill="#b3a78f" />
      <path d="M2.5 3 h118 l30 30 v170 h-148z" fill="#d9cfba" />
      <path d="M0 0 h120 l30 30 v170 h-150z" fill={mat(ID, 'paper')} stroke="#a99d84" strokeWidth=".8" />
      <path d="M120 0 v24 q0 6 6 6 h24 z" fill="#c9bda3" />
      <path d="M120 0 v24 q0 6 6 6 h8 z" fill="#fff" opacity=".5" />
      <rect x="14" y="16" width="64" height="8" rx="2" fill={INK} opacity=".7" />
      {hl && <rect className="hl" x="8" y="82" width="134" height="30" rx="3" fill="#3fd0ae" opacity=".42" />}
      <Lines x={14} y={44} w={120} n={10} gap={14} h={4} fill={INK} opacity=".3" />
    </g>
  )
}

export default function RagChatbotCover() {
  return (
    <Cover id={ID} accent="teal" title={['Document', 'Chatbot']} sub="Ask your files" size={66} css={css}>
      <Sheet x={478} y={92} r={8} />
      <Sheet x={448} y={74} r={-2} />
      <Sheet x={418} y={64} r={-9} hl />
      <g className="u">
        <Shadow id={ID} x={296} y={124} rx={104} ry={9} />
        <path d="M206 64 h170 a14 14 0 0 1 14 14 v18 a14 14 0 0 1 -14 14 h-150 l-12 12 v-12 h-8 a14 14 0 0 1 -14 -14 v-18 a14 14 0 0 1 14 -14z" fill={mat(ID, 'dark')} />
        <rect x="200" y="67" width="182" height="14" rx="7" fill={mat(ID, 'gloss')} opacity=".4" />
        <rect x="216" y="80" width="130" height="5" rx="2.5" fill="#f2ebdd" opacity=".85" />
        <rect x="216" y="91" width="86" height="5" rx="2.5" fill="#f2ebdd" opacity=".6" />
      </g>
      <g className="ty">
        <Shadow id={ID} x={98} y={174} rx={42} />
        <rect x="60" y="136" width="74" height="34" rx="17" fill={mat(ID, 'acc')} />
        <rect x="68" y="138" width="58" height="12" rx="6" fill={mat(ID, 'gloss')} opacity=".55" />
        {[80, 97, 114].map((x, i) => (
          <circle key={x} className="dt" cx={x} cy="153" r="4.5" fill="#fffdf8" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </g>
      <g className="b">
        <Shadow id={ID} x={200} y={214} rx={142} ry={11} />
        <path d="M74 130 h244 a14 14 0 0 1 14 14 v50 a14 14 0 0 1 -14 14 h-244 a14 14 0 0 1 -14 -14 v-62 l-6 -16 l20 14z" fill={mat(ID, 'acc')} />
        <rect x="66" y="133" width="260" height="17" rx="8.5" fill={mat(ID, 'gloss')} opacity=".45" />
        <Lines x={76} y={148} w={230} n={3} gap={14} h={5} fill="#fffdf8" opacity=".9" />
        <rect x="76" y="190" width="40" height="10" rx="5" fill="#fffdf8" />
      </g>
      <path className="cl" d="M118 196 C 220 250, 360 210, 426 160" fill="none" stroke={A} strokeWidth="2.2" />
    </Cover>
  )
}

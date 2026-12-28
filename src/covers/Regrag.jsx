import { Cover, Lines, Shadow, mat, ACCENT, INK } from './Frame.jsx'

const ID = 'regrag'
const A = ACCENT.teal
const STAMP = '#b5453a'
const css = `
.cv-regrag .pen{transform:translateX(168px);animation:regrag-pen 6s ease-in-out infinite}
@keyframes regrag-pen{0%,6%{transform:translateX(0);opacity:1}26%,34%{transform:translateX(168px);opacity:1}42%,92%{transform:translate(200px,-30px);opacity:0}100%{transform:translateX(0);opacity:1}}
.cv-regrag .hl{transform-origin:left center;animation:regrag-hl 6s ease-in-out infinite}
@keyframes regrag-hl{0%,6%{transform:scaleX(0)}26%,72%{transform:scaleX(1)}86%,100%{transform:scaleX(0)}}
.cv-regrag .cite{stroke-dasharray:5 6;animation:regrag-flow 1.4s linear infinite}
@keyframes regrag-flow{to{stroke-dashoffset:-22}}
.cv-regrag .st{transform:rotate(-14deg);animation:regrag-st 6s ease-out infinite}
@keyframes regrag-st{0%,48%{opacity:0;transform:scale(1.9) rotate(-14deg)}55%{opacity:1;transform:scale(.94) rotate(-14deg)}59%,90%{opacity:.92;transform:scale(1) rotate(-14deg)}100%{opacity:0;transform:scale(1) rotate(-14deg)}}
`

// A sheet with thickness: two edges below it, a soft shadow and light falling across it.
function Page({ x, y, r, children }) {
  return (
    <g transform={`rotate(${r} ${x + 100} ${y + 135}) translate(${x} ${y})`}>
      <ellipse cx="108" cy="272" rx="124" ry="18" fill={mat(ID, 'shadow')} />
      <rect x="7" y="8" width="200" height="270" rx="3" fill="#b3a78f" />
      <rect x="3.5" y="4" width="200" height="270" rx="3" fill="#d9cfba" />
      <rect width="200" height="270" rx="3" fill={mat(ID, 'paper')} stroke="#a99d84" strokeWidth=".8" />
      {children}
    </g>
  )
}

// A highlighter pen, drawn upright with its tip at 0,0.
function Pen() {
  return (
    <g transform="rotate(12)">
      <path d="M-5 0 l10 -5 v-11 h-10 z" fill={mat(ID, 'acc')} />
      <path d="M-9 -16 h18 l4 -14 h-26 z" fill={mat(ID, 'metal')} />
      <rect x="-13" y="-112" width="26" height="82" rx="4" fill={mat(ID, 'penBody')} />
      <rect x="-13" y="-90" width="26" height="30" fill="#fbf8f1" opacity=".9" />
      <rect x="-13" y="-120" width="26" height="14" rx="4" fill={mat(ID, 'metal')} />
      <rect x="-8" y="-108" width="4" height="74" rx="2" fill="#fff" opacity=".5" />
    </g>
  )
}

export default function RegragCover() {
  return (
    <Cover id="regrag" accent="teal" title="CiteClause" sub="Cited or not found" size={92} css={css}>
      <defs>
        <linearGradient id="cv-regrag-penBody">
          <stop offset="0" stopColor="#0a6657" /><stop offset=".3" stopColor="#5fd3b8" /><stop offset=".6" stopColor="#0e8a76" /><stop offset="1" stopColor="#064438" />
        </linearGradient>
      </defs>
      <rect x="0" y="300" width="640" height="100" fill={`url(#cv-regrag-dots)`} opacity=".14" />
      <Page x={250} y={74} r={-9}>
        <Lines x={22} y={30} w={150} n={14} gap={15} fill={INK} opacity=".22" />
      </Page>
      <Page x={400} y={64} r={4}>
        <rect x="22" y="24" width="90" height="9" rx="2" fill={INK} opacity=".8" />
        <Lines x={22} y={50} w={156} n={4} gap={15} fill={INK} opacity=".3" />
        <rect className="a hl" x="16" y="106" width="168" height="34" rx="3" fill="#3fd0ae" opacity=".42" />
        <Lines x={22} y={112} w={150} n={2} gap={15} fill={INK} opacity=".75" start={2} />
        <Lines x={22} y={156} w={156} n={6} gap={15} fill={INK} opacity=".3" start={4} />
        <g transform="translate(18 132)"><g className="pen"><Pen /></g></g>
      </Page>
      <path className="cite" d="M412 180 C 350 170, 330 120, 268 112" fill="none" stroke={A} strokeWidth="2.5" />
      <g transform="translate(206 96)">
        <Shadow id={ID} x={33} y={32} rx={40} ry={9} />
        <rect width="62" height="30" rx="15" fill={mat(ID, 'acc')} />
        <rect x="5" y="2.5" width="52" height="11" rx="5.5" fill={mat(ID, 'gloss')} opacity=".7" />
        <path d="M18 15h26M36 8l8 7-8 7" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      <g transform="translate(476 236)">
        <g className="a st" fill="none" stroke={STAMP}>
          <circle cx="44" cy="44" r="42" strokeWidth="4" />
          <circle cx="44" cy="44" r="34" strokeWidth="1.5" strokeDasharray="3 4" />
          <path d="M22 66 L66 22" strokeWidth="7" strokeLinecap="round" />
          <circle cx="44" cy="44" r="16" strokeWidth="5" />
        </g>
      </g>
    </Cover>
  )
}

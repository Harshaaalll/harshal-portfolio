import { Cover, Lines, ACCENT, INK, PAPER_2 } from './Frame.jsx'

const A = ACCENT.teal
const STAMP = '#b5453a'
const css = `
.cv-regrag .hl{transform-origin:left center;animation:regrag-hl 6s ease-in-out infinite}
@keyframes regrag-hl{0%,6%{transform:scaleX(0)}26%,72%{transform:scaleX(1)}86%,100%{transform:scaleX(0)}}
.cv-regrag .cite{stroke-dasharray:5 6;animation:regrag-flow 1.4s linear infinite}
@keyframes regrag-flow{to{stroke-dashoffset:-22}}
.cv-regrag .st{transform:rotate(-14deg);animation:regrag-st 6s ease-out infinite}
@keyframes regrag-st{0%,48%{opacity:0;transform:scale(1.9) rotate(-14deg)}55%{opacity:1;transform:scale(.94) rotate(-14deg)}59%,90%{opacity:.92;transform:scale(1) rotate(-14deg)}100%{opacity:0;transform:scale(1) rotate(-14deg)}}
`

function Page({ x, y, r, shade, children }) {
  return (
    <g transform={`rotate(${r} ${x + 100} ${y + 135}) translate(${x} ${y})`}>
      <rect x="4" y="6" width="200" height="270" rx="4" fill={INK} opacity=".12" />
      <rect width="200" height="270" rx="4" fill={shade} stroke={INK} strokeOpacity=".25" />
      {children}
    </g>
  )
}

export default function RegragCover() {
  return (
    <Cover id="regrag" accent="teal" title="CiteClause" sub="Cited or not found" size={92} css={css}>
      <rect x="0" y="300" width="640" height="100" fill={`url(#cv-regrag-dots)`} opacity=".14" />
      <Page x={250} y={74} r={-9} shade={PAPER_2}>
        <Lines x={22} y={30} w={150} n={14} gap={15} fill={INK} opacity=".22" />
      </Page>
      <Page x={400} y={64} r={4} shade="#fbf8f1">
        <rect x="22" y="24" width="90" height="9" rx="2" fill={INK} opacity=".8" />
        <Lines x={22} y={50} w={156} n={4} gap={15} fill={INK} opacity=".3" />
        <rect className="a hl" x="16" y="106" width="168" height="34" rx="3" fill={A} opacity=".28" />
        <Lines x={22} y={112} w={150} n={2} gap={15} fill={INK} opacity=".75" start={2} />
        <Lines x={22} y={156} w={156} n={6} gap={15} fill={INK} opacity=".3" start={4} />
        <rect x="10" y="104" width="4" height="38" fill={A} />
      </Page>
      <path className="cite" d="M412 180 C 350 170, 330 120, 268 112" fill="none" stroke={A} strokeWidth="2.5" />
      <g transform="translate(206 96)">
        <rect width="62" height="30" rx="15" fill={A} />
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

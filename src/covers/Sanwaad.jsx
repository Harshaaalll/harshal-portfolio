import { Cover, ACCENT, INK } from './Frame.jsx'

const A = ACCENT.amber
const NODES = [150, 290, 430]
const css = `
.cv-sanwaad .tk{transform:translate(430px,104px);animation:sw-tk 7s ease-in-out infinite}
@keyframes sw-tk{0%{opacity:0;transform:translate(50px,104px)}5%{opacity:1;transform:translate(60px,104px)}15%,25%{transform:translate(150px,104px)}35%,45%{transform:translate(290px,104px)}55%,65%{transform:translate(430px,104px)}78%{opacity:1;transform:translate(540px,262px)}84%,100%{opacity:0;transform:translate(540px,280px)}}
.cv-sanwaad .ring{opacity:0;animation:sw-ring 7s ease-out infinite}
@keyframes sw-ring{0%{opacity:0;transform:scale(.8)}3%{opacity:.9}14%{opacity:0;transform:scale(1.8)}100%{opacity:0}}
.cv-sanwaad .seal{animation:sw-seal 7s ease-out infinite}
@keyframes sw-seal{0%,78%{opacity:0;transform:scale(1.7) rotate(-20deg)}84%{opacity:1;transform:scale(.94) rotate(4deg)}88%,96%{opacity:1;transform:scale(1) rotate(0)}100%{opacity:0}}
.cv-sanwaad .flow{stroke-dasharray:2 8;animation:sw-flow 1.2s linear infinite}
@keyframes sw-flow{to{stroke-dashoffset:-20}}
`
const ICONS = [
  // triage tag
  'M-10 -8 h12 l8 8 -8 8 h-12 z M-5 0 h0.1',
  // retrieve: stacked docs
  'M-10 -10 h14 v18 h-14 z M-6 -14 h14 v18',
  // policy shield
  'M0 -12 l11 4 v6 c0 8 -5 12 -11 14 c-6 -2 -11 -6 -11 -14 v-6 z',
]

function star(r1, r2, n) {
  let d = ''
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1
    const t = (Math.PI * i) / n
    d += `${i ? 'L' : 'M'}${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`
  }
  return d + 'Z'
}

export default function SanwaadCover() {
  return (
    <Cover id="sanwaad" accent="amber" title="Sanwaad" sub="Complaint to resolution" size={100} css={css}>
      <path className="flow" d="M40 150 H430 C 500 150, 540 190, 540 250" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity=".55" />
      {NODES.map((x, i) => (
        <g key={x} transform={`translate(${x} 150)`}>
          <circle className="a ring" r="30" fill="none" stroke={A} strokeWidth="3" style={{ animationDelay: `${1.05 + i * 1.4}s` }} />
          <circle r="27" fill="#fbf8f1" stroke={INK} strokeWidth="2.5" />
          <path d={ICONS[i]} fill="none" stroke={i === 2 ? A : INK} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="-16" y="36" width="32" height="5" rx="2.5" fill={INK} opacity=".25" />
        </g>
      ))}
      <g transform="translate(540 300)">
        <g className="a seal">
          <path d={star(52, 44, 18)} fill={A} />
          <circle r="34" fill="none" stroke="#fbf3e2" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M-15 1 l10 10 l20 -22" fill="none" stroke="#fbf3e2" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <g className="tk">
        <g transform="translate(-26 -18)">
          <path d="M0 0 h42 l10 10 v26 h-52 z" fill="#fffdf8" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M42 0 v10 h10" fill="none" stroke={INK} strokeWidth="2" />
          <rect x="7" y="11" width="24" height="4" rx="2" fill={A} />
          <rect x="7" y="20" width="36" height="3" rx="1.5" fill={INK} opacity=".4" />
          <rect x="7" y="27" width="28" height="3" rx="1.5" fill={INK} opacity=".4" />
        </g>
      </g>
    </Cover>
  )
}

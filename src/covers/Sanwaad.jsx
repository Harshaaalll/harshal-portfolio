import { Cover, Shadow, mat, ACCENT, INK } from './Frame.jsx'

const ID = 'sanwaad'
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
// Small solid objects: a paper tag, two folders, a shield.
const ICONS = [
  <>
    <path d="M-15 -9 h17 l12 10 -12 10 h-17 z" fill={mat(ID, 'acc')} />
    <path d="M-15 -9 h17 l12 10 h-29 z" fill="#fff" opacity=".22" />
    <circle cx="5" cy="1" r="2.8" fill="#fbf8f1" stroke="#7f4d10" strokeWidth="1" />
  </>,
  <>
    <path d="M-8 -14 h18 v22 h-18 z" fill="#b8ae9b" />
    <path d="M-13 -9 h18 v23 h-18 z" fill={mat(ID, 'paper')} stroke="#a99e88" strokeWidth=".8" />
    <path d="M-9 -3 h10 M-9 2 h10 M-9 7 h6" stroke="#6b6354" strokeWidth="1.8" />
  </>,
  <>
    <path d="M0 -16 l14 5 v8 c0 10 -6 15 -14 18 c-8 -3 -14 -8 -14 -18 v-8 z" fill={mat(ID, 'steel')} />
    <path d="M0 -12.5 l10.5 4 v6 c0 8 -4.5 11.5 -10.5 14 c-6 -2.5 -10.5 -6 -10.5 -14 v-6 z" fill={mat(ID, 'acc')} />
    <path d="M0 -12.5 v24 c-6 -2.5 -10.5 -6 -10.5 -14 v-6 z" fill="#fff" opacity=".25" />
  </>,
]

// Melted wax: a circle with an uneven edge, closed as one smooth curve.
const BLOB = (() => {
  const pts = Array.from({ length: 14 }, (_, i) => {
    const t = (Math.PI * 2 * i) / 14
    const r = 50 + [3, -1, 4, 0, 2, -3, 5, 1, -2, 3, 0, 4, -2, 1][i]
    return [r * Math.cos(t), r * Math.sin(t)]
  })
  const mid = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`
  return pts.reduce((d, p, i) => `${d} Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, pts[(i + 1) % 14])}`, `M${mid(pts[13], pts[0])}`) + 'Z'
})()

export default function SanwaadCover() {
  return (
    <Cover id="sanwaad" accent="amber" title="Sanwaad" sub="Complaint to resolution" size={100} css={css}>
      <path className="flow" d="M40 150 H430 C 500 150, 540 190, 540 250" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity=".55" />
      {NODES.map((x, i) => (
        <g key={x} transform={`translate(${x} 150)`}>
          <Shadow id={ID} x={3} y={31} rx={36} ry={11} />
          <circle className="a ring" r="33" fill="none" stroke={A} strokeWidth="3" style={{ animationDelay: `${1.05 + i * 1.4}s` }} />
          <circle r="31" fill={mat(ID, 'steel')} />
          <circle r="27" fill="#6d6555" opacity=".45" />
          <circle cy="1" r="26" fill={mat(ID, 'paper')} />
          {ICONS[i]}
        </g>
      ))}
      {/* wax seal */}
      <g transform="translate(540 300)">
        <g className="a seal">
          <ellipse cx="4" cy="9" rx="62" ry="58" fill={mat(ID, 'shadow')} />
          <path d={BLOB} fill={mat(ID, 'accBall')} />
          <path d="M-44 -14 a46 46 0 0 1 48 -32" fill="none" stroke="#ffe9bd" strokeOpacity=".75" strokeWidth="4" strokeLinecap="round" />
          <circle r="35" fill="#8a5414" opacity=".55" />
          <circle cy="1.6" r="34" fill={mat(ID, 'acc')} />
          <circle r="29" fill="none" stroke="#7f4d10" strokeOpacity=".5" strokeWidth="1.5" strokeDasharray="2 4" />
          <path d="M-15 3 l10 10 l20 -22" fill="none" stroke="#6b3f0a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-15 1 l10 10 l20 -22" fill="none" stroke="#fde3b0" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      {/* the complaint letter */}
      <g className="tk">
        <g transform="translate(-30 -26) rotate(-3)">
          <ellipse cx="33" cy="48" rx="40" ry="8" fill={mat(ID, 'shadow')} />
          <path d="M0 0 h46 l14 13 v33 h-60 z" fill={mat(ID, 'paper')} stroke="#b7ab92" strokeWidth=".8" />
          <path d="M46 0 v10 q0 3 3 3 h11 z" fill="#cfc3a9" />
          <path d="M0 23 h60" stroke="#000" strokeOpacity=".08" strokeWidth="1.5" />
          <rect x="8" y="9" width="26" height="4.5" rx="1" fill={A} />
          <path d="M8 21 h42 M8 28 h36 M8 35 h40" stroke="#6b6354" strokeOpacity=".6" strokeWidth="2.2" />
        </g>
      </g>
    </Cover>
  )
}

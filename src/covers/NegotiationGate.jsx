import { Cover, ACCENT, INK, PAPER_2 } from './Frame.jsx'

// A gate on a track: one proposed move passes (bar lifts, tick), the next is stopped (cross).
// Base attributes are the finished picture, so reduced motion still shows both outcomes.
const A = ACCENT.rose
const OK = ACCENT.teal
const GX = 360 // gate x
const TY = 150 // track y
// Concession ladder on the right: the second step is the current offer.
const STEPS = [0, 1, 2, 3]

const css = `
.cv-negotiation-gate .pass{animation:ng-pass 6s ease-in-out infinite}
@keyframes ng-pass{0%{transform:translateX(-300px);opacity:0}6%{opacity:1}30%{transform:translateX(-120px)}46%,88%{transform:translateX(0);opacity:1}100%{transform:translateX(0);opacity:0}}
.cv-negotiation-gate .stop{animation:ng-stop 6s ease-in-out infinite}
@keyframes ng-stop{0%,40%{transform:translateX(-150px);opacity:0}48%{opacity:1}66%,90%{transform:translateX(0);opacity:1}100%{opacity:0}}
.cv-negotiation-gate .bar{transform-box:fill-box;transform-origin:left center;animation:ng-bar 6s ease-in-out infinite}
@keyframes ng-bar{0%,24%{transform:rotate(0)}30%,40%{transform:rotate(-62deg)}46%,100%{transform:rotate(0)}}
.cv-negotiation-gate .tick{animation:ng-pop 6s ease-out infinite}
@keyframes ng-pop{0%,44%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1.15)}54%,90%{opacity:1;transform:scale(1)}100%{opacity:0}}
.cv-negotiation-gate .cross{animation:ng-x 6s ease-out infinite}
@keyframes ng-x{0%,64%{opacity:0;transform:scale(.3)}70%{opacity:1;transform:scale(1.15)}74%,90%{opacity:1;transform:scale(1)}100%{opacity:0}}
`

function Bubble({ x, y, fill }) {
  return (
    <g>
      <rect x={x} y={y} width="74" height="44" rx="12" fill={fill} />
      <path d={`M${x + 16} ${y + 44} l-6 12 l16 -12 z`} fill={fill} />
      <rect x={x + 12} y={y + 12} width="50" height="6" rx="3" fill="#fdfbf6" opacity=".9" />
      <rect x={x + 12} y={y + 25} width="34" height="6" rx="3" fill="#fdfbf6" opacity=".7" />
    </g>
  )
}

export default function NegotiationGateCover() {
  return (
    <Cover id="negotiation-gate" accent="rose" title={['Negotiation', 'Gate']} sub="Policy decides first" size={64} css={css}>
      {/* track */}
      <rect x="40" y={TY + 34} width="570" height="5" rx="2.5" fill={INK} opacity=".18" />
      {/* passed move, already through the gate */}
      <g className="a pass">
        <Bubble x={GX + 70} y={TY - 30} fill={INK} />
      </g>
      <g transform={`translate(${GX + 150} ${TY - 34})`}>
        <g className="a tick">
          <circle cx="0" cy="0" r="15" fill={OK} />
          <path d="M-7 0 l5 5 l9 -10" stroke="#fdfbf6" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      {/* stopped move, waiting in front of the gate */}
      <g className="a stop">
        <Bubble x={GX - 110} y={TY - 30} fill={A} />
      </g>
      <g transform={`translate(${GX - 28} ${TY - 34})`}>
        <g className="a cross">
          <circle cx="0" cy="0" r="15" fill={A} />
          <path d="M-6 -6 l12 12 M6 -6 l-12 12" stroke="#fdfbf6" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      </g>
      {/* gate: post plus lifting bar */}
      <rect x={GX - 8} y={TY - 70} width="16" height="108" rx="4" fill={INK} />
      <rect className="a bar" x={GX + 4} y={TY - 6} width="150" height="12" rx="6" fill={PAPER_2} stroke={INK} strokeWidth="3" />
      <rect x={GX + 30} y={TY - 6} width="18" height="12" fill={A} opacity=".9" />
      <rect x={GX + 84} y={TY - 6} width="18" height="12" fill={A} opacity=".9" />
      <circle cx={GX} cy={TY} r="10" fill={A} stroke={INK} strokeWidth="3" />
      {/* concession ladder: offers only step down, one at a time */}
      <g transform="translate(430 226)">
        {STEPS.map((i) => (
          <rect
            key={i}
            x={i * 44}
            y={i * 22}
            width="40"
            height={110 - i * 22}
            rx="4"
            fill={i === 1 ? A : INK}
            opacity={i === 1 ? 0.95 : 0.22}
          />
        ))}
      </g>
    </Cover>
  )
}

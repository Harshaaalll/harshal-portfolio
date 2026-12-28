import { Cover, Pin, Shadow, mat } from './Frame.jsx'

// A car-park barrier on a kerb: one proposed move passes (bar lifts, tick), the next is stopped (cross).
// Base attributes are the finished picture, so reduced motion still shows both outcomes.
const ID = 'negotiation-gate'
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
.cv-negotiation-gate .go{opacity:0;animation:ng-go 6s linear infinite}
@keyframes ng-go{0%,24%{opacity:0}27%,43%{opacity:1}46%,100%{opacity:0}}
`

// A soft plastic speech bubble with its shadow on the kerb.
function Bubble({ x, y, fill }) {
  return (
    <g>
      <Shadow id={ID} x={x + 38} y={y + 64} rx={46} />
      <path d={`M${x + 14} ${y + 42} l-7 16 l22 -15 z`} fill={mat(ID, fill)} />
      <rect x={x} y={y} width="76" height="46" rx="13" fill={mat(ID, fill)} />
      <rect x={x + 5} y={y + 3} width="66" height="17" rx="9" fill={mat(ID, 'gloss')} opacity=".55" />
      <rect x={x + 13} y={y + 15} width="50" height="5.5" rx="2.75" fill="#fdfbf6" />
      <rect x={x + 13} y={y + 27} width="34" height="5.5" rx="2.75" fill="#fdfbf6" opacity=".8" />
    </g>
  )
}

export default function NegotiationGateCover() {
  return (
    <Cover id={ID} accent="rose" title={['Negotiation', 'Gate']} sub="Policy decides first" size={64} css={css}>
      {/* kerb */}
      <Shadow id={ID} x={325} y={TY + 50} rx={300} ry={13} />
      <rect x="40" y={TY + 34} width="570" height="12" rx="3" fill={mat(ID, 'stone')} />
      <rect x="40" y={TY + 34} width="570" height="3" rx="1.5" fill="#fff" opacity=".55" />
      {/* passed move, already through the gate */}
      <g className="a pass">
        <Bubble x={GX + 170} y={TY - 29} fill="dark" />
      </g>
      <g transform={`translate(${GX + 246} ${TY - 34})`}>
        <g className="a tick"><Pin id={ID} /></g>
      </g>
      {/* stopped move, waiting in front of the gate */}
      <g className="a stop">
        <Bubble x={GX - 122} y={TY - 29} fill="acc" />
      </g>
      <g transform={`translate(${GX - 42} ${TY - 34})`}>
        <g className="a cross"><Pin id={ID} ok={false} /></g>
      </g>
      {/* barrier: signal lamp, steel cabinet, striped arm on a hinge */}
      <Shadow id={ID} x={GX + 4} y={TY + 37} rx={42} ry={8} />
      <path d={`M${GX - 9} ${TY - 74} v-7 a9 9 0 0 1 18 0 v7 z`} fill={mat(ID, 'accBall')} />
      <path className="go" d={`M${GX - 9} ${TY - 74} v-7 a9 9 0 0 1 18 0 v7 z`} fill={mat(ID, 'okBall')} />
      <rect x={GX - 13} y={TY - 75} width="26" height="6" rx="2" fill={mat(ID, 'steel')} />
      <rect x={GX - 18} y={TY - 70} width="36" height="104" rx="5" fill={mat(ID, 'metal')} />
      <rect x={GX - 11} y={TY + 14} width="22" height="13" rx="2" fill="#0c0f11" opacity=".55" />
      {[0, 4, 8].map((d) => <rect key={d} x={GX - 8} y={TY + 16.5 + d} width="16" height="1.4" fill="#aab3b9" opacity=".5" />)}
      <rect x={GX - 25} y={TY + 30} width="50" height="7" rx="2" fill={mat(ID, 'steel')} />
      <g className="a bar">
        <rect x={GX} y={TY - 8} width="156" height="16" rx="5" fill={mat(ID, 'tube')} />
        {[34, 76, 118].map((d) => (
          <path key={d} d={`M${GX + d} ${TY - 8} h22 l-8 16 h-22 z`} fill={mat(ID, 'acc')} />
        ))}
        <rect x={GX + 4} y={TY - 5.5} width="148" height="3" rx="1.5" fill="#fff" opacity=".6" />
      </g>
      <circle cx={GX + 1} cy={TY + 2} r="16" fill="#000" opacity=".28" />
      <circle cx={GX} cy={TY} r="15" fill={mat(ID, 'knob')} />
      <circle cx={GX} cy={TY} r="6" fill={mat(ID, 'metal')} />
      <path d={`M${GX - 3.5} ${TY} h7`} stroke="#dfe4e7" strokeWidth="1.6" />
      {/* concession ladder: offers only step down, one at a time */}
      <Shadow id={ID} x={520} y={338} rx={104} ry={10} />
      <g transform="translate(428 226)">
        {STEPS.map((i) => {
          const x = i * 45
          const y = i * 22
          const h = 110 - y
          const lit = i === 1
          return (
            <g key={i}>
              <path d={`M${x + 34} ${y} l9 -8 v${h} l-9 8 z`} fill={lit ? '#6d2438' : '#7d7568'} />
              <path d={`M${x} ${y} l9 -8 h34 l-9 8 z`} fill={lit ? '#f3b3c1' : '#e6dfd1'} />
              <rect x={x} y={y} width="34" height={h} fill={mat(ID, lit ? 'acc' : 'stone')} />
            </g>
          )
        })}
      </g>
    </Cover>
  )
}

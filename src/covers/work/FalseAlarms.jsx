import { Cover, Shadow, mat, INK } from '../Frame.jsx'
import { Brass, Desk, Screw } from './parts.jsx'

// Matches drop out of a wall chute onto a brass flap. Each slip carries a small meter of how sure the match is.
// Weak ones are tipped into the wire bin; the strong one goes to the review tray.
// Base state is the finished picture: scraps in the bin, one slip in the tray.
const ID = 'work-filter'
const c = `cv-${ID}`
const PX = 320 // flap pivot
const PY = 196
const WEAK = [0, 1.3, 4.3, 5.6] // seconds; the strong slip drops in between, at 2.5 s
const GREEN = '#0e8a76'

const css = `
.${c} .weak{opacity:0;animation:wf-weak 9s ease-in infinite both}
@keyframes wf-weak{0%{opacity:0;transform:translate(320px,110px)}3%{opacity:1}9%{transform:translate(320px,172px)}19%{transform:translate(168px,214px) rotate(-50deg)}23%{opacity:1;transform:translate(160px,270px) rotate(-80deg)}24%,100%{opacity:0;transform:translate(160px,270px) rotate(-80deg)}}
.${c} .strong{transform:translate(488px,276px);animation:wf-strong 9s ease-in infinite}
@keyframes wf-strong{0%,28%{opacity:0;transform:translate(320px,110px)}31%{opacity:1}38%{transform:translate(320px,172px)}48%{transform:translate(470px,230px) rotate(30deg)}53%,92%{opacity:1;transform:translate(488px,276px)}100%{opacity:0;transform:translate(488px,276px)}}
.${c} .flap{transform-origin:${PX}px ${PY}px;transform:rotate(-20deg);animation:wf-flap 9s ease-in-out infinite}
@keyframes wf-flap{0%,34%{transform:rotate(-20deg)}38%,49%{transform:rotate(20deg)}54%,100%{transform:rotate(-20deg)}}
`

// One match on a slip of paper: two lines of writing and a meter, short and red when weak, long and green when strong.
const Slip = ({ strong }) => (
  <>
    <rect x="-27" y="-19" width="54" height="38" rx="2.5" fill="#000" opacity=".18" transform="translate(2 3)" />
    <rect x="-27" y="-19" width="54" height="38" rx="2.5" fill={mat(ID, 'paper')} stroke="#a99d84" strokeWidth="1" />
    <rect x="-19" y="-12" width="34" height="4.5" rx="2.2" fill={INK} opacity=".36" />
    <rect x="-19" y="-3" width="24" height="4.5" rx="2.2" fill={INK} opacity=".36" />
    <rect x="-19" y="8" width="38" height="5.5" rx="2.7" fill={INK} opacity=".14" />
    <rect x="-19" y="8" width={strong ? 33 : 9} height="5.5" rx="2.7" fill={strong ? GREEN : mat(ID, 'acc')} />
  </>
)

export default function FalseAlarms() {
  return (
    <Cover id={ID} accent="rose" css={css}>
      <defs>
        <pattern id={`${c}-mesh`} width="11" height="11" patternUnits="userSpaceOnUse">
          <path d="M0 0 L11 11 M11 0 L0 11" stroke="#9aa5ad" strokeWidth="1.3" />
        </pattern>
        <Brass id={ID} />
      </defs>
      <Desk id={ID} y={300} />

      {/* steel chute fixed to the wall */}
      <rect x="226" y="0" width="188" height="14" fill="#000" opacity=".12" />
      <path d="M236 0 h168 v46 l-46 74 h-76 l-46 -74 z" fill={mat(ID, 'steel')} />
      <path d="M236 0 h18 v46 l46 74 h-18 l-46 -74 z" fill="#fff" opacity=".4" />
      <path d="M404 0 v46 l-46 74 h-12 l46 -74 v-46 z" fill="#000" opacity=".16" />
      <path d="M236 46 h168" stroke="#000" strokeOpacity=".22" strokeWidth="1.5" />
      <Screw id={ID} x={252} y={22} r={4} turn={30} />
      <Screw id={ID} x={388} y={22} r={4} turn={-40} />

      {/* wire bin with crumpled scraps: slips fall in behind its front */}
      <Shadow id={ID} x={160} y={338} rx={92} ry={9} />
      <path d="M96 246 h128 l-13 88 h-102 z" fill="#2b3238" opacity=".5" />
      {[[128, 244, 17], [162, 232, 19], [194, 246, 16]].map(([x, y, r]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill="#efe7d6" stroke="#a99d84" strokeWidth="1.2" />
          <path d={`M${x - r * 0.6} ${y - 2} l${r * 0.5} -${r * 0.45} l${r * 0.45} ${r * 0.55} l${r * 0.4} -${r * 0.3}`} fill="none" stroke="#a99d84" strokeWidth="1.4" />
          <path d={`M${x - r * 0.3} ${y + r * 0.5} l${r * 0.5} -${r * 0.3}`} fill="none" stroke="#a99d84" strokeWidth="1.2" />
        </g>
      ))}
      {WEAK.map((t) => (
        <g key={t} className="weak" style={{ animationDelay: `${t}s` }}><Slip /></g>
      ))}
      <path d="M96 246 h128 l-13 88 h-102 z" fill="#3a444b" opacity=".55" />
      <path d="M96 246 h128 l-13 88 h-102 z" fill={`url(#${c}-mesh)`} />
      <rect x="107" y="328" width="106" height="9" rx="4.5" fill={mat(ID, 'metal')} />
      <rect x="88" y="239" width="144" height="12" rx="6" fill={mat(ID, 'steel')} />
      <rect x="92" y="240.5" width="136" height="2.5" rx="1.2" fill="#fff" opacity=".6" />

      {/* wooden review tray with a brass label holder */}
      <Shadow id={ID} x={488} y={338} rx={104} ry={9} />
      <rect x="402" y="282" width="172" height="52" rx="6" fill={mat(ID, 'wood')} />
      <rect x="412" y="288" width="152" height="22" rx="3" fill="#000" opacity=".38" />
      <g className="strong"><Slip strong /></g>
      <rect x="402" y="300" width="172" height="34" rx="6" fill={mat(ID, 'wood')} />
      <rect x="402" y="300" width="172" height="3" rx="1.5" fill="#fff" opacity=".4" />
      <path d="M402 316 C 450 312, 520 321, 574 317" fill="none" stroke="#5b3a1a" strokeOpacity=".3" />
      <rect x="462" y="309" width="52" height="18" rx="3" fill={mat(ID, 'brass')} />
      <rect x="466" y="312.5" width="44" height="11" rx="1.5" fill={mat(ID, 'paper')} />

      {/* the flap on its post */}
      <rect x={PX - 46} y="328" width="92" height="11" rx="5" fill={mat(ID, 'steel')} />
      <Screw id={ID} x={PX - 32} y={333.5} r={3} turn={20} />
      <Screw id={ID} x={PX + 32} y={333.5} r={3} turn={70} />
      <rect x={PX - 5} y={PY} width="10" height="134" fill={mat(ID, 'metal')} />
      <g className="flap">
        <rect x={PX - 76} y={PY - 5} width="152" height="14" rx="4" fill="#000" opacity=".25" />
        <rect x={PX - 76} y={PY - 8} width="152" height="14" rx="4" fill={mat(ID, 'brass')} />
        <rect x={PX - 76} y={PY - 8} width="152" height="14" rx="4" fill={`url(#${c}-acc)`} opacity=".35" />
        <rect x={PX - 70} y={PY - 6.5} width="140" height="3" rx="1.5" fill="#fff" opacity=".55" />
        <rect x={PX - 76} y={PY - 14} width="6" height="14" rx="2" fill={mat(ID, 'brass')} />
        <rect x={PX + 70} y={PY - 14} width="6" height="14" rx="2" fill={mat(ID, 'brass')} />
      </g>
      <circle cx={PX} cy={PY} r="10" fill={mat(ID, 'knob')} />
      <circle cx={PX} cy={PY} r="3" fill="#000" opacity=".5" />
      {/* the chute's mouth, drawn last so each slip comes out from behind it */}
      <rect x="276" y="116" width="88" height="16" rx="4" fill={mat(ID, 'metal')} />
      <rect x="284" y="126" width="72" height="6" rx="2" fill="#0c1013" />
    </Cover>
  )
}

import { Cover, Shadow, mat, tone, INK } from '../Frame.jsx'

// A clipboard checklist: three practices get flagged, then the padlock snaps shut on them.
// Base state is the finished picture: rows flagged, lock closed.
const ID = 'work-audit'
const A = tone('amber', false)
const RED = '#b5453a'
const OK = '#0e8a76'
// [bar width, flagged]
const ROWS = [[132, 0], [108, 1], [140, 1], [96, 0], [122, 1]]

const css = `
.cv-work-audit .f0{animation:wa-f0 8s ease-out infinite}
.cv-work-audit .f1{animation:wa-f1 8s ease-out infinite}
.cv-work-audit .f2{animation:wa-f2 8s ease-out infinite}
@keyframes wa-f0{0%,9%{opacity:0}13%,92%{opacity:1}100%{opacity:0}}
@keyframes wa-f1{0%,21%{opacity:0}25%,92%{opacity:1}100%{opacity:0}}
@keyframes wa-f2{0%,33%{opacity:0}37%,92%{opacity:1}100%{opacity:0}}
.cv-work-audit .shackle{animation:wa-sh 8s ease-in infinite}
@keyframes wa-sh{0%,46%{transform:translateY(-28px)}51%,93%{transform:translateY(0)}100%{transform:translateY(-28px)}}
.cv-work-audit .lock{animation:wa-lock 8s ease-out infinite}
@keyframes wa-lock{0%,50%{transform:translateY(0)}53%{transform:translateY(6px)}57%,100%{transform:translateY(0)}}
`

export default function AuditLock() {
  let flag = 0
  return (
    <Cover id={ID} accent="amber" css={css}>
      {/* clipboard */}
      <Shadow id={ID} x={200} y={356} rx={150} ry={13} />
      <rect x="70" y="62" width="252" height="292" rx="12" fill={mat(ID, 'wood')} />
      <rect x="70" y="62" width="252" height="5" rx="2.5" fill="#fff" opacity=".35" />
      <rect x="90" y="94" width="218" height="246" rx="3" fill="#b3a78f" />
      <rect x="86" y="90" width="218" height="246" rx="3" fill={mat(ID, 'paper')} stroke="#a99d84" strokeWidth=".8" />
      <rect x="146" y="46" width="100" height="38" rx="8" fill={mat(ID, 'steel')} />
      <rect x="172" y="38" width="48" height="20" rx="10" fill={mat(ID, 'metal')} />
      <rect x="152" y="74" width="88" height="5" rx="2.5" fill="#000" opacity=".3" />
      {ROWS.map(([w, flagged], i) => {
        const y = 116 + i * 43
        const k = flagged ? flag++ : -1
        return (
          <g key={i}>
            {flagged ? <rect className={`f${k}`} x="96" y={y - 7} width="198" height="36" rx="6" fill={A} opacity=".34" /> : null}
            <rect x="106" y={y} width="22" height="22" rx="4" fill="#fffefa" stroke={INK} strokeOpacity=".55" strokeWidth="2" />
            <rect x="142" y={y + 6} width={w} height="10" rx="5" fill={INK} opacity=".3" />
            {flagged ? (
              <path className={`f${k}`} d={`M111 ${y + 5} l12 12 M123 ${y + 5} l-12 12`} stroke={RED} strokeWidth="3.6" strokeLinecap="round" />
            ) : (
              <path d={`M110 ${y + 11} l5 6 l9 -11`} fill="none" stroke={OK} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </g>
        )
      })}
      {/* padlock */}
      <Shadow id={ID} x={474} y={318} rx={96} ry={12} />
      <g className="lock">
        <g className="shackle">
          <path d="M432 230 v-74 a42 42 0 0 1 84 0 v44" fill="none" stroke={mat(ID, 'steel')} strokeWidth="20" />
          <path d="M427 196 v-40 a47 47 0 0 1 40 -46" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
        </g>
        <rect x="400" y="196" width="148" height="116" rx="16" fill={mat(ID, 'acc')} />
        <rect x="408" y="203" width="132" height="32" rx="12" fill={mat(ID, 'gloss')} opacity=".6" />
        <rect x="400" y="290" width="148" height="22" rx="11" fill="#000" opacity=".18" />
        <circle cx="474" cy="246" r="13" fill="#2a2118" />
        <path d="M467 252 h14 l5 30 h-24 z" fill="#2a2118" />
      </g>
    </Cover>
  )
}

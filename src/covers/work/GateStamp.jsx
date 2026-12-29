import { Cover, Lines, Paper, Pin, Shadow, mat, INK } from '../Frame.jsx'

// A rubber stamp works through two request slips: the first is approved, the second refused.
// Base state is the finished picture: both marks on the slips, the stamp lifted between them.
const ID = 'work-gate'
const SLIPS = [80, 360]

const css = `
.cv-work-gate .stamp{transform:translate(320px,146px);animation:wg-stamp 8s ease-in-out infinite}
@keyframes wg-stamp{0%,6%{transform:translate(180px,166px)}12%,16%{transform:translate(180px,324px)}24%,28%{transform:translate(180px,166px)}42%,44%{transform:translate(460px,166px)}50%,54%{transform:translate(460px,324px)}62%{transform:translate(460px,166px)}72%,90%{transform:translate(320px,146px)}100%{transform:translate(180px,166px)}}
.cv-work-gate .yes{animation:wg-yes 8s ease-out infinite}
@keyframes wg-yes{0%,15%{opacity:0;transform:scale(.4)}19%{opacity:1;transform:scale(1.15)}23%,92%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1)}}
.cv-work-gate .no{animation:wg-no 8s ease-out infinite}
@keyframes wg-no{0%,53%{opacity:0;transform:scale(.4)}57%{opacity:1;transform:scale(1.15)}61%,92%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1)}}
`

// Wooden handle, steel collar and a rubber face. Drawn with its face at 0,0.
function Stamp() {
  return (
    <g>
      <rect x="-36" y="-128" width="72" height="62" rx="28" fill={mat(ID, 'wood')} />
      <rect x="-27" y="-121" width="15" height="42" rx="7.5" fill="#fff" opacity=".3" />
      <path d="M-16 -70 h32 l9 34 h-50 z" fill={mat(ID, 'wood')} />
      <path d="M-16 -70 h32 l2.5 9 h-37 z" fill="#000" opacity=".22" />
      <rect x="-58" y="-40" width="116" height="20" rx="4" fill={mat(ID, 'steel')} />
      <rect x="-54" y="-22" width="108" height="22" rx="4" fill={mat(ID, 'acc')} />
      <rect x="-54" y="-7" width="108" height="7" rx="3" fill="#000" opacity=".4" />
    </g>
  )
}

export default function GateStamp() {
  return (
    <Cover id={ID} accent="rose" css={css}>
      {/* desk mat */}
      <Shadow id={ID} x={320} y={372} rx={300} ry={14} />
      <rect x="44" y="196" width="552" height="176" rx="12" fill={mat(ID, 'stone')} opacity=".55" />
      {SLIPS.map((x, i) => (
        <g key={x}>
          <Paper id={ID} x={x} y={216} w={200} h={136} />
          <Lines x={x + 22} y={238} w={156} n={2} gap={22} h={9} fill={INK} opacity=".3" start={i * 2} />
          <g transform={`translate(${x + 100} 310) scale(1.25)`}>
            <g className={`a ${i ? 'no' : 'yes'}`}>
              <Pin id={ID} ok={i === 0} />
            </g>
          </g>
        </g>
      ))}
      <g className="stamp">
        <Stamp />
      </g>
    </Cover>
  )
}

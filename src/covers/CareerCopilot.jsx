import { Cover, Lines, Paper, Pin, Shadow, mat, ACCENT, INK } from './Frame.jsx'

const ID = 'career-copilot'
const A = ACCENT.teal
const CHIPS = [146, 170, 194]
const CARDS = [64, 142, 220]
const FIT = [0.92, 0.58, 0.34]
const LINKS = [
  [0, 0], [1, 0], [2, 0], [0, 1], [2, 2],
]
const css = `
.cv-career-copilot .lk{stroke-dasharray:1;animation:cc-l 6s ease-in-out infinite}
@keyframes cc-l{0%,6%{stroke-dashoffset:1}30%,88%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
.cv-career-copilot .fit{transform-origin:left center;animation:cc-f 6s ease-out infinite}
@keyframes cc-f{0%,26%{transform:scaleX(0)}46%,90%{transform:scaleX(1)}100%{transform:scaleX(0)}}
.cv-career-copilot .best{transform:translateX(-10px);animation:cc-b 6s ease-in-out infinite}
@keyframes cc-b{0%,46%{transform:translateX(0)}56%,90%{transform:translateX(-10px)}100%{transform:translateX(0)}}
.cv-career-copilot .chip{animation:cc-c 2s ease-in-out infinite alternate}
@keyframes cc-c{to{opacity:.55}}
`

export default function CareerCopilotCover() {
  return (
    <Cover id={ID} accent="teal" title={['Career', 'Copilot']} sub="Resume meets role" size={76} css={css}>
      <Paper id={ID} x={70} y={62} w={160} h={160} />
      <rect x="84" y="76" width="30" height="30" rx="4" fill={mat(ID, 'stone')} />
      <path d="M88 106 a11 11 0 0 1 22 0 z" fill="#4a4740" />
      <circle cx="99" cy="88" r="6.5" fill={mat(ID, 'tube')} />
      {/* paper clip */}
      <path d="M206 78 v-22 a6 6 0 0 1 12 0 v28 a9 9 0 0 1 -18 0 v-24" fill="none" stroke="#5a646b" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M205.4 78 v-22 a6 6 0 0 1 6 -6" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1" />
      <rect x="122" y="80" width="80" height="8" rx="2" fill={INK} opacity=".8" />
      <rect x="122" y="94" width="56" height="4" rx="2" fill={INK} opacity=".4" />
      <Lines x={84} y={118} w={130} n={2} gap={10} h={4} fill={INK} opacity=".3" />
      {CHIPS.map((y, i) => (
        <g key={y}>
          <rect className="chip" x="84" y={y - 7} width={[70, 54, 82][i]} height="16" rx="8" fill={mat(ID, 'acc')} style={{ animationDelay: `${i * 0.4}s` }} />
          <rect x="92" y={y - 1} width={[54, 38, 66][i]} height="4" rx="2" fill="#fffdf8" />
        </g>
      ))}
      <g fill="none" stroke={A} strokeWidth="2" strokeLinecap="round">
        {LINKS.map(([c, k], i) => (
          <path
            key={i}
            className="lk"
            pathLength="1"
            d={`M${84 + [70, 54, 82][c] + 4} ${CHIPS[c] + 1} C 320 ${CHIPS[c]}, 320 ${CARDS[k] + 33}, 396 ${CARDS[k] + 33}`}
            style={{ animationDelay: `${i * 0.15}s` }}
            opacity={k === 0 ? 1 : 0.45}
          />
        ))}
      </g>
      {CARDS.map((y, i) => (
        <g key={y} className={i === 0 ? 'best' : undefined}>
          <Shadow id={ID} x={506} y={y + 68} rx={118} ry={10} />
          <rect x="400" y={y + 3} width="206" height="66" rx="10" fill={i === 0 ? '#075446' : '#b3a78f'} />
          <rect x="400" y={y} width="206" height="66" rx="10" fill={mat(ID, 'paper')} stroke={i === 0 ? A : '#a99d84'} strokeWidth={i === 0 ? 2.5 : 0.8} />
          {/* leather briefcase */}
          <g transform={`translate(415 ${y + 12})`}>
            <path d="M8 6 v-3 a2 2 0 0 1 2 -2 h6 a2 2 0 0 1 2 2 v3" fill="none" stroke="#5b3a1a" strokeWidth="2.4" />
            <rect y="5" width="26" height="19" rx="3" fill={mat(ID, 'wood')} />
            <path d="M0 13 h26" stroke="#4a2d12" strokeWidth="1.4" />
            <rect x="10.5" y="11" width="5" height="5" rx="1" fill={mat(ID, 'steel')} />
          </g>
          <rect x="448" y={y + 14} width={[96, 80, 110][i]} height="7" rx="2" fill={INK} opacity=".75" />
          <rect x="448" y={y + 27} width="70" height="4" rx="2" fill={INK} opacity=".35" />
          <rect x="416" y={y + 46} width="174" height="7" rx="3.5" fill={INK} opacity=".16" />
          <rect className="a fit" x="416" y={y + 46} width={174 * FIT[i]} height="7" rx="3.5" fill={mat(ID, 'acc')} opacity={i === 0 ? 1 : 0.6} />
          {i === 0 && (
            <g transform={`translate(590 ${y + 18})`}>
              <g transform="scale(.8)"><Pin id={ID} /></g>
            </g>
          )}
        </g>
      ))}
    </Cover>
  )
}

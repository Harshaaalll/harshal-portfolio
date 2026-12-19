import { Cover, Lines, ACCENT, INK } from './Frame.jsx'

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
    <Cover id="career-copilot" accent="teal" title={['Career', 'Copilot']} sub="Resume meets role" size={76} css={css}>
      <rect x="76" y="68" width="160" height="160" rx="4" fill={INK} opacity=".12" />
      <rect x="70" y="62" width="160" height="160" rx="4" fill="#fffdf8" stroke={INK} strokeOpacity=".25" />
      <rect x="84" y="76" width="30" height="30" rx="4" fill={A} opacity=".25" />
      <rect x="122" y="80" width="80" height="8" rx="2" fill={INK} opacity=".8" />
      <rect x="122" y="94" width="56" height="4" rx="2" fill={INK} opacity=".4" />
      <Lines x={84} y={118} w={130} n={2} gap={10} h={4} fill={INK} opacity=".3" />
      {CHIPS.map((y, i) => (
        <g key={y}>
          <rect className="chip" x="84" y={y - 7} width={[70, 54, 82][i]} height="16" rx="8" fill={A} opacity=".9" style={{ animationDelay: `${i * 0.4}s` }} />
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
          <rect x="404" y={y + 5} width="206" height="66" rx="10" fill={INK} opacity=".1" />
          <rect x="400" y={y} width="206" height="66" rx="10" fill="#fffdf8" stroke={i === 0 ? A : INK} strokeOpacity={i === 0 ? 1 : 0.25} strokeWidth={i === 0 ? 2.5 : 1} />
          <g transform={`translate(416 ${y + 14})`} fill="none" stroke={INK} strokeOpacity=".6" strokeWidth="2">
            <rect width="22" height="16" y="4" rx="3" />
            <path d="M7 4 v-3 h8 v3" />
          </g>
          <rect x="448" y={y + 14} width={[96, 80, 110][i]} height="7" rx="2" fill={INK} opacity=".75" />
          <rect x="448" y={y + 27} width="70" height="4" rx="2" fill={INK} opacity=".35" />
          <rect x="416" y={y + 46} width="174" height="7" rx="3.5" fill={INK} opacity=".1" />
          <rect className="a fit" x="416" y={y + 46} width={174 * FIT[i]} height="7" rx="3.5" fill={A} opacity={i === 0 ? 1 : 0.55} />
          {i === 0 && (
            <g transform={`translate(590 ${y + 18})`}>
              <circle r="11" fill={A} />
              <path d="M-5 0 l3.5 3.5 l6.5 -7" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
        </g>
      ))}
    </Cover>
  )
}

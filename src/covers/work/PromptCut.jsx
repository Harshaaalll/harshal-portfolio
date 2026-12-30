import { Cover, Shadow, mat, tone, CREAM, INK } from '../Frame.jsx'
import { Desk } from './parts.jsx'

// A tall pile of prompt pages goes down as its pages fly into the computer and become a few lines of code.
// Base state is the finished picture: a thin pile and a full editor.
const ID = 'work-prompt'
const c = `cv-${ID}`
const A = tone('teal', true)
const AMBER = '#eab565'
const VIOLET = '#a99cf2'
const X = 60
const W = 176
const SHEET = 6
const BASE = 332 // where the pile stands
const KEEP = 6 // sheets that stay: about a fifth of the pile
const LOT = 7 // sheets that leave with each page
const top = (lots) => BASE - (KEEP + lots * LOT) * SHEET
// Six lines of code, two for each page that arrives: [indent, [width, colour]...]
const CODE = [
  [0, [34, VIOLET], [58, A]],
  [14, [46, CREAM], [30, AMBER], [40, CREAM]],
  [14, [30, VIOLET], [72, CREAM]],
  [28, [54, A], [26, CREAM]],
  [28, [38, CREAM], [44, AMBER]],
  [0, [22, VIOLET]],
]

// Page k leaves at `at` % of the loop, from the top of the pile as it then stands, and lands in the screen.
const flights = [0, 1, 2].map((k) => ({ k, at: 6 + k * 20, y: top(3 - k) - 6 }))
const css = `
${flights.map(({ k, at, y }) => `.${c} .f${k}{opacity:0;animation:wp-f${k} 9s ease-in-out infinite}
@keyframes wp-f${k}{0%,${at}%{opacity:0;transform:translate(156px,${y}px) rotate(0deg) scale(1,.2)}${at + 1}%{opacity:1;transform:translate(156px,${y}px) rotate(0deg) scale(1,.2)}${at + 7}%{opacity:1;transform:translate(296px,${Math.max(y - 110, 104)}px) rotate(-10deg) scale(.9,.85)}${at + 13}%{opacity:1;transform:translate(486px,148px) rotate(0deg) scale(.4,.4)}${at + 14.5}%,100%{opacity:0;transform:translate(486px,148px) rotate(0deg) scale(.3,.3)}}
.${c} .g${k}{opacity:0;animation:wp-g${k} 9s linear infinite}
@keyframes wp-g${k}{0%,${at}%{opacity:1}${at + 1.5}%,96%{opacity:0}96.1%,100%{opacity:1}}
.${c} .c${k}{animation:wp-c${k} 9s linear infinite}
@keyframes wp-c${k}{0%,${at + 13}%{opacity:0}${at + 15}%,94%{opacity:1}100%{opacity:0}}`).join('\n')}
.${c} .top{animation:wp-top 9s ease-in infinite}
@keyframes wp-top{0%,6%{transform:translateY(${-3 * LOT * SHEET}px)}7.5%,26%{transform:translateY(${-2 * LOT * SHEET}px)}27.5%,46%{transform:translateY(${-LOT * SHEET}px)}47.5%,96%{transform:translateY(0)}96.1%,100%{transform:translateY(${-3 * LOT * SHEET}px)}}
.${c} .pile{animation:wp-pile 9s ease-in-out infinite}
@keyframes wp-pile{0%,92%{transform:translateX(0)}95.8%,96.2%{transform:translateX(-300px)}100%{transform:translateX(0)}}
.${c} .flash{opacity:0;animation:wp-flash 9s ease-out infinite}
@keyframes wp-flash{0%,18%,23%,38%,43%,58%,63%,100%{opacity:0}19.5%,39.5%,59.5%{opacity:.3}}
.${c} .cur{animation:wp-cur 1s steps(1) infinite}
@keyframes wp-cur{0%{opacity:1}50%{opacity:0}}
`

// n sheets seen from the front with their right-hand side showing. A few stick out, as in a pile made by hand.
function Sheets({ n, bottom }) {
  const y = bottom - n * SHEET
  return (
    <>
      <path d={`M${X + W} ${y} l16 -12 v${n * SHEET} l-16 12 z`} fill="#b3a78f" />
      {Array.from({ length: n }, (_, i) => {
        const out = (i * 7 + n) % 5 === 0 ? 3 : 0
        return (
          <g key={i}>
            <rect x={X - out} y={y + i * SHEET} width={W + out} height={SHEET} fill={i % 2 ? '#e7dfcc' : '#fbf8f0'} stroke="#a99d84" strokeWidth=".5" />
            <path d={`M${X + W} ${y + i * SHEET} l16 -12`} stroke="#8f8570" strokeOpacity=".5" strokeWidth=".6" />
          </g>
        )
      })}
    </>
  )
}

export default function PromptCut() {
  return (
    <Cover id={ID} accent="teal" css={css}>
      <Desk id={ID} y={262} />

      {/* the pile of pages. At the end of the loop it slides away and the next tall one slides in. */}
      <g className="pile">
      <Shadow id={ID} x={164} y={BASE + 5} rx={132} ry={10} />
      <Sheets n={KEEP} bottom={BASE} />
      {[2, 1, 0].map((k) => (
        <g key={k} className={`g${k}`}>
          <Sheets n={LOT} bottom={top(2 - k)} />
        </g>
      ))}
      <g className="top">
        {/* the top sheet, lying flat: a skew turns a rectangle into the shape it shows from the front */}
        <g transform={`translate(${X} ${top(0)}) skewX(-53.13)`}>
          <rect y="-12" width={W} height="12" fill={mat(ID, 'paper')} stroke="#a99d84" strokeWidth=".8" />
          <g fill={INK} opacity=".32">
            {[-9.6, -7, -4.4].map((y, i) => <rect key={y} x="14" y={y} width={[120, 142, 92][i]} height="1.5" rx=".7" />)}
          </g>
        </g>
      </g>
      </g>

      {/* the computer: stand, screen, keyboard */}
      <Shadow id={ID} x={486} y={302} rx={96} ry={9} />
      <rect x="474" y="230" width="24" height="64" fill={mat(ID, 'metal')} />
      <ellipse cx="486" cy="298" rx="66" ry="8" fill={mat(ID, 'metal')} />
      <ellipse cx="486" cy="295" rx="66" ry="7" fill={mat(ID, 'steel')} />
      <rect x="364" y="60" width="244" height="174" rx="10" fill={mat(ID, 'bezel')} />
      <rect x="364.5" y="60.5" width="243" height="173" rx="9.5" fill="none" stroke="#fff" strokeOpacity=".22" />
      <rect x="371" y="67" width="230" height="154" rx="4" fill={mat(ID, 'glass')} stroke="#000" strokeOpacity=".6" />
      <circle cx="486" cy="227.5" r="1.8" fill={A} />
      {/* editor: title bar, a tab, line numbers */}
      <path d="M371 71 a4 4 0 0 1 4 -4 h222 a4 4 0 0 1 4 4 v13 h-230 z" fill="#000" opacity=".4" />
      <circle cx="381" cy="75.5" r="2.7" fill="#ec8fa6" />
      <circle cx="390" cy="75.5" r="2.7" fill={AMBER} />
      <circle cx="399" cy="75.5" r="2.7" fill={A} />
      <path d="M412 84 v-9 a3 3 0 0 1 3 -3 h44 a3 3 0 0 1 3 3 v9 z" fill="#2a3842" />
      <rect x="419" y="76.5" width="28" height="3.5" rx="1.7" fill={CREAM} opacity=".6" />
      <rect x="371" y="84" width="20" height="137" fill="#000" opacity=".22" />
      <g fill={CREAM} opacity=".28">
        {CODE.map((_, i) => <rect key={i} x="378" y={98 + i * 19} width="6" height="4" rx="2" />)}
      </g>
      {CODE.map(([indent, ...parts], i) => {
        let x = 400 + indent
        return (
          <g key={i} className={`c${Math.floor(i / 2)}`}>
            {parts.map(([w, fill], j) => {
              const at = x
              x += w + 7
              return <rect key={j} x={at} y={96 + i * 19} width={w} height="7.5" rx="3.7" fill={fill} opacity={fill === CREAM ? 0.72 : 1} />
            })}
            {i === CODE.length - 1 ? <rect className="cur" x={x + 1} y="189.5" width="2.4" height="12" fill={CREAM} /> : null}
          </g>
        )
      })}
      <rect className="flash" x="371" y="67" width="230" height="154" rx="4" fill={A} />
      <path d="M514 67 H570 L500 221 H444 Z" fill="#fff" opacity=".04" />
      {/* keyboard */}
      <Shadow id={ID} x={488} y={366} rx={132} ry={8} />
      <path d="M388 326 H584 L604 356 H368 Z" fill={mat(ID, 'dark')} />
      <rect x="368" y="356" width="236" height="7" rx="2" fill="#0d0c0a" />
      <path d="M388 326 H584" stroke="#fff" strokeOpacity=".25" />
      <g stroke="#6f7a82" strokeWidth="5" strokeDasharray="9 3.2">
        <path d="M396 332.5 H578" />
        <path d="M391 340 H584" />
      </g>
      <path d="M386 348 H430 M436 348 H536 M542 348 H590" stroke="#6f7a82" strokeWidth="5" strokeLinecap="butt" />

      {/* pages on their way */}
      {flights.map(({ k }) => (
        <g key={k} className={`f${k}`}>
          <rect x={-W / 2 + 9} y="-46" width={W} height="110" rx="2" fill="#000" opacity=".14" />
          <rect x={-W / 2 + 6} y="-49" width={W} height="110" rx="2" fill="#cfc5ae" stroke="#a99d84" strokeWidth=".6" />
          <rect x={-W / 2 + 3} y="-52" width={W} height="110" rx="2" fill="#e7dfcc" stroke="#a99d84" strokeWidth=".6" />
          <rect x={-W / 2} y="-55" width={W} height="110" rx="2" fill={mat(ID, 'paper')} stroke="#a99d84" strokeWidth="1" />
          <g fill={INK} opacity=".3">
            {[-38, -24, -10, 4, 18, 32].map((y, i) => <rect key={y} x={-W / 2 + 16} y={y} width={[130, 144, 118, 140, 126, 84][i]} height="6" rx="3" />)}
          </g>
        </g>
      ))}
    </Cover>
  )
}

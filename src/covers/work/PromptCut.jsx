import { Cover, Screen, Shadow, mat, tone, CREAM } from '../Frame.jsx'

// A tall stack of prompt pages shrinks as its pages fly into the computer and turn into lines of code.
// Base state is the finished picture: a thin stack and a full screen.
const ID = 'work-prompt'
const A = tone('teal', true)
const X = 60
const W = 200
const SHEET = 9
const BASE = 320
// [indent, width, accent] for the six lines of code, two per page that arrives.
const CODE = [[0, 92, 1], [18, 120, 0], [18, 84, 0], [0, 70, 1], [18, 132, 0], [36, 78, 0]]

const css = `
.cv-work-prompt .extra{transform-box:fill-box;transform-origin:center bottom;transform:scaleY(0);animation:wp-stack 8s ease-in-out infinite}
@keyframes wp-stack{0%,6%{transform:scaleY(1)}20%,26%{transform:scaleY(.66)}40%,46%{transform:scaleY(.33)}60%,90%{transform:scaleY(0)}100%{transform:scaleY(1)}}
.cv-work-prompt .fly{opacity:0;animation:wp-fly 8s ease-in-out infinite both}
@keyframes wp-fly{0%,5%{opacity:0;transform:translate(150px,176px) rotate(-8deg)}8%{opacity:1}13%{transform:translate(310px,70px) rotate(8deg) scale(.9)}19%{opacity:1;transform:translate(486px,176px) rotate(0) scale(.45)}21%,100%{opacity:0;transform:translate(486px,176px) scale(.45)}}
.cv-work-prompt .c0{animation:wp-c0 8s linear infinite}
.cv-work-prompt .c1{animation:wp-c1 8s linear infinite}
.cv-work-prompt .c2{animation:wp-c2 8s linear infinite}
@keyframes wp-c0{0%,19%{opacity:0}22%,92%{opacity:1}100%{opacity:0}}
@keyframes wp-c1{0%,39%{opacity:0}42%,92%{opacity:1}100%{opacity:0}}
@keyframes wp-c2{0%,59%{opacity:0}62%,92%{opacity:1}100%{opacity:0}}
`

// n sheets seen from the front, with the top sheet and the right side showing.
function Stack({ n, bottom }) {
  const top = bottom - n * SHEET
  return (
    <>
      <path d={`M${X + W} ${top} l18 -13 v${n * SHEET} l-18 13 z`} fill="#b3a78f" />
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={X} y={top + i * SHEET} width={W} height={SHEET} fill={i % 2 ? '#e4dbc7' : '#fbf8f0'} stroke="#a99d84" strokeWidth=".6" />
      ))}
      <path d={`M${X} ${top} l18 -13 h${W} l-18 13 z`} fill={mat(ID, 'paper')} stroke="#a99d84" strokeWidth=".8" />
    </>
  )
}

export default function PromptCut() {
  return (
    <Cover id={ID} accent="teal" css={css}>
      <Shadow id={ID} x={170} y={BASE + 6} rx={140} ry={12} />
      <Stack n={4} bottom={BASE} />
      <g className="extra">
        <Stack n={14} bottom={BASE - 4 * SHEET} />
      </g>
      {/* the computer */}
      <Shadow id={ID} x={486} y={318} rx={86} ry={11} />
      <rect x="474" y="252" width="24" height="54" fill={mat(ID, 'metal')} />
      <rect x="432" y="302" width="108" height="12" rx="6" fill={mat(ID, 'steel')} />
      <Screen id={ID} x={386} y={104} w={200} h={140}>
        {CODE.map(([indent, w, accent], i) => (
          <rect key={i} className={`c${Math.floor(i / 2)}`} x={404 + indent} y={122 + i * 19} width={w} height="8" rx="4" fill={accent ? A : CREAM} opacity={accent ? 1 : 0.7} />
        ))}
      </Screen>
      {[0, 1, 2].map((i) => (
        <g key={i} className="fly" style={{ animationDelay: `${i * 1.6}s` }}>
          <rect x="-42" y="-30" width="84" height="60" rx="3" fill={mat(ID, 'paper')} stroke="#a99d84" strokeWidth="1" />
          <rect x="-30" y="-16" width="60" height="6" rx="3" fill="#1d1b17" opacity=".3" />
          <rect x="-30" y="-2" width="52" height="6" rx="3" fill="#1d1b17" opacity=".3" />
          <rect x="-30" y="12" width="38" height="6" rx="3" fill="#1d1b17" opacity=".3" />
        </g>
      ))}
    </Cover>
  )
}

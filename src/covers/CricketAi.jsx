import { Cover, mat, Paper, Shadow, ACCENT } from './Frame.jsx'

const ID = 'cricket-ai'
const A = ACCENT.rose
const CURVE = 'M352 176 L 372 160 L 390 170 L 412 138 L 430 146 L 450 116 L 470 128 L 492 96 L 512 84'
const css = `
.cv-cricket-ai .ball{transform-origin:236px 236px;animation:ck-b 6s cubic-bezier(.2,.6,.3,1) infinite}
@keyframes ck-b{0%{transform:translate(-230px,0) rotate(-420deg)}38%,88%{transform:none}100%{transform:translate(-230px,0) rotate(-420deg)}}
.cv-cricket-ai .bail{transform-box:fill-box;transform-origin:left bottom;animation:ck-w 6s ease-out infinite}
@keyframes ck-w{0%,36%{transform:none}44%{transform:translate(6px,-16px) rotate(-24deg)}54%,100%{transform:none}}
.cv-cricket-ai .line{stroke-dasharray:1;animation:ck-l 6s ease-out infinite}
@keyframes ck-l{0%,34%{stroke-dashoffset:1}72%,100%{stroke-dashoffset:0}}
`

export default function CricketAiCover() {
  return (
    <Cover id={ID} accent="rose" title="Cricket AI" sub="Guess, then see" size={82} css={css}>
      <defs>
        <linearGradient id="cv-cricket-ai-stump" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5c2e" /><stop offset=".3" stopColor="#efcf9d" /><stop offset=".6" stopColor="#c99a60" /><stop offset="1" stopColor="#6d4520" />
        </linearGradient>
        <radialGradient id="cv-cricket-ai-leather" cx="34%" cy="28%" r="82%">
          <stop offset="0" stopColor="#f08a7c" /><stop offset=".28" stopColor="#c23a34" /><stop offset=".7" stopColor="#86181c" /><stop offset="1" stopColor="#3f070b" />
        </radialGradient>
      </defs>

      {/* the open scorebook: a win-chance line across it */}
      <g transform="rotate(4 440 140)">
        <Paper id={ID} x={332} y={58} w={206} h={146} />
        <path d="M435 58 V204" stroke="#b3a78f" strokeWidth="1.4" />
        <path d="M424 58 h11 v146 h-11 z" fill="#000" opacity=".05" />
        {[84, 108, 132, 156, 180].map((y) => <path key={y} d={`M344 ${y} H526`} stroke="#1d1b17" strokeOpacity=".13" />)}
        <path className="line" pathLength="1" d={CURVE} fill="none" stroke={A} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="430" cy="146" r="7" fill="#fdfbf6" stroke="#1d1b17" strokeWidth="3" />
        <circle cx="512" cy="84" r="7.5" fill={mat(ID, 'accBall')} />
      </g>

      {/* three stumps with bails */}
      <Shadow id={ID} x={302} y={264} rx={66} ry={9} />
      {[268, 298, 328].map((x) => (
        <g key={x}>
          <path d={`M${x} 262 V112 q5 -8 10 0 V262 z`} fill="url(#cv-cricket-ai-stump)" />
          <path d={`M${x} 124 h10 M${x} 130 h10`} stroke="#6d4520" strokeOpacity=".5" />
        </g>
      ))}
      <g fill="url(#cv-cricket-ai-stump)" stroke="#6d4520" strokeOpacity=".5" strokeWidth=".7">
        <rect className="bail" x="272" y="102" width="30" height="6.5" rx="3.2" />
        <rect className="bail" x="303" y="102" width="30" height="6.5" rx="3.2" />
      </g>

      {/* the ball, with a raised seam */}
      <Shadow id={ID} x={240} y={266} rx={36} ry={8} />
      <g className="ball">
        <circle cx="236" cy="236" r="29" fill="url(#cv-cricket-ai-leather)" />
        <path d="M222 211 C 246 224, 254 244, 247 263" fill="none" stroke="#5d0f13" strokeWidth="6.5" />
        <path d="M222 211 C 246 224, 254 244, 247 263" fill="none" stroke="#f3e6cf" strokeWidth="1.4" />
        <path d="M218.500 213.500 C 241 226, 249 245, 242.500 264 M226 209.500 C 251 223, 259 243, 251.500 261" fill="none" stroke="#f3e6cf" strokeWidth="1.8" strokeDasharray="2.600 3.200" />
      </g>
      <ellipse cx="225" cy="222" rx="9" ry="5.500" transform="rotate(-38 225 222)" fill="#fff" opacity=".4" />
    </Cover>
  )
}

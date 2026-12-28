import { Cover, mat, ACCENT_LIGHT, CREAM } from './Frame.jsx'

const ID = 'airfare-ml'
const A = ACCENT_LIGHT.blue
const CURVE = 'M40 262 C 90 252, 120 266, 170 246 S 250 250, 290 230 S 370 242, 410 210 S 480 204, 520 182'
const css = `
.cv-airfare-ml .plane{transform-origin:330px 560px;transform:rotate(8deg);animation:af-p 7s ease-in-out infinite}
@keyframes af-p{0%{transform:rotate(-34deg);opacity:0}6%{opacity:1}88%{transform:rotate(34deg);opacity:1}94%,100%{transform:rotate(34deg);opacity:0}}
.cv-airfare-ml .line{stroke-dasharray:1;animation:af-l 7s ease-out infinite}
@keyframes af-l{0%,4%{stroke-dashoffset:1}60%,100%{stroke-dashoffset:0}}
.cv-airfare-ml .pred{animation:af-d 1.2s linear infinite}
@keyframes af-d{to{stroke-dashoffset:-16}}
.cv-airfare-ml .dot{animation:af-dot 1.8s ease-in-out infinite}
@keyframes af-dot{50%{transform:scale(1.6);opacity:.5}}
`

export default function AirfareMlCover() {
  return (
    <Cover id={ID} accent="blue" dark title="AirFare-ML" sub="Fare, forecast" size={82} css={css}>
      <defs>
        <linearGradient id="cv-airfare-ml-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={A} stopOpacity=".35" />
          <stop offset="1" stopColor={A} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[110, 160, 210, 260].map((y) => (
        <path key={y} d={`M40 ${y} H610`} stroke={CREAM} strokeOpacity=".07" />
      ))}
      <path d="M78 200 A440 440 0 0 1 582 200" fill="none" stroke={CREAM} strokeOpacity=".45" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" />
      {[78, 582].map((x) => (
        <g key={x} transform={`translate(${x} 200)`}>
          <ellipse cx="2" cy="9" rx="17" ry="6" fill={mat(ID, 'shadow')} />
          <circle r="11" fill={mat(ID, 'steel')} />
          <circle r="7.5" fill={mat(ID, 'accBall')} />
        </g>
      ))}
      <path d={`${CURVE} V300 H40 Z`} fill="url(#cv-airfare-ml-area)" />
      <path d={CURVE} transform="translate(2 5)" fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="5" strokeLinecap="round" />
      <path className="line" pathLength="1" d={CURVE} fill="none" stroke={A} strokeWidth="4.5" strokeLinecap="round" />
      <path className="pred" d="M520 182 C 550 172, 575 160, 610 150" fill="none" stroke={A} strokeWidth="3" strokeDasharray="6 10" strokeLinecap="round" />
      <path d="M520 182 C 550 150, 580 140, 610 126 V 172 C 580 176, 550 196, 520 182Z" fill={A} opacity=".12" />
      <circle className="a dot" cx="520" cy="182" r="6" fill={A} />
      <circle cx="520" cy="182" r="13" fill={A} opacity=".22" />
      <circle cx="520" cy="182" r="7.5" fill={mat(ID, 'accBall')} />
      <g className="plane">
        {/* an airliner seen from the side */}
        <g transform="translate(330 118) scale(1.25)">
          <path d="M-46 -5 L-55 -29 H-43 L-24 -7 Z" fill={mat(ID, 'acc')} />
          <path d="M8 -4 L-4 -18 H2 L20 -5 Z" fill="#7d878e" />
          <path d="M-52 1 C-52 -4 -44 -8 -34 -8 H30 C42 -8 51 -2 52 2 C50 6 42 8 30 8 H-28 C-40 8 -50 5 -52 1 Z" fill={mat(ID, 'tube')} />
          <path d="M-51 3 C-40 5 40 5 52 2 C50 6 42 8 30 8 H-28 C-40 8 -49 6 -51 3 Z" fill="#59636a" opacity=".45" />
          <path d="M-50 2.5 C-30 4.5 30 4.5 51 1.5" fill="none" stroke={mat(ID, 'accBall')} strokeWidth="1.8" />
          <path d="M39 -5.5 h5 q3 1 5 3.5 h-10 z" fill="#1b2a38" />
          {Array.from({ length: 13 }, (_, i) => <rect key={i} x={-30 + i * 5} y="-3.5" width="2.4" height="3" rx="1" fill="#27394a" />)}
          <ellipse cx="4" cy="13" rx="10" ry="4.5" fill={mat(ID, 'steel')} />
          <ellipse cx="12.5" cy="13" rx="2" ry="4" fill="#1a2024" />
          <path d="M12 3 L-20 25 H-10 L26 5 Z" fill={mat(ID, 'steel')} />
          <path d="M-42 0 L-58 9 H-50 L-30 1 Z" fill={mat(ID, 'steel')} />
        </g>
      </g>
    </Cover>
  )
}

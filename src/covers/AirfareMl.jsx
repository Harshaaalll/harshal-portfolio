import { Cover, ACCENT_LIGHT, CREAM } from './Frame.jsx'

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
    <Cover id="airfare-ml" accent="blue" dark title="AirFare-ML" sub="Fare, forecast" size={82} css={css}>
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
          <circle r="9" fill="none" stroke={CREAM} strokeOpacity=".6" strokeWidth="2" />
          <circle r="3.5" fill={CREAM} />
        </g>
      ))}
      <path d={`${CURVE} V300 H40 Z`} fill="url(#cv-airfare-ml-area)" />
      <path className="line" pathLength="1" d={CURVE} fill="none" stroke={A} strokeWidth="3.5" strokeLinecap="round" />
      <path className="pred" d="M520 182 C 550 172, 575 160, 610 150" fill="none" stroke={A} strokeWidth="3" strokeDasharray="6 10" strokeLinecap="round" />
      <path d="M520 182 C 550 150, 580 140, 610 126 V 172 C 580 176, 550 196, 520 182Z" fill={A} opacity=".12" />
      <circle className="a dot" cx="520" cy="182" r="6" fill={A} />
      <circle cx="520" cy="182" r="6" fill={A} filter="url(#cv-airfare-ml-glow)" />
      <g className="plane">
        <g transform="translate(330 120)" fill={CREAM}>
          <path d="M-22 0 C-22 -3, -18 -4, -12 -4 H14 C20 -4, 24 -2, 26 0 C24 2, 20 4, 14 4 H-12 C-18 4, -22 3, -22 0Z" />
          <path d="M-2 -3 L-12 -20 H-6 L8 -3Z M-2 3 L-12 20 H-6 L8 3Z M-20 -2 L-26 -10 H-22 L-14 -2Z" />
        </g>
      </g>
    </Cover>
  )
}

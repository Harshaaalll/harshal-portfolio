import { Cover, ACCENT_LIGHT, CREAM, NIGHT_2 } from './Frame.jsx'

const A = ACCENT_LIGHT.rose
const BASE = 236
// [x, width, height, highlighted]
const B = [
  [44, 34, 70], [82, 26, 104], [112, 40, 86], [156, 30, 128, 1], [190, 44, 96], [238, 28, 150],
  [270, 38, 112, 1], [312, 30, 76], [346, 46, 162], [396, 32, 118, 1], [432, 40, 92], [476, 26, 138],
  [506, 42, 104, 1], [552, 30, 82], [586, 30, 122],
]
const css = `
.cv-hydrera .bld{transform-origin:center bottom;animation:hy-b 7s cubic-bezier(.3,0,.2,1) infinite}
@keyframes hy-b{0%{transform:scaleY(.15)}30%,90%{transform:scaleY(1)}100%{transform:scaleY(.15)}}
.cv-hydrera .trend{stroke-dasharray:1;animation:hy-t 7s ease-out infinite}
@keyframes hy-t{0%,26%{stroke-dashoffset:1}48%,90%{stroke-dashoffset:0;opacity:1}100%{opacity:0}}
.cv-hydrera .blink{animation:hy-k 1.2s steps(2) infinite}
@keyframes hy-k{50%{opacity:.15}}
`

export default function HydreraCover() {
  const tops = B.filter((b) => b[3]).map(([x, w, h]) => [x + w / 2, BASE - h - 14])
  return (
    <Cover id="hydrera" accent="rose" dark title={['HydRERA', 'Analytics']} sub="A city in charts" size={66} css={css}>
      <defs>
        <pattern id="cv-hydrera-win" width="9" height="13" patternUnits="userSpaceOnUse">
          <rect x="2" y="3" width="4" height="6" fill={CREAM} opacity=".28" />
        </pattern>
      </defs>
      <circle cx="470" cy="120" r="88" fill="url(#cv-hydrera-dots)" opacity=".55" />
      <circle cx="470" cy="120" r="56" fill={A} opacity=".18" />
      <path d={`M30 ${BASE} H616`} stroke={CREAM} strokeOpacity=".4" strokeWidth="2" />
      {B.map(([x, w, h, hi], i) => (
        <g key={x} className={i === 8 ? undefined : 'a bld'} style={{ animationDelay: `${(i % 5) * 0.12}s` }}>
          <rect x={x} y={BASE - h} width={w} height={h} fill={hi ? A : NIGHT_2} stroke={hi ? 'none' : CREAM} strokeOpacity=".18" />
          <rect x={x} y={BASE - h} width={w} height={h} fill="url(#cv-hydrera-win)" opacity={hi ? 0.6 : 1} />
        </g>
      ))}
      <g stroke={CREAM} strokeOpacity=".7" strokeWidth="2" fill="none">
        <path d="M361 74 V30 M330 34 H420 M361 30 L330 34 M361 30 L420 34 M408 34 V58" />
        <rect x="402" y="58" width="12" height="9" fill={CREAM} fillOpacity=".5" />
      </g>
      <circle className="blink" cx="361" cy="28" r="3.5" fill={A} />
      <polyline className="trend" pathLength="1" points={tops.map((p) => p.join(',')).join(' ')} fill="none" stroke={CREAM} strokeWidth="2.5" strokeDasharray="1" />
      {tops.map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4.5" fill={CREAM} />
      ))}
    </Cover>
  )
}

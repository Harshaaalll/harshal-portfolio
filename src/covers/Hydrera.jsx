import { Cover, mat, ACCENT_LIGHT, CREAM } from './Frame.jsx'

const ID = 'hydrera'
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
    <Cover id={ID} accent="rose" dark title={['HydRERA', 'Analytics']} sub="A city in charts" size={66} css={css}>
      <defs>
        <pattern id="cv-hydrera-win" width="9" height="13" patternUnits="userSpaceOnUse">
          <rect x="2" y="3" width="4" height="6" fill={CREAM} opacity=".2" />
        </pattern>
        {/* a few rooms with the lights on */}
        <pattern id="cv-hydrera-lit" width="27" height="52" patternUnits="userSpaceOnUse">
          {[[2, 3], [20, 16], [11, 29], [2, 42]].map(([x, y]) => <rect key={y} x={x} y={y} width="4" height="6" fill="#ffd48a" />)}
        </pattern>
        <radialGradient id="cv-hydrera-moon" cx="36%" cy="32%" r="75%">
          <stop offset="0" stopColor="#fff6ea" /><stop offset=".55" stopColor="#e9cfc4" /><stop offset="1" stopColor="#8d6a6c" />
        </radialGradient>
        <linearGradient id="cv-hydrera-wall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4d5a63" /><stop offset=".5" stopColor="#333e46" /><stop offset="1" stopColor="#242d33" />
        </linearGradient>
      </defs>
      <circle cx="470" cy="120" r="88" fill="url(#cv-hydrera-dots)" opacity=".55" />
      <circle cx="470" cy="96" r="50" fill={A} opacity=".12" />
      <circle cx="470" cy="96" r="38" fill="url(#cv-hydrera-moon)" />
      {[[458, 84, 7], [482, 104, 9], [462, 112, 4], [486, 80, 4]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#7b5b5e" opacity=".22" />)}
      <ellipse cx="324" cy={BASE + 4} rx="320" ry="13" fill={mat(ID, 'shadow')} />
      <rect x="28" y={BASE} width="594" height="7" rx="2" fill={mat(ID, 'bezel')} />
      {B.map(([x, w, h, hi], i) => (
        <g key={x} className={i === 8 ? undefined : 'a bld'} style={{ animationDelay: `${(i % 5) * 0.12}s` }}>
          <path d={`M${x + w - 5} ${BASE - h} l5 -5 v${h + 5} h-5 z`} fill={hi ? '#5c1f30' : '#11171b'} />
          <path d={`M${x} ${BASE - h} l5 -5 h${w - 5} l-5 5 z`} fill={hi ? '#f7c3ce' : '#7b8891'} />
          <rect x={x} y={BASE - h} width={w - 5} height={h} fill={hi ? mat(ID, 'acc') : 'url(#cv-hydrera-wall)'} />
          <rect x={x} y={BASE - h} width={w - 5} height={h} fill="url(#cv-hydrera-win)" opacity={hi ? 0.8 : 1} />
          <rect x={x} y={BASE - h} width={w - 5} height={h} fill="url(#cv-hydrera-lit)" opacity=".9" />
        </g>
      ))}
      <g stroke="#aeb8be" strokeWidth="2.4" fill="none">
        <path d="M361 72 V30 M328 36 H422 M361 28 L330 36 M361 28 L420 36" />
        <path d="M408 36 V58" strokeWidth="1.2" />
        <rect x="329" y="36" width="10" height="9" fill={mat(ID, 'stone')} stroke="none" />
        <rect x="401" y="58" width="14" height="9" fill={mat(ID, 'wood')} stroke="none" />
      </g>
      <circle className="blink" cx="361" cy="28" r="3.5" fill={A} />
      <polyline className="trend" pathLength="1" points={tops.map((p) => p.join(',')).join(' ')} fill="none" stroke={CREAM} strokeWidth="2.5" strokeDasharray="1" />
      {tops.map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6" fill={mat(ID, 'knob')} />
      ))}
    </Cover>
  )
}

import { Cover, Lines, ACCENT, INK, PAPER_2 } from './Frame.jsx'

const A = ACCENT.rose
const AMB = ACCENT.amber
const PINS = [
  [356, 116, 1], [476, 196, 0], [548, 104, 1], [404, 222, 0], [586, 214, 1],
]
const ROADS = [
  'M250 150 C 330 140, 400 190, 480 196 S 600 170, 640 176',
  'M330 40 C 350 120, 420 200, 404 260',
  'M500 40 C 520 120, 560 200, 600 260',
  'M250 214 C 330 206, 460 240, 640 206',
]
const css = `
.cv-road-safety .pin{animation:rs-p 6s cubic-bezier(.3,1.5,.5,1) infinite}
@keyframes rs-p{0%{transform:translateY(-46px);opacity:0}10%,90%{transform:translateY(0);opacity:1}100%{opacity:0}}
.cv-road-safety .ring{opacity:0;animation:rs-r 2s ease-out infinite}
@keyframes rs-r{0%{opacity:.8;transform:scale(.4)}100%{opacity:0;transform:scale(1.6)}}
.cv-road-safety .lead{stroke-dasharray:3 5;animation:rs-l 1s linear infinite}
@keyframes rs-l{to{stroke-dashoffset:-16}}
`

export default function RoadSafetyCover() {
  return (
    <Cover id="road-safety" accent="rose" title={['Road Safety', 'NLP']} sub="News to map" size={64} css={css}>
      <defs>
        <clipPath id="cv-road-safety-map">
          <rect x="250" y="40" width="372" height="214" rx="14" />
        </clipPath>
      </defs>
      <g clipPath="url(#cv-road-safety-map)">
        <rect x="250" y="40" width="372" height="214" fill="#e9e0cc" />
        {[[270, 60, 50, 64], [430, 70, 56, 90], [540, 190, 70, 56], [270, 168, 110, 30], [440, 222, 120, 30], [580, 60, 60, 70]].map(([x, y, w, h]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="6" fill={PAPER_2} stroke={INK} strokeOpacity=".08" />
        ))}
        <path d="M250 246 C 320 228, 360 252, 440 240 S 560 252, 640 232 V254 H250Z" fill="#9cc2cf" opacity=".6" />
        <g fill="none" strokeLinecap="round">
          {ROADS.map((d) => (
            <path key={d} d={d} stroke="#fdfaf2" strokeWidth="14" />
          ))}
          {ROADS.map((d) => (
            <path key={`c${d}`} d={d} stroke={INK} strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="6 6" />
          ))}
        </g>
      </g>
      <rect x="250" y="40" width="372" height="214" rx="14" fill="none" stroke={INK} strokeOpacity=".2" />
      <g transform="rotate(-5 140 140)">
        <rect x="56" y="74" width="170" height="132" fill={INK} opacity=".12" transform="translate(5 6)" />
        <rect x="56" y="74" width="170" height="132" fill="#fbf7ee" stroke={INK} strokeOpacity=".2" />
        <rect x="70" y="88" width="120" height="10" rx="2" fill={INK} opacity=".85" />
        <rect x="70" y="104" width="86" height="10" rx="2" fill={INK} opacity=".85" />
        <rect x="70" y="124" width="60" height="64" fill="url(#cv-road-safety-dots)" opacity=".55" />
        <Lines x={140} y={128} w={72} n={5} gap={12} h={4} fill={INK} opacity=".35" />
        <rect x="140" y="152" width="50" height="10" rx="2" fill={A} opacity=".3" />
      </g>
      <path className="lead" d="M224 160 C 280 150, 300 120, 348 118" fill="none" stroke={A} strokeWidth="2" />
      {PINS.map(([x, y, sev], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {sev === 1 && <circle className="a ring" r="20" fill="none" stroke={A} strokeWidth="3" style={{ animationDelay: `${i * 0.3}s` }} />}
          <ellipse cx="0" cy="2" rx="7" ry="3" fill={INK} opacity=".25" />
          <g className="pin" style={{ animationDelay: `${i * 0.35}s` }}>
            <path d="M0 0 C -4 -10, -14 -16, -14 -26 a14 14 0 0 1 28 0 C 14 -16, 4 -10, 0 0Z" fill={sev ? A : AMB} stroke="#fdfaf2" strokeWidth="2" />
            <circle cy="-26" r="5" fill="#fdfaf2" />
          </g>
        </g>
      ))}
    </Cover>
  )
}

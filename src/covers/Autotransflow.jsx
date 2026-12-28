import { Cover, Screen, mat, ACCENT_LIGHT, CREAM } from './Frame.jsx'

const ID = 'autotransflow'
const A = ACCENT_LIGHT.violet
const R = [1, 0.9, 0.96, 0.72, 0.88]
const css = `
.cv-autotransflow .lat{opacity:0;animation:atf-l 7s ease-in-out infinite}
.cv-autotransflow .dev{animation:atf-d 7s ease-in-out infinite}
@keyframes atf-l{0%,30%{opacity:1}38%,86%{opacity:0}94%,100%{opacity:1}}
@keyframes atf-d{0%,32%{opacity:0}40%,86%{opacity:1}94%,100%{opacity:0}}
.cv-autotransflow .sweep{opacity:0;animation:atf-s 7s linear infinite}
@keyframes atf-s{0%,26%{transform:translateX(0);opacity:0}28%{opacity:1}48%{transform:translateX(480px);opacity:1}50%,100%{transform:translateX(480px);opacity:0}}
`

// Abstract script lines: Latin = baseline bars with ascenders; Devanagari = headline with hanging strokes.
function Txt({ x, y, w, n, gap = 18 }) {
  const lines = Array.from({ length: n }, (_, j) => ({ yy: y + j * gap, ww: w * R[j % R.length] }))
  const delay = { animationDelay: `${((x - 110) / 480) * 1.4}s` }
  return (
    <>
      <g className="lat" fill={CREAM} opacity=".8" style={delay}>
        {lines.map(({ yy, ww }, j) => (
          <g key={j}>
            <rect x={x} y={yy} width={ww} height="4" rx="2" />
            {Array.from({ length: Math.floor(ww / 23) }, (_, k) =>
              (k + j) % 3 === 0 ? <rect key={k} x={x + k * 23 + 6} y={yy - 5} width="2.5" height="6" /> : null,
            )}
          </g>
        ))}
      </g>
      <g className="dev" fill={A} style={delay}>
        {lines.map(({ yy, ww }, j) => (
          <g key={j}>
            <rect x={x} y={yy - 3} width={ww} height="2.6" />
            {Array.from({ length: Math.floor(ww / 13) }, (_, k) => (
              <rect key={k} x={x + k * 13 + 5} y={yy - 1} width="2.4" height={(k + j) % 4 === 1 ? 10 : 7} />
            ))}
            {Array.from({ length: Math.floor(ww / 39) }, (_, k) => (
              <circle key={`c${k}`} cx={x + k * 39 + 14} cy={yy + 4} r="2.6" fill="none" stroke={A} strokeWidth="1.6" />
            ))}
          </g>
        ))}
      </g>
    </>
  )
}

const box = { fill: 'none', stroke: A, strokeOpacity: 0.55, strokeDasharray: '5 4', strokeWidth: 1.4 }

export default function AutotransflowCover() {
  return (
    <Cover id={ID} accent="violet" dark title="AutoTransFlow" sub="Layout stays put" size={66} css={css}>
      <Screen id={ID} x={110} y={62} w={490} h={228} edge={10}>
      <rect x="126" y="72" width="458" height="34" rx="3" {...box} />
      <Txt x={138} y={92} w={220} n={1} />
      <rect x="126" y="116" width="214" height="160" rx="3" {...box} />
      <Txt x={138} y={136} w={190} n={8} />
      <rect x="356" y="116" width="228" height="84" rx="3" {...box} />
      <g stroke={CREAM} strokeOpacity=".25">
        <path d="M356 144 H584 M356 172 H584 M450 116 V200" />
      </g>
      {[134, 162, 190].map((y) => (
        <g key={y}>
          <Txt x={366} y={y} w={70} n={1} />
          <Txt x={462} y={y} w={104} n={1} />
        </g>
      ))}
      <rect x="356" y="210" width="228" height="66" rx="3" {...box} />
      <path d="M372 270 l40 -40 l26 22 l22 -16 l44 34z" fill={mat(ID, 'acc')} opacity=".8" />
      <path d="M412 230 l26 22 l-14 18 h-20 z" fill="#000" opacity=".22" />
      <circle cx="544" cy="230" r="10" fill={mat(ID, 'accBall')} />
      <g className="sweep">
        <rect x="98" y="62" width="27" height="228" fill={A} opacity=".1" />
        <rect x="105" y="62" width="13" height="228" fill={A} opacity=".2" />
        <rect x="110" y="62" width="3" height="228" fill="#efeaff" />
      </g>
      </Screen>
    </Cover>
  )
}

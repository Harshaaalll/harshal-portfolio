import { Cover, ACCENT_LIGHT, CREAM } from './Frame.jsx'

const A = ACCENT_LIGHT.rose
const N = [
  [420, 170], [300, 100], [330, 222], [524, 92], [562, 206], [476, 292],
  [592, 330], [196, 150], [110, 92], [404, 58], [232, 226], [610, 120],
]
const E = [
  [0, 2], [0, 3], [0, 5], [1, 9], [3, 9], [4, 3], [5, 6], [2, 10], [7, 10],
  [3, 11], [4, 11], [2, 5], [1, 2],
]
const PATH = [8, 7, 1, 0, 4, 6] // traversal lit in accent
const css = `
.cv-kg-rag .pulse{stroke-dasharray:16 120;animation:kg-p 4.8s linear infinite}
@keyframes kg-p{0%{stroke-dashoffset:16}20%,100%{stroke-dashoffset:-100}}
.cv-kg-rag .halo{opacity:.25;animation:kg-h 4.8s ease-out infinite}
@keyframes kg-h{0%{opacity:0;transform:scale(.6)}6%{opacity:.85;transform:scale(1)}30%,100%{opacity:0;transform:scale(2.2)}}
.cv-kg-rag .core{animation:kg-c 3s ease-in-out infinite}
@keyframes kg-c{50%{transform:scale(1.18)}}
`

export default function KgRagCover() {
  const seg = PATH.slice(1).map((b, i) => [PATH[i], b])
  return (
    <Cover id="kg-rag" accent="rose" dark title={['Knowledge', 'Graph RAG']} sub="Cases as a graph" size={66} css={css}>
      <g stroke={CREAM} strokeOpacity=".18" strokeWidth="1.5">
        {E.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={N[a][0]} y1={N[a][1]} x2={N[b][0]} y2={N[b][1]} />
        ))}
      </g>
      <g fill="none" stroke={A} strokeLinecap="round">
        {seg.map(([a, b], i) => (
          <g key={i}>
            <line x1={N[a][0]} y1={N[a][1]} x2={N[b][0]} y2={N[b][1]} strokeWidth="2.5" strokeOpacity=".5" />
            <line
              className="pulse"
              pathLength="100"
              x1={N[a][0]}
              y1={N[a][1]}
              x2={N[b][0]}
              y2={N[b][1]}
              strokeWidth="5"
              filter="url(#cv-kg-rag-glow)"
              style={{ animationDelay: `${i * 0.8}s` }}
            />
          </g>
        ))}
      </g>
      {N.map(([x, y], i) => {
        const k = PATH.indexOf(i)
        const lit = k >= 0
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            {lit && <circle className="a halo" r="20" fill={A} style={{ animationDelay: `${k * 0.8}s` }} />}
            {i === 0 ? (
              <g className="a core">
                <circle r="17" fill={A} filter="url(#cv-kg-rag-glow)" />
                <path d="M-8 -4 h16 M0 -9 v16 M-8 -4 l-4 8 h8 z M8 -4 l-4 8 h8 z" stroke="#12181c" strokeWidth="2" fill="none" strokeLinejoin="round" />
              </g>
            ) : (
              <g>
                <rect x="-8" y="-10" width="16" height="20" rx="2" fill={lit ? A : '#26323a'} stroke={lit ? 'none' : CREAM} strokeOpacity=".4" />
                <path d="M-4 -4 h8 M-4 0 h8 M-4 4 h5" stroke={lit ? '#12181c' : CREAM} strokeOpacity={lit ? 1 : 0.5} strokeWidth="1.5" />
              </g>
            )}
          </g>
        )
      })}
    </Cover>
  )
}

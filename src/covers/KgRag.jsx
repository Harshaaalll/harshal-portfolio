import { Cover, mat, ACCENT_LIGHT } from './Frame.jsx'

const ID = 'kg-rag'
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
    <Cover id={ID} accent="rose" dark title={['Knowledge', 'Graph RAG']} sub="Cases as a graph" size={66} css={css}>
      <g stroke="#46525a" strokeWidth="4" strokeLinecap="round">
        {E.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={N[a][0]} y1={N[a][1]} x2={N[b][0]} y2={N[b][1]} />
        ))}
      </g>
      <g fill="none" stroke={A} strokeLinecap="round">
        {seg.map(([a, b], i) => (
          <g key={i}>
            <line x1={N[a][0]} y1={N[a][1]} x2={N[b][0]} y2={N[b][1]} strokeWidth="5" strokeOpacity=".45" />
            <line
              className="pulse"
              pathLength="100"
              x1={N[a][0]}
              y1={N[a][1]}
              x2={N[b][0]}
              y2={N[b][1]}
              strokeWidth="5"
              stroke="#ffd9e1"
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
            <ellipse cx="4" cy={i === 0 ? 22 : 15} rx={i === 0 ? 28 : 19} ry={i === 0 ? 11 : 8} fill={mat(ID, 'shadow')} />
            {i === 0 ? (
              <g className="a core">
                <circle r="25" fill={mat(ID, 'steel')} />
                <circle r="22" fill={mat(ID, 'accBall')} />
                <path d="M-9 -5 h18 M0 -11 v20 M-6 9 h12 M-9 -5 l-5 9 h10 z M9 -5 l-5 9 h10 z" stroke="#fff6f0" strokeWidth="2.2" fill="none" strokeLinejoin="round" strokeLinecap="round" />
                <path d="M-15 -8 a17 17 0 0 1 14 -9" stroke="#fff" strokeOpacity=".65" strokeWidth="3" fill="none" strokeLinecap="round" />
              </g>
            ) : (
              <g>
                <circle r="15" fill={lit ? mat(ID, 'accBall') : mat(ID, 'metal')} />
                <circle r="14.4" fill="none" stroke="#fff" strokeOpacity=".22" />
                <path d="M-5 -7 h7 l4 4 v10 h-11 z" fill={lit ? '#fff6f0' : '#c5cdd2'} />
                <path d="M-2.5 -1 h5 M-2.5 3 h5" stroke={lit ? '#7a2a3f' : '#3a444b'} strokeWidth="1.5" />
                <path d="M-10 -5 a11 11 0 0 1 7 -6" stroke="#fff" strokeOpacity=".6" strokeWidth="2" fill="none" strokeLinecap="round" />
              </g>
            )}
          </g>
        )
      })}
    </Cover>
  )
}

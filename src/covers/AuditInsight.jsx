import { Cover, ACCENT, INK } from './Frame.jsx'

const A = ACCENT.amber
const CL = [
  { c: [176, 142], col: '#f5cf7e', tone: A, notes: [[-38, -30, -6], [8, -38, 4], [-30, 14, 3], [18, 8, -5], [-4, -6, 8]] },
  { c: [396, 128], col: '#f2b9a4', tone: '#c2546f', notes: [[-34, -24, 5], [12, -30, -4], [-16, 16, -3], [26, 12, 6]] },
  { c: [540, 262], col: '#cfe0b4', tone: '#0e8a76', notes: [[-36, -40, -4], [10, -46, 5], [-26, 4, 6], [20, -2, -6], [-6, 40, 3]] },
]
const css = `
.cv-audit-insight .n{animation:ai-n 7s cubic-bezier(.5,0,.2,1) infinite}
@keyframes ai-n{0%,14%{transform:translate(var(--sx),var(--sy))}42%,88%{transform:translate(0,0)}100%{transform:translate(var(--sx),var(--sy))}}
.cv-audit-insight .ring{animation:ai-r 7s ease-out infinite}
@keyframes ai-r{0%,42%{opacity:0;transform:scale(.85)}52%,86%{opacity:1;transform:scale(1)}96%,100%{opacity:0}}
`
// deterministic scatter offsets
const sc = (i, j) => [((i * 97 + j * 61) % 180) - 90, ((i * 53 + j * 131) % 120) - 60]

export default function AuditInsightCover() {
  return (
    <Cover id="audit-insight" accent="amber" title={['Audit', 'Insight']} sub="Findings, clustered" size={76} css={css}>
      {CL.map(({ c: [cx, cy], tone }, i) => (
        <ellipse key={i} className="a ring" cx={cx} cy={cy} rx="84" ry="72" fill="none" stroke={tone} strokeWidth="2.4" strokeDasharray="6 6" />
      ))}
      {CL.map(({ c: [cx, cy], col, tone, notes }, i) =>
        notes.map(([dx, dy, r], j) => {
          const [sx, sy] = sc(i, j)
          return (
            <g key={`${i}-${j}`} transform={`translate(${cx + dx} ${cy + dy}) rotate(${r})`}>
              <g className="n" style={{ '--sx': `${sx}px`, '--sy': `${sy}px` }}>
                <rect x="-21" y="-19" width="44" height="44" fill={INK} opacity=".12" />
                <rect x="-23" y="-22" width="44" height="44" fill={col} />
                <rect x="-23" y="-22" width="44" height="8" fill={INK} opacity=".07" />
                <rect x="-16" y="-6" width="30" height="3.5" rx="1.7" fill={INK} opacity=".45" />
                <rect x="-16" y="2" width="22" height="3.5" rx="1.7" fill={INK} opacity=".45" />
                <circle cx="13" cy="13" r="4" fill={tone} />
              </g>
            </g>
          )
        }),
      )}
    </Cover>
  )
}

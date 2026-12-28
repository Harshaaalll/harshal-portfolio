import { Cover, mat, ACCENT, INK } from './Frame.jsx'

const ID = 'audit-insight'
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
    <Cover id={ID} accent="amber" title={['Audit', 'Insight']} sub="Findings, clustered" size={76} css={css}>
      <defs>
        <linearGradient id="ai-note" x1="0" y1="0" x2=".6" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset=".55" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopOpacity=".16" />
        </linearGradient>
        <radialGradient id="ai-pin" cx="35%" cy="28%" r="80%">
          <stop offset="0" stopColor="#fff" stopOpacity=".85" /><stop offset=".4" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopOpacity=".45" />
        </radialGradient>
      </defs>
      {CL.map(({ c: [cx, cy], tone }, i) => (
        <ellipse key={i} className="a ring" cx={cx} cy={cy} rx="84" ry="72" fill="none" stroke={tone} strokeWidth="2.4" strokeDasharray="6 6" />
      ))}
      {CL.map(({ c: [cx, cy], col, tone, notes }, i) =>
        notes.map(([dx, dy, r], j) => {
          const [sx, y] = sc(i, j)
          const sy = Math.max(y, 78 - cy - dy) // scattered notes stay below the label
          return (
            <g key={`${i}-${j}`} transform={`translate(${cx + dx} ${cy + dy}) rotate(${r})`}>
              <g className="n" style={{ '--sx': `${sx}px`, '--sy': `${sy}px` }}>
                {/* a sticky note whose lower corner lifts off the wall */}
                <ellipse cx="4" cy="23" rx="31" ry="9" fill={mat(ID, 'shadow')} />
                <path d="M-23 -22 h45 v38 q-3 7 -11 7 h-34 z" fill={col} />
                <path d="M-23 -22 h45 v38 q-3 7 -11 7 h-34 z" fill="url(#ai-note)" />
                <path d="M22 16 q-3 7 -11 7 q4 -2 4 -6 q4 1 7 -1 z" fill="#000" opacity=".22" />
                <rect x="-16" y="-6" width="30" height="3.5" rx="1.7" fill={INK} opacity=".45" />
                <rect x="-16" y="2" width="22" height="3.5" rx="1.7" fill={INK} opacity=".45" />
                <ellipse cx="3" cy="-14" rx="7" ry="4" fill="#000" opacity=".25" />
                <circle cy="-18" r="6" fill={tone} />
                <circle cy="-18" r="6" fill="url(#ai-pin)" />
              </g>
            </g>
          )
        }),
      )}
    </Cover>
  )
}

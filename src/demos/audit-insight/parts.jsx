export const COLORS = ['#0e8a76', '#6d5bd0', '#c9862b', '#2f6fbf', '#c2546f', '#5b7f2a', '#2f8fa0', '#8a5a2b']
const TONE = { positive: 'ok', neutral: '', negative: 'bad', High: 'bad', Medium: 'warn', Low: 'ok' }

export function SentimentBar({ rows }) {
  const c = { positive: 0, neutral: 0, negative: 0 }
  rows.forEach((r) => c[r.sent.label]++)
  const n = rows.length || 1
  return (
    <div className="aud-sentbar">
      <div className="aud-stack" role="img" aria-label={`${c.positive} positive, ${c.neutral} neutral, ${c.negative} negative`}>
        <span className="pos" style={{ width: `${(c.positive / n) * 100}%` }} />
        <span className="neu" style={{ width: `${(c.neutral / n) * 100}%` }} />
        <span className="neg" style={{ width: `${(c.negative / n) * 100}%` }} />
      </div>
      <p className="d25-note">{c.positive} positive · {c.neutral} neutral · {c.negative} negative</p>
    </div>
  )
}

export function Scatter({ points, labels, selected, focus, onSelect }) {
  const W = 360, H = 260, P = 16
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const sx = (v) => P + ((v - x0) / (x1 - x0 || 1)) * (W - 2 * P)
  const sy = (v) => H - P - ((v - y0) / (y1 - y0 || 1)) * (H - 2 * P)
  return (
    <svg className="aud-scatter" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Findings projected to two dimensions, coloured by cluster">
      {points.map((p, i) => {
        const dim = focus != null && labels[i] !== focus
        return (
          <circle key={i} cx={sx(p[0])} cy={sy(p[1])} r={selected === i ? 8 : 6}
            fill={COLORS[labels[i] % COLORS.length]} opacity={dim ? 0.2 : 0.9}
            className={`aud-dot${selected === i ? ' is-sel' : ''}`} style={{ animationDelay: `${i * 20}ms` }}
            tabIndex={0} role="button" aria-label={`Finding ${i + 1}, cluster ${labels[i] + 1}`}
            onClick={() => onSelect(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(i))} />
        )
      })}
    </svg>
  )
}

export function Themes({ clusters, focus, setFocus }) {
  return (
    <div className="aud-themes">
      {clusters.map((c) => (
        <button key={c.id} type="button" className={`aud-theme d25-fade${focus === c.id ? ' is-on' : ''}`} aria-pressed={focus === c.id}
          style={{ '--c': COLORS[c.id % COLORS.length], animationDelay: `${c.id * 70}ms` }} onClick={() => setFocus(focus === c.id ? null : c.id)}>
          <strong>{c.terms.join(' · ') || 'misc'}</strong>
          <span>{c.size} finding(s) · {c.neg} negative · avg risk {c.avgRisk}</span>
        </button>
      ))}
    </div>
  )
}

export function RiskTable({ rows, labels, focus, selected, onSelect }) {
  const list = rows.map((r, i) => ({ ...r, i })).filter((r) => focus == null || labels?.[r.i] === focus).sort((a, b) => b.risk.score - a.risk.score)
  return (
    <div className="d25-scroll">
      <table className="d25-table aud-table">
        <thead><tr><th>#</th><th>Finding</th>{labels && <th>Cluster</th>}<th>Sentiment</th><th className="num">Risk</th></tr></thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.i} className={selected === r.i ? 'is-sel' : ''} onClick={() => onSelect(r.i)}>
              <td>{r.i + 1}</td>
              <td>{r.text}<div className="aud-hits">{r.sent.hits.join(' ')}</div></td>
              {labels && <td><span className="aud-sw" style={{ background: COLORS[labels[r.i] % COLORS.length] }} aria-hidden="true" />{labels[r.i] + 1}</td>}
              <td><span className="d25-chip" data-tone={TONE[r.sent.label]}><span className="d25-dot" />{r.sent.label}</span></td>
              <td className="num"><span className="d25-chip" data-tone={TONE[r.risk.level]}>{r.risk.level} · {r.risk.score}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

import { FACTORS } from './analytics.js'

const BAND_COLOR = { Low: '#0e8a76', Medium: '#c9862b', High: '#c2546f' }
export const bandColor = (b) => BAND_COLOR[b]
const inr = (v) => `₹${Math.round(v).toLocaleString('en-IN')}`

export function PriceBars({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.avgPrice))
  const H = 22
  return (
    <svg className="hyd-svg" viewBox={`0 0 360 ${rows.length * H + 8}`} role="img" aria-label="Average price per square foot by locality">
      {rows.map((r, i) => (
        <g key={r.locality} transform={`translate(0 ${i * H + 4})`}>
          <text x="0" y="14" className="hyd-tick">{r.locality}</text>
          <rect x="92" y="3" height="14" rx="4" width={(r.avgPrice / max) * 190} className="hyd-bar" style={{ animationDelay: `${i * 60}ms` }} />
          <text x={96 + (r.avgPrice / max) * 190} y="14" className="hyd-tick">{inr(r.avgPrice)}</text>
        </g>
      ))}
    </svg>
  )
}

/** Time used vs construction progress. Points below the diagonal are behind schedule. */
export function ProgressScatter({ items, selected, onSelect }) {
  const W = 360, H = 240, P = 30
  const x = (v) => P + Math.min(1.25, v) / 1.25 * (W - P - 10)
  const y = (v) => H - P - (v / 100) * (H - P - 10)
  return (
    <svg className="hyd-svg" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Projects: share of promised time used against construction progress">
      <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(100)} className="hyd-diag" />
      <line x1={x(0)} y1={y(0)} x2={x(1.25)} y2={y(0)} className="hyd-axis" />
      <line x1={x(0)} y1={y(0)} x2={x(0)} y2={y(100)} className="hyd-axis" />
      <text x={x(1.25)} y={H - 8} textAnchor="end" className="hyd-tick">time used →</text>
      <text x={x(0) + 4} y={y(100) + 4} className="hyd-tick">progress ↑</text>
      <text x={x(1) + 3} y={y(100) + 10} className="hyd-tick">on track</text>
      {items.map(({ p, risk }, i) => (
        <circle key={p.id} cx={x(p.elapsed / p.promised)} cy={y(p.progress)} r={selected === p.id ? 8 : 5.5}
          fill={bandColor(risk.band)} className={`hyd-dot${selected === p.id ? ' is-sel' : ''}`} style={{ animationDelay: `${i * 15}ms` }}
          tabIndex={0} role="button" aria-label={`${p.name}, risk ${risk.score}`}
          onClick={() => onSelect(p.id)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(p.id))} />
      ))}
    </svg>
  )
}

export function RiskBreakdown({ risk }) {
  return (
    <ul className="hyd-break">
      {FACTORS.map((f) => (
        <li key={f.id}>
          <span>{f.label}</span>
          <span className="d25-bar"><span style={{ width: `${risk.parts[f.id]}%`, background: '#c2546f' }} /></span>
          <span className="hyd-num">{risk.parts[f.id].toFixed(1)}</span>
        </li>
      ))}
    </ul>
  )
}

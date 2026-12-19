// Small SVG charts for the market sentiment demo (no chart library).

const ARC_R = 80
const polar = (deg, r = ARC_R) => {
  const a = ((deg - 180) * Math.PI) / 180
  return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]
}
const arc = (from, to) => {
  const [x1, y1] = polar(from)
  const [x2, y2] = polar(to)
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${ARC_R} ${ARC_R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}

/** Semicircle gauge for a value in [-1, 1]. */
export function Gauge({ value, label }) {
  const deg = Math.max(-1, Math.min(1, value)) * 90
  return (
    <figure className="ms-gauge">
      <svg viewBox="0 0 200 118" role="img" aria-label={`Aggregate sentiment ${value.toFixed(2)}, ${label}`}>
        <path d={arc(0, 66)} className="ms-arc ms-neg" />
        <path d={arc(69, 111)} className="ms-arc ms-neu" />
        <path d={arc(114, 180)} className="ms-arc ms-pos" />
        <g className="ms-needle" style={{ transform: `rotate(${deg}deg)` }}>
          <line x1="100" y1="100" x2="100" y2="34" />
        </g>
        <circle cx="100" cy="100" r="6" className="ms-hub" />
        <text x="18" y="116" className="ms-axis">−1</text>
        <text x="174" y="116" className="ms-axis">+1</text>
      </svg>
      <figcaption>
        <strong className="dk-mono">{value >= 0 ? '+' : ''}{value.toFixed(2)}</strong> <span className={`dk-tag is-${label === 'positive' ? 'good' : label === 'negative' ? 'bad' : 'warn'}`}>{label}</span>
      </figcaption>
    </figure>
  )
}

/** Mean compound per day as a line with points; days without headlines are skipped. */
export function TrendChart({ series }) {
  const W = 320
  const H = 150
  const pad = { l: 30, r: 28, t: 12, b: 34 }
  const x = (i) => pad.l + (i * (W - pad.l - pad.r)) / Math.max(1, series.length - 1)
  const y = (v) => pad.t + ((1 - v) / 2) * (H - pad.t - pad.b)
  const pts = series.map((d, i) => (d.mean === null ? null : [x(i), y(d.mean), d]))
  const path = pts.filter(Boolean).map(([px, py], i) => `${i ? 'L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)}`).join(' ')
  const desc = series.map((d) => `${d.day}: ${d.mean === null ? 'no headlines' : d.mean.toFixed(2)}`).join('; ')
  return (
    <svg className="ms-trend" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Mean sentiment per day. ${desc}`}>
      {[1, 0, -1].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className={v === 0 ? 'ms-zero' : 'ms-grid'} />
          <text x={pad.l - 6} y={y(v) + 4} className="ms-axis" textAnchor="end">{v > 0 ? '+1' : v < 0 ? '−1' : '0'}</text>
        </g>
      ))}
      <path d={path} className="ms-line" pathLength="1" key={path} />
      {pts.map((p, i) => p && (
        <circle key={i} cx={p[0]} cy={p[1]} r="4.5" className={`ms-pt ${p[2].mean > 0.15 ? 'is-pos' : p[2].mean < -0.15 ? 'is-neg' : 'is-neu'}`} />
      ))}
      {series.map((d, i) => (
        <g key={d.day}>
          <text x={x(i)} y={H - 18} className="ms-axis" textAnchor="middle">{d.day}</text>
          <text x={x(i)} y={H - 5} className="ms-axis ms-n" textAnchor="middle">{d.n ? `${d.n} item${d.n === 1 ? '' : 's'}` : '–'}</text>
        </g>
      ))}
    </svg>
  )
}

/** Diverging bar for one compound score. */
export function ScoreBar({ value }) {
  const w = Math.abs(value) * 50
  return (
    <span className="ms-sbar" aria-hidden="true">
      <span className={value >= 0 ? 'is-pos' : 'is-neg'} style={{ width: `${w}%`, left: value >= 0 ? '50%' : `${50 - w}%` }} />
    </span>
  )
}

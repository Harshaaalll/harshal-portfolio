import { AIRLINES, SLOTS, CLASSES } from './data.js'
import { GROUPS } from './model.js'

export const inr = (v) => `₹${Math.round(v).toLocaleString('en-IN')}`

function Seg({ label, options, value, onChange }) {
  return (
    <div className="d25-field">
      <span>{label}</span>
      <div className="d25-seg" role="group" aria-label={label}>
        {options.map((o, i) => (
          <button key={o} type="button" aria-pressed={value === i} onClick={() => onChange(i)}>{o}</button>
        ))}
      </div>
    </div>
  )
}

export function FlightForm({ flight, set }) {
  const up = (k) => (v) => set({ ...flight, [k]: v })
  return (
    <div className="afm-form">
      <label className="d25-field">
        <span>Airline (fictional)</span>
        <select className="d25-select" value={flight.airline} onChange={(e) => up('airline')(Number(e.target.value))}>
          {AIRLINES.map((a, i) => <option key={a} value={i}>{a}</option>)}
        </select>
      </label>
      <Seg label="Stops" options={['Non-stop', '1 stop', '2 stops']} value={flight.stops} onChange={up('stops')} />
      <label className="d25-field">
        <span>Days before departure: {flight.days}</span>
        <input className="d25-range" type="range" min="1" max="59" value={flight.days} onChange={(e) => up('days')(Number(e.target.value))} />
      </label>
      <label className="d25-field">
        <span>Departure time</span>
        <select className="d25-select" value={flight.slot} onChange={(e) => up('slot')(Number(e.target.value))}>
          {SLOTS.map((s, i) => <option key={s.id} value={i}>{s.label}</option>)}
        </select>
      </label>
      <label className="d25-field">
        <span>Duration: {flight.duration} h</span>
        <input className="d25-range" type="range" min="1" max="24" step="0.25" value={flight.duration} onChange={(e) => up('duration')(Number(e.target.value))} />
      </label>
      <Seg label="Class" options={CLASSES} value={flight.cls} onChange={up('cls')} />
    </div>
  )
}

/** Contribution bars: each feature's effect as a percentage change on the baseline fare. */
export function Contributions({ base, contrib }) {
  const max = Math.max(0.05, ...contrib.map(Math.abs))
  const rows = GROUPS.map((g, i) => ({ g, c: contrib[i] })).sort((a, b) => Math.abs(b.c) - Math.abs(a.c))
  return (
    <div className="afm-contrib">
      <p className="afm-base">Baseline (typical fare in the training data): <strong>{inr(Math.exp(base))}</strong></p>
      <ul>
        {rows.map(({ g, c }) => {
          const pct = (Math.exp(c) - 1) * 100
          const w = (Math.abs(c) / max) * 50
          return (
            <li key={g}>
              <span className="afm-label">{g}</span>
              <span className="afm-track" aria-hidden="true">
                <span className={`afm-fill ${c >= 0 ? 'up' : 'down'}`} style={{ width: `${w}%`, [c >= 0 ? 'left' : 'right']: '50%' }} />
              </span>
              <span className="afm-pct">{pct >= 0 ? '+' : '−'}{Math.abs(pct).toFixed(0)}%</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function LossCurve({ loss, total }) {
  if (!loss.length) return null
  const W = 220, H = 56
  const max = loss[0], min = Math.min(...loss)
  const pts = loss.map((l, i) => `${(i / Math.max(1, total - 1)) * W},${H - 4 - ((l - min) / (max - min || 1)) * (H - 8)}`).join(' ')
  return (
    <svg className="afm-loss" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Training error falling as stumps are added">
      <polyline points={pts} />
    </svg>
  )
}

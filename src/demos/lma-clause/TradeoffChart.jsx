import { useMemo } from 'react'
import { applyThreshold, evaluate } from './detector.js'

const W = 320
const H = 150
const P = { l: 34, r: 30, t: 12, b: 28 }
const X0 = 0.3
const X1 = 1

/** Recall and false positives across every threshold, computed live from the current predictions. */
export function TradeoffChart({ preds, gold, threshold }) {
  const pts = useMemo(() => {
    const out = []
    for (let t = X0; t <= X1 + 1e-9; t += 0.01) out.push({ t, ...evaluate(applyThreshold(preds, t), gold) })
    return out
  }, [preds, gold])
  const maxFp = Math.max(1, ...pts.map((p) => p.fp))
  const x = (t) => P.l + ((t - X0) / (X1 - X0)) * (W - P.l - P.r)
  const y = (v) => P.t + (1 - v) * (H - P.t - P.b)
  const step = (key, scale) =>
    pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p[key] / scale).toFixed(1)}`).join(' ')
  return (
    <figure className="lma-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Recall and false positives as the threshold changes">
        <line x1={P.l} x2={W - P.r} y1={y(0)} y2={y(0)} className="lma-axis" />
        <line x1={P.l} x2={P.l} y1={y(0)} y2={y(1)} className="lma-axis" />
        <text x={P.l - 6} y={y(1) + 4} textAnchor="end" className="lma-tick">100%</text>
        <text x={P.l - 6} y={y(0) + 4} textAnchor="end" className="lma-tick">0</text>
        <text x={W - P.r + 6} y={y(1) + 4} className="lma-tick">{maxFp}</text>
        {[0.4, 0.6, 0.8, 1].map((t) => (
          <text key={t} x={x(t)} y={H - 10} textAnchor="middle" className="lma-tick">{t.toFixed(1)}</text>
        ))}
        <path d={step('fp', maxFp)} className="lma-line-fp" />
        <path d={step('recall', 1)} className="lma-line-recall" />
        <line x1={x(threshold)} x2={x(threshold)} y1={y(0)} y2={y(1)} className="lma-marker" />
      </svg>
      <figcaption className="lma-chart-key">
        <span><i className="k-recall" aria-hidden="true" />Recall (left axis)</span>
        <span><i className="k-fp" aria-hidden="true" />False positives (right axis)</span>
        <span>x: threshold</span>
      </figcaption>
    </figure>
  )
}

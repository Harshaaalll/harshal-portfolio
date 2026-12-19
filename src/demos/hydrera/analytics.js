// Dashboard logic: NTILE scoring, builder scorecards, a transparent delay-risk formula, aggregations.

/** SQL-style NTILE(n): rank ascending and split into n near-equal buckets numbered 1..n. */
export function ntile(values, n) {
  const order = values.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0])
  const out = new Array(values.length)
  const size = values.length / n
  order.forEach(([, i], rank) => { out[i] = Math.min(n, Math.floor(rank / size) + 1) })
  return out
}

/** Composite builder score from quartiles of on-time rate, complaints per 100 units (lower is better), and track record. */
export function scorecards(builders, projects) {
  const rows = builders.map((b) => {
    const mine = projects.filter((p) => p.builder === b.name)
    const units = mine.reduce((a, p) => a + p.units, 0)
    const complaints = mine.reduce((a, p) => a + p.complaints, 0)
    return {
      name: b.name, active: mine.length, past: b.past, onTime: b.onTime,
      onTimeRate: b.past ? b.onTime / b.past : 0,
      complaintRate: units ? (complaints / units) * 100 : 0,
      avgProgressGap: mine.length ? mine.reduce((a, p) => a + gap(p), 0) / mine.length : 0,
    }
  })
  const q1 = ntile(rows.map((r) => r.onTimeRate), 4)
  const q2 = ntile(rows.map((r) => -r.complaintRate), 4)
  const q3 = ntile(rows.map((r) => r.past), 4)
  return rows.map((r, i) => {
    const score = Math.round(((q1[i] * 0.5 + q2[i] * 0.3 + q3[i] * 0.2) / 4) * 100)
    return { ...r, quartiles: [q1[i], q2[i], q3[i]], score, tier: score >= 75 ? 'A' : score >= 50 ? 'B' : 'C' }
  }).sort((a, b) => b.score - a.score)
}

/** Schedule gap: share of time used minus share of work done (positive = behind). */
export const gap = (p) => Math.min(1.5, p.elapsed / p.promised) - p.progress / 100

export const FACTORS = [
  { id: 'schedule', label: 'Behind schedule' },
  { id: 'history', label: 'Builder late history' },
  { id: 'complaints', label: 'Complaints per unit' },
  { id: 'sales', label: 'Slow sales' },
  { id: 'approvals', label: 'Approvals pending' },
]
export const DEFAULT_WEIGHTS = { schedule: 40, history: 25, complaints: 15, sales: 10, approvals: 10 }

/** Each factor scaled to 0..1, then a weighted average with the visitor's weights, as 0..100. */
export function delayRisk(p, builder, weights = DEFAULT_WEIGHTS) {
  const f = {
    schedule: Math.max(0, Math.min(1, gap(p) / 0.4)),
    history: builder?.past ? 1 - builder.onTime / builder.past : 0.5,
    complaints: Math.min(1, p.complaints / p.units / 0.05),
    sales: 1 - p.sold / p.units,
    approvals: p.approvalsPending ? 1 : 0,
  }
  const total = Object.values(weights).reduce((a, b) => a + b, 0) || 1
  const parts = Object.fromEntries(FACTORS.map(({ id }) => [id, (f[id] * (weights[id] || 0)) / total * 100]))
  const score = Math.round(Object.values(parts).reduce((a, b) => a + b, 0))
  return { score, parts, factors: f, band: score >= 55 ? 'High' : score >= 30 ? 'Medium' : 'Low' }
}

export function filterProjects(projects, { localities, builder, maxPrice }) {
  return projects.filter((p) => (!localities.length || localities.includes(p.locality)) && (!builder || p.builder === builder) && p.price <= maxPrice)
}

export function byLocality(projects) {
  const m = new Map()
  for (const p of projects) {
    const s = m.get(p.locality) || { locality: p.locality, n: 0, price: 0, units: 0, sold: 0 }
    s.n++; s.price += p.price; s.units += p.units; s.sold += p.sold
    m.set(p.locality, s)
  }
  return [...m.values()].map((s) => ({ ...s, avgPrice: Math.round(s.price / s.n), unsoldShare: 1 - s.sold / s.units })).sort((a, b) => b.avgPrice - a.avgPrice)
}

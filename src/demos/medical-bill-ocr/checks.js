// The four fraud checks, run independently on a parsed bill, plus the risk score and routing.

export const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** Quartiles by linear interpolation (same method as numpy's default). */
export function quantile(sorted, q) {
  if (!sorted.length) return NaN
  const pos = (sorted.length - 1) * q
  const lo = Math.floor(pos)
  const hi = Math.ceil(pos)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo)
}

export function iqrFence(prices) {
  const s = [...prices].sort((a, b) => a - b)
  const q1 = quantile(s, 0.25)
  const q3 = quantile(s, 0.75)
  return { q1, q3, iqr: q3 - q1, upper: q3 + 1.5 * (q3 - q1) }
}

export function findReference(name, table) {
  const n = norm(name)
  return table.find((r) => r.keywords.some((k) => n.includes(norm(k)))) || null
}

/** 1. Outlier amounts: unit price above Q3 + 1.5 x IQR of the reference prices for that service. */
export function checkOutliers(items, table) {
  const rows = items.map((it) => {
    const ref = findReference(it.name, table)
    const unit = it.amount / (it.qty || 1)
    if (!ref) return { name: it.name, unit, ref: null, flagged: false }
    const f = iqrFence(ref.prices)
    return { name: it.name, unit, ref: ref.label, upper: f.upper, flagged: unit > f.upper }
  })
  const flagged = rows.filter((r) => r.flagged).length
  return { id: 'outlier', title: 'Outlier amounts', score: flagged === 0 ? 0 : flagged === 1 ? 0.8 : 1, flagged: flagged > 0, rows, summary: flagged ? `${flagged} item(s) above the reference fence` : 'All priced items within the reference fence' }
}

/** 2. Totals reconciliation: sum of line items vs the declared total, with a relative tolerance. */
export function checkTotals(items, declared, tolerance = 0.01) {
  const sum = Math.round(items.reduce((a, it) => a + it.amount, 0) * 100) / 100
  const diff = Math.round((declared - sum) * 100) / 100
  const rel = declared ? Math.abs(diff) / Math.abs(declared) : sum ? 1 : 0
  const flagged = declared == null || Number.isNaN(declared) ? true : rel > tolerance
  return { id: 'totals', title: 'Totals reconciliation', score: flagged ? 1 : 0, flagged, sum, declared, diff, summary: flagged ? `Items add up to ${sum}, bill says ${declared}` : `Items add up to the declared total (${sum})` }
}

/** OCR-tolerant normalisation: folds look-alike characters (I/l/1/|, O/0) together. */
export const foldOcr = (s) => norm(s).replace(/[il1|]/g, 'i').replace(/0/g, 'o').replace(/\s+/g, '')

/** Key fields used for duplicate detection: bill number is left out on purpose. */
export function dedupKey(bill) {
  const items = bill.items.map((it) => `${foldOcr(it.name)}|${it.qty || 1}|${Number(it.amount).toFixed(2)}`).sort()
  return [foldOcr(bill.hospital), foldOcr(bill.patient), String(bill.date).replace(/\D/g, ''), Number(bill.total).toFixed(2), ...items].join('#')
}

export async function sha256(text) {
  const buf = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** 3. Duplicate detection: hash of normalised key fields against a store of { hash, ref }. */
export async function checkDuplicate(bill, store) {
  const hash = await sha256(dedupKey(bill))
  const match = store.find((s) => s.hash === hash) || null
  return { id: 'duplicate', title: 'Duplicate detection', score: match ? 1 : 0, flagged: !!match, hash, match, summary: match ? `Same content as ${match.ref}` : 'No matching claim on file' }
}

/** 4. Pattern check: a service billed more than once, or mostly round amounts. */
export function checkPatterns(items, { roundUnit = 1000, roundShare = 0.6 } = {}) {
  const counts = new Map()
  for (const it of items) counts.set(norm(it.name), (counts.get(norm(it.name)) || 0) + 1)
  const repeated = [...counts].filter(([, c]) => c > 1).map(([n]) => n)
  const round = items.filter((it) => it.amount > 0 && it.amount % roundUnit === 0).length
  const share = items.length ? round / items.length : 0
  const roundFlag = items.length >= 3 && share >= roundShare
  const reasons = []
  if (repeated.length) reasons.push(`billed twice: ${repeated.join(', ')}`)
  if (roundFlag) reasons.push(`${round} of ${items.length} amounts are round thousands`)
  const score = Math.min(1, (repeated.length ? 0.6 : 0) + (roundFlag ? 0.4 : 0))
  return { id: 'pattern', title: 'Pattern check', score, flagged: score > 0, repeated, roundShare: share, summary: reasons.length ? reasons.join('; ') : 'No repeated services or round-number pattern' }
}

export const WEIGHTS = { outlier: 0.5, totals: 0.6, duplicate: 0.9, pattern: 0.4 }

/** Combine sub-scores: risk = 1 - product(1 - weight x score). Any single strong signal raises risk. */
export function riskScore(results, weights = WEIGHTS) {
  const keep = results.reduce((p, r) => p * (1 - (weights[r.id] ?? 0.5) * r.score), 1)
  return Math.round((1 - keep) * 1000) / 1000
}

export function route(risk, { review = 0.4, reject = 0.8 } = {}) {
  if (risk >= reject) return 'REJECT'
  if (risk >= review) return 'REVIEW'
  return 'ACCEPT'
}

export async function runAllChecks(bill, { table, store }) {
  const [outlier, totals, duplicate, pattern] = await Promise.all([
    Promise.resolve(checkOutliers(bill.items, table)),
    Promise.resolve(checkTotals(bill.items, bill.total)),
    checkDuplicate(bill, store),
    Promise.resolve(checkPatterns(bill.items)),
  ])
  return [outlier, totals, duplicate, pattern]
}

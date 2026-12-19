// Rule-based stand-in for the fine-tuned DistilBERT clause classifier.
// Each clause type has weighted patterns; scores go through a softmax against a fixed "irrelevant"
// score, which gives a confidence between 0 and 1 for the top clause type.

export const TYPES = [
  { id: 'sanctions', label: 'Sanctions', patterns: [[/sanction/gi, 2.2], [/embargo/gi, 1.5], [/asset freeze/gi, 1.5], [/restrictive measures/gi, 1.2], [/\b(ofac|sdn)\b/gi, 1.5]] },
  { id: 'indemnity', label: 'Indemnity', patterns: [[/indemnif/gi, 2.4], [/hold harmless/gi, 2], [/cost, loss or liability/gi, 0.8]] },
  { id: 'governing-law', label: 'Governing law', patterns: [[/governed by [a-z ]*law/gi, 3.2], [/governing law/gi, 1.6]] },
  { id: 'jurisdiction', label: 'Jurisdiction / disputes', patterns: [[/exclusive jurisdiction/gi, 1.8], [/\bcourts? of\b/gi, 0.8], [/arbitrat/gi, 2.4], [/\bdispute/gi, 0.5]] },
  { id: 'default', label: 'Events of default', patterns: [[/event of default/gi, 1.6], [/non-payment|cross[- ]default|insolven/gi, 1.4], [/accelerat|immediately due and payable/gi, 1.6]] },
  { id: 'assignment', label: 'Assignment / transfer', patterns: [[/\bassign/gi, 1.8], [/novation/gi, 1.6], [/changes to the (lenders|parties)/gi, 1]] },
  { id: 'representations', label: 'Representations', patterns: [[/representations? and warrant/gi, 3], [/duly incorporated|validly existing/gi, 1]] },
]

export const TYPE_LABEL = Object.fromEntries([...TYPES.map((t) => [t.id, t.label]), ['none', 'Not tracked']])

/** Score given to "irrelevant text" before the softmax. Most of an agreement is irrelevant. */
export const NONE_SCORE = 2

/** Split text into clauses at numbered headings ("12. Title"), or at blank lines when there are none. */
export function segment(text) {
  const src = String(text).replace(/\r/g, '').trim()
  if (!src) return []
  const re = /^(\d{1,3})\.\s+(.+)$/gm
  const heads = [...src.matchAll(re)]
  if (heads.length) {
    return heads.map((m, i) => {
      const start = m.index + m[0].length
      const end = i + 1 < heads.length ? heads[i + 1].index : src.length
      return { no: Number(m[1]), heading: m[2].trim(), body: src.slice(start, end).trim() }
    })
  }
  return src.split(/\n\s*\n/).map((p, i) => ({ no: i + 1, heading: '', body: p.trim() })).filter((c) => c.body)
}

/** Raw evidence per type. Repeats count, with diminishing weight; definition clauses are damped. */
export function scoreClause(clause) {
  const text = `${clause.heading}\n${clause.body}`
  const damp = /definition|interpretation/i.test(clause.heading) ? 0.5 : 1
  return TYPES.map((t) => {
    const hits = []
    let s = 0
    for (const [re, w] of t.patterns) {
      const n = (text.match(re) || []).length
      if (n) {
        s += w * (1 + 0.5 * Math.min(n - 1, 2))
        hits.push(text.match(re)[0].toLowerCase())
      }
    }
    return { type: t.id, score: s * damp, hits }
  })
}

export function softmax(xs) {
  const m = Math.max(...xs)
  const e = xs.map((x) => Math.exp(x - m))
  const z = e.reduce((a, b) => a + b, 0)
  return e.map((v) => v / z)
}

export function classify(clause) {
  const scores = scoreClause(clause)
  const probs = softmax([NONE_SCORE, ...scores.map((s) => s.score)])
  let best = 0
  for (let i = 1; i < probs.length; i++) if (probs[i] > probs[best]) best = i
  const type = best === 0 ? 'none' : scores[best - 1].type
  return { ...clause, type, confidence: probs[best], hits: best === 0 ? [] : scores[best - 1].hits, scores }
}

export const detect = (text) => segment(text).map(classify)

/** Apply the review threshold: only tracked-type predictions at or above it reach the reviewer. */
export function applyThreshold(preds, t) {
  return preds.map((p) => ({ ...p, flagged: p.type !== 'none' && p.confidence >= t }))
}

/** Live metrics against reviewer labels: recall on tracked clauses and false positives shown. */
export function evaluate(preds, gold) {
  let tp = 0, fp = 0, relevant = 0
  for (const p of preds) {
    const g = gold[p.no] ?? 'none'
    if (g !== 'none') relevant++
    if (!p.flagged) continue
    if (p.type === g) tp++
    else fp++
  }
  return { tp, fp, relevant, recall: relevant ? tp / relevant : 0, shown: tp + fp }
}

const csvCell = (v) => `"${String(v).replace(/"/g, '""')}"`

export function toCsv(preds) {
  const rows = [['clause_no', 'heading', 'clause_type', 'confidence', 'matched_terms', 'excerpt']]
  for (const p of preds.filter((x) => x.flagged)) {
    rows.push([p.no, p.heading, TYPE_LABEL[p.type], p.confidence.toFixed(3), p.hits.join('; '), p.body.slice(0, 160)])
  }
  return rows.map((r) => r.map(csvCell).join(',')).join('\n')
}

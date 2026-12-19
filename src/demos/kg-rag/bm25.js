// Okapi BM25 over a small in-memory corpus, plus an evidence gate and an extractive answerer.
// Pure functions, no dependencies: everything here runs in the browser and in vitest.

const STOP = new Set(
  ('a an and are as at be by can do does for from has have how i if in into is it its may must ' +
    'of on or should such than that the their them then there these this to was what when where ' +
    'which who whom why will with within without would you your any all also other own same so not no')
    .split(' '),
)

/** Light suffix stripper so "accounts" matches "account" and "verified" matches "verify". */
export function stem(w) {
  if (w.length <= 3) return w
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y'
  if (w.endsWith('ied') && w.length > 4) return w.slice(0, -3) + 'y'
  if (w.endsWith('ion') && w.length > 6) return w.slice(0, -3)
  if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3)
  if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2)
  if (w.endsWith('es') && /(ss|x|ch|sh)es$/.test(w)) return w.slice(0, -2)
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) return w.slice(0, -1)
  return w
}

export function tokenize(text) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter((t) => !STOP.has(t)).map(stem)
}

/** Build an index. docs: [{ id, text, ... }]. Fields other than text are kept for display. */
export function buildIndex(docs, { k1 = 1.5, b = 0.75 } = {}) {
  const toks = docs.map((d) => tokenize(d.text + ' ' + (d.title || '')))
  const df = new Map()
  toks.forEach((ts) => new Set(ts).forEach((t) => df.set(t, (df.get(t) || 0) + 1)))
  const N = docs.length
  const avgdl = toks.reduce((s, t) => s + t.length, 0) / Math.max(N, 1)
  const idf = (t) => {
    const n = df.get(t) || 0
    return Math.log(1 + (N - n + 0.5) / (n + 0.5))
  }
  const tf = toks.map((ts) => {
    const m = new Map()
    ts.forEach((t) => m.set(t, (m.get(t) || 0) + 1))
    return m
  })
  return { docs, toks, tf, df, N, avgdl, idf, k1, b }
}

/** Score every doc; returns [{ doc, score, matched: [terms] }] sorted by score desc. */
export function search(index, query, k = 5) {
  const q = [...new Set(tokenize(query))]
  const { docs, toks, tf, avgdl, idf, k1, b } = index
  const results = docs.map((doc, i) => {
    let score = 0
    const matched = []
    for (const t of q) {
      const f = tf[i].get(t) || 0
      if (!f) continue
      matched.push(t)
      const norm = f + k1 * (1 - b + (b * toks[i].length) / avgdl)
      score += idf(t) * ((f * (k1 + 1)) / norm)
    }
    return { doc, score, matched }
  })
  return results
    .sort((a, b2) => b2.score - a.score || a.doc.id.localeCompare(b2.doc.id))
    .slice(0, k)
}

/**
 * Evidence gate: abstain unless the best passage scores at or above `threshold`
 * and at least `minCoverage` of the query terms appear somewhere in the top results.
 */
export function gate(results, query, threshold, minCoverage = 0.5) {
  const q = [...new Set(tokenize(query))]
  const best = results[0]?.score || 0
  const covered = new Set(results.filter((r) => r.score > 0).flatMap((r) => r.matched))
  const coverage = q.length ? covered.size / q.length : 0
  const pass = q.length > 0 && best >= threshold && coverage >= minCoverage
  let reason
  if (!q.length) reason = 'The question has no searchable words.'
  else if (best < threshold) reason = `Best score ${best.toFixed(2)} is below the threshold ${threshold.toFixed(2)}.`
  else if (coverage < minCoverage) reason = `Only ${covered.size} of ${q.length} question terms appear in the evidence.`
  else reason = `Best score ${best.toFixed(2)} clears the threshold ${threshold.toFixed(2)}.`
  return { pass, best, coverage, reason, terms: q }
}

export function sentences(text) {
  return text.match(/[^.!?]+[.!?]+/g)?.map((s) => s.trim()) || [text]
}

/**
 * Extractive answer: pick the sentences from passages scoring above the threshold that best
 * overlap the query (idf-weighted). Only passages within 60% of the best score count, keep up to `max`, and cite their passage rank.
 */
export function extractAnswer(index, results, query, threshold, max = 2) {
  const q = new Set(tokenize(query))
  const cands = []
  const floor = Math.max(threshold, (results[0]?.score || 0) * 0.6)
  results.forEach((r, rank) => {
    if (r.score < floor) return
    sentences(r.doc.text).forEach((s, si) => {
      const st = new Set(tokenize(s))
      let w = 0
      q.forEach((t) => st.has(t) && (w += index.idf(t)))
      if (w > 0) cands.push({ text: s, cite: rank + 1, doc: r.doc, weight: w + r.score * 0.05, si })
    })
  })
  cands.sort((a, b) => b.weight - a.weight)
  const top = cands[0]?.weight || 0
  return cands.filter((c) => c.weight >= top * 0.5).slice(0, max).sort((a, b) => a.cite - b.cite || a.si - b.si)
}

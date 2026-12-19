// Small NLP toolkit that runs in the browser: tokenising with crude lemmatising, lexicon sentiment,
// TF-IDF, spherical k-means (k-means++ init, seeded) and a 2-D PCA projection by power iteration.

export const STOP = new Set(('a an and are as at be been by for from has have in is it its of on or that the this to was were with ' +
  'which their them they there these those than then also all any can may not no our we us after before above into over under ' +
  'still same some several other such being per while within between this quarter down').split(' '))

/** Crude lemmatiser: strips common suffixes. Good enough to merge "accounts"/"account". */
export function stem(w) {
  if (w.length > 5 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 4 && w.endsWith('es') && /(ss|sh|ch|x)es$/.test(w)) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) return w.slice(0, -1)
  return w
}

export function tokenize(text) {
  return (String(text).toLowerCase().match(/[a-z][a-z-]+/g) || []).filter((w) => w.length > 2 && !STOP.has(w)).map(stem)
}

const POS = new Set('effective effectively adequate timely compliant improved resolved approved reviewed documented completed correctly regularly promptly signed recorded planned investigated'.split(' '))
const NEG = new Set('lack lacks weak late delay delays overdue unreconciled uncleared unauthorised unauthorized inaccurate duplicate expired bypassing bypass shared fraudulent fraud breach shortages obsolete overstating untested risk unexplained without'.split(' '))
const NEGATORS = new Set(['not', 'no', 'never', 'without', 'lack', 'lacks', 'beyond'])

/** Lexicon sentiment with negation: a positive word within three words after "not/no/without" counts as negative. */
export function sentiment(text) {
  const words = String(text).toLowerCase().match(/[a-z]+/g) || []
  let pos = 0, neg = 0
  const hits = []
  words.forEach((w, i) => {
    const negated = words.slice(Math.max(0, i - 3), i).some((p) => NEGATORS.has(p))
    if (POS.has(w)) {
      if (negated) { neg++; hits.push(`not ${w}`) } else { pos++; hits.push(`+${w}`) }
    } else if (NEG.has(w) || (NEGATORS.has(w) && !words.slice(i + 1, i + 4).some((n) => POS.has(n)))) {
      neg++; hits.push(`−${w}`)
    }
  })
  const score = (pos - neg) / (pos + neg || 1)
  const label = score > 0.2 ? 'positive' : score < -0.2 ? 'negative' : 'neutral'
  return { score, label, pos, neg, hits }
}

const SEVERITY = { fraud: 3, fraudulent: 3, unauthorised: 3, unauthorized: 3, breach: 3, privileged: 2, segregation: 2, overstating: 2, personal: 2, identity: 2, production: 1, payment: 1, payments: 1, bank: 1 }

/** Transparent risk score 0 to 100: negativity of the wording plus severity terms. */
export function riskScore(text, sent = sentiment(text)) {
  const words = String(text).toLowerCase().match(/[a-z]+/g) || []
  const sev = words.reduce((a, w) => a + (SEVERITY[w] || 0), 0)
  const negativity = Math.max(0, -sent.score)
  const score = Math.round(100 * (0.45 * negativity + 0.55 * Math.min(1, sev / 4)))
  return { score, level: score >= 65 ? 'High' : score >= 35 ? 'Medium' : 'Low', sev }
}

export function tfidf(docs) {
  const toks = docs.map(tokenize)
  const df = new Map()
  for (const t of toks) for (const w of new Set(t)) df.set(w, (df.get(w) || 0) + 1)
  const vocab = [...df.keys()].sort()
  const index = new Map(vocab.map((w, i) => [w, i]))
  const N = docs.length
  const idf = vocab.map((w) => Math.log((1 + N) / (1 + df.get(w))) + 1)
  const vectors = toks.map((t) => {
    const v = new Float64Array(vocab.length)
    for (const w of t) v[index.get(w)] += 1 / (t.length || 1)
    for (let j = 0; j < v.length; j++) v[j] *= idf[j]
    return normalise(v)
  })
  return { vocab, idf, vectors, tokens: toks }
}

export function normalise(v) {
  let n = 0
  for (const x of v) n += x * x
  n = Math.sqrt(n) || 1
  return v.map((x) => x / n)
}

export const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s }

export function seeded(seed) {
  let a = seed >>> 0
  return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 }
}

/** Best of several seeded runs (highest cohesion), like scikit-learn's n_init. */
export function kmeans(vectors, k, { seed = 42, maxIter = 50, nInit = 10 } = {}) {
  let best = null
  for (let r = 0; r < nInit; r++) {
    const run = kmeansOnce(vectors, k, { seed: seed + r * 7919, maxIter })
    if (!best || run.cohesion > best.cohesion) best = run
  }
  return best
}

/** Spherical k-means on unit vectors (cosine similarity), k-means++ initialisation. */
export function kmeansOnce(vectors, k, { seed = 42, maxIter = 50 } = {}) {
  const rand = seeded(seed)
  const n = vectors.length
  k = Math.max(1, Math.min(k, n))
  const cents = [vectors[Math.floor(rand() * n)]]
  while (cents.length < k) {
    const d = vectors.map((v) => Math.min(...cents.map((c) => 1 - dot(v, c))))
    const total = d.reduce((a, b) => a + b, 0)
    let r = rand() * total, i = 0
    while (i < n - 1 && (r -= d[i]) > 0) i++
    cents.push(vectors[i])
  }
  let labels = new Array(n).fill(-1)
  let iter = 0
  for (; iter < maxIter; iter++) {
    const next = vectors.map((v) => { let b = 0, bs = -Infinity; cents.forEach((c, j) => { const s = dot(v, c); if (s > bs) { bs = s; b = j } }); return b })
    const changed = next.some((l, i) => l !== labels[i])
    labels = next
    for (let j = 0; j < k; j++) {
      const members = vectors.filter((_, i) => labels[i] === j)
      if (!members.length) continue
      const sum = new Float64Array(vectors[0].length)
      for (const m of members) for (let t = 0; t < sum.length; t++) sum[t] += m[t]
      cents[j] = normalise(sum)
    }
    if (!changed) break
  }
  const cohesion = vectors.reduce((a, v, i) => a + dot(v, cents[labels[i]]), 0) / n
  return { labels, centroids: cents, iterations: iter + 1, cohesion }
}

/** Top-2 principal components by power iteration with deflation. */
export function pca2(vectors, seed = 7) {
  const n = vectors.length
  const d = vectors[0]?.length || 0
  const mean = new Float64Array(d)
  for (const v of vectors) for (let j = 0; j < d; j++) mean[j] += v[j] / n
  const X = vectors.map((v) => v.map((x, j) => x - mean[j]))
  const rand = seeded(seed)
  const comps = []
  for (let c = 0; c < 2; c++) {
    let w = normalise(Float64Array.from({ length: d }, () => rand() - 0.5))
    for (let it = 0; it < 100; it++) {
      const proj = X.map((x) => dot(x, w))
      const nw = new Float64Array(d)
      X.forEach((x, i) => { for (let j = 0; j < d; j++) nw[j] += x[j] * proj[i] })
      for (const p of comps) { const s = dot(nw, p); for (let j = 0; j < d; j++) nw[j] -= s * p[j] }
      w = normalise(nw)
    }
    comps.push(w)
  }
  return X.map((x) => [dot(x, comps[0]), dot(x, comps[1])])
}

/** Highest-weight terms of a centroid, shown with the most common surface form. */
export function topTerms(centroid, vocab, n = 4) {
  return [...centroid].map((w, i) => [vocab[i], w]).sort((a, b) => b[1] - a[1]).slice(0, n).filter(([, w]) => w > 0).map(([t]) => t)
}

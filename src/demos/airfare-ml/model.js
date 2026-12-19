// In-browser models: gradient-boosted decision stumps (additive, so each prediction splits exactly into
// per-feature contributions) and a ridge regression baseline. Both train on the synthetic data.
import { SLOTS } from './data.js'

export const GROUPS = ['Airline', 'Stops', 'Days before departure', 'Departure time', 'Duration', 'Class']

/** Target-guided ordinal encoding for airline (rank by mean price), cyclical sin/cos for hour. */
export function fitEncoder(rows) {
  const sums = new Map()
  for (const r of rows) {
    const s = sums.get(r.airline) || [0, 0]
    sums.set(r.airline, [s[0] + r.price, s[1] + 1])
  }
  const order = [...sums].sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([k]) => k)
  return { airlineRank: Object.fromEntries(order.map((k, i) => [k, i])) }
}

export const FEATURE_GROUP = [0, 1, 2, 3, 3, 4, 5]

export function encode(enc, f) {
  const h = SLOTS[f.slot].hour
  return [enc.airlineRank[f.airline] ?? 0, f.stops, f.days, Math.sin((2 * Math.PI * h) / 24), Math.cos((2 * Math.PI * h) / 24), f.duration, f.cls]
}

function makeBins(X, f, maxBins) {
  const vals = [...new Set(X.map((x) => x[f]))].sort((a, b) => a - b)
  if (vals.length <= maxBins) return vals.slice(0, -1).map((v, i) => (v + vals[i + 1]) / 2)
  const out = []
  for (let i = 1; i < maxBins; i++) out.push(vals[Math.floor((i * vals.length) / maxBins)])
  return [...new Set(out)]
}

/** Incremental trainer: call step(k) to add k stumps; the UI animates training this way. */
export function makeGbm(X, y, { lr = 0.15, maxBins = 32 } = {}) {
  const n = y.length
  const nf = X[0].length
  const base = y.reduce((a, b) => a + b, 0) / n
  const pred = new Float64Array(n).fill(base)
  const thresholds = Array.from({ length: nf }, (_, f) => makeBins(X, f, maxBins))
  const binOf = Array.from({ length: nf }, (_, f) => X.map((x) => {
    const t = thresholds[f]
    let b = 0
    while (b < t.length && x[f] > t[b]) b++
    return b
  }))
  const model = { base, stumps: [], loss: [] }

  function step(k = 1) {
    for (let it = 0; it < k; it++) {
      const res = y.map((v, i) => v - pred[i])
      let best = null
      for (let f = 0; f < nf; f++) {
        const nb = thresholds[f].length + 1
        const s = new Float64Array(nb)
        const c = new Float64Array(nb)
        for (let i = 0; i < n; i++) { s[binOf[f][i]] += res[i]; c[binOf[f][i]]++ }
        const total = s.reduce((a, b) => a + b, 0)
        let ls = 0, lc = 0
        for (let b = 0; b < nb - 1; b++) {
          ls += s[b]; lc += c[b]
          const rc = n - lc
          if (!lc || !rc) continue
          const gain = (ls * ls) / lc + ((total - ls) ** 2) / rc
          if (!best || gain > best.gain) best = { gain, f, b, left: ls / lc, right: (total - ls) / rc, nl: lc }
        }
      }
      if (!best) break
      const stump = { f: best.f, thr: thresholds[best.f][best.b], left: lr * best.left, right: lr * best.right }
      stump.mean = (best.nl * stump.left + (n - best.nl) * stump.right) / n
      model.stumps.push(stump)
      let sse = 0
      for (let i = 0; i < n; i++) {
        pred[i] += binOf[best.f][i] <= best.b ? stump.left : stump.right
        sse += (y[i] - pred[i]) ** 2
      }
      model.loss.push(Math.sqrt(sse / n))
    }
    return model
  }
  return { model, step }
}

export const stumpOut = (s, x) => (x[s.f] <= s.thr ? s.left : s.right)
export const predictGbm = (m, x) => m.stumps.reduce((a, s) => a + stumpOut(s, x), m.base)

/** Exact additive split: average prediction + one contribution per feature group. */
export function explainGbm(m, x) {
  const contrib = new Array(GROUPS.length).fill(0)
  let avg = m.base
  for (const s of m.stumps) {
    avg += s.mean
    contrib[FEATURE_GROUP[s.f]] += stumpOut(s, x) - s.mean
  }
  return { base: avg, contrib }
}

// ---- Ridge baseline ----
const ridgeRow = (x) => [...Array.from({ length: 6 }, (_, k) => (x[0] === k ? 1 : 0)).slice(1), x[1], x[2], Math.log(x[2]), x[3], x[4], x[5], x[6]]
const RIDGE_GROUP = [0, 0, 0, 0, 0, 1, 2, 2, 3, 3, 4, 5]

export function solve(A, b) {
  const n = b.length
  const M = A.map((r, i) => [...r, b[i]])
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r
    ;[M[c], M[p]] = [M[p], M[c]]
    for (let r = 0; r < n; r++) {
      if (r === c) continue
      const k = M[r][c] / M[c][c]
      for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]
    }
  }
  return M.map((r, i) => r[n] / r[i])
}

export function fitRidge(X, y, lambda = 1) {
  const R = X.map(ridgeRow)
  const d = R[0].length
  const n = R.length
  const mu = Array.from({ length: d }, (_, j) => R.reduce((a, r) => a + r[j], 0) / n)
  const sd = Array.from({ length: d }, (_, j) => Math.sqrt(R.reduce((a, r) => a + (r[j] - mu[j]) ** 2, 0) / n) || 1)
  const Z = R.map((r) => r.map((v, j) => (v - mu[j]) / sd[j]))
  const ym = y.reduce((a, b) => a + b, 0) / n
  const A = Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => Z.reduce((a, z) => a + z[i] * z[j], 0) + (i === j ? lambda : 0)))
  const b = Array.from({ length: d }, (_, i) => Z.reduce((a, z, k) => a + z[i] * (y[k] - ym), 0))
  return { w: solve(A, b), mu, sd, base: ym }
}

export function explainRidge(m, x) {
  const z = ridgeRow(x).map((v, j) => (v - m.mu[j]) / m.sd[j])
  const contrib = new Array(GROUPS.length).fill(0)
  z.forEach((v, j) => { contrib[RIDGE_GROUP[j]] += m.w[j] * v })
  return { base: m.base, contrib }
}
export const predictRidge = (m, x) => { const e = explainRidge(m, x); return e.base + e.contrib.reduce((a, b) => a + b, 0) }

export function metrics(yTrue, yPred) {
  const n = yTrue.length
  const mean = yTrue.reduce((a, b) => a + b, 0) / n
  let ssr = 0, sst = 0, ae = 0
  for (let i = 0; i < n; i++) { ssr += (yTrue[i] - yPred[i]) ** 2; sst += (yTrue[i] - mean) ** 2; ae += Math.abs(yTrue[i] - yPred[i]) }
  return { r2: 1 - ssr / sst, mae: ae / n }
}

/** Deterministic split (first 80% train, rest held out) and encoding. Targets are log(price), so the
 * additive models become multiplicative in price and each contribution reads as a percentage effect. */
export function prepare(rows) {
  const cut = Math.floor(rows.length * 0.8)
  const train = rows.slice(0, cut)
  const test = rows.slice(cut)
  const enc = fitEncoder(train)
  return {
    enc,
    Xtr: train.map((r) => encode(enc, r)), ytr: train.map((r) => Math.log(r.price)),
    Xte: test.map((r) => encode(enc, r)), yte: test.map((r) => Math.log(r.price)),
  }
}

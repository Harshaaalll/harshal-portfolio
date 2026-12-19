// Synthetic, illustrative survey data and a logistic regression trained in the browser.
// The generator is written for this demo; its built-in weights decide which factors matter.

export const FEATURES = [
  { id: 'instrumental', label: 'Instrumental attitude', kind: 'psych' },
  { id: 'expressive', label: 'Expressive attitude', kind: 'psych' },
  { id: 'empathy', label: 'Empathy', kind: 'psych' },
  { id: 'assertive', label: 'Assertiveness', kind: 'psych' },
  { id: 'age', label: 'Age', kind: 'demo' },
  { id: 'gender', label: 'Gender', kind: 'demo' },
  { id: 'region', label: 'Cultural region', kind: 'demo' },
]

/** Generator presets: the true weights used to make the synthetic outcome. */
export const PRESETS = {
  attitudes: { label: 'Attitudes drive style', weights: [1.6, -0.7, 0.9, 0.5, 0.15, 0.1, 0.2] },
  demographics: { label: 'Demographics drive style', weights: [0.2, -0.1, 0.2, 0.1, 1.2, 0.6, 1.0] },
}

export function seeded(seed) {
  let a = seed >>> 0
  return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 }
}
const gauss = (r) => Math.sqrt(-2 * Math.log(Math.max(r(), 1e-12))) * Math.cos(2 * Math.PI * r())

/** n respondents: Likert-style attitude scores, age, binary gender, region 0..2, and a binary outcome. */
export function generate(weights, n = 600, seed = 3) {
  const r = seeded(seed)
  const X = []
  const y = []
  for (let i = 0; i < n; i++) {
    const row = [
      Math.round(Math.min(5, Math.max(1, 3 + gauss(r))) * 2) / 2,
      Math.round(Math.min(5, Math.max(1, 3 + gauss(r))) * 2) / 2,
      Math.round(Math.min(5, Math.max(1, 3.2 + 0.9 * gauss(r))) * 2) / 2,
      Math.round(Math.min(5, Math.max(1, 3 + gauss(r))) * 2) / 2,
      Math.round(18 + r() * 52),
      r() < 0.5 ? 1 : 0,
      Math.floor(r() * 3),
    ]
    const z = [(row[0] - 3), (row[1] - 3), (row[2] - 3.2), (row[3] - 3), (row[4] - 44) / 15, row[5] - 0.5, (row[6] - 1)]
    const logit = z.reduce((a, v, j) => a + v * weights[j], 0) + 0.6 * gauss(r)
    X.push(row)
    y.push(logit > 0 ? 1 : 0)
  }
  return { X, y }
}

export function standardiser(X) {
  const d = X[0].length
  const mu = Array.from({ length: d }, (_, j) => X.reduce((a, x) => a + x[j], 0) / X.length)
  const sd = Array.from({ length: d }, (_, j) => Math.sqrt(X.reduce((a, x) => a + (x[j] - mu[j]) ** 2, 0) / X.length) || 1)
  return (x) => x.map((v, j) => (v - mu[j]) / sd[j])
}

const sigmoid = (t) => 1 / (1 + Math.exp(-t))

/** Batch gradient descent with a small L2 penalty. `onEpoch` lets the UI animate training. */
export function trainLogistic(Z, y, { epochs = 300, lr = 0.5, l2 = 0.001 } = {}) {
  const d = Z[0].length
  let w = new Float64Array(d)
  let b = 0
  const loss = []
  for (let e = 0; e < epochs; e++) {
    const gw = new Float64Array(d)
    let gb = 0, L = 0
    for (let i = 0; i < Z.length; i++) {
      const p = sigmoid(Z[i].reduce((a, v, j) => a + v * w[j], b))
      const err = p - y[i]
      for (let j = 0; j < d; j++) gw[j] += err * Z[i][j]
      gb += err
      L -= y[i] ? Math.log(p + 1e-12) : Math.log(1 - p + 1e-12)
    }
    w = w.map((v, j) => v - lr * (gw[j] / Z.length + l2 * v))
    b -= (lr * gb) / Z.length
    loss.push(L / Z.length)
  }
  return { w: [...w], b, loss }
}

export const predict = (m, z) => sigmoid(z.reduce((a, v, j) => a + v * m.w[j], m.b))

/** Area under the ROC curve via the rank-sum (Mann-Whitney) formula. */
export function auc(scores, y) {
  const idx = scores.map((s, i) => [s, y[i]]).sort((a, b) => a[0] - b[0])
  let rank = 0, posRanks = 0, pos = 0
  for (let i = 0; i < idx.length;) {
    let j = i
    while (j < idx.length && idx[j][0] === idx[i][0]) j++
    const avg = (i + 1 + j) / 2
    for (let k = i; k < j; k++) if (idx[k][1]) { posRanks += avg; pos++ }
    rank = j
    i = j
  }
  const neg = rank - pos
  return pos && neg ? (posRanks - (pos * (pos + 1)) / 2) / (pos * neg) : 0.5
}

/** Permutation importance: drop in test AUC when one feature column is shuffled. */
export function permutationImportance(m, Z, y, seed = 9) {
  const base = auc(Z.map((z) => predict(m, z)), y)
  const r = seeded(seed)
  return Z[0].map((_, j) => {
    const col = Z.map((z) => z[j])
    for (let i = col.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [col[i], col[k]] = [col[k], col[i]] }
    const s = Z.map((z, i) => predict(m, z.map((v, t) => (t === j ? col[i] : v))))
    return Math.max(0, base - auc(s, y))
  })
}

/** Full pipeline: generate, split, standardise, train, score. */
export function runStudy(weights, { epochs = 300 } = {}) {
  const { X, y } = generate(weights)
  const cut = Math.floor(X.length * 0.75)
  const std = standardiser(X.slice(0, cut))
  const Ztr = X.slice(0, cut).map(std), Zte = X.slice(cut).map(std)
  const ytr = y.slice(0, cut), yte = y.slice(cut)
  const m = trainLogistic(Ztr, ytr, { epochs })
  return { model: m, testAuc: auc(Zte.map((z) => predict(m, z)), yte), importance: permutationImportance(m, Zte, yte), n: X.length, nTest: yte.length, positive: y.filter(Boolean).length }
}

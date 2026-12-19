// Resume-to-job matching that runs in the browser: TF-IDF cosine similarity plus ATS keyword coverage.
import { KEYWORDS, BULLET_TEMPLATES, genericBullet } from './data.js'

const STOP = new Set(('a an and are as at be by for from has have in is it its of on or that the this to was were will with you your our we us ' +
  'such more than into using use used work team experience strong required preferred plus expected matter end own keep').split(' '))

export function tokenize(text) {
  return (String(text).toLowerCase().match(/[a-z][a-z0-9+#/-]*/g) || [])
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w))
}

/** TF-IDF vectors (as Maps) for a list of documents, with smoothed idf. */
export function tfidf(docs) {
  const toks = docs.map(tokenize)
  const df = new Map()
  for (const t of toks) for (const w of new Set(t)) df.set(w, (df.get(w) || 0) + 1)
  const N = docs.length
  return toks.map((t) => {
    const tf = new Map()
    for (const w of t) tf.set(w, (tf.get(w) || 0) + 1)
    const v = new Map()
    let norm = 0
    for (const [w, c] of tf) {
      const x = (c / t.length) * (Math.log((1 + N) / (1 + df.get(w))) + 1)
      v.set(w, x)
      norm += x * x
    }
    norm = Math.sqrt(norm) || 1
    for (const [w, x] of v) v.set(w, x / norm)
    return v
  })
}

export function cosine(a, b) {
  let s = 0
  const [small, big] = a.size < b.size ? [a, b] : [b, a]
  for (const [w, x] of small) if (big.has(w)) s += x * big.get(w)
  return s
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
const PATTERNS = KEYWORDS.map(([name, phrases]) => [name, new RegExp(`(^|[^a-z0-9])(${phrases.map(esc).join('|')})(s|es)?(?![a-z0-9])`, 'i')])

/** Canonical ATS keywords mentioned in a text. */
export function keywords(text) {
  return PATTERNS.filter(([, re]) => re.test(text)).map(([name]) => name)
}

/** Rank jobs for a resume: combined = 0.6 x keyword coverage + 0.4 x TF-IDF cosine. */
export function rankJobs(resume, jobs) {
  const vecs = tfidf([resume, ...jobs.map((j) => j.text)])
  const have = new Set(keywords(resume))
  return jobs
    .map((job, i) => {
      const want = keywords(job.text)
      const matched = want.filter((k) => have.has(k))
      const missing = want.filter((k) => !have.has(k))
      const coverage = want.length ? matched.length / want.length : 0
      const sim = cosine(vecs[0], vecs[i + 1])
      return { job, sim, coverage, matched, missing, score: 0.6 * coverage + 0.4 * sim }
    })
    .sort((a, b) => b.score - a.score)
}

/** Shared words that contribute most to the cosine score, for explanation. */
export function topShared(resume, jobText, n = 6) {
  const [a, b] = tfidf([resume, jobText])
  return [...a].filter(([w]) => b.has(w)).map(([w, x]) => [w, x * b.get(w)]).sort((p, q) => q[1] - p[1]).slice(0, n).map(([w]) => w)
}

export const suggestBullet = (kw) => BULLET_TEMPLATES[kw] || genericBullet(kw)

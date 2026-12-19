// Core logic for the document chatbot demo: chunking, BM25, follow-up rewriting, extractive answers.
// Plain JS, no dependencies, so it is unit-tested directly.

export const STOPWORDS = new Set(
  ('a an the and or but if of to in on at for from by with about as is are was were be been being do does did ' +
    'i me my we our you your it its they them their this that these those there here what which who whom whose ' +
    'when where why how many much can could should would will shall may might must have has had get got not no ' +
    'any each every than then so too very just also into over up out per').split(' '),
)

/** Light stemmer: enough to match "trips"/"trip", "policies"/"policy", "booked"/"bookings" stays distinct. */
export function stem(w) {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1)
  return w
}

export function words(text) {
  return (text.toLowerCase().match(/[a-z0-9']+/g) || []).map((w) => w.replace(/'s$|'/g, ''))
}

/** Content tokens used for retrieval. */
export function tokenize(text) {
  return words(text).filter((w) => w && !STOPWORDS.has(w)).map(stem)
}

export function splitSentences(text) {
  return (text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).map((s) => s.trim()).filter(Boolean)
}

/**
 * Sentence-aware chunking: pack whole sentences until adding the next would pass `size` characters.
 * `overlap` = number of trailing sentences repeated at the start of the next chunk.
 */
export function chunkDoc(doc, size = 300, overlap = 0) {
  const sents = splitSentences(doc.text)
  const chunks = []
  let i = 0
  while (i < sents.length) {
    const start = i
    let text = sents[i]
    i += 1
    while (i < sents.length && text.length + 1 + sents[i].length <= size) {
      text += ' ' + sents[i]
      i += 1
    }
    chunks.push({ id: `${doc.id}#${chunks.length + 1}`, docId: doc.id, docTitle: doc.title, text, sentStart: start, sentEnd: i })
    if (i < sents.length && overlap > 0) i = Math.max(start + 1, i - overlap)
  }
  return chunks
}

export function chunkAll(docs, size, overlap) {
  return docs.flatMap((d) => chunkDoc(d, size, overlap))
}

/** Build a BM25 index over chunks. */
export function buildIndex(chunks, { k1 = 1.5, b = 0.75 } = {}) {
  const docs = chunks.map((c) => {
    const toks = tokenize(c.text)
    const tf = new Map()
    toks.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1))
    return { chunk: c, len: toks.length, tf }
  })
  const N = docs.length
  const avgdl = docs.reduce((s, d) => s + d.len, 0) / Math.max(N, 1)
  const df = new Map()
  docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)))
  const idf = (t) => Math.log(1 + (N - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5))
  return { docs, N, avgdl, df, idf, k1, b }
}

/** Score every chunk for the query. Returns [{chunk, score, matched}] sorted, best first. */
export function search(index, query, k = 3) {
  const q = [...new Set(tokenize(query))]
  const { k1, b, avgdl, idf } = index
  return index.docs
    .map((d) => {
      let score = 0
      const matched = []
      for (const t of q) {
        const f = d.tf.get(t)
        if (!f) continue
        matched.push(t)
        score += idf(t) * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / avgdl)))
      }
      return { chunk: d.chunk, score, matched }
    })
    .sort((x, y) => y.score - x.score)
    .slice(0, k)
}

const PRONOUN = /\b(it|its|that|this|they|them|those|these)\b/i
const WHAT_ABOUT = /^\s*(?:what|how)\s+about\s+(.+?)\??\s*$/i
const AND_ALSO = /^\s*(?:and|also)\b\s*(.*?)\??\s*$/i

/** Subject of a question: the longest run of consecutive content words (last one wins ties). */
export function subjectOf(question) {
  const ws = words(question)
  let best = []
  let run = []
  for (const w of [...ws, '']) {
    if (w && !STOPWORDS.has(w)) run.push(w)
    else {
      if (run.length && run.length >= best.length) best = run
      run = []
    }
  }
  return best.join(' ')
}

/**
 * Rewrite a follow-up into a standalone question using the previous turn.
 * prev = { standalone, subject } or null. Returns { standalone, subject, rule }.
 */
export function resolveFollowUp(question, prev) {
  const q = question.trim()
  if (!prev) return { standalone: q, subject: subjectOf(q), rule: 'new' }
  const prevQ = prev.standalone.replace(/\?\s*$/, '')
  const wa = q.match(WHAT_ABOUT)
  if (wa && prev.subject) {
    const swapped = prevQ.replace(new RegExp(prev.subject, 'i'), wa[1])
    const standalone = swapped === prevQ ? `${prevQ}, for ${wa[1]}?` : `${swapped}?`
    return { standalone, subject: wa[1].toLowerCase(), rule: 'what-about' }
  }
  const aa = q.match(AND_ALSO)
  if (aa && aa[1]) {
    return { standalone: `${prevQ}, ${aa[1]}?`, subject: prev.subject, rule: 'and' }
  }
  if (PRONOUN.test(q) && prev.subject) {
    return { standalone: q.replace(PRONOUN, prev.subject), subject: prev.subject, rule: 'pronoun' }
  }
  return { standalone: q, subject: subjectOf(q), rule: 'new' }
}

/**
 * Extractive answer: score sentences of the retrieved chunks by idf-weighted query-term coverage.
 * Abstains when the best sentence covers less than `minCoverage` of the query's idf weight.
 */
export function extractAnswer(index, query, hits, { maxSentences = 2, minCoverage = 0.5 } = {}) {
  const q = [...new Set(tokenize(query))]
  const maxIdf = Math.log(1 + (index.N + 0.5) / 0.5)
  const w = (t) => (index.df.get(t) ? index.idf(t) : maxIdf)
  const total = q.reduce((s, t) => s + w(t), 0) || 1
  const cands = []
  hits.forEach((h) => {
    if (h.score <= 0) return
    splitSentences(h.chunk.text).forEach((s) => {
      const st = new Set(tokenize(s))
      const cov = q.filter((t) => st.has(t)).reduce((acc, t) => acc + w(t), 0) / total
      if (cov > 0) cands.push({ text: s, chunkId: h.chunk.id, docTitle: h.chunk.docTitle, coverage: cov })
    })
  })
  cands.sort((a, b) => b.coverage - a.coverage || a.text.length - b.text.length)
  const seen = new Set()
  const picked = cands.filter((c) => (seen.has(c.text) ? false : seen.add(c.text))).slice(0, maxSentences)
  const found = picked.length > 0 && picked[0].coverage >= minCoverage
  return { found, sentences: found ? picked.filter((c) => c.coverage >= minCoverage / 2) : [], best: picked[0]?.coverage || 0 }
}

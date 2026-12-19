// Urdu post-processing pipeline and WER for the ASR demo. Pure functions, unit-tested.

const DIACRITICS = /[\u064B-\u0652\u0670\u0640]|\u200C|\u200D|\u200E|\u200F/g // harakat, superscript alef, tatweel, ZW chars
const LETTER_MAP = [
  ['\u064A', '\u06CC', 'Arabic yeh → Urdu choti ye'],
  ['\u0649', '\u06CC', 'Alef maksura → Urdu choti ye'],
  ['\u0643', '\u06A9', 'Arabic kaf → Urdu kaf'],
]
const DIGITS = /[\u0660-\u0669]/g
const HAS_DIGIT = /[\u0660-\u0669]/

/** Stage 1: Unicode normalisation. Returns { text, changes }. */
export function normaliseUnicode(text) {
  const changes = []
  let t = text.normalize('NFC')
  const stripped = t.replace(DIACRITICS, '')
  if (stripped !== t) changes.push({ rule: 'Removed diacritics, tatweel and zero-width marks' })
  t = stripped
  for (const [from, to, rule] of LETTER_MAP) {
    if (t.includes(from)) {
      changes.push({ rule })
      t = t.split(from).join(to)
    }
  }
  if (HAS_DIGIT.test(t)) {
    changes.push({ rule: 'Arabic-Indic digits → Urdu digits' })
    t = t.replace(DIGITS, (d) => String.fromCharCode(d.charCodeAt(0) - 0x0660 + 0x06f0))
  }
  t = t.replace(/\s+/g, ' ').trim()
  return { text: t, changes }
}

const CHAR_FIXES = [
  [/\u0647/g, '\u06C1', 'Arabic heh → Urdu gol he (\u06C1)'],
  [/\u0629/g, '\u06C1', 'Teh marbuta → gol he (\u06C1)'],
  [/\u06D3/g, '\u0626\u06D2', 'Ligature \u06D3 → \u0626\u06D2'],
  [/\u0623/g, '\u0627', 'Alef with hamza → alef'],
]

/** Stage 2: character fixes for letters Whisper often emits in Arabic form. */
export function fixCharacters(text) {
  const changes = []
  let t = text
  for (const [re, to, rule] of CHAR_FIXES) {
    if (re.test(t)) {
      changes.push({ rule })
      t = t.replace(re, to)
    }
    re.lastIndex = 0
  }
  return { text: t, changes }
}

/** Small lexicon built for this demo (common words + the sample sentences' vocabulary). */
export const LEXICON = new Set(
  ('آج کل موسم بہت اچھا اچھی ہے ہیں ہم تم وہ یہ شام صبح کو پارک جائیں گے گی میرے میری بھائی بہن نے بازار سے تازہ ' +
    'سبزیاں سبزی خریدیں خریدی امی ابو رات کا کی کے کھانا بنایا بچے سویرے اسکول جاتے جاتی استاد انہیں کہانیاں ' +
    'کہانی سناتے میں اور پانی گھر دن لیے ساتھ').split(' '),
)

/** Spelling variants and split/merge fixes (stand-in for context-aware correction). */
export const VARIANTS = {
  'جاینگے': 'جائیں گے',
  'جائینگے': 'جائیں گے',
  'سکول': 'اسکول',
  'انھیں': 'انہیں',
  'کیلیے': 'کے لیے',
}

/** Context rules: [previous-word test, word, replacement, label]. */
const CONTEXT_RULES = [[(p) => p.endsWith('تے'), 'ہے', 'ہیں', 'Plural verb ending in تے takes ہیں']]

/** Character-level edit distance (code points). */
export function editDistance(a, b) {
  const A = [...a]
  const B = [...b]
  let prev = Array.from({ length: B.length + 1 }, (_, j) => j)
  for (let i = 1; i <= A.length; i++) {
    const cur = [i]
    for (let j = 1; j <= B.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1))
    }
    prev = cur
  }
  return prev[B.length]
}

/** Letter pairs that sound alike or that ASR often swaps in Urdu. */
const CONFUSABLE = [['ہ', 'ھ'], ['ا', 'ہ'], ['ی', 'ئ'], ['ی', 'ے'], ['س', 'ص'], ['س', 'ث'], ['ز', 'ذ'], ['ز', 'ض'], ['ز', 'ظ'], ['ت', 'ط'], ['ہ', 'ح']]
const SILENT = new Set(['ئ', 'ء', 'ا', 'ی', 'و'])

/** Is the single-letter difference between a and b a likely ASR confusion? */
export function isConfusable(a, b) {
  const A = [...a]
  const B = [...b]
  if (A.length === B.length) {
    const i = A.findIndex((c, k) => c !== B[k])
    return i >= 0 && CONFUSABLE.some(([x, y]) => (A[i] === x && B[i] === y) || (A[i] === y && B[i] === x))
  }
  const [L, S] = A.length > B.length ? [A, B] : [B, A]
  if (L.length - S.length !== 1) return false
  const i = L.findIndex((c, k) => c !== S[k])
  return SILENT.has(L[i < 0 ? L.length - 1 : i])
}

/** Lexicon word one edit away; prefers sound-alike edits; null if none or still ambiguous. */
export function closestWord(word, lexicon = LEXICON) {
  const near = [...lexicon].filter((l) => editDistance(word, l) === 1)
  if (near.length === 1) return near[0]
  const alike = near.filter((l) => isConfusable(word, l))
  return alike.length === 1 ? alike[0] : null
}

/** Stage 3: dictionary correction, labelled in the UI as a stand-in for the IndicBERT masked-LM step. */
export function dictionaryCorrect(text, lexicon = LEXICON) {
  const changes = []
  const out = []
  const ws = text.split(' ').filter(Boolean)
  ws.forEach((w, i) => {
    const bare = w.replace(/[۔،؟.,?!]/g, '')
    const punct = w.slice(bare.length)
    const prev = out.length ? out[out.length - 1].replace(/[۔،؟.,?!]/g, '') : ''
    let fixed = bare
    let rule = null
    const ctx = CONTEXT_RULES.find(([test, word]) => word === bare && test(prev, ws[i + 1]))
    if (Object.hasOwn(VARIANTS, bare)) {
      fixed = VARIANTS[bare]
      rule = 'Spelling variant / word split'
    } else if (ctx) {
      fixed = ctx[2]
      rule = ctx[3]
    } else if (bare && !lexicon.has(bare)) {
      const pick = closestWord(bare, lexicon)
      if (pick) {
        fixed = pick
        rule = 'Unknown word → closest lexicon word (one letter away, sound-alike letters preferred)'
      }
    }
    if (rule) changes.push({ from: bare, to: fixed, rule })
    out.push(fixed + punct)
  })
  return { text: out.join(' '), changes }
}

export const STAGES = [
  { id: 'unicode', title: 'Unicode normalisation', fn: normaliseUnicode },
  { id: 'chars', title: 'Character fixes', fn: fixCharacters },
  { id: 'dict', title: 'Dictionary correction', fn: dictionaryCorrect },
]

/** Run enabled stages in order. Returns { text, trace: [{id, title, text, changes, on}] }. */
export function runPipeline(raw, enabled = { unicode: true, chars: true, dict: true }) {
  let text = raw
  const trace = STAGES.map((s) => {
    if (!enabled[s.id]) return { id: s.id, title: s.title, text, changes: [], on: false }
    const r = s.fn(text)
    text = r.text
    return { id: s.id, title: s.title, text, changes: r.changes, on: true }
  })
  return { text, trace }
}

/** Tokens for scoring: drop punctuation, split on spaces. No normalisation, so skipped stages count. */
export function scoringTokens(text) {
  return text.replace(/[۔،؟.,?!]/g, ' ').split(/\s+/).filter(Boolean)
}

/** Word-level alignment (Levenshtein with backtrace). ops: {op: 'ok'|'sub'|'del'|'ins', ref, hyp}. */
export function align(refText, hypText) {
  const R = scoringTokens(refText)
  const H = scoringTokens(hypText)
  const d = Array.from({ length: R.length + 1 }, (_, i) => Array.from({ length: H.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)))
  for (let i = 1; i <= R.length; i++)
    for (let j = 1; j <= H.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (R[i - 1] === H[j - 1] ? 0 : 1))
  const ops = []
  let i = R.length
  let j = H.length
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (R[i - 1] === H[j - 1] ? 0 : 1)) {
      ops.unshift({ op: R[i - 1] === H[j - 1] ? 'ok' : 'sub', ref: R[i - 1], hyp: H[j - 1] })
      i--
      j--
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
      ops.unshift({ op: 'del', ref: R[i - 1], hyp: null })
      i--
    } else {
      ops.unshift({ op: 'ins', ref: null, hyp: H[j - 1] })
      j--
    }
  }
  return { ops, n: R.length, errors: d[R.length][H.length] }
}

/** Word error rate = (substitutions + deletions + insertions) / reference words. */
export function wer(refText, hypText) {
  const { ops, n, errors } = align(refText, hypText)
  const count = (o) => ops.filter((x) => x.op === o).length
  return { wer: n ? errors / n : 0, n, sub: count('sub'), del: count('del'), ins: count('ins'), ops }
}

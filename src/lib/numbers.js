/**
 * Number tokens used by the honesty tests (docs/SYSTEM_DESIGN_SPEC.md §5).
 * A token is a stand-alone number such as 43.5%, 119/120, 1,000 or 0.53.
 * Digits glued to a word are names, not claims, and are skipped: BM25, recall@3, SHA-256, Qwen 7B, 3D, 2-D.
 */
const NUMBER = /(?<![\p{L}\p{N}@_\-.])\d+(?:[.,]\d+)*(?:%|\/\d+(?:[.,]\d+)*)?(?![\p{L}\p{N}])(?!-D\b)/gu

export function numberTokens(text) {
  if (typeof text !== 'string') return []
  return text.match(NUMBER) ?? []
}

/** Every string inside a value (objects, arrays, nested), in document order. */
export function allStrings(value, out = []) {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((v) => allStrings(v, out))
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => allStrings(v, out))
  return out
}

/** Lower-case letters and digits only, single-spaced: for "does this text survive" checks. */
export function normalise(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}%./]+/gu, ' ')
    .trim()
}

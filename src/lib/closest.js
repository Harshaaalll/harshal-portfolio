// Closest-match helper for the 404 page: "regrg" → "regrag".

/** Levenshtein edit distance between two short strings. */
export function editDistance(a, b) {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]
    prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j]
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1))
      diag = tmp
    }
  }
  return prev[b.length]
}

/** The candidate within `max` edits of `raw` (case-insensitive), or null. Ties go to the first candidate. */
export function closest(raw, candidates, max = 2) {
  if (typeof raw !== 'string' || !raw) return null
  const s = raw.toLowerCase()
  let best = null
  let bestD = max + 1
  for (const c of candidates) {
    const d = editDistance(s, c)
    if (d < bestD) {
      best = c
      bestD = d
    }
  }
  return best
}

/** The project slug from a /projects/<slug>[/...] path, or null. */
export function projectSlugFromPath(path) {
  const m = /^\/projects\/([^/?#]+)/.exec(path ?? '')
  if (!m) return null
  try {
    return decodeURIComponent(m[1])
  } catch {
    return m[1]
  }
}

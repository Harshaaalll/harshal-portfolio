// Rule-based severity classification, following the original project's four levels.

export const LEVELS = ['Fatal', 'Severe', 'Moderate', 'Minor']

/** Keyword rules per level, checked from most to least severe. */
export const RULES = {
  Fatal: ['died', 'dies', 'dead', 'killed', 'death', 'deaths', 'fatal', 'succumbed', 'lost his life', 'lost her life', 'lost their lives'],
  Severe: ['critical', 'critically', 'hospitalised', 'hospitalized', 'icu', 'seriously injured', 'serious injuries', 'grievous', 'grievously', 'head injuries', 'head injury'],
  Moderate: ['injured', 'injuries', 'injury', 'hurt', 'wounded', 'fracture', 'fractured'],
  Minor: ['damaged', 'damage', 'dented', 'minor collision', 'fender', 'scratched'],
}

const NEGATORS = ['no', 'not', 'without', 'none', 'nobody', 'never']
const NEG_WINDOW = 4

/** Find keyword hits for one level, skipping ones negated by a nearby preceding word ("no one was hurt"). */
export function hitsFor(text, keywords) {
  const lower = text.toLowerCase()
  const hits = []
  for (const kw of keywords) {
    const re = new RegExp(`(?<![a-z])${kw.replace(/ /g, '\\s+')}(?![a-z])`, 'g')
    let m
    while ((m = re.exec(lower))) {
      const before = lower.slice(0, m.index).split(/[.;!?]/).pop().match(/[a-z']+/g) || []
      const negated = before.slice(-NEG_WINDOW).some((w) => NEGATORS.includes(w))
      hits.push({ keyword: kw, index: m.index, negated })
    }
  }
  return hits
}

/**
 * Classify a snippet. Returns { level, evidence: [keywords], negated: [keywords], rule }.
 * Highest level with a non-negated hit wins; with no hits at all the level is 'Unknown'.
 */
export function classifySeverity(text) {
  const negated = []
  for (const level of LEVELS) {
    const hits = hitsFor(text, RULES[level])
    negated.push(...hits.filter((h) => h.negated).map((h) => h.keyword))
    const live = hits.filter((h) => !h.negated)
    if (live.length) {
      return { level, evidence: [...new Set(live.map((h) => h.keyword))], negated: [...new Set(negated)], rule: ruleText(level) }
    }
  }
  return { level: 'Unknown', evidence: [], negated: [...new Set(negated)], rule: 'No severity keyword found' }
}

export function ruleText(level) {
  return {
    Fatal: 'Death keyword present',
    Severe: 'Hospitalisation or critical-condition keyword present',
    Moderate: 'Injury keyword present',
    Minor: 'Property damage only',
  }[level]
}

/** Count snippets per level, in LEVELS order (plus Unknown). */
export function tally(results) {
  const t = Object.fromEntries([...LEVELS, 'Unknown'].map((l) => [l, 0]))
  results.forEach((r) => (t[r.level] += 1))
  return t
}

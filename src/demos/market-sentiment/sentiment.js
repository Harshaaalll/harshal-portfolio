// Lexicon sentiment scorer for headlines: a transparent, rule-based stand-in for the RoBERTa model.

/** Word weights written for this demo (positive = good news for the company). */
export const LEXICON = {
  beat: 2, beats: 2, growth: 1.5, accelerate: 1, accelerates: 1, wins: 2, win: 2, approval: 1.5, steady: 0.5,
  rebound: 2, rebounds: 2, strong: 1.5, stronger: 1.5, upgrade: 2, upgrades: 2, record: 1, secure: 1.5, secures: 1.5,
  contract: 0.5, profit: 1.5, surge: 2.5, surges: 2.5, rally: 2, rallies: 2, gain: 1.5, gains: 1.5, raise: 1, raises: 1,
  expand: 1, expands: 1, expansion: 1, boost: 1.5, boosts: 1.5,
  slump: -2.5, slumps: -2.5, shutdown: -2, warn: -2, warns: -2, weak: -1.5, weaker: -1.5, recall: -2, hit: -1, hits: -1,
  probe: -2, cut: -1.5, cuts: -1.5, slowdown: -1.5, fail: -2.5, fails: -2.5, miss: -2, misses: -2, loss: -2, losses: -2,
  plunge: -3, plunges: -3, downgrade: -2, downgrades: -2, lawsuit: -2, fine: -1.5, fined: -1.5, default: -2.5,
  delay: -1.5, delays: -1.5, falls: -1.5, fall: -1.5, drop: -1.5, drops: -1.5, risk: -1, debt: -1, layoffs: -2,
}
export const NEGATORS = new Set(['not', 'no', 'never', 'without', "doesn't", "don't", "won't", 'nor'])
export const BOOSTERS = { sharply: 1.5, sharp: 1.5, heavily: 1.5, steeply: 1.5, significantly: 1.3, slightly: 0.6 }
export const ALPHA = 15
export const NEUTRAL_BAND = 0.15

export function tokenize(text) {
  return text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || []
}

/**
 * Score a headline. Each lexicon word adds its weight; a negator in the previous three words flips and damps it;
 * a booster right before it scales it. compound = sum / sqrt(sum² + α), in (-1, 1).
 */
export function scoreHeadline(text) {
  const words = tokenize(text)
  let sum = 0
  const tokens = words.map((w, i) => {
    const base = Object.hasOwn(LEXICON, w) ? LEXICON[w] : undefined
    if (base === undefined || base === 0) return { word: w, weight: 0 }
    let weight = base
    const window = words.slice(Math.max(0, i - 3), i)
    const negated = window.some((x) => NEGATORS.has(x))
    if (negated) weight *= -0.75
    const boost = i > 0 && Object.hasOwn(BOOSTERS, words[i - 1]) ? BOOSTERS[words[i - 1]] : 0
    if (boost) weight *= boost
    sum += weight
    return { word: w, weight, negated, boosted: !!boost }
  })
  const compound = sum / Math.sqrt(sum * sum + ALPHA)
  return { compound, label: labelOf(compound), sum, tokens }
}

export function labelOf(c) {
  return c > NEUTRAL_BAND ? 'positive' : c < -NEUTRAL_BAND ? 'negative' : 'neutral'
}

/** Mean compound and label counts over scored items ({ compound, label }). */
export function aggregate(items) {
  const n = items.length
  const mean = n ? items.reduce((s, x) => s + x.compound, 0) / n : 0
  const count = (l) => items.filter((x) => x.label === l).length
  return { n, mean, positive: count('positive'), neutral: count('neutral'), negative: count('negative'), label: labelOf(mean) }
}

/** Mean compound per day, in the order of `days`. Days with no items get null. */
export function byDay(items, days) {
  return days.map((d, i) => {
    const xs = items.filter((x) => x.day === i)
    return { day: d, n: xs.length, mean: xs.length ? aggregate(xs).mean : null }
  })
}

/** Per-ticker summary, most negative first. */
export function byTicker(items) {
  const groups = {}
  items.forEach((x) => (groups[x.ticker] ||= []).push(x))
  return Object.entries(groups)
    .map(([ticker, xs]) => ({ ticker, ...aggregate(xs) }))
    .sort((a, b) => a.mean - b.mean)
}

// Pure logic for the blind replay: where it stops, what the score says, and who was closer.

/** Four stops per match, fixed by rule and never by the result, so the stop itself gives nothing away. */
export function stopsOf(m) {
  const find = (test) => m.L.findIndex((_, i) => test(i))
  return [
    { at: find((i) => m.W[i] === 1), label: 'First wicket' },
    { at: find((i) => m.I[i] === 2), label: 'Innings break' },
    { at: find((i) => m.I[i] === 2 && m.L[i] >= 60), label: '10 overs into the chase' },
    { at: find((i) => m.I[i] === 2 && m.L[i] >= 90), label: '15 overs into the chase' },
  ]
}

export const overs = (balls) => `${Math.floor(balls / 6)}${balls % 6 ? `.${balls % 6}` : ''}`

/** Win chance for India at point i, in whole percent. */
export const chance = (m, i) => Math.round(m.P[i] / 10)

/** Where point i sits across the match, 0 to 1. Each innings always gets half, so an early finish does not show. */
export const place = (m, i) => ((m.I[i] - 1) * 120 + Math.min(m.L[i], 120)) / 240

export function scoreAt(m, i) {
  const team = m.teams[m.I[i] - 1]
  const need = m.target - m.R[i]
  const left = 120 - m.L[i]
  const short = need - 1
  const chase =
    need <= 0 ? 'Target reached' : left <= 0 || m.W[i] === 10 ? `${short} run${short === 1 ? '' : 's'} short` : `Need ${need} from ${left} balls`
  return {
    team,
    score: `${m.R[i]}/${m.W[i]}`,
    overs: overs(m.L[i]),
    note: m.I[i] === 1 ? 'Batting first' : chase,
  }
}

/** Average distance from what happened (0 or 100), in points. Lower is better. */
export function averageMiss(chances, won) {
  const truth = won ? 100 : 0
  return Math.round(chances.reduce((sum, c) => sum + Math.abs(c - truth), 0) / chances.length)
}

import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import mod from './index.jsx'
import { MATCHES } from './matches.js'
import { stopsOf, chance, place, scoreAt, averageMiss, overs } from './replay.js'

const css = readFileSync(new URL('./cricket.css', import.meta.url), 'utf8')
const html = renderToStaticMarkup(createElement(mod.Demo))

describe('cricket-ai replay data', () => {
  for (const m of MATCHES) {
    it(`${m.label}: columns line up, and the last ball agrees with the result`, () => {
      for (const k of 'ILRW') expect(m[k]).toHaveLength(m.P.length)
      expect(m.P.at(-1)).toBe(m.won ? 1000 : 0)
      expect(m.result.startsWith('India')).toBe(m.won)
      expect(m.teams).toContain('India')
      const end = m.P.length - 1
      const chased = m.R[end] >= m.target
      expect(chased).toBe((m.teams[1] === 'India') === m.won)
    })
    it(`${m.label}: four stops in order, before the end`, () => {
      const at = stopsOf(m).map((s) => s.at)
      expect(at.every((i) => i > 0 && i < m.P.length - 1)).toBe(true)
      expect([...at].sort((a, b) => a - b)).toEqual(at)
    })
  }
})

describe('cricket-ai scoring', () => {
  it('counts overs, places balls and measures the miss', () => {
    expect(overs(38)).toBe('6.2')
    expect(overs(120)).toBe('20')
    const m = MATCHES[0]
    expect(place(m, 0)).toBe(0)
    expect(place(m, stopsOf(m)[1].at)).toBe(0.5)
    expect(averageMiss([60, 80], true)).toBe(30)
    expect(averageMiss([60, 80], false)).toBe(70)
    expect(scoreAt(m, stopsOf(m)[1].at).note).toBe(`Need ${m.target} from 120 balls`)
  })
})

describe('cricket-ai first screen', () => {
  it('opens paused at the first wicket, labelled as a replay', () => {
    expect(html).toContain('First wicket')
    expect(html).toContain('Lock my guess')
    expect(html).toContain('saved output')
  })
  it('gives nothing away before the first lock', () => {
    const m = MATCHES[0]
    expect(html).not.toContain(m.result)
    expect(html).not.toContain(m.date)
    expect(html).not.toContain(m.venue)
    expect(html).not.toContain('ck-line"')
    for (const s of stopsOf(m)) expect(html).not.toContain(`${chance(m, s.at)}%`)
  })
  it('uses no betting words, and the project notes say play money only', () => {
    expect(html).not.toMatch(/\b(odds|stake|bookmaker|wager|payout|coins)\b/i)
    expect(mod.design.intro).toContain('play money only')
  })
})

it('has no hex colours or loops in its styles', () => {
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i)
  expect(css).not.toMatch(/infinite|text-transform: uppercase/)
})

it('says how a failed chase ended', () => {
  for (const m of MATCHES.filter((x) => /runs?$/.test(x.result))) {
    expect(m.result).toContain(`by ${scoreAt(m, m.P.length - 1).note.replace(' short', '')}`)
  }
})

import { describe, it, expect } from 'vitest'
import { extractPlaces, segments, project, PLACES, MAP } from './gazetteer.js'
import { classifySeverity, hitsFor, tally, RULES } from './severity.js'
import { NEWS, SAMPLE_CUSTOM } from './news.js'

describe('gazetteer extraction', () => {
  it('finds places case-insensitively and through aliases', () => {
    expect(extractPlaces('crash near gachibowli').map((f) => f.place.name)).toEqual(['Gachibowli'])
    expect(extractPlaces('An SUV at Hitech City').map((f) => f.place.name)).toEqual(['HITEC City'])
    expect(extractPlaces('at L.B. Nagar today')[0].place.name).toBe('LB Nagar')
  })
  it('returns several places in reading order, without partial-word matches', () => {
    const f = extractPlaces('between Mehdipatnam and Tolichowki')
    expect(f.map((x) => x.place.name)).toEqual(['Mehdipatnam', 'Tolichowki'])
    expect(extractPlaces('Kotian Street')).toEqual([])
  })
  it('segments rebuild the original text', () => {
    const t = NEWS[10].text
    const segs = segments(t, extractPlaces(t))
    expect(segs.map((s) => s.text).join('')).toBe(t)
    expect(segs.filter((s) => s.place).length).toBe(2)
  })
  it('projects every place inside the map', () => {
    PLACES.forEach((p) => {
      const [x, y] = project(p.lat, p.lon)
      expect(x).toBeGreaterThan(0)
      expect(x).toBeLessThan(MAP.w)
      expect(y).toBeGreaterThan(0)
      expect(y).toBeLessThan(MAP.h)
    })
    const [, yNorth] = project(17.5, 78.4)
    const [, ySouth] = project(17.3, 78.4)
    expect(yNorth).toBeLessThan(ySouth)
  })
})

describe('severity rules', () => {
  it('picks the most severe level present', () => {
    expect(classifySeverity('A rider died and two were injured').level).toBe('Fatal')
    expect(classifySeverity('He was hospitalised with injuries').level).toBe('Severe')
    expect(classifySeverity('The driver was hurt').level).toBe('Moderate')
    expect(classifySeverity('Both cars were damaged').level).toBe('Minor')
    expect(classifySeverity('Traffic was slow').level).toBe('Unknown')
  })
  it('ignores negated injury words', () => {
    const r = classifySeverity('No one was hurt but the van was damaged.')
    expect(r.level).toBe('Minor')
    expect(r.negated).toContain('hurt')
    expect(hitsFor('no injuries reported', RULES.Moderate)[0].negated).toBe(true)
  })
  it('does not match inside other words', () => {
    expect(hitsFor('the deadline passed', RULES.Fatal)).toEqual([])
  })
  it('classifies every sample snippet and tallies them', () => {
    const results = NEWS.map((n) => classifySeverity(n.text))
    expect(results.every((r) => r.level !== 'Unknown')).toBe(true)
    const t = tally(results)
    expect(t.Fatal + t.Severe + t.Moderate + t.Minor).toBe(NEWS.length)
    ;['Fatal', 'Severe', 'Moderate', 'Minor'].forEach((l) => expect(t[l]).toBeGreaterThan(0))
  })
  it('handles the custom sample', () => {
    expect(classifySeverity(SAMPLE_CUSTOM).level).toBe('Severe')
    expect(extractPlaces(SAMPLE_CUSTOM).map((f) => f.place.name)).toEqual(['Begumpet', 'Panjagutta'])
  })
})

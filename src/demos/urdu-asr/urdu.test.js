import { describe, it, expect } from 'vitest'
import { normaliseUnicode, fixCharacters, dictionaryCorrect, editDistance, closestWord, isConfusable, runPipeline, align, wer } from './urdu.js'
import { CLIPS } from './samples.js'

const ARABIC_YEH = 'ي'
const URDU_YE = 'ی'

describe('Unicode normalisation', () => {
  it('maps Arabic letter forms to Urdu and strips diacritics', () => {
    const r = normaliseUnicode(`مَوسم ${ARABIC_YEH}ہ ك`)
    expect(r.text).toBe(`موسم ${URDU_YE}ہ ک`)
    expect(r.changes.length).toBe(3)
  })
  it('converts Arabic-Indic digits to Urdu digits every time', () => {
    expect(normaliseUnicode('١٢').text).toBe('۱۲')
    expect(normaliseUnicode('٣').text).toBe('۳')
  })
  it('collapses whitespace and is idempotent', () => {
    const once = normaliseUnicode('  آج   موسم ').text
    expect(once).toBe('آج موسم')
    expect(normaliseUnicode(once).changes).toEqual([])
  })
})

describe('character fixes', () => {
  it('replaces Arabic heh with Urdu gol he', () => {
    expect(fixCharacters('اچها').text).toBe('اچہا')
    expect(fixCharacters('آج').changes).toEqual([])
  })
})

describe('dictionary correction (stand-in for the masked-LM step)', () => {
  it('computes edit distance on code points', () => {
    expect(editDistance('تازا', 'تازہ')).toBe(1)
    expect(editDistance('abc', 'abc')).toBe(0)
    expect(editDistance('', 'ab')).toBe(2)
  })
  it('prefers sound-alike letters when several words are one edit away', () => {
    expect(isConfusable('کہانا', 'کھانا')).toBe(true)
    expect(isConfusable('کہانا', 'کہانی')).toBe(false)
    expect(closestWord('کہانا')).toBe('کھانا')
    expect(closestWord('zzzz')).toBe(null)
  })
  it('applies variants, splits and the plural-verb context rule', () => {
    const r = dictionaryCorrect('ہم جاینگے بچے جاتے ہے')
    expect(r.text).toBe('ہم جائیں گے بچے جاتے ہیں')
    expect(r.changes.map((c) => c.to)).toEqual(['جائیں گے', 'ہیں'])
  })
  it('ignores object prototype names', () => {
    expect(dictionaryCorrect('constructor').text).toBe('constructor')
  })
  it('leaves known words alone', () => {
    expect(dictionaryCorrect('آج موسم اچھا ہے').changes).toEqual([])
  })
})

describe('WER', () => {
  it('is zero for identical text and ignores punctuation', () => {
    expect(wer('آج موسم اچھا ہے۔', 'آج موسم اچھا ہے').wer).toBe(0)
  })
  it('counts substitutions, deletions and insertions', () => {
    const r = wer('a b c d', 'a x c d e')
    expect(r).toMatchObject({ sub: 1, del: 0, ins: 1, n: 4 })
    expect(r.wer).toBeCloseTo(0.5)
    expect(wer('a b c', 'a c').del).toBe(1)
  })
  it('alignment covers every reference word in order', () => {
    const { ops } = align('a b c', 'b c d')
    expect(ops.filter((o) => o.ref).map((o) => o.ref)).toEqual(['a', 'b', 'c'])
  })
})

describe('sample clips', () => {
  it('the pipeline lowers WER on every prepared raw transcript', () => {
    CLIPS.forEach((c) => {
      const before = wer(c.ref, c.raw).wer
      const after = wer(c.ref, runPipeline(c.raw).text).wer
      expect(after).toBeLessThan(before)
    })
  })
  it('switching a stage off keeps its errors', () => {
    const c = CLIPS[0]
    const all = wer(c.ref, runPipeline(c.raw).text).wer
    const noUnicode = wer(c.ref, runPipeline(c.raw, { unicode: false, chars: true, dict: true }).text).wer
    expect(noUnicode).toBeGreaterThan(all)
    expect(runPipeline(c.raw, {}).text).toBe(c.raw)
  })
})

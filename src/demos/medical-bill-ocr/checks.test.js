import { describe, it, expect } from 'vitest'
import { BILLS, CLAIMS_ON_FILE, REFERENCE_PRICES } from './bills.js'
import { parseAmount, parseBill, billToText } from './parse.js'
import {
  quantile, iqrFence, checkOutliers, checkTotals, checkDuplicate, checkPatterns, dedupKey, sha256, riskScore, route, runAllChecks,
} from './checks.js'

const byId = (id) => BILLS.find((b) => b.id === id)
const storeFrom = async (claims) => Promise.all(claims.map(async (c) => ({ ref: c.ref, hash: await sha256(dedupKey(c)) })))

describe('parse', () => {
  it('reads amounts with OCR-style separators', () => {
    expect(parseAmount('3,000.00')).toBe(3000)
    expect(parseAmount('3.000.00')).toBe(3000)
    expect(parseAmount('1265,00')).toBe(1265)
    expect(parseAmount('800')).toBe(800)
  })
  it('round-trips every sample bill through its text', () => {
    for (const b of BILLS) {
      const p = parseBill(billToText(b))
      expect(p.hospital).toBe(b.hospital)
      expect(p.billNo).toBe(b.billNo)
      expect(p.date).toBe(b.date)
      expect(p.patient).toBe(b.patient)
      expect(p.total).toBe(b.total)
      expect(p.items).toEqual(b.items)
    }
  })
  it('tolerates OCR noise like pipes and dotted leaders', () => {
    const p = parseBill('X Hospital\nConsultation fee .... | 1 | 800.00\nTotal ..... 800.00')
    expect(p.items).toEqual([{ name: 'Consultation fee', qty: 1, amount: 800 }])
    expect(p.total).toBe(800)
  })
})

describe('checks', () => {
  it('computes quartiles like numpy', () => {
    expect(quantile([1, 2, 3, 4], 0.25)).toBeCloseTo(1.75)
    expect(iqrFence([1, 2, 3, 4]).upper).toBeCloseTo(3.25 + 1.5 * 1.5)
  })
  it('flags the inflated MRI but not normal prices', () => {
    expect(checkOutliers(byId('clean').items, REFERENCE_PRICES).flagged).toBe(false)
    const r = checkOutliers(byId('outlier').items, REFERENCE_PRICES)
    expect(r.flagged).toBe(true)
    expect(r.rows.filter((x) => x.flagged).map((x) => x.name)).toEqual(['MRI brain'])
  })
  it('uses unit price when quantity is above one', () => {
    const r = checkOutliers([{ name: 'Ward charges per day', qty: 2, amount: 3000 }], REFERENCE_PRICES)
    expect(r.rows[0].unit).toBe(1500)
    expect(r.flagged).toBe(false)
  })
  it('reconciles totals', () => {
    expect(checkTotals(byId('clean').items, byId('clean').total).flagged).toBe(false)
    const t = checkTotals(byId('total').items, byId('total').total)
    expect(t.flagged).toBe(true)
    expect(t.diff).toBe(1000)
  })
  it('detects a resubmitted claim even with a new bill number', async () => {
    const store = await storeFrom(CLAIMS_ON_FILE)
    expect((await checkDuplicate(byId('duplicate'), store)).flagged).toBe(true)
    expect((await checkDuplicate(byId('clean'), store)).flagged).toBe(false)
  })
  it('still matches when OCR confuses I and l', async () => {
    const store = await storeFrom(CLAIMS_ON_FILE)
    expect((await checkDuplicate({ ...byId('duplicate'), patient: 'Meera lyer' }, store)).flagged).toBe(true)
  })
  it('finds repeated services and round-number patterns', () => {
    const p = checkPatterns(byId('outlier').items)
    expect(p.repeated).toEqual(['consultation fee'])
    expect(p.score).toBe(1)
    expect(checkPatterns(byId('clean').items).flagged).toBe(false)
  })
  it('routes each sample bill', async () => {
    const store = await storeFrom(CLAIMS_ON_FILE)
    const decide = async (id) => route(riskScore(await runAllChecks(byId(id), { table: REFERENCE_PRICES, store })))
    expect(await decide('clean')).toBe('ACCEPT')
    expect(await decide('total')).toBe('REVIEW')
    expect(await decide('duplicate')).toBe('REJECT')
    expect(await decide('outlier')).toBe('REVIEW')
  })
  it('combines scores so no signal means zero risk', () => {
    expect(riskScore([{ id: 'totals', score: 0 }])).toBe(0)
    expect(riskScore([{ id: 'duplicate', score: 1 }])).toBeCloseTo(0.9)
    expect(route(0.5, { review: 0.6, reject: 0.9 })).toBe('ACCEPT')
  })
})

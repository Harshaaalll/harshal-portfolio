import { describe, it, expect, beforeAll, beforeEach } from 'vitest'
import initSqlJs from 'sql.js'
import { createDb, counts, listTable, insert, remove, validate, findMatches, recordMatch, runReadOnly, setDonorStatus, EXAMPLE_QUERIES } from './db.js'

let SQL
let db
beforeAll(async () => {
  SQL = await initSqlJs()
})
beforeEach(() => {
  db = createDb(SQL)
})

describe('schema and seed', () => {
  it('creates all tables with seed rows', () => {
    const c = counts(db)
    expect(Object.keys(c).sort()).toEqual(['donors', 'hospitals', 'matches', 'patients', 'staff'])
    Object.values(c).forEach((n) => expect(n).toBeGreaterThan(0))
    expect(listTable(db, 'donors').rows[0]).toHaveProperty('hla_drb1')
  })
  it('rejects unknown tables', () => {
    expect(() => listTable(db, 'sqlite_master')).toThrow()
  })
})

describe('CRUD', () => {
  const donor = { name: 'Test Donor', blood_group: 'O+', hla_a: 'A*24', hla_b: 'B*51', hla_drb1: 'DRB1*07', age: '30', city: 'Pune' }
  it('validates before inserting', () => {
    expect(validate('donors', { ...donor, age: '70' }).age).toBeTruthy()
    expect(validate('donors', { ...donor, hla_a: 'xyz' }).hla_a).toBeTruthy()
    expect(validate('donors', { ...donor, name: ' ' }).name).toBe('Required')
    expect(validate('donors', donor)).toEqual({})
  })
  it('inserts a donor and updates the count', () => {
    const before = counts(db).donors
    const { id } = insert(db, 'donors', donor)
    expect(counts(db).donors).toBe(before + 1)
    expect(listTable(db, 'donors').rows.find((r) => r.id === id).name).toBe('Test Donor')
  })
  it('enforces foreign keys', () => {
    expect(() => insert(db, 'staff', { name: 'Ghost', role: 'Doctor', hospital_id: 999 })).toThrow(/FOREIGN KEY/)
  })
  it('cascades deletes to matches', () => {
    const before = counts(db).matches
    remove(db, 'donors', 2)
    expect(counts(db).matches).toBe(before - 1)
  })
  it('updates donor status', () => {
    setDonorStatus(db, 1, 'Inactive')
    expect(listTable(db, 'donors').rows[0].status).toBe('Inactive')
  })
})

describe('matching', () => {
  it('ranks available donors by equal HLA loci', () => {
    const m = findMatches(db, 1)
    expect(m[0]).toMatchObject({ donor: 'Rohan Varma', score: 3 })
    expect(m.every((r) => r.score >= 2)).toBe(true)
    for (let i = 1; i < m.length; i++) expect(m[i - 1].score).toBeGreaterThanOrEqual(m[i].score)
  })
  it('skips reserved donors and records a match atomically', () => {
    expect(findMatches(db, 2).some((r) => r.donor_id === 2)).toBe(false)
    const [best] = findMatches(db, 1)
    recordMatch(db, best.donor_id, 1, best.score)
    expect(findMatches(db, 1).some((r) => r.donor_id === best.donor_id)).toBe(false)
    expect(() => recordMatch(db, best.donor_id, 1, best.score)).toThrow()
  })
  it('a new donor can create a match', () => {
    expect(findMatches(db, 3).length).toBe(1)
    insert(db, 'donors', { name: 'New', blood_group: 'B-', hla_a: 'A*24', hla_b: 'B*51', hla_drb1: 'DRB1*07', age: 33, city: 'Chennai' })
    expect(findMatches(db, 3)[0]).toMatchObject({ donor: 'New', score: 3 })
  })
})

describe('read-only console', () => {
  it('runs every example SELECT', () => {
    EXAMPLE_QUERIES.filter((q) => /^select/i.test(q.sql)).forEach((q) => expect(runReadOnly(db, q.sql).columns.length).toBeGreaterThan(0))
  })
  it('blocks writes and multiple statements', () => {
    expect(() => runReadOnly(db, 'DELETE FROM donors')).toThrow(/read-only/)
    expect(() => runReadOnly(db, 'SELECT 1; DROP TABLE donors')).toThrow(/one statement/)
    expect(() => runReadOnly(db, 'WITH x AS (SELECT 1) DELETE FROM donors')).toThrow()
    expect(counts(db).donors).toBeGreaterThan(0)
    insert(db, 'hospitals', { name: 'After', city: 'Pune' })
  })
})

// search_products, the ranking comparability check and compare_products, ported from catalog_api.py.
import { PRODUCTS, FLAGS, MAX_PARTIALS, FIELD, test, isEol, sourced, notesFor, missingValue } from './catalog.js'

const SUPER_TWIN = { power_min_w: 'power_super_min_w', power_max_w: 'power_super_max_w', ai_perf_tops: 'ai_perf_super_tops' }
const BASIS = { ai_perf_tops: ['ai_perf_basis', 'ai_perf_basis_summary'], ai_perf_super_tops: [null, 'ai_perf_super_basis_summary'] }
const PRECISIONS = ['INT8', 'FP4', 'FP16', 'FP32']
const SPARSITIES = ['sparse', 'dense']

export function parseBasis(text) {
  const words = new Set((String(text || '').toLowerCase().match(/[a-z0-9]+/g)) || [])
  return { precision: PRECISIONS.find((p) => words.has(p.toLowerCase())) || null, sparsity: SPARSITIES.find((s) => words.has(s)) || null }
}
export const describeBasis = (b) => (!b.precision && !b.sparsity ? 'basis not stated' : `${b.precision || 'precision not stated'}, ${b.sparsity || 'sparsity not stated'}`)
export function basisConflict(a, b) {
  for (const part of ['precision', 'sparsity']) if (a[part] && b[part] && a[part] !== b[part]) return part
  return null
}

function basisOf(p, field) {
  const [tableCol, summaryCol] = BASIS[field]
  if (tableCol && p.v[tableCol]) return { text: p.v[tableCol], from: 'the table', ...sourced(p, tableCol) }
  if (p.v[summaryCol]) return { text: p.v[summaryCol], from: 'the summary', ...sourced(p, summaryCol) }
  return null
}

export function ranking(products, field, ascending = false) {
  const out = { field, comparable: true, caveats: [], basis: [] }
  const ranked = products.filter((p) => p.v[field] != null)
  const key = FIELD[field]?.key
  const claim = FLAGS.find((f) => f.type === 'vendor_claim_check' && f.key === key && ranked.some((p) => p.id === f.id))
  if (claim) return { ...out, comparable: false, reason: `A headline-claim note sits on this figure for ${ranked.find((p) => p.id === claim.id).name}, so by rule it is not ranked. Values are shown side by side.` }
  if (BASIS[field]) {
    const sides = ranked.map((p) => ({ p, b: basisOf(p, field) })).map((s) => ({ ...s, parts: parseBasis(s.b?.text) }))
    out.basis = sides.map((s) => ({ name: s.p.name, text: describeBasis(s.parts), from: s.b?.from, src: s.b }))
    for (let i = 0; i < sides.length; i++) for (let j = i + 1; j < sides.length; j++) {
      const part = basisConflict(sides[i].parts, sides[j].parts)
      if (part) return { ...out, comparable: false, reason: `The stated bases differ on ${part}: ${sides[i].p.name} is ${describeBasis(sides[i].parts)}, ${sides[j].p.name} is ${describeBasis(sides[j].parts)}. These figures are not like for like, so they are shown side by side, not ranked.` }
    }
    if (sides.some((s) => !s.parts.precision || !s.parts.sparsity)) out.caveats.push('Some datasheets do not state part of the basis. No stated part differs, so the figures are ranked as printed.')
  }
  out.order = [...ranked].sort((a, b) => (ascending ? a.v[field] - b.v[field] : b.v[field] - a.v[field]) || a.name.localeCompare(b.name)).map((p) => p.name)
  return out
}

/**
 * requirements: [{ field, op, value }]. Returns matches, partials (missing values), excluded (a failing sourced
 * value) and, in customer mode, the count of end-of-life products that would have been shown.
 */
export function search({ requirements = [], productType, sortBy, ascending = false, mode = 'customer', limit = 5 } = {}) {
  const scope = PRODUCTS.filter((p) => !productType || sameType(p, productType))
  const fields = requirements.map((r) => r.field).concat(sortBy ? [sortBy] : [])
  let matches = [], partials = [], excluded = []
  const hidden = new Set()
  for (const p of scope) {
    const e = { p, eol: isEol(p), checks: [], unknown: [], failed: [], matchType: 'match' }
    for (const r of requirements) {
      if (p.v[r.field] == null) { e.unknown.push({ ...missingValue(p, r.field), needed: `${r.op} ${r.value}` }); continue }
      const pass = test(p.v[r.field], r.op, r.value)
      const check = { ...sourced(p, r.field), needed: `${r.op} ${r.value}`, pass }
      const twin = SUPER_TWIN[r.field]
      if (twin && p.v[twin] != null) {
        const within = test(p.v[twin], r.op, r.value)
        check.superMode = { ...sourced(p, twin), meets: within, flag: pass && !within ? 'Base mode meets the requirement. Super mode does not.' : null }
      }
      e.checks.push(check)
      if (!pass) e.failed.push(check)
      if (pass && r.field === 'cooling' && /fanless/i.test(p.v.cooling) && /airflow/i.test(p.v.op_temp_condition || '')) {
        e.matchType = 'conditional match'
        e.conditionNote = 'Fanless, requires airflow (datasheet)'
      }
    }
    if (fields.some((f) => f.startsWith('op_temp')) && p.v.op_temp_condition) e.condition = sourced(p, 'op_temp_condition')
    if (sortBy && p.v[sortBy] != null && !requirements.some((r) => r.field === sortBy)) e.checks.push({ ...sourced(p, sortBy), sortField: true })
    e.notes = notesFor(p, mode, fields)
    const bucket = e.failed.length ? excluded : e.unknown.length ? partials : matches
    if (e.eol && mode === 'customer') {
      if (bucket === excluded) continue // fails anyway, so it is not counted
      hidden.add(p.id)
    }
    bucket.push(e)
  }
  const val = (e) => (sortBy && e.p.v[sortBy] != null ? (ascending ? e.p.v[sortBy] : -e.p.v[sortBy]) : Infinity)
  matches.sort((a, b) => (sortBy ? val(a) - val(b) : 0) || a.p.name.localeCompare(b.p.name))
  partials.sort((a, b) => a.unknown.length - b.unknown.length || val(a) - val(b) || a.p.name.localeCompare(b.p.name))
  excluded.sort((a, b) => a.failed.length - b.failed.length || a.p.name.localeCompare(b.p.name))

  const eolHidden = matches.slice(0, limit).filter((e) => hidden.has(e.p.id)).length + partials.slice(0, MAX_PARTIALS).filter((e) => hidden.has(e.p.id)).length
  matches = matches.filter((e) => !hidden.has(e.p.id))
  partials = partials.filter((e) => !hidden.has(e.p.id))
  const shown = matches.slice(0, limit)
  let rank = null
  if (sortBy) {
    rank = ranking(shown.map((e) => e.p), sortBy, ascending)
    if (!rank.comparable) shown.sort((a, b) => a.p.name.localeCompare(b.p.name))
  }
  return {
    mode, matches: shown, matchesMore: Math.max(matches.length - limit, 0),
    partials: partials.slice(0, MAX_PARTIALS), partialsMore: Math.max(partials.length - MAX_PARTIALS, 0),
    excluded: excluded.slice(0, limit), excludedMore: Math.max(excluded.length - limit, 0),
    eolHidden: mode === 'customer' ? eolHidden : null, ranking: rank,
  }
}

const sameType = (p, t) => String(p.v.product_type || '').toLowerCase() === String(t).toLowerCase()

export const COMPARE_FIELDS = ['product_type', 'lifecycle_status', 'ai_perf_tops', 'ai_perf_super_tops', 'power_min_w', 'power_max_w', 'power_super_max_w', 'max_power_consumption_w', 'memory_gb', 'cooling', 'op_temp_min_c', 'op_temp_max_c', 'cellular', 'wifi_bluetooth', 'poe', 'ip_rating']

/** Side by side. A field missing on any side is "not compared", never a difference. */
export function compare(names, mode = 'customer') {
  const ps = names.map((n) => PRODUCTS.find((p) => p.name === n)).filter(Boolean)
  const rows = COMPARE_FIELDS.map((f) => {
    const cells = ps.map((p) => sourced(p, f))
    const stated = cells.filter((c) => c.value != null)
    if (!stated.length) return null
    const same = stated.length < cells.length ? 'not compared' : stated.every((c) => test(c.value, 'eq', stated[0].value)) ? 'same' : 'different'
    return { field: f, cells, same }
  }).filter(Boolean)
  return { products: ps, rows, eol: ps.filter(isEol).map((p) => p.name), notes: ps.map((p) => notesFor(p, mode, COMPARE_FIELDS)) }
}

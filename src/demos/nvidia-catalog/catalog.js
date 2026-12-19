// JavaScript port of the key rules in agent/catalog_api.py (github.com/Harshaaalll/nvidia-marketplace-catalog-demo).
// - a missing value never passes or fails a filter: it makes a partial match;
// - customer mode never offers an end-of-life product: it shows only a count; Sales mode lists them, labelled;
// - a base-mode filter is decided on the base value, with the Super-mode twin shown beside it;
// - AI performance is ranked only when the figures are comparable.
import DATA from './catalog.json'

export const PRODUCTS = DATA.products
export const FLAGS = DATA.flags
export const MAX_PARTIALS = 3
const CUSTOMER_FLAG_TYPES = new Set(['summary_vs_table_conflict', 'vendor_claim_check'])
const SALES_FLAG_TYPES = new Set([...CUSTOMER_FLAG_TYPES, 'lifecycle_eol', 'variant_not_in_catalog'])

export const FIELD = {
  cooling: { key: 'cooling', label: 'Cooling' },
  op_temp_min_c: { key: 'op_temp_min', label: 'Operating temp, min', unit: '°C' },
  op_temp_max_c: { key: 'op_temp_max', label: 'Operating temp, max', unit: '°C' },
  poe: { key: 'poe', label: 'PoE' },
  cellular: { key: 'cellular', label: 'Cellular' },
  wifi_bluetooth: { key: 'wifi_bluetooth', label: 'Wi-Fi / Bluetooth' },
  power_min_w: { key: 'power', label: 'Power envelope, min (base)', unit: 'W' },
  power_max_w: { key: 'power', label: 'Power envelope, max (base)', unit: 'W' },
  power_super_max_w: { key: 'power_super', label: 'Power, max (Super)', unit: 'W' },
  max_power_consumption_w: { key: 'max_power_consumption', label: 'Max power consumption (system)', unit: 'W' },
  memory_gb: { key: 'memory', label: 'Memory', unit: 'GB' },
  ai_perf_tops: { key: 'ai_perf', label: 'AI performance (base)', unit: 'TOPS' },
  ai_perf_super_tops: { key: 'ai_perf_super', label: 'AI performance (Super)', unit: 'TOPS' },
  product_type: { key: 'product_type', label: 'Product type' },
  lifecycle_status: { key: 'lifecycle_status', label: 'Lifecycle' },
  ip_rating: { key: 'ip_rating', label: 'IP rating' },
  ethernet_ports: { key: 'ethernet_ports', label: 'Ethernet ports' },
}
const RELATED = {
  power_max_w: ['max_power_consumption_w', "A different attribute: the whole system's Max Power Consumption, not a module Power Envelope. Shown for context, not tested."],
}
const SUMMARY_TERMS = {
  cooling: /fanless|cooling|\bfan\b|airflow/i, cellular: /\b[45]G\b|\bLTE\b|cellular/i, poe: /\bPoE/i,
  power: /\d\s?W\b/i, memory: /\d\s?GB\b(?!\/)/i, ai_perf: /TOPS/i, wifi_bluetooth: /wi-?fi|bluetooth|wireless|wlan/i,
  op_temp_min: /°\s?C|\d\s?C\b|\btemp/i, op_temp_max: /°\s?C|\d\s?C\b|\btemp/i, ip_rating: /\bIP\d\d/i,
}
const SUMMARY_NOT_ABOUT = { power: /PoE|PSE/i, memory: /NVMe|SSD|eMMC|storage/i }

const num = (v) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v.replace(/,/g, ''))) ? Number(v.replace(/,/g, '')) : null)
const sameText = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase()

export function test(value, op, target) {
  if (op === 'stated') return true
  if (['lt', 'lte', 'gt', 'gte'].includes(op)) {
    const l = num(value), r = num(target)
    if (l === null || r === null) throw new Error(`The operator '${op}' needs numbers, got ${value} and ${target}.`)
    return { lt: l < r, lte: l <= r, gt: l > r, gte: l >= r }[op]
  }
  if (op === 'contains') return String(value).toLowerCase().replace(/\s/g, '').includes(String(target).toLowerCase().replace(/\s/g, ''))
  if (op === 'in') return (Array.isArray(target) ? target : [target]).some((t) => test(value, 'eq', t))
  if (typeof target === 'boolean') target = target ? 'Yes' : 'No'
  const l = num(value), r = num(target)
  const eq = l !== null && r !== null ? l === r : sameText(value, target)
  return op === 'eq' ? eq : !eq
}

export const isEol = (p) => String(p.v.lifecycle_status || '').trim().toUpperCase() === 'EOL'

/** A value with its source: { field, value, file, page, type, rule? }. */
export function sourced(p, field) {
  const s = p.src[field] || {}
  return { field, value: p.v[field] ?? null, file: p.file, page: s.p, type: s.t, rule: s.rule }
}

/** Summary clauses (brackets kept whole) that mention a field. */
export function summaryMentions(p, field) {
  const key = FIELD[field]?.key || field
  const re = SUMMARY_TERMS[key]
  if (!re || !p.summary) return []
  const clauses = p.summary.split(/[,;](?![^(]*\))/).map((c) => c.trim()).filter(Boolean)
  const not = SUMMARY_NOT_ABOUT[key]
  return clauses.filter((c) => re.test(c) && !(not && not.test(c)))
}

/** 'Not stated' means: not in the spec table AND not mentioned in the summary. Never read it as 'No'. */
export function missingValue(p, field) {
  const mentions = summaryMentions(p, field)
  const entry = { field, value: null, status: mentions.length ? 'not_in_spec_table' : 'not_stated', mentions }
  const rel = RELATED[field]
  if (rel && p.v[rel[0]] != null) entry.related = { ...sourced(p, rel[0]), note: rel[1] }
  return entry
}

export function notesFor(p, mode, fields) {
  const keys = new Set([...fields.map((f) => FIELD[f]?.key || f), 'lifecycle_status', 'compute_module', 'memory'])
  if (keys.has('ai_perf') || keys.has('ai_perf_super')) ['vendor_claim', 'ai_perf_basis', 'fp4'].forEach((k) => keys.add(k))
  const allowed = mode === 'customer' ? CUSTOMER_FLAG_TYPES : SALES_FLAG_TYPES
  const eolNames = PRODUCTS.filter((x) => isEol(x) && x.id !== p.id).map((x) => x.name)
  const out = []
  for (const f of FLAGS) {
    if (f.id !== p.id || !allowed.has(f.type) || !keys.has(f.key)) continue
    if (mode === 'customer' && (f.audience !== 'customer' || eolNames.some((n) => f.msg.includes(n)))) continue
    if (!out.some((o) => o.msg === f.msg)) out.push(f)
  }
  return out
}

// Requirement builder: plain controls that turn into catalog_api-style requirements.

export const EMPTY = {
  productType: '', fanless: false, poe: false, g5: false, wifi: false,
  temp: { on: false, value: -20 }, power: { on: false, value: 75 }, mem: { on: false, value: 32 }, sort: false,
}

export function toQuery(b) {
  const r = []
  if (b.fanless) r.push({ field: 'cooling', op: 'eq', value: 'Fanless' })
  if (b.temp.on) r.push({ field: 'op_temp_min_c', op: 'lte', value: Number(b.temp.value) })
  if (b.poe) r.push({ field: 'poe', op: 'eq', value: 'Yes' })
  if (b.g5) r.push({ field: 'cellular', op: 'eq', value: '5G' })
  if (b.wifi) r.push({ field: 'wifi_bluetooth', op: 'eq', value: 'Yes' })
  if (b.power.on) r.push({ field: 'power_max_w', op: 'lte', value: Number(b.power.value) })
  if (b.mem.on) r.push({ field: 'memory_gb', op: 'gte', value: Number(b.mem.value) })
  return { productType: b.productType || undefined, requirements: r, sortBy: b.sort ? 'ai_perf_tops' : undefined }
}

export function fromQuery(q) {
  const b = structuredClone(EMPTY)
  b.productType = q.productType || ''
  for (const r of q.requirements) {
    if (r.field === 'cooling') b.fanless = true
    if (r.field === 'op_temp_min_c') b.temp = { on: true, value: r.value }
    if (r.field === 'poe') b.poe = true
    if (r.field === 'cellular') b.g5 = true
    if (r.field === 'wifi_bluetooth') b.wifi = true
    if (r.field === 'power_max_w') b.power = { on: true, value: r.value }
    if (r.field === 'memory_gb') b.mem = { on: true, value: r.value }
  }
  b.sort = q.sortBy === 'ai_perf_tops'
  return b
}

const TYPES = ['Edge System', 'System-on-Module', 'Developer Kit', 'Board Kit']

export default function Builder({ b, set }) {
  const flag = (k, label) => (
    <label className="nv-check"><input type="checkbox" checked={b[k]} onChange={(e) => set({ ...b, [k]: e.target.checked })} /> {label}</label>
  )
  const numeric = (k, label, op, unit, min, max) => (
    <div className="nv-num">
      <label className="nv-check"><input type="checkbox" checked={b[k].on} onChange={(e) => set({ ...b, [k]: { ...b[k], on: e.target.checked } })} /> {label} {op}</label>
      <span className="nv-num-in">
        <input type="number" min={min} max={max} value={b[k].value} aria-label={`${label} value in ${unit}`} disabled={!b[k].on}
          onChange={(e) => set({ ...b, [k]: { ...b[k], value: e.target.value } })} /> {unit}
      </span>
    </div>
  )
  return (
    <div className="nv-builder">
      <label className="nv-field">Product type
        <select value={b.productType} onChange={(e) => set({ ...b, productType: e.target.value })}>
          <option value="">Any</option>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <fieldset className="nv-fs">
        <legend>Must have</legend>
        {flag('fanless', 'Fanless cooling')}
        {flag('poe', 'PoE')}
        {flag('g5', '5G cellular')}
        {flag('wifi', 'Wi-Fi / Bluetooth')}
      </fieldset>
      <fieldset className="nv-fs">
        <legend>Limits</legend>
        {numeric('temp', 'Runs at', '≤', '°C', -60, 40)}
        {numeric('power', 'Power budget (base mode)', '≤', 'W', 1, 200)}
        {numeric('mem', 'Memory', '≥', 'GB', 1, 256)}
      </fieldset>
      {flag('sort', 'Rank matches by AI performance (TOPS, base mode)')}
      <button type="button" className="btn btn-sm" onClick={() => set(structuredClone(EMPTY))}>Clear</button>
    </div>
  )
}

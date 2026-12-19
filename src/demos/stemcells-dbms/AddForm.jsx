import { useState } from 'react'
import { FORMS, BLOOD_GROUPS, ROLES, validate } from './db.js'

const LABELS = {
  name: 'Name', blood_group: 'Blood group', hla_a: 'HLA-A', hla_b: 'HLA-B', hla_drb1: 'HLA-DRB1', age: 'Age',
  city: 'City', diagnosis: 'Diagnosis', hospital_id: 'Hospital', role: 'Role',
}
const PLACEHOLDER = { hla_a: 'A*02', hla_b: 'B*07', hla_drb1: 'DRB1*15' }
const ENTITY = { donors: 'Donor', patients: 'Patient', hospitals: 'Hospital', staff: 'Staff' }

export const SAMPLE_DONOR = { name: 'Priya Menon', blood_group: 'B-', hla_a: 'A*24', hla_b: 'B*51', hla_drb1: 'DRB1*07', age: '31', city: 'Chennai' }

/** Add-record form for one entity. `prefill` replaces the values when its `key` changes. */
export default function AddForm({ hospitals, onSubmit, prefill }) {
  const [table, setTable] = useState(prefill?.table || 'donors')
  const [vals, setVals] = useState(prefill?.values || {})
  const [errors, setErrors] = useState({})
  const [msg, setMsg] = useState(null)
  const [seenKey, setSeenKey] = useState(prefill?.key)

  if (prefill && prefill.key !== seenKey) {
    setSeenKey(prefill.key)
    setTable(prefill.table)
    setVals(prefill.values)
    setErrors({})
    setMsg(null)
  }

  const set = (f, v) => setVals((s) => ({ ...s, [f]: v }))

  function submit(e) {
    e.preventDefault()
    const errs = validate(table, vals)
    setErrors(errs)
    if (Object.keys(errs).length) {
      setMsg({ bad: true, text: 'Fix the highlighted fields. The same rules are CHECK constraints in the schema.' })
      return
    }
    try {
      const id = onSubmit(table, vals)
      setMsg({ bad: false, text: `${ENTITY[table]} saved with id ${id}.` })
      setVals({})
    } catch (err) {
      setMsg({ bad: true, text: `Database refused it: ${err.message}` })
    }
  }

  function field(f) {
    const id = `sc-${table}-${f}`
    const common = { id, className: 'dk-input', value: vals[f] ?? '', onChange: (e) => set(f, e.target.value), 'aria-invalid': !!errors[f], 'aria-describedby': errors[f] ? `${id}-err` : undefined }
    let input
    if (f === 'blood_group') input = <select {...common}><option value="">Choose</option>{BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}</select>
    else if (f === 'role') input = <select {...common}><option value="">Choose</option>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
    else if (f === 'hospital_id') input = <select {...common}><option value="">Choose</option>{hospitals.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}</select>
    else input = <input {...common} type={f === 'age' ? 'number' : 'text'} placeholder={PLACEHOLDER[f] || ''} />
    return (
      <label key={f} className={`dk-field sc-f-${f}`} htmlFor={id}>
        <span>{LABELS[f]}</span>
        {input}
        {errors[f] && <span id={`${id}-err`} className="sc-err">{errors[f]}</span>}
      </label>
    )
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="dk-row" role="group" aria-label="Entity to add" style={{ marginBottom: '0.75rem' }}>
        {Object.keys(FORMS).map((t) => (
          <button key={t} type="button" className="dk-chip" aria-pressed={table === t} onClick={() => { setTable(t); setVals({}); setErrors({}); setMsg(null) }}>
            {ENTITY[t]}
          </button>
        ))}
      </div>
      <div className="sc-form">{FORMS[table].map(field)}</div>
      <div className="dk-row" style={{ marginTop: '0.75rem' }}>
        <button type="submit" className="dk-btn">Insert {ENTITY[table].toLowerCase()}</button>
        {msg && <span className={`dk-small dk-in ${msg.bad ? 'sc-err' : 'sc-ok'}`} role="status">{msg.text}</span>}
      </div>
    </form>
  )
}

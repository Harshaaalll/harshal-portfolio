import { useRef, useState } from 'react'
import { SampleButton, WhatHappened } from '../../components/demo-kit.jsx'
import { createDb, counts, listTable, insert, remove, setDonorStatus, findMatches, recordMatch, TABLES, COUNTS_SQL, MATCH_SQL } from './db.js'
import AddForm, { SAMPLE_DONOR } from './AddForm.jsx'
import SqlConsole from './SqlConsole.jsx'
import './kit.css'
import './stem.css'

const LABEL = { hospitals: 'Hospitals', staff: 'Staff', donors: 'Donors', patients: 'Patients', matches: 'Matches' }

export default function StemDemo() {
  const db = useRef(null)
  const [phase, setPhase] = useState('idle')
  const [error, setError] = useState('')
  const [, setTick] = useState(0)
  const [tab, setTab] = useState('donors')
  const [pane, setPane] = useState('add')
  const [log, setLog] = useState([])
  const [fresh, setFresh] = useState(null)
  const [prefill, setPrefill] = useState(null)
  const [patientId, setPatientId] = useState('')
  const [cands, setCands] = useState(null)
  const refresh = () => setTick((t) => t + 1)
  const note = (kind, sql) => setLog((l) => [{ kind, sql, n: Date.now() + Math.random() }, ...l].slice(0, 6))

  async function open() {
    if (db.current) return db.current
    setPhase('loading')
    try {
      const [{ default: initSqlJs }, { default: wasmUrl }] = await Promise.all([import('sql.js'), import('sql.js/dist/sql-wasm.wasm?url')])
      const SQL = await initSqlJs({ locateFile: () => wasmUrl })
      db.current = createDb(SQL)
      setPhase('ready')
      note('Open', 'CREATE TABLE hospitals, staff, donors, patients, matches; INSERT fictional seed rows')
      return db.current
    } catch (e) {
      setError(e.message || String(e))
      setPhase('error')
      return null
    }
  }

  async function sampleDonor() {
    if (!(await open())) return
    setPane('add')
    setPrefill({ key: Date.now(), table: 'donors', values: SAMPLE_DONOR })
  }

  async function sampleMatch() {
    const d = await open()
    if (!d) return
    setPane('match')
    setPatientId('3')
    setCands(findMatches(d, 3))
    note('Match', MATCH_SQL.replace('?', '3'))
  }

  function add(table, vals) {
    const { id, sql } = insert(db.current, table, vals)
    note('Insert', sql)
    setTab(table)
    setFresh({ table, id })
    refresh()
    return id
  }

  function del(table, id) {
    try {
      note('Delete', remove(db.current, table, id).sql + ` -- id ${id}`)
      if (cands) setCands(findMatches(db.current, Number(patientId)))
    } catch (e) {
      note('Error', e.message)
    }
    refresh()
  }

  function status(id, s) {
    note('Update', setDonorStatus(db.current, id, s).sql)
    refresh()
  }

  function match() {
    if (!patientId) return
    setCands(findMatches(db.current, Number(patientId)))
    note('Match', MATCH_SQL.replace('?', patientId))
  }

  function record(c) {
    try {
      note('Transaction', recordMatch(db.current, c.donor_id, Number(patientId), c.score).sql)
      setFresh({ table: 'matches', id: null })
      setTab('matches')
      setCands(findMatches(db.current, Number(patientId)))
    } catch (e) {
      note('Error', e.message)
    }
    refresh()
  }

  const ready = phase === 'ready'
  const c = ready ? counts(db.current) : null
  const data = ready ? listTable(db.current, tab) : null
  const hospitals = ready ? listTable(db.current, 'hospitals').rows : []
  const patients = ready ? listTable(db.current, 'patients').rows : []

  return (
    <div className="dk sc">
      <p className="dk-note">A real SQLite database compiled to WebAssembly runs in this tab. Every person, hospital and record is fictional. Nothing is saved: reload to reset.</p>
      <div className="dk-top">
        <span className="dk-top-label">Try it</span>
        <SampleButton onClick={open} disabled={phase !== 'idle' && phase !== 'error'}>Open the sample database</SampleButton>
        <SampleButton onClick={sampleDonor} disabled={phase === 'loading'}>Fill a sample donor</SampleButton>
        <SampleButton onClick={sampleMatch} disabled={phase === 'loading'}>Match a patient</SampleButton>
      </div>

      {phase !== 'ready' ? (
        <div className="dk-panel">
          <div className="dk-empty">
            {phase === 'loading' && <p role="status"><span className="sc-spin" aria-hidden="true" /> Loading the SQLite engine (WebAssembly)…</p>}
            {phase === 'error' && <p role="alert">Could not load the database engine: {error}</p>}
            {phase === 'idle' && <p>The database engine loads only when you open it.</p>}
            {phase !== 'loading' && <button type="button" className="dk-btn" onClick={open}>Open database</button>}
          </div>
        </div>
      ) : (
        <>
          <section className="sc-dash dk-in" aria-label="Dashboard counts computed by SQL">
            {TABLES.map((t) => (
              <button key={t} type="button" className={`sc-count${tab === t ? ' is-on' : ''}`} onClick={() => setTab(t)} aria-pressed={tab === t}>
                <span key={c[t]} className="sc-num dk-pop">{c[t]}</span>
                <span className="dk-small dk-muted">{LABEL[t]}</span>
              </button>
            ))}
          </section>
          <details className="sc-sql dk-small"><summary>Counts come from one live query</summary><pre className="dk-mono">{COUNTS_SQL}</pre></details>

          <div className="dk-grid dk-even">
            <section className="dk-panel" aria-labelledby="sc-table-h">
              <div className="dk-head"><h3 id="sc-table-h">{LABEL[tab]} table</h3><span className="dk-small dk-muted">{data.rows.length} rows</span></div>
              <div className="dk-scroll sc-tablewrap">
                <table className="dk-table">
                  <thead><tr>{data.columns.map((col) => <th key={col} scope="col">{col}</th>)}{tab !== 'matches' && <th><span className="dk-sr">Actions</span></th>}</tr></thead>
                  <tbody>
                    {data.rows.map((r, i) => {
                      const isNew = fresh?.table === tab && (fresh.id === r.id || (fresh.id === null && i === data.rows.length - 1))
                      return (
                        <tr key={r.id} className={isNew ? 'sc-new dk-in' : ''}>
                          {data.columns.map((col) => (
                            <td key={col}>
                              {tab === 'donors' && col === 'status' ? (
                                <select className="sc-status" aria-label={`Status of ${r.name}`} value={r.status} onChange={(e) => status(r.id, e.target.value)}>
                                  {['Available', 'Reserved', 'Inactive'].map((s) => <option key={s}>{s}</option>)}
                                </select>
                              ) : String(r[col])}
                            </td>
                          ))}
                          {tab !== 'matches' && <td><button type="button" className="sc-del" onClick={() => del(tab, r.id)} aria-label={`Delete ${tab} row ${r.id}`}>Delete</button></td>}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="dk-panel" aria-label="Actions">
              <div className="dk-row sc-panes" role="tablist" aria-label="Action">
                {[['add', 'Add record'], ['match', 'Match'], ['sql', 'SQL console']].map(([k, l]) => (
                  <button key={k} type="button" role="tab" aria-selected={pane === k} className="dk-chip" aria-pressed={pane === k} onClick={() => setPane(k)}>{l}</button>
                ))}
              </div>
              <div key={pane} className="dk-in">
                {pane === 'add' && <AddForm hospitals={hospitals} onSubmit={add} prefill={prefill} />}
                {pane === 'match' && (
                  <div className="dk-stack">
                    <p className="dk-small dk-muted">Simplified matching rule for this demo, not clinical logic: count how many of three HLA codes are equal, keep available donors with two or more.</p>
                    <div className="dk-row">
                      <label className="dk-sr" htmlFor="sc-pat">Patient</label>
                      <select id="sc-pat" className="dk-input sc-grow" value={patientId} onChange={(e) => { setPatientId(e.target.value); setCands(null) }}>
                        <option value="">Choose a patient</option>
                        {patients.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.hla_a} {p.hla_b} {p.hla_drb1}</option>)}
                      </select>
                      <button type="button" className="dk-btn" onClick={match} disabled={!patientId}>Find donors</button>
                    </div>
                    {cands && (cands.length === 0 ? <div className="dk-empty dk-in">No available donor shares two or more HLA codes. Add one with the sample donor button.</div> : (
                      <ul className="sc-cands">
                        {cands.map((m) => (
                          <li key={m.donor_id} className="dk-in">
                            <div><strong>{m.donor}</strong> <span className="dk-small dk-muted">{m.blood_group} · {m.city}</span></div>
                            <span className="sc-pips" aria-label={`${m.score} of 3 HLA codes equal`}>{[0, 1, 2].map((i) => <i key={i} className={i < m.score ? 'on' : ''} />)}</span>
                            <button type="button" className="dk-btn dk-ghost" onClick={() => record(m)}>Record match</button>
                          </li>
                        ))}
                      </ul>
                    ))}
                  </div>
                )}
                {pane === 'sql' && <SqlConsole db={db.current} onRun={(sql) => note('Query', sql)} />}
              </div>
            </section>
          </div>
        </>
      )}

      <WhatHappened title="What just happened (statement log)">
        {log.length === 0 ? <p className="dk-small dk-muted">Open the database. Every statement the app runs will be listed here, newest first.</p> : (
          <ol className="sc-log">{log.map((l) => <li key={l.n} className="dk-in"><span className="dk-tag">{l.kind}</span><code className="dk-mono">{l.sql}</code></li>)}</ol>
        )}
        <p className="dk-small dk-muted">Forms use parameterised statements; the dashboard counts are recomputed by SQL after every change; recording a match is one transaction that inserts the match and reserves the donor.</p>
      </WhatHappened>
    </div>
  )
}

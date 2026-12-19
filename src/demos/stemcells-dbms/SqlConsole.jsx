import { useState } from 'react'
import { runReadOnly, EXAMPLE_QUERIES } from './db.js'

export default function SqlConsole({ db, onRun }) {
  const [sql, setSql] = useState(EXAMPLE_QUERIES[0].sql)
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')

  function run(text = sql) {
    try {
      const t0 = performance.now()
      const out = runReadOnly(db, text)
      setRes({ ...out, ms: performance.now() - t0 })
      setErr('')
      onRun?.(text.trim())
    } catch (e) {
      setRes(null)
      setErr(e.message)
    }
  }

  return (
    <div className="dk-stack">
      <div className="dk-row" role="group" aria-label="Example queries">
        {EXAMPLE_QUERIES.map((q) => (
          <button key={q.label} type="button" className="dk-chip" onClick={() => { setSql(q.sql); run(q.sql) }}>{q.label}</button>
        ))}
      </div>
      <label className="dk-sr" htmlFor="sc-sql">SQL query</label>
      <textarea
        id="sc-sql"
        className="dk-input dk-mono sc-editor"
        rows={5}
        spellCheck={false}
        value={sql}
        onChange={(e) => setSql(e.target.value)}
        onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') run() }}
      />
      <div className="dk-row">
        <button type="button" className="dk-btn" onClick={() => run()}>Run query</button>
        <span className="dk-small dk-muted">Read-only: one SELECT or WITH statement, run with PRAGMA query_only. Ctrl+Enter runs.</span>
      </div>
      {err && <p className="sc-err dk-in" role="alert">{err}</p>}
      {res && (
        <div className="dk-in" role="status">
          <p className="dk-small dk-muted">{res.rows.length} rows in {res.ms.toFixed(1)} ms (measured live)</p>
          <div className="dk-scroll sc-tablewrap">
            <table className="dk-table">
              <thead><tr>{res.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
              <tbody>{res.rows.map((r, i) => <tr key={i}>{res.columns.map((c) => <td key={c}>{String(r[c])}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

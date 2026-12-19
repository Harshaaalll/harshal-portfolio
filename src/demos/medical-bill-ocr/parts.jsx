const fmt = (n) => (Number.isFinite(n) ? n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—')

export function Progress({ status, p }) {
  const pct = Math.round((p || 0) * 100)
  return (
    <div className="mbo-progress" role="status">
      <div className="d25-bar" aria-hidden="true"><span style={{ width: `${Math.max(4, pct)}%` }} /></div>
      <p className="d25-note d25-pulse">{status || 'working'} · {pct}%</p>
    </div>
  )
}

export function ParsedTable({ parsed }) {
  return (
    <>
      <dl className="mbo-kv">
        <div><dt>Hospital</dt><dd>{parsed.hospital || '—'}</dd></div>
        <div><dt>Bill no.</dt><dd>{parsed.billNo || '—'}</dd></div>
        <div><dt>Date</dt><dd>{parsed.date || '—'}</dd></div>
        <div><dt>Patient</dt><dd>{parsed.patient || '—'}</dd></div>
      </dl>
      <div className="d25-scroll">
        <table className="d25-table">
          <thead><tr><th>Item</th><th className="num">Qty</th><th className="num">Amount</th></tr></thead>
          <tbody>
            {parsed.items.map((it, i) => (
              <tr key={i}><td>{it.name}</td><td className="num">{it.qty}</td><td className="num">{fmt(it.amount)}</td></tr>
            ))}
            {!parsed.items.length && <tr><td colSpan={3} className="muted">No line items found.</td></tr>}
            <tr><td><strong>Declared total</strong></td><td /><td className="num"><strong>{fmt(parsed.total)}</strong></td></tr>
          </tbody>
        </table>
      </div>
    </>
  )
}

function Detail({ r }) {
  if (r.id === 'outlier') {
    const priced = r.rows.filter((x) => x.ref)
    return (
      <ul className="mbo-detail">
        {priced.map((x, i) => (
          <li key={i} className={x.flagged ? 'is-bad' : ''}>
            {x.name}: unit {fmt(x.unit)} vs fence {fmt(x.upper)}
          </li>
        ))}
        {r.rows.length > priced.length && <li className="muted">{r.rows.length - priced.length} item(s) have no reference price</li>}
      </ul>
    )
  }
  if (r.id === 'totals') return <p className="mbo-detail">Sum {fmt(r.sum)} · declared {fmt(r.declared)} · difference {fmt(r.diff)}</p>
  if (r.id === 'duplicate') return <p className="mbo-detail d25-mono" title={r.hash}>SHA-256 {r.hash.slice(0, 16)}…</p>
  return <p className="mbo-detail">Round-amount share {Math.round(r.roundShare * 100)}%</p>
}

export function CheckCard({ r, i }) {
  const tone = r.flagged ? (r.score >= 1 ? 'bad' : 'warn') : 'ok'
  return (
    <article className="mbo-check d25-fade" data-tone={tone} style={{ animationDelay: `${i * 90}ms` }}>
      <header>
        <span className="d25-chip" data-tone={tone}><span className="d25-dot" />{r.flagged ? 'Flagged' : 'Pass'}</span>
        <strong>{r.title}</strong>
      </header>
      <p>{r.summary}</p>
      <Detail r={r} />
      <p className="d25-note">Sub-score {r.score.toFixed(2)}</p>
    </article>
  )
}

const TONE = { ACCEPT: 'ok', REVIEW: 'warn', REJECT: 'bad' }

export function Decision({ risk, decision, thresholds, setThresholds, onDecide }) {
  const set = (k) => (e) => {
    const v = Number(e.target.value)
    setThresholds((t) => (k === 'review' ? { review: Math.min(v, t.reject), reject: t.reject } : { review: t.review, reject: Math.max(v, t.review) }))
  }
  return (
    <div className="mbo-decision">
      <h3 className="d25-h">4 · Decide</h3>
      <div className="mbo-meter" aria-hidden="true">
        <span className="mbo-zone" style={{ left: 0, width: `${thresholds.review * 100}%` }} data-tone="ok" />
        <span className="mbo-zone" style={{ left: `${thresholds.review * 100}%`, width: `${(thresholds.reject - thresholds.review) * 100}%` }} data-tone="warn" />
        <span className="mbo-zone" style={{ left: `${thresholds.reject * 100}%`, width: `${(1 - thresholds.reject) * 100}%` }} data-tone="bad" />
        <span className="mbo-needle" style={{ left: `${risk * 100}%` }} />
      </div>
      <p className="mbo-verdict">
        Risk score <strong>{risk.toFixed(2)}</strong> (computed live) → <span className="d25-chip" data-tone={TONE[decision]}><span className="d25-dot" />{decision}</span>
      </p>
      <div className="mbo-sliders">
        <label className="d25-field"><span>Review from {thresholds.review.toFixed(2)}</span>
          <input className="d25-range" type="range" min="0" max="1" step="0.05" value={thresholds.review} onChange={set('review')} /></label>
        <label className="d25-field"><span>Reject from {thresholds.reject.toFixed(2)}</span>
          <input className="d25-range" type="range" min="0" max="1" step="0.05" value={thresholds.reject} onChange={set('reject')} /></label>
      </div>
      <div className="d25-toolbar" role="group" aria-label="Your decision">
        {['ACCEPT', 'REVIEW', 'REJECT'].map((d) => (
          <button key={d} type="button" className={`btn btn-sm${d === decision ? ' btn-primary' : ''}`} onClick={() => onDecide(d)}>{d[0] + d.slice(1).toLowerCase()}</button>
        ))}
      </div>
    </div>
  )
}

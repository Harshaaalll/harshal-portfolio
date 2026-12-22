import { ACTION_LABEL } from './triage.js'

export const NODES = [
  { id: 'intake', title: 'Intake', sub: 'complaint captured' },
  { id: 'triage', title: 'Triage', sub: 'author, category, urgency' },
  { id: 'retrieve', title: 'Retrieve', sub: 'BM25 over policy' },
  { id: 'draft', title: 'Draft', sub: 'reply grounded in policy' },
  { id: 'approval', title: 'Approval', sub: 'human gate for money actions' },
  { id: 'action', title: 'Action', sub: 'execute or close' },
]

export function nodeState(i, step, gateStatus) {
  if (i === 4 && step >= 4) {
    return { awaiting: 'is-waiting', no_action: 'is-skipped', executed: 'is-done', rejected: 'is-halted', blocked: 'is-halted' }[gateStatus] || 'is-active'
  }
  if (i === 5 && step >= 4) {
    return { executed: 'is-done', no_action: 'is-done', rejected: 'is-skipped', blocked: 'is-skipped' }[gateStatus] || ''
  }
  return i < step ? 'is-done' : i === step ? 'is-active' : ''
}

const NODE_NOTE = {
  awaiting: 'waiting for you',
  no_action: 'skipped: no money action',
  executed: 'approved',
  rejected: 'rejected',
  blocked: 'blocked by executor',
}

export function Trace({ step, gateStatus }) {
  return (
    <ol className="sw-trace" aria-label="Case trace">
      {NODES.map((n, i) => {
        const cls = nodeState(i, step, gateStatus)
        const note = i === 4 && step >= 4 ? NODE_NOTE[gateStatus] : i === 5 && step >= 4 ? (gateStatus === 'executed' ? 'executed, case closed' : gateStatus === 'awaiting' ? 'held' : 'reply only, case closed') : n.sub
        return (
          <li key={n.id} className={`sw-node ${cls}`}>
            <span className="sw-dot" aria-hidden="true">{cls === 'is-done' ? '✓' : cls === 'is-halted' ? '×' : i + 1}</span>
            <div><strong>{n.title}</strong><span>{note}</span></div>
          </li>
        )
      })}
    </ol>
  )
}

/** The one thing to try at the gate, shown next to the approval control. */
export const TRY_IT = 'Change the amount, then approve: the old approval is refused.'

export function ActionCard({ gate, checks, reviewDigest, onEdit, onApprove, onReject, onReview }) {
  const a = gate.action
  const stale = gate.status === 'awaiting' && reviewDigest !== gate.digest
  const decided = gate.status !== 'awaiting'
  return (
    <div className={`sw-action is-${gate.status}`}>
      <div className="sw-row">
        <strong>{ACTION_LABEL[a.type]} held for approval</strong>
        <span className="sw-digest">digest {gate.digest}</span>
      </div>
      <dl className="sw-kv">
        <dt>Transaction</dt><dd>{a.txn || 'not found in complaint'}</dd>
        <dt>Account</dt><dd>{a.account || 'unknown'}</dd>
        <dt><label htmlFor="sw-amt">Amount (₹)</label></dt>
        <dd><input id="sw-amt" className="sw-amount" type="number" min="0" value={a.amount} disabled={decided}
          onChange={(e) => onEdit(Number(e.target.value))} /></dd>
      </dl>
      <ul className="sw-checks" aria-label="Validation checks, run live against the mock ledger">
        {checks.map((c) => (
          <li key={c.id}>
            <span className={c.ok ? 'sw-ok' : c.warn ? 'sw-warn' : 'sw-bad'} aria-hidden="true">{c.ok ? '✓' : c.warn ? '!' : '×'}</span>
            <span>{c.name}{c.note ? `: ${c.note}` : ''}<span className="sr-only">{c.ok ? ' passed' : ' failed'}</span></span>
          </li>
        ))}
      </ul>
      {stale && (
        <div className="sw-stale" role="status">
          You reviewed digest {reviewDigest}; the arguments changed. Approving now will be refused.
          <button type="button" className="btn btn-sm" onClick={onReview}>Review new arguments</button>
        </div>
      )}
      {!decided ? (
        <div className="sw-row sw-approve-row">
          <button type="button" className="btn btn-primary btn-sm" onClick={onApprove} aria-describedby={stale ? undefined : 'sw-try'}>Approve {reviewDigest}</button>
          <button type="button" className="btn btn-sm sw-btn-reject" onClick={onReject}>Reject</button>
          {!stale && <p className="sw-callout" id="sw-try">{TRY_IT}</p>}
        </div>
      ) : (
        <strong role="status">
          {gate.status === 'executed' && 'Executed after approval (mock ledger, nothing real moves).'}
          {gate.status === 'rejected' && 'Rejected. No money moved.'}
          {gate.status === 'blocked' && 'Blocked: the executor re-ran validation and refused.'}
        </strong>
      )}
    </div>
  )
}

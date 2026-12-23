import { ACTION_LABEL } from './triage.js'
import { CallRow } from '../../components/demo-kit.jsx'

export const NODES = [
  { id: 'intake', title: 'Intake', sub: 'complaint captured' },
  { id: 'triage', title: 'Triage', sub: 'author, category, urgency' },
  { id: 'retrieve', title: 'Retrieve', sub: 'BM25 over policy' },
  { id: 'draft', title: 'Draft', sub: 'reply grounded in policy' },
  { id: 'approval', title: 'Approval', sub: 'human gate for money actions' },
  { id: 'action', title: 'Action', sub: 'execute or close' },
]

/** State class for trace row i: done, active, waiting, skipped or halted. */
export function nodeState(i, step, gateStatus) {
  if (i === 4 && step >= 4) {
    return { awaiting: 'is-waiting', no_action: 'is-skipped', executed: 'is-done', rejected: 'is-halted', blocked: 'is-halted' }[gateStatus] || 'is-active'
  }
  if (i === 5 && step >= 4) {
    return { executed: 'is-done', no_action: 'is-done', rejected: 'is-skipped', blocked: 'is-skipped' }[gateStatus] || ''
  }
  return i < step ? 'is-done' : i === step ? 'is-active' : ''
}

const GATE_NOTE = {
  awaiting: 'waiting for you: approve or edit',
  no_action: 'skipped: no money action',
  executed: 'approved',
  rejected: 'rejected',
  blocked: 'blocked by executor',
}
const ACTION_NOTE = { executed: 'executed, case closed', awaiting: 'held' }

/** The six trace steps as call rows, built from the case, its triage, the policy hits and the gate. */
export function traceRows({ kase, t, hits, gate }) {
  const top = hits[0]?.doc
  const a = gate.action
  const gateStatus = gate.status
  return [
    { fn: 'intake', args: kase.author || 'anonymous', verdictText: 'recorded', reason: 'The complaint is captured as a case. Nothing leaves your browser.' },
    { fn: 'triage', args: t.txn || 'no txn', verdictText: `${t.author}, ${t.urgency} urgency`, rule: t.category.id, reason: t.reasons.join(' ') },
    { fn: 'retrieve', args: 'bm25, k=3', verdictText: top ? top.id : 'no match', reason: top ? top.title : 'No policy matched. The draft falls back to a general reply.' },
    { fn: 'draft', args: top ? top.id : 'general', verdictText: kase.draft ? 'prepared draft' : 'template draft' },
    {
      fn: 'approve',
      args: a ? `${a.type}, ${a.amount}` : '',
      verdict: gateStatus === 'executed' ? 'approved' : 'info',
      verdictText: gateStatus === 'executed' ? undefined : GATE_NOTE[gateStatus],
      rule: a ? 'POL-10' : undefined,
      reason: a
        ? 'The model only proposes the action. Code checks it against the mock ledger, and it runs only after you approve this exact digest. Edit the amount and the digest changes.'
        : 'No refund, credit or waiver was proposed, so there is nothing to approve.',
      defaultOpen: gateStatus === 'awaiting',
    },
    { fn: 'execute', args: a ? a.type : 'reply', verdictText: ACTION_NOTE[gateStatus] || 'reply only, case closed' },
  ]
}

/**
 * The case trace: one call row per step reached. Rows enter with the shared 40ms stagger;
 * under reduced motion the kit's CSS shows them at once, in their final state.
 */
export function Trace({ step, kase, t, hits, gate }) {
  const rows = traceRows({ kase, t, hits, gate })
  return (
    <ol className="sw-trace" aria-label="Case trace">
      {rows.map((r, i) => {
        if (i < 4 ? i >= step : step < 4) return null
        const { defaultOpen, ...props } = r
        // Key the gate rows by status so a decision re-mounts them in their new verdict.
        const key = i >= 4 ? `${NODES[i].id}-${gate.status}` : NODES[i].id
        return (
          <li key={key}>
            <CallRow {...props} index={i} defaultOpen={defaultOpen} className={`sw-step ${nodeState(i, step, gate.status)}`} />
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
        <span className="sw-digest">digest <span className="m-pop" key={gate.digest}>{gate.digest}</span></span>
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

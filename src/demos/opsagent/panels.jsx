import { Prepared } from '../../components/demo-kit.jsx'
import { paymentDigest } from './app.js'

export function PlanPanel({ task, idx, phase }) {
  return (
    <section className="op-panel" aria-labelledby="op-plan-h">
      <div className="op-row"><h2 className="op-h" id="op-plan-h">Agent</h2><Prepared kind="replay">Replay of a scripted run</Prepared></div>
      <p className="op-request"><strong>Task:</strong> {task.request}</p>
      <details open={idx < 1}>
        <summary>Plan</summary>
        <ol className="op-plan">{task.plan.map((p) => <li key={p}>{p}</li>)}</ol>
      </details>
      <ol className="op-steps">
        {task.steps.map((s, i) => {
          if (i > idx) return null
          const cls = i < idx || phase === 'done' ? 'is-done' : phase === 'awaiting' ? 'is-wait' : 'is-now'
          return <li key={i} className={cls}><span aria-hidden="true">{cls === 'is-done' ? '✓' : cls === 'is-wait' ? '‖' : '›'}</span>{s.say}{s.value && <code>{s.value}</code>}</li>
        })}
      </ol>
    </section>
  )
}

export function ApprovalCard({ app, onDecide, onRerequest }) {
  const { approval, form } = app
  const live = paymentDigest(form)
  const stale = approval.decision === 'pending' && approval.digest !== live
  return (
    <section className={`op-approval is-${approval.decision}`} aria-labelledby="op-ap-h">
      <div className="op-row"><h2 className="op-h" id="op-ap-h">Approval gate</h2><span className="op-digest">digest {approval.digest}</span></div>
      <dl className="op-kv">
        <dt>Action</dt><dd>Submit payment</dd>
        <dt>Vendor</dt><dd>{form.vendor}</dd>
        <dt>Invoice</dt><dd>{form.invoiceNo}</dd>
        <dt>Amount</dt><dd>INR {form.amount}</dd>
        <dt>To account</dt><dd>{form.account}</dd>
      </dl>
      {stale && (
        <p className="op-stale" role="status">
          These values changed after approval was requested (now digest {live}). Approving the old request will be refused.{' '}
          <button type="button" className="btn btn-sm" onClick={onRerequest}>Re-request approval</button>
        </p>
      )}
      {approval.decision === 'pending' ? (
        <div className="op-row" style={{ justifyContent: 'flex-start' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onDecide('approved')}>Approve</button>
          <button type="button" className="btn btn-sm op-reject" onClick={() => onDecide('rejected')}>Reject</button>
        </div>
      ) : (
        <strong role="status">{approval.decision === 'approved' ? 'Approved: the agent may submit these exact values.' : 'Rejected: no payment will be made.'}</strong>
      )}
    </section>
  )
}

export function VerifierPanel({ result, phase }) {
  return (
    <section className="op-panel" aria-labelledby="op-v-h">
      <div className="op-row"><h2 className="op-h" id="op-v-h">Independent verifier</h2><span className="op-tag">live, no LLM</span></div>
      {!result ? (
        <p className="op-muted">{phase === 'awaiting' ? 'Waiting for your decision.' : 'Runs on the final state once the agent reports done.'}</p>
      ) : (
        <>
          <div className={`op-verdict ${result.pass ? 'is-pass' : 'is-fail'}`}>
            <strong>{result.pass ? 'Verified' : 'Verification failed'}</strong>
            <span>{result.checks.filter((c) => c.ok).length} of {result.checks.length} checks passed (computed live)</span>
          </div>
          <ul className="op-checks">
            {result.checks.map((c, i) => (
              <li key={c.id} style={{ animationDelay: `${i * 80}ms` }} className={c.ok ? 'ok' : 'bad'}>
                <span aria-hidden="true">{c.ok ? '✓' : '×'}</span>
                <span>{c.name}<small>found: {c.got}</small></span>
                <span className="sr-only">{c.ok ? 'passed' : 'failed'}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

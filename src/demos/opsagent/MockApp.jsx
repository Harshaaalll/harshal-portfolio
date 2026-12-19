// The fictional "Ledgerly" back-office app, drawn inside a mock browser window.
const TABS = [
  { id: 'mail', label: 'Mailbox', path: 'mail/inbox' },
  { id: 'bill', label: 'Bills', path: 'bills/new' },
  { id: 'pay', label: 'Payments', path: 'payments' },
]
const LABELS = { vendor: 'Vendor', invoiceNo: 'Invoice no.', date: 'Invoice date', amount: 'Amount (INR)', account: 'Pay to account' }

export default function MockApp({ task, app, dispatch, reg, active, children }) {
  const set = (field) => (e) => dispatch({ type: 'set', field, value: e.target.value, by: 'visitor' })
  const field = (f) => (
    <label key={f} className={`op-field ${active === f ? 'is-target' : ''}`}>
      <span>{LABELS[f]}</span>
      <input ref={reg(f)} value={app.form[f]} onChange={set(f)} autoComplete="off" />
    </label>
  )
  const tab = TABS.find((t) => t.id === app.view)
  return (
    <div className="op-browser">
      <div className="op-chrome" aria-hidden="true">
        <span className="op-lights"><i /><i /><i /></span>
        <span className="op-url">https://ledgerly.example/{tab.path}</span>
      </div>
      <div className="op-app">
        <nav className="op-tabs" aria-label="Ledgerly sections">
          {TABS.map((t) => (
            <button key={t.id} ref={reg(`tab-${t.id}`)} type="button" aria-pressed={app.view === t.id}
              className={active === `tab-${t.id}` ? 'is-target' : ''} onClick={() => dispatch({ type: 'view', view: t.id, by: 'visitor' })}>
              {t.label}
            </button>
          ))}
        </nav>
        <div className="op-view" key={app.view}>
          {app.view === 'mail' && (
            <div className="op-mail">
              <div className="op-mail-head"><strong>{task.email.subject}</strong><span>From {task.email.from}</span></div>
              <p>{task.email.body}</p>
              <div ref={reg('doc')} className={`op-invoice ${active === 'doc' ? 'is-target' : ''}`}>
                <div className="op-row"><strong>{task.doc.vendor}</strong><span>TAX INVOICE</span></div>
                <div className="op-row op-small"><span>Invoice {task.doc.invoiceNo}</span><span>Date {task.doc.date}</span></div>
                <table>
                  <tbody>
                    {task.doc.lines.map(([d, a]) => <tr key={d}><td>{d}</td><td>{a}</td></tr>)}
                    <tr className="op-total"><td>Total due</td><td>{Number(task.doc.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {app.view === 'bill' && (
            <div className="op-form">
              <h4>New bill</h4>
              <div className="op-fields">{['vendor', 'invoiceNo', 'date', 'amount'].map(field)}</div>
              <button ref={reg('btn-save')} type="button" className={`btn btn-sm ${active === 'btn-save' ? 'is-target' : ''}`}
                disabled={app.saved} onClick={() => dispatch({ type: 'save', by: 'visitor' })}>{app.saved ? 'Saved' : 'Save bill'}</button>
              <table className="op-bills">
                <thead><tr><th>Invoice</th><th>Vendor</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>{app.bills.map((b, i) => (
                  <tr key={i} className={b.draft ? 'is-new' : ''}><td>{b.invoiceNo}</td><td>{b.vendor}</td><td>{b.amount}</td><td>{b.status}</td></tr>
                ))}</tbody>
              </table>
            </div>
          )}
          {app.view === 'pay' && (
            <div className="op-form">
              <h4>Pay a bill</h4>
              <p className="op-small">Bill {app.form.invoiceNo || '(none)'} · {app.form.vendor || '(no vendor)'} · INR {app.form.amount || '0.00'}</p>
              <div className="op-fields">{field('account')}</div>
              <button ref={reg('btn-submit')} type="button" className={`btn btn-primary btn-sm ${active === 'btn-submit' ? 'is-target' : ''}`}
                disabled={!!app.payment} onClick={() => dispatch({ type: 'submit', by: 'visitor' })}>
                {app.payment ? 'Payment submitted' : 'Submit payment'}
              </button>
            </div>
          )}
        </div>
        {children}
      </div>
    </div>
  )
}

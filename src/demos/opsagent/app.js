// State of the mock ERP, changed only through this reducer (by the replayed agent or by the visitor).
import { SEED_BILLS } from './tasks.js'

export const FIELDS = ['vendor', 'invoiceNo', 'date', 'amount', 'account']

export function initialApp() {
  return {
    view: 'mail',
    form: { vendor: '', invoiceNo: '', date: '', amount: '', account: '' },
    saved: false,
    bills: SEED_BILLS.map((b) => ({ ...b })),
    approval: null, // null | { digest, decision: 'pending' | 'approved' | 'rejected' }
    payment: null, // null | { vendor, invoiceNo, amount, account }
    log: [],
  }
}

/** FNV-1a over the values that a payment would execute with. */
export function paymentDigest(form) {
  const s = JSON.stringify([form.vendor, form.invoiceNo, form.amount, form.account])
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0
  return h.toString(16).padStart(8, '0')
}

const note = (s, by, msg) => [...s.log, { by, msg }]

export function appReducer(s, a) {
  const by = a.by || 'agent'
  switch (a.type) {
    case 'reset':
      return initialApp()
    case 'view':
      return { ...s, view: a.view }
    case 'set': {
      if (!FIELDS.includes(a.field)) return s
      const form = { ...s.form, [a.field]: a.value }
      // A saved bill is the live record: editing a field edits the record.
      const bills = s.saved ? s.bills.map((b) => (b.draft ? { ...b, ...pickBill(form) } : b)) : s.bills
      return { ...s, form, bills, log: by === 'visitor' ? note(s, by, `Edited ${a.field} to "${a.value}"`) : s.log }
    }
    case 'save': {
      if (s.saved) return s
      return { ...s, saved: true, bills: [...s.bills, { ...pickBill(s.form), status: 'Unpaid', draft: true }], log: note(s, by, `Saved bill ${s.form.invoiceNo}`) }
    }
    case 'request-approval':
      return { ...s, approval: { digest: paymentDigest(s.form), decision: 'pending' }, log: note(s, by, `Approval requested (digest ${paymentDigest(s.form)})`) }
    case 'decide': {
      if (!s.approval || s.approval.decision !== 'pending') return s
      if (a.decision === 'approved' && a.digest !== paymentDigest(s.form)) {
        return { ...s, log: note(s, 'gate', 'Approval refused: values changed since review') }
      }
      return { ...s, approval: { ...s.approval, decision: a.decision }, log: note(s, 'reviewer', a.decision === 'approved' ? 'Approved' : 'Rejected') }
    }
    case 'submit': {
      // Policy in code: a payment only executes with an approval whose digest matches the live values.
      const ok = s.approval?.decision === 'approved' && s.approval.digest === paymentDigest(s.form)
      if (!ok) return { ...s, log: note(s, 'gate', 'Submit payment blocked: no matching approval') }
      return {
        ...s,
        payment: { ...pickBill(s.form), account: s.form.account },
        bills: s.bills.map((b) => (b.draft ? { ...b, status: 'Paid' } : b)),
        log: note(s, by, `Payment submitted to ${s.form.account}`),
      }
    }
    default:
      return s
  }
}

function pickBill(f) {
  return { vendor: f.vendor, invoiceNo: f.invoiceNo, date: f.date, amount: f.amount }
}

// Turn raw OCR text into a structured bill. Rule-based: it stands in for the original's LLM extraction step.

export function parseAmount(raw) {
  let s = String(raw).replace(/[^\d.,]/g, '')
  if (!s) return NaN
  // Keep the last separator followed by exactly two digits as the decimal point; drop the rest.
  const m = s.match(/^(.*)[.,](\d{2})$/)
  if (m) s = m[1].replace(/[.,]/g, '') + '.' + m[2]
  else s = s.replace(/[.,]/g, '')
  return Number(s)
}

const AMOUNT_AT_END = /(\d[\d,.]*\d)\s*[|]?\s*$/
const SKIP = /(bill\s*no|date|patient|amount\s*\(|item|fictional|address|plot|road|street|lane|avenue)/i

/** Lines of a bill as plain text, the same lines drawn on the canvas. */
export function billToLines(bill) {
  const fmt = (n) => Number(n).toFixed(2)
  return [
    bill.hospital,
    bill.address,
    `Bill No: ${bill.billNo}    Date: ${bill.date}`,
    `Patient: ${bill.patient}`,
    'Item    Qty    Amount (INR)',
    ...bill.items.map((it) => ({ name: it.name, qty: String(it.qty), amount: fmt(it.amount) })),
    { name: 'Total', qty: '', amount: fmt(bill.total) },
    'Fictional sample bill for demonstration',
  ]
}

export function billToText(bill) {
  return billToLines(bill)
    .map((l) => (typeof l === 'string' ? l : `${l.name}  ${l.qty}  ${l.amount}`.replace(/\s{3,}/g, '  ')))
    .join('\n')
}

export function parseBill(text) {
  const lines = String(text).split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const out = { hospital: lines[0] || '', billNo: '', date: '', patient: '', items: [], total: NaN, unparsed: [] }
  for (const line of lines.slice(1)) {
    const bn = line.match(/bill\s*no\.?\s*[:;\-]?\s*([A-Z0-9][A-Z0-9\-]+)/i)
    if (bn) out.billNo = bn[1]
    const dt = line.match(/(\d{1,2}[/\-.]\d{1,2}[/\-.]\d{2,4})/)
    if (dt && /date/i.test(line)) out.date = dt[1].replace(/[-.]/g, '/')
    const pt = line.match(/patient\s*(?:name)?\s*[:;\-]?\s*(.+)$/i)
    if (pt) out.patient = pt[1].trim()
    if (bn || pt || (dt && /date/i.test(line))) continue

    const am = line.match(AMOUNT_AT_END)
    if (/total/i.test(line) && am) {
      out.total = parseAmount(am[1])
      continue
    }
    if (!am || SKIP.test(line)) {
      out.unparsed.push(line)
      continue
    }
    const amount = parseAmount(am[1])
    let rest = line.slice(0, am.index).replace(/[|.:_\-]+\s*$/, '').trim()
    let qty = 1
    const q = rest.match(/\s(\d{1,2})$/)
    if (q) {
      qty = Number(q[1])
      rest = rest.slice(0, q.index).trim()
    }
    const name = rest.replace(/[|_]+/g, ' ').replace(/(\s*[.:\-]){2,}\s*$/, '').replace(/\s+/g, ' ').trim()
    if (!name || Number.isNaN(amount)) out.unparsed.push(line)
    else out.items.push({ name, qty: qty || 1, amount })
  }
  return out
}

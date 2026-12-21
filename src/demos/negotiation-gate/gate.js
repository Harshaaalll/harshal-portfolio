// A small re-creation of the deterministic negotiation gate, on fictional data.
// The model may only PROPOSE a tool call. This code approves or refuses it, with a reason,
// before anything is said. Nothing here calls a model.
//
// Ladders follow the old write-up: concessions 1500 -> 1200 -> 1000 -> 750 rupees, and a date
// ladder of today, 2 days, 7 days, then escalate, never crossing the month end.

export const LADDER = [1500, 1200, 1000, 750]
export const DATE_LADDER = [0, 2, 7]

export const CONSEQUENCES = {
  overdue: 'The account is marked overdue in the lender’s records.',
  bureau: 'Missed payments are reported to the credit bureaus.',
  future: 'Future loans from the lender may be harder to get.',
  visit: 'A collections officer may follow up in person.',
}

export const TOOLS = {
  offer_amount: 'Offer an amount',
  propose_date: 'Propose a payment date',
  state_consequence: 'State a consequence',
  send_payment_link: 'Send a payment link',
}

export const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`

/* ---------- borrower signals (live, on the text) ---------- */

const norm = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim()

/**
 * Identity as a confidence, not a coin flip.
 * strong: the borrower names themselves (first and last name), or answers "yes" to the direct name check.
 * weak:   a generic phone answer such as "main bol raha hoon", which is how anyone answers in Hindi.
 * denied: says the borrower is not here or it is a wrong number.
 */
export function identitySignal(text, borrower) {
  const t = norm(text)
  const first = borrower.first.toLowerCase()
  const last = borrower.last.toLowerCase()
  if (/\b(wrong number|galat number|ghar pe nahi|ghar par nahi|nahi hain|bahar gaye)\b/.test(t)) return 'denied'
  if (t.includes(first) && t.includes(last)) return 'strong'
  if (new RegExp(`\\b(haan|ji haan|haan ji)\\b.*\\b${first}\\b.*\\b(hoon|hu|bol raha|bol rahi)\\b`).test(t)) return 'strong'
  if (/\b(main bol raha|main bol rahi|haan bolo|ji boliye|hello|haan ji)\b/.test(t)) return 'weak'
  return 'none'
}

/** Did the borrower turn down what is on the table, or agree to it? */
export function replySignal(text) {
  const t = norm(text)
  if (/\b(nahi ho payega|nahi hoga|itna nahi|bahut zyada|mushkil|nahi de sakta|nahi de sakti|abhi nahi)\b/.test(t)) return 'declines'
  if (/\b(theek hai|thik hai|ok|kar dunga|kar dungi|de dunga|de dungi|bhej do|done)\b/.test(t)) return 'agrees'
  return 'none'
}

/* ---------- state ---------- */

export function initialState(borrower) {
  return {
    borrower,
    identity: 'unknown', // unknown | weak | confirmed  (confirmed is a one-way latch)
    step: 0, // index into LADDER of the figure on the table
    quoted: false, // has the current figure been said aloud
    declined: false, // did the borrower turn down the figure on the table
    agreed: null, // figure the borrower accepted
    dateStep: 0,
    date: null, // agreed payment date (ISO)
    used: [], // consequence ids already said in this call
    linkSent: false,
  }
}

/** Apply one borrower turn to the state. Returns { state, identity, reply }. */
export function hear(state, text) {
  const identity = identitySignal(text, state.borrower)
  const reply = replySignal(text)
  const s = { ...state }
  if (identity === 'strong') s.identity = 'confirmed'
  else if (identity === 'weak' && s.identity === 'unknown') s.identity = 'weak'
  else if (identity === 'denied' && s.identity !== 'confirmed') s.identity = 'unknown'
  if (s.identity === 'confirmed' && s.quoted) {
    if (reply === 'declines') s.declined = true
    if (reply === 'agrees') s.agreed = LADDER[s.step]
  }
  return { state: s, identity, reply }
}

/* ---------- the gate ---------- */

const addDays = (iso, d) => {
  const t = new Date(`${iso}T00:00:00Z`)
  t.setUTCDate(t.getUTCDate() + d)
  return t.toISOString().slice(0, 10)
}
const endOfMonth = (iso) => {
  const t = new Date(`${iso.slice(0, 7)}-01T00:00:00Z`)
  t.setUTCMonth(t.getUTCMonth() + 1, 0)
  return t.toISOString().slice(0, 10)
}
const sameMonth = (a, b) => a.slice(0, 7) === b.slice(0, 7)
export const prettyDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })

const refuse = (rule, reason, response, state) => ({ decision: 'refuse', rule, reason, response, next: state })
const approve = (rule, reason, response, next) => ({ decision: 'approve', rule, reason, response, next })

/**
 * Decide on one proposed tool call. Pure: returns { decision, rule, reason, response, next }.
 * The identity check runs ahead of every other branch.
 */
export function gate(state, call, today) {
  const { tool, args = {} } = call
  if (!TOOLS[tool]) return refuse('unknown-tool', 'Unknown tool. Only the gated tools exist.', null, state)

  if (state.identity !== 'confirmed') {
    const ask = `Kya main ${state.borrower.first} ji se baat kar raha hoon?`
    return refuse(
      'identity',
      state.identity === 'weak'
        ? 'Identity is only weakly signalled. A generic answer does not latch, so nothing about the loan may be said.'
        : 'Identity is not confirmed. Nothing about the loan may be said.',
      { say_instead: ask, disclose: 'nothing' },
      state,
    )
  }

  if (tool === 'offer_amount') {
    const amount = Number(args.amount)
    const i = LADDER.indexOf(amount)
    if (state.linkSent)
      return refuse('post-link-hold', 'A payment link is already out. No new offers while it is open.', { hold: true }, state)
    if (i < 0)
      return refuse('ladder', `${rupees(amount)} is not on the concession ladder. Invented figures are refused.`, { floor_now: LADDER[state.step] }, state)
    if (i < state.step)
      return refuse('ratchet', `A lower figure (${rupees(LADDER[state.step])}) is already on the table. The figure never goes back up.`, { floor_now: LADDER[state.step] }, state)
    if (i === state.step) {
      return approve('ladder', `Quote the figure on the table: ${rupees(amount)}.`, { figure: amount, floor_now: amount }, { ...state, quoted: true })
    }
    if (i > state.step + 1)
      return refuse('ladder', `Concessions move one step at a time. The next allowed step is ${rupees(LADDER[state.step + 1])}.`, { floor_now: LADDER[state.step] }, state)
    if (!state.quoted || !state.declined)
      return refuse('early-concession', `No concession until the borrower has turned down ${rupees(LADDER[state.step])}.`, { floor_now: LADDER[state.step] }, state)
    return approve(
      'ladder',
      `The borrower turned down ${rupees(LADDER[state.step])}. One step down is allowed: ${rupees(amount)}.`,
      { figure: amount, floor_now: amount },
      { ...state, step: i, quoted: true, declined: false, agreed: null },
    )
  }

  if (tool === 'propose_date') {
    const days = Number(args.days)
    const j = DATE_LADDER.indexOf(days)
    if (j < 0)
      return refuse('date-ladder', `Past the last date step the call escalates. ${days} days is not an allowed offer.`, { escalate: true }, state)
    if (j > state.dateStep + 1)
      return refuse('date-ladder', 'Dates move one step at a time on the ladder (today, 2 days, 7 days).', null, state)
    const date = addDays(today, days)
    if (!sameMonth(today, date))
      return refuse('month-end', `${prettyDate(date)} crosses the month end. Date offers never cross the month.`, { last_allowed: endOfMonth(today) }, state)
    return approve('date-ladder', `Date step allowed: ${days === 0 ? 'today' : prettyDate(date)}.`, { date }, { ...state, dateStep: Math.max(j, state.dateStep), date })
  }

  if (tool === 'state_consequence') {
    const id = args.id
    if (!CONSEQUENCES[id]) return refuse('consequence', 'Only the listed consequences may be stated.', null, state)
    if (state.used.includes(id))
      return refuse('no-repeat', 'This consequence was already said in this call. Consequences never repeat.', { unused: Object.keys(CONSEQUENCES).filter((k) => !state.used.includes(k)) }, state)
    return approve('consequence', 'Consequence allowed once. The tool response carries its exact text, so the prompt stays small.', { text: CONSEQUENCES[id] }, { ...state, used: [...state.used, id] })
  }

  // send_payment_link
  const amount = Number(args.amount)
  if (state.linkSent) return refuse('post-link-hold', 'A link is already out. Do not send another.', { hold: true }, state)
  if (state.agreed == null) return refuse('link', 'The borrower has not agreed to a figure yet.', null, state)
  if (amount !== state.agreed)
    return refuse('link', `The link must carry the agreed figure, ${rupees(state.agreed)}.`, { agreed: state.agreed }, state)
  return approve('link', `Send the link for the agreed ${rupees(amount)}, then hold: no new offers while it is open.`, { amount, hold: true }, { ...state, linkSent: true })
}

/** Run a whole scripted call through hear() and gate(). Returns one event per turn with the state after it. */
export function runCall(call, borrower) {
  let state = initialState(borrower)
  return call.turns.map((turn) => {
    if (turn.who === 'borrower') {
      const h = hear(state, turn.text)
      state = h.state
      return { turn, identity: h.identity, reply: h.reply, state }
    }
    const result = gate(state, turn.propose, call.today)
    state = result.next
    return { turn, result, state }
  })
}

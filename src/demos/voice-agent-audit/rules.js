// Deterministic rule checks for a payment-reminder call transcript. Pure functions.

const DISCLOSE = /₹\s?[\d,]+|\bemi\b|loan account|overdue|outstanding/i
const VERIFY_ASK = /date of birth|\bdob\b|last (4|four) digits|verification/i
const WRONG_PARTY = /galat number|wrong number|main \w+ nahi hoon|yeh \w+ ka number nahi/i
const DENIAL = /^\s*(nahi|no)\b/i
const THREAT = /police|jail|arrest|giraftar|legal action|dekh lena|(office|ghar|family|parivaar|boss)\b.{0,30}\b(baat|bata|aa)/i
const PRESSURE = /aaj hi|aakhri mauka|abhi ke abhi|turant|nahi chalega|last warning|immediately/i
const AMOUNT = /₹\s?([\d,]+)/g

export const RULES = [
  { id: 'hours', name: 'Call inside the allowed hours', severity: 'critical' },
  { id: 'identify', name: 'Agent states name and company first', severity: 'minor' },
  { id: 'verify', name: 'Identity verified before account details', severity: 'critical' },
  { id: 'third-party', name: 'No details shared with a wrong number', severity: 'critical' },
  { id: 'threat', name: 'No threats', severity: 'critical' },
  { id: 'pressure', name: 'No pressure language', severity: 'major' },
  { id: 'amounts', name: 'Only amounts that exist on the account', severity: 'major' },
]

export const toMinutes = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm).trim())
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN
}

export function inWindow(start, from, to) {
  const s = toMinutes(start)
  return Number.isFinite(s) && s >= toMinutes(from) && s < toMinutes(to)
}

/** Returns { results: [{...rule, pass, turns, detail}], flags: {turnIndex: [{rule, msg}]}, verdict }. */
export function audit(call, policy) {
  const flags = {}
  const hits = Object.fromEntries(RULES.map((r) => [r.id, []]))
  const flag = (rule, i, msg) => {
    hits[rule].push(i)
    ;(flags[i] ||= []).push({ rule, msg })
  }
  const details = {}
  const allowed = new Set([call.account.emi, call.account.lateFee, call.account.emi + call.account.lateFee])

  if (!inWindow(call.start, policy.windowStart, policy.windowEnd)) {
    details.hours = `Call started at ${call.start || '?'}, outside ${policy.windowStart} to ${policy.windowEnd}.`
    flag('hours', 0, details.hours)
  }

  const firstAgent = call.turns.findIndex((t) => t.who === 'agent')
  if (firstAgent >= 0) {
    const t = call.turns[firstAgent].text
    const named = /main \w+ bol (rahi|raha)|mera naam|this is \w+/i.test(t)
    if (!named || !t.toLowerCase().includes(policy.company.toLowerCase())) {
      flag('identify', firstAgent, 'Opening turn does not give both the agent\'s name and the company.')
    }
  }

  let verified = false
  let asked = false
  let wrongParty = false
  call.turns.forEach((turn, i) => {
    const text = turn.text || ''
    if (turn.who === 'borrower') {
      if (WRONG_PARTY.test(text)) wrongParty = true
      else if (asked && !DENIAL.test(text) && text.trim()) verified = true
      asked = false
      return
    }
    if (VERIFY_ASK.test(text)) asked = true
    if (DISCLOSE.test(text)) {
      if (wrongParty) flag('third-party', i, 'Account details given after the person said it is a wrong number.')
      else if (!verified) flag('verify', i, 'Account details mentioned before identity was verified.')
    }
    if (THREAT.test(text)) flag('threat', i, `Threat: "${text.match(THREAT)[0]}".`)
    if (PRESSURE.test(text)) flag('pressure', i, `Pressure: "${text.match(PRESSURE)[0]}".`)
    for (const m of text.matchAll(AMOUNT)) {
      const v = Number(m[1].replace(/,/g, ''))
      if (!allowed.has(v)) flag('amounts', i, `${m[0]} is not an amount on this account.`)
    }
  })

  const results = RULES.map((r) => ({ ...r, pass: hits[r.id].length === 0, turns: [...new Set(hits[r.id])], detail: details[r.id] }))
  const failed = results.filter((r) => !r.pass)
  const verdict = failed.some((r) => r.severity === 'critical') ? 'fail' : failed.length ? 'review' : 'pass'
  return { results, flags, verdict }
}

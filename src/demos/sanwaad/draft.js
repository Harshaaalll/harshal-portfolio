// Template reply for visitor-written complaints, filled from triage and the top policy.
// Stands in for the original's Gemini Ghostwriter; samples use prepared drafts instead.

const OPENERS = {
  fraud: 'we have blocked your card as a precaution, and we will never ask for your OTP or PIN.',
  failed: 'we are sorry about the debit problem and are checking it against our records.',
  fee: 'we are looking at the charge you have disputed.',
  loan: 'we have passed your request to our loans desk.',
  service: 'we are sorry for the experience you had, and we have escalated it to the branch manager.',
  general: 'thank you for telling us about this.',
  public: 'we are sorry to hear this.',
}

export function templateDraft(name, t, topPolicy, action) {
  const who = (name || '').trim().replace(/^@/, '').split(/[\s(]/)[0] || 'there'
  const parts = [`Hi ${who}, ${OPENERS[t.category.id] || OPENERS.general}`]
  if (action) parts.push('A proposed correction is with a reviewer, and we will confirm privately once it is decided.')
  if (t.author !== 'customer') parts.push('If you bank with us, please send us a private message so we can look into it.')
  else parts.push('We will follow up in a private message, and you can contact our nodal officer if you are not satisfied.')
  if (topPolicy) parts.push(`(Grounded in ${topPolicy.id}: ${topPolicy.title}.)`)
  return parts.join(' ')
}

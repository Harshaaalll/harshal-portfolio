// Human-approval gate as a pure reducer. A money action is held until a person approves it.
// The approval is bound to a digest of the exact arguments; if they change, the approval is void.

/** FNV-1a 32-bit hash of the action arguments, as hex. Deterministic and fast; not cryptographic. */
export function digest(action) {
  const s = JSON.stringify([action.type, action.txn, action.account, action.amount])
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

export const initialGate = { status: 'idle', action: null, digest: null, valid: false, log: [] }

const entry = (state, at, msg) => [...state.log, { at, msg }]

/**
 * Events:
 *  { type: 'REQUEST', action, valid, at }       hold an action for approval (or skip when action is null)
 *  { type: 'EDIT', amount, valid, at }          reviewer edits the amount: digest changes, approval resets
 *  { type: 'APPROVE', digest, at }              approve the arguments with this digest
 *  { type: 'REJECT', at }                       reject; no money moves
 *  { type: 'RESET' }
 * Statuses: idle | no_action | awaiting | executed | rejected | blocked
 */
export function gateReducer(state, ev) {
  switch (ev.type) {
    case 'RESET':
      return initialGate
    case 'REQUEST':
      if (!ev.action) return { ...initialGate, status: 'no_action', log: entry(initialGate, ev.at, 'No money action proposed. Case can close with the reply only.') }
      return {
        status: 'awaiting', action: ev.action, digest: digest(ev.action), valid: ev.valid,
        log: entry(initialGate, ev.at, `Held for approval: ${ev.action.type} of ${ev.action.amount} on ${ev.action.txn || 'unknown txn'} (digest ${digest(ev.action)}).`),
      }
    case 'EDIT': {
      if (state.status !== 'awaiting') return state
      const action = { ...state.action, amount: ev.amount }
      return { ...state, action, digest: digest(action), valid: ev.valid, log: entry(state, ev.at, `Amount edited to ${ev.amount}. New digest ${digest(action)}; earlier approvals no longer match.`) }
    }
    case 'APPROVE': {
      if (state.status !== 'awaiting') return state
      if (ev.digest !== digest(state.action)) {
        return { ...state, log: entry(state, ev.at, `Approval refused: digest ${ev.digest} does not match the current arguments (${digest(state.action)}).`) }
      }
      if (!state.valid) {
        return { ...state, status: 'blocked', log: entry(state, ev.at, 'Approved, but the executor re-ran validation and it failed. Nothing executed.') }
      }
      return { ...state, status: 'executed', log: entry(state, ev.at, `Approved by reviewer. Executor re-checked digest ${state.digest} and executed the ${state.action.type}.`) }
    }
    case 'REJECT':
      if (state.status !== 'awaiting') return state
      return { ...state, status: 'rejected', log: entry(state, ev.at, 'Rejected by reviewer. No money moved; the reply is sent without an action.') }
    default:
      return state
  }
}

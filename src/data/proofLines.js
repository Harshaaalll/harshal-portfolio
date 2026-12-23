// One call line per flagship demo, shown under its Start here card. Each is copied from the demo's own
// output on its opening sample, in the format its CallRow shows. proofLines.test.js recomputes every
// line from the demo's logic, so a line that drifts from its demo fails the tests.
// Kept as plain strings so the home page never imports demo code.
export const proofLines = {
  'negotiation-gate': 'offer_amount(amount: 1200) → Refused: early-concession',
  sanwaad: 'approve(refund, 2400) → waiting for you: approve or edit',
  'voice-agent-audit': 'check_rule(threat) → Fail: critical',
  regrag: 'gate(best=2.07, threshold=4.00) → Abstained: 2.07 < 4.00',
}

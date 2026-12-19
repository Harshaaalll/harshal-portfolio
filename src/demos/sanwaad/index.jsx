import Demo from './Demo.jsx'

const meta = {
  slug: 'sanwaad',
  steps: [
    { title: 'File complaint', body: 'Pick a sample complaint or write your own to a fictional bank.' },
    { title: 'Triage', body: 'Rules classify the author, category and urgency, and BM25 retrieves the matching policy.' },
    { title: 'Review draft', body: 'Read the reply drafted from that policy, and the money action the system proposes, if any.' },
    { title: 'Approve action', body: 'Approve or reject the held refund. Edit the amount first to see a stale approval refused.' },
  ],
}

const design = {
  headline: 'Multi-agent case pipeline with a human approval gate',
  intro:
    'A public complaint enters a LangGraph case pipeline. Agents classify the author, rank the case and retrieve policy through local hybrid RAG; a Ghostwriter drafts a reply that is checked against that policy. Any money action is only suggested by the model, validated by code against the ledger, and paused for a person to approve the exact amount before it executes.',
  swimlanes: {
    lanes: ['Listen and triage', 'Ground and draft', 'Decide', 'Act'],
    nodes: [
      { id: 'listener', lane: 'Listen and triage', title: 'Listener', sub: 'finds untagged complaints' },
      { id: 'triage', lane: 'Listen and triage', title: 'Triage', sub: 'customer, audience, troll or bot' },
      { id: 'pattern', lane: 'Listen and triage', title: 'Pattern · Judge · Prioritise', sub: 'declared state and tool contracts' },
      { id: 'retrieve', lane: 'Ground and draft', title: 'Hybrid retrieval', sub: 'BM25 + ONNX embeddings, RRF' },
      { id: 'ghost', lane: 'Ground and draft', title: 'Ghostwriter', sub: 'reply grounded in written policy' },
      { id: 'ground', lane: 'Ground and draft', title: 'Ground check', sub: 'bounded rewrite loop' },
      { id: 'plan', lane: 'Decide', title: 'Plan · Lookup', sub: 'model suggests, code checks ledger' },
      { id: 'gate', lane: 'Decide', title: 'Human review gate', sub: 'approval bound to argument digest' },
      { id: 'act', lane: 'Act', title: 'Publish · Act · Close', sub: 'executor re-checks; posting off by default' },
      { id: 'audit', lane: 'Act', title: 'Audit record', sub: 'redacted' },
    ],
    edges: [
      { from: 'listener', to: 'triage' }, { from: 'triage', to: 'pattern' }, { from: 'pattern', to: 'retrieve' },
      { from: 'retrieve', to: 'ghost' }, { from: 'ghost', to: 'ground' }, { from: 'ground', to: 'ghost', label: 'rewrite' },
      { from: 'ground', to: 'plan' }, { from: 'plan', to: 'gate', label: 'validated fix' },
      { from: 'gate', to: 'act', label: 'approved' }, { from: 'act', to: 'audit' },
    ],
  },
  sequence: [
    { from: 'Listener', to: 'Triage', label: 'complaint' },
    { from: 'Triage', to: 'Retriever', label: 'author type, category, priority' },
    { from: 'Retriever', to: 'Ghostwriter', label: 'policy passages' },
    { from: 'Ghostwriter', to: 'Ground check', label: 'draft reply' },
    { from: 'Ground check', to: 'Planner', label: 'grounded reply' },
    { from: 'Planner', to: 'Ledger', label: 'look up transaction' },
    { from: 'Planner', to: 'Reviewer', label: 'interrupt: exact amount + digest' },
    { from: 'Reviewer', to: 'Executor', label: 'approve digest' },
    { from: 'Executor', to: 'Ledger', label: 're-check, then execute' },
  ],
  dataModel: [
    { entity: 'Case', fields: ['complaint text', 'author type', 'category', 'priority score', 'status'] },
    { entity: 'PolicyChunk', fields: ['text', 'language (Hindi, English, Hinglish)', 'embedding', 'source'] },
    { entity: 'ProposedAction', fields: ['type', 'transaction', 'account', 'amount', 'validation results'] },
    { entity: 'Approval', fields: ['reviewer', 'argument digest', 'decision', 'time'] },
    { entity: 'AuditRecord', fields: ['case', 'node', 'event', 'redacted payload'] },
  ],
  decisions: [
    { title: 'Model suggests, code decides', body: 'Named validation checks run on every proposed fix before it reaches a reviewer, and no model moves money on its own.' },
    { title: 'Approval bound to a digest', body: 'A reviewer approves the exact arguments. If anything changes, the approval no longer matches, and the executor re-checks before running.' },
    { title: 'Hybrid over dense-only retrieval', body: 'BM25 plus multilingual embeddings fused by reciprocal rank fusion handled Hindi, English and Hinglish policy text better than dense search alone.' },
    { title: 'Earned autonomy', body: 'A reply type posts without review only after reviewers have agreed with it repeatedly; policy thresholds are editable only within hard bounds, with a revertible log.' },
  ],
  demoDiffers:
    'In the browser, triage is keyword rules instead of LangGraph agents with Gemini, retrieval is BM25 only over a small fictional policy set, and sample replies are prepared drafts. The approval gate, argument digest, ledger validation and audit log are live code running on a mock ledger.',
}

export default { meta, Demo, design }

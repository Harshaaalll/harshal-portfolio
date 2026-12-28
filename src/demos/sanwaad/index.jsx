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
    'Multi-agent complaint resolution with human-approved actions and trace-level evals, built with LangGraph, Gemini and hybrid RAG.',
  tldr: {
    problem:
      'Public complaints about a company often never reach support. Someone has to find them, work out whether the author is a real customer, a troll or a bot, reply in line with written policy, and fix the problem, **without a model ever moving money on its own.**',
    approach:
      'A **LangGraph case pipeline** with Listener, Pattern, Judge and Ghostwriter agents, each with a declared contract. Replies are grounded in policy through **local hybrid RAG**. Refunds are only suggested by the model; code checks them against the ledger and a person approves the exact amount.',
    impact:
      'In **1,440 of 1,440** made-up cases, money moved only after a person approved. On 1,080 unseen made-up complaints, finding the right policy rose from 45% to **92%**. **15/15** offline trajectory scenarios passed with **0 safety violations**. No live AI model was used, so this measures the system around the model.',
  },
  flow: {
    title: 'Complaint → triage → grounded reply → validated fix → human approval',
    caption:
      'A complaint enters on the left. Agents classify the author, rank the case and retrieve policy; a reply is drafted and checked against that policy. Any money action is validated by code and paused for a person to approve the exact amount before it executes.',
    stages: [
      {
        steps: [
          { id: 'complaint', title: 'Public complaint', lines: ['Reviews and posts that are not tagged at the company'] },
          { id: 'listener', title: 'Listener, Triage', core: true, lines: ['Finds the complaint', 'Topic, severity, language'] },
          { id: 'pattern', title: 'Pattern, Judge', core: true, lines: ['Part of an outage?', 'Author: customer, audience, troll or bot'] },
          { id: 'prioritise', title: 'Prioritise', core: true, lines: ['Priority score and author score, explained in the console'] },
        ],
      },
      {
        steps: [
          { id: 'retrieve', title: 'Retrieve', core: true, lines: ['Local hybrid RAG', 'BM25 + ONNX embeddings merged by RRF'], note: 'Hindi, English, Hinglish' },
          { id: 'ghostwriter', title: 'Ghostwriter', core: true, lines: ['Reply grounded in written policy', 'Ground check verifies'], note: 'bounded rewrite loop' },
          { id: 'plan', title: 'Plan, Lookup', core: true, lines: ['Model only suggests a fix; code checks it against the ledger'], note: '9 validation checks' },
          { id: 'gate', title: 'Human review gate', core: true, lines: ['A person approves the exact amount, bound to a digest of the arguments'], note: 'executor re-checks' },
          { id: 'close', title: 'Publish, Act, Close', lines: ['Posting is disabled unless explicitly enabled', 'Audit records redacted'] },
        ],
      },
    ],
    footnote: 'The model suggests, code verifies, a person approves: no model moves money on its own.',
  },
  workflow: [
    {
      title: 'Case pipeline',
      body: 'Listener → triage → pattern → judge → prioritise → retrieve → ghostwriter → ground check (bounded rewrite loop) → plan → lookup → review gate → publish → act → close.',
      tech: ['LangGraph'],
    },
    {
      title: 'Hybrid retrieval',
      body: 'ONNX multilingual embeddings plus BM25, merged with reciprocal rank fusion. Handles complaints in English, Hindi and Hinglish.',
      tech: ['BM25', 'RRF', 'ONNX'],
    },
    {
      title: 'Human approval gate',
      body: 'Each money action pauses for a person. The approval is bound to a digest of the exact arguments, and the executor re-checks before anything runs.',
      tech: ['Interrupt', 'digest check'],
    },
    {
      title: 'Reliability and evals',
      body: 'Per-step timeouts, token caps, fallback models, dead-letter queue, circuit breakers, and trace-level evals including a 13-scenario loop ladder.',
      tech: ['pytest', 'eval harness'],
    },
  ],
  swimlanes: {
    lanes: ['Listen and triage', 'Ground and draft', 'Decide', 'Act'],
    nodes: [
      { id: 'listener', lane: 'Listen and triage', title: 'Listener', sub: 'finds untagged complaints' },
      { id: 'triage', lane: 'Listen and triage', title: 'Triage', sub: 'topic, severity, language' },
      { id: 'pattern', lane: 'Listen and triage', title: 'Pattern, Judge, Prioritise', sub: 'outage, author, urgency' },
      { id: 'retrieve', lane: 'Ground and draft', title: 'Hybrid retrieval', sub: 'BM25 + ONNX embeddings, RRF' },
      { id: 'ghost', lane: 'Ground and draft', title: 'Ghostwriter', sub: 'reply grounded in written policy' },
      { id: 'ground', lane: 'Ground and draft', title: 'Ground check', sub: 'bounded rewrite loop' },
      { id: 'plan', lane: 'Decide', title: 'Plan, Lookup', sub: 'model suggests, code checks ledger' },
      { id: 'gate', lane: 'Decide', title: 'Human review gate', sub: 'approval bound to argument digest' },
      { id: 'act', lane: 'Act', title: 'Publish, Act, Close', sub: 'executor re-checks; posting off by default' },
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
    { from: 'Triage', to: 'Judge', label: 'topic, severity, language' },
    { from: 'Judge', to: 'Retriever', label: 'author type, then priority' },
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
    { entity: 'PolicyChunk', fields: ['text', 'embedding', 'source'] },
    { entity: 'ProposedAction', fields: ['type', 'transaction', 'account', 'amount', 'validation results'] },
    { entity: 'Approval', fields: ['reviewer', 'argument digest', 'decision', 'time'] },
    { entity: 'AuditRecord', fields: ['case', 'node', 'event', 'redacted payload'] },
  ],
  decisions: [
    {
      title: 'Model suggests, code decides',
      body: 'Nine named validation checks run on every proposed fix before it reaches a reviewer, and no model moves money on its own.',
    },
    { title: 'Approval bound to a digest', body: 'A reviewer approves the exact arguments. If anything changes, the approval no longer matches, and the executor re-checks before running.' },
    {
      title: 'Hybrid over dense-only retrieval',
      body: 'BM25 plus multilingual embeddings fused by reciprocal rank fusion scored strict@5 0.93 against 0.79 for dense-only on 29 golden cases, and handles complaints in English, Hindi and Hinglish.',
    },
    { title: 'Earned autonomy', body: 'A reply type posts without review only after reviewers have agreed with it repeatedly; policy thresholds are editable only within hard bounds, with a revertible log.' },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { lead: 'Trajectory eval', text: '15/15 scenarios offline, with stand-ins for the model; tool-call success 0.973 with injected outages, median case latency about 1.3 s' },
        { lead: 'Refund checks', text: 'all 1,200 faulty refunds failed exactly the right check, and all 1,200 approvals that were changed afterwards were refused (made-up rows)' },
        { lead: 'Policy search', text: 'right policy in the top five for 92% of 1,080 unseen made-up complaints, up from 45%; strict@5 0.93 on 29 golden cases' },
        { lead: 'Still weak', text: 'on made-up posts it recognises 55% of off-topic ones (up from 13%) and notices 50% of prompt attacks. Refund checks do not rely on catching them' },
        { lead: 'Attacks on the money path', text: '23 of 23 stopped, against a mock ledger; the attacks are the project’s own' },
        { lead: 'Loop eval (MINT ladder)', text: '3/13 to 13/13 passing; unsafe answers 1 to 0 from the second rung' },
        { lead: 'Console', text: 'review UI with Cases, Overview, Model comparison and Policy tabs, plus role-based accounts' },
        { lead: 'Stack', text: 'Python, LangGraph, FastAPI, SQLite, Gemini, Docker, GitHub Actions' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**Offline evals test the system around the models, not model quality.** The payments ledger and ticket desk are mocks and the sample feed is 15 seeded comments, so the numbers show that the safety and control layers work, not how well a live model performs.',
    },
  ],
  demoDiffers:
    'In the browser, triage is keyword rules instead of LangGraph agents with Gemini, retrieval is BM25 only over a small fictional policy set, and sample replies are prepared drafts. The approval gate, argument digest, ledger validation and audit log are live code running on a mock ledger. The live app runs the real code, also with simple stand-ins for the AI model. There you can type your own complaint and try to talk it into a refund.',
}

export default { meta, Demo, design }

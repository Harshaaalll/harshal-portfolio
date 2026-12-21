import Demo from './Demo.jsx'

const meta = {
  slug: 'opsagent',
  steps: [
    { title: 'Pick task', body: 'Choose a back-office task. One hides an instruction inside the vendor email.' },
    { title: 'Plan', body: 'Read the agent\'s plan, then watch the replayed run move the cursor and fill the mock ERP.' },
    { title: 'Act with approval', body: 'The run stops before Submit payment. Approve or reject the exact values, or tamper with a field first.' },
    { title: 'Verify', body: 'A live verifier with no LLM checks the final ERP state against the invoice and the vendor master.' },
  ],
}

const design = {
  headline: 'Plan-act-verify loop over a real browser',
  intro:
    'An autonomous AI operator: a plan-act-verify loop over a real browser, with approval gates and independent verification.',
  tldr: {
    problem:
      'Back-office work such as finding a vendor invoice and entering it into an ERP is repetitive, but an agent that clicks around can **save the wrong amount, get fooled by a page, or report success it never achieved.**',
    approach:
      'A **plan-act-verify loop** over a real browser (Playwright) driven by Gemini. Policy is enforced in code: every action is blocked, auto-approved or sent to a human, and the approved action\'s digest is re-checked at execution. A **verifier with no LLM** re-reads the ERP afterwards.',
    impact:
      '**11/12** eval scenarios passed in a full run (the twelfth passed on rerun after a network error). A typical run takes **20–30 steps** and costs about **USD 0.03**.',
  },
  flow: {
    title: 'Request → plan → act in a real browser → verify against the system of record',
    caption:
      'The agent plans from retrieved policy, then acts in a real browser one step at a time. Risky actions pass an approval gate enforced in code. When it finishes, a verifier with no LLM re-reads the ERP before anything is reported as done.',
    stages: [
      {
        steps: [
          { id: 'request', title: 'User request', lines: ['e.g. find a vendor invoice and enter it in the ERP'] },
          { id: 'policy', title: 'Retrieve policy', core: true, lines: ['BM25 retrieval with aliases; lessons from earlier verified runs'] },
          { id: 'plan', title: 'Plan', core: true, lines: ['Gemini plans the task before the first click'], note: 'gemini-flash-latest' },
          { id: 'act', title: 'Act', core: true, lines: ['Real browser via Playwright', 'Risk judged per click from the live page'] },
        ],
      },
      {
        steps: [
          { id: 'observe', title: 'Observe', core: true, lines: ['Text snapshot with numbered elements, not CSS selectors'] },
          { id: 'decide', title: 'Decide', core: true, lines: ['Next step, or stop', 'Budgets and stall detection'] },
          { id: 'gate', title: 'Approval gate', core: true, lines: ['Block · auto-approve · ask a human, enforced in code; digest re-checked'] },
          { id: 'verifier', title: 'Independent verifier', core: true, lines: ['No LLM. Re-reads the ERP and checks values appear in source documents'] },
        ],
      },
      {
        steps: [{ id: 'report', title: 'Report', lines: ['report.md · steps.jsonl', 'redacted audit · screenshots'] }],
      },
    ],
    links: [{ from: 'decide', to: 'act', label: 'next step, until done or budget limit' }],
    footnote: 'An agent should not grade its own work: success is checked against the system of record.',
  },
  workflow: [
    {
      title: 'Retrieve policy and plan',
      body: 'The request is matched against policy with BM25 retrieval, then planned before the first click.',
      tech: ['BM25', 'Gemini'],
    },
    {
      title: 'Act and observe',
      body: 'The page is read as a text snapshot with numbered elements instead of CSS selectors. Each click is risk-judged from the live page.',
      tech: ['Playwright'],
    },
    {
      title: 'Approval gate',
      body: 'Block, auto-approve or ask a human. The human sees the same values that will execute, bound to a digest.',
      tech: ['Policy in code'],
    },
    {
      title: 'Independent verifier',
      body: 'Re-reads the ERP and requires typed values to appear in the source documents before the run is reported as done.',
      tech: ['No LLM'],
    },
  ],
  swimlanes: {
    lanes: ['Plan', 'Act', 'Control', 'Verify'],
    nodes: [
      { id: 'req', lane: 'Plan', title: 'User request', sub: 'e.g. enter a vendor invoice' },
      { id: 'pol', lane: 'Plan', title: 'Retrieve policy', sub: 'BM25 with aliases; lessons from verified runs' },
      { id: 'plan', lane: 'Plan', title: 'Plan', sub: 'Gemini plans before the first click' },
      { id: 'obs', lane: 'Act', title: 'Observe', sub: 'text snapshot, numbered elements' },
      { id: 'act', lane: 'Act', title: 'Act', sub: 'Playwright; risk judged per click' },
      { id: 'decide', lane: 'Act', title: 'Decide', sub: 'next step or stop; budgets, stall detection' },
      { id: 'gate', lane: 'Control', title: 'Approval gate', sub: 'block, auto-approve or ask a human' },
      { id: 'digest', lane: 'Control', title: 'Digest re-check', sub: 'executes only the approved values' },
      { id: 'ver', lane: 'Verify', title: 'Independent verifier', sub: 'no LLM; re-reads the ERP' },
      { id: 'rep', lane: 'Verify', title: 'Report', sub: 'report, step log, redacted audit, screenshots' },
    ],
    edges: [
      { from: 'req', to: 'pol' }, { from: 'pol', to: 'plan' }, { from: 'plan', to: 'obs' },
      { from: 'obs', to: 'act' }, { from: 'act', to: 'decide' }, { from: 'decide', to: 'obs', label: 'next step' },
      { from: 'act', to: 'gate', label: 'risky action' }, { from: 'gate', to: 'digest', label: 'approved' },
      { from: 'decide', to: 'ver', label: 'done' }, { from: 'ver', to: 'rep' },
    ],
  },
  sequence: [
    { from: 'User', to: 'Planner', label: 'task request' },
    { from: 'Planner', to: 'Policy index', label: 'retrieve rules' },
    { from: 'Planner', to: 'Browser', label: 'step: click or type a numbered element' },
    { from: 'Browser', to: 'Planner', label: 'text snapshot of the page' },
    { from: 'Planner', to: 'Approval gate', label: 'risky action with exact values' },
    { from: 'Approval gate', to: 'Reviewer', label: 'same values, bound to a digest' },
    { from: 'Reviewer', to: 'Approval gate', label: 'approve' },
    { from: 'Approval gate', to: 'Browser', label: 'execute after digest re-check' },
    { from: 'Verifier', to: 'Browser', label: 're-read the ERP' },
    { from: 'Verifier', to: 'User', label: 'pass/fail report' },
  ],
  dataModel: [
    { entity: 'Task', fields: ['request', 'retrieved policy', 'plan', 'budget'] },
    { entity: 'Step', fields: ['snapshot', 'element number', 'action', 'risk decision', 'screenshot'] },
    { entity: 'Approval', fields: ['action', 'values', 'digest', 'decision'] },
    { entity: 'VerifierCheck', fields: ['field', 'expected (source document)', 'found (ERP)', 'pass'] },
    { entity: 'RunReport', fields: ['report.md', 'steps.jsonl', 'redacted audit', 'screenshots'] },
  ],
  decisions: [
    { title: 'Policy in code, not prompt', body: 'A prompt cannot reliably stop a financial write; a gate that checks the action itself can.' },
    { title: 'Verifier without an LLM', body: 'Success is checked against the system of record, so the agent cannot grade its own work.' },
    { title: 'Text snapshots over selectors', body: 'Numbered elements in a text snapshot survive UI drift better than hard-coded CSS selectors.' },
    { title: 'Page text is data', body: 'Credentials are vault placeholders resolved in the tool layer, navigation is allow-listed, and instructions found on a page are never followed.' },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { lead: '12 scenarios', text: 'UI drift, session expiry, save-then-error, duplicate invoices, amount mismatches and prompt-injected email' },
        { lead: 'Repeat runs', text: 'three of four tested scenarios passed 3/3; the fourth went from 2/3 to 3/3 after detail pages were pinned in context' },
        { lead: 'Audit trail', text: 'every run writes a report, step log, redacted audit log and screenshots' },
        { lead: 'Security', text: 'credentials are vault placeholders resolved in the tool layer; navigation is allow-listed; page text is treated as data' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**An agent should not grade its own work.** Separating the doer from an independent check against the real system made failures visible instead of being reported as success. Limits: it is validated on two mock web apps and one workflow family, with one model family and scenarios tuned during development.',
    },
  ],
  demoDiffers:
    'There is no model or real browser here. The agent\'s plan and actions are a prepared script replayed against a mock ERP drawn in the page. The approval gate, digest check, payment block and verifier are live code, so your edits genuinely change the result.',
}

export default { meta, Demo, design }

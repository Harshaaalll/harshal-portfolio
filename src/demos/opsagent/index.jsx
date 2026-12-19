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
    'The agent plans from retrieved policy, then acts in a real browser one step at a time through Playwright. Risky actions pass an approval gate enforced in code. When it finishes, a verifier with no LLM re-reads the ERP before anything is reported as done.',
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
  demoDiffers:
    'There is no model or real browser here. The agent\'s plan and actions are a prepared script replayed against a mock ERP drawn in the page. The approval gate, digest check, payment block and verifier are live code, so your edits genuinely change the result.',
}

export default { meta, Demo, design }

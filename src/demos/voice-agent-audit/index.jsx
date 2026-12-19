import Demo from './Demo.jsx'

const meta = {
  slug: 'voice-agent-audit',
  steps: [
    { title: 'Load call', body: 'Pick one of three fictional Hinglish payment-reminder calls.' },
    { title: 'Run checks', body: 'Deterministic rules check call hours, identity verification, disclosure, threats, pressure and amounts.' },
    { title: 'Inspect turns', body: 'Each flag is pinned to the turn that caused it. Edit any turn or the start time to break or fix the call.' },
    { title: 'Read verdict', body: 'See the live scorecard next to a prepared LLM-judge output for the original sample.' },
  ],
}

const design = {
  headline: 'Layered evaluation and a retrieval service',
  intro:
    'Practice calls with known answers go to the agent under test. Deterministic rules catch the clear mistakes, and a second model judges the rest; its agreement with human labels is measured before it is trusted. The same agent is also served with retrieved policy over pgvector, traced in Langfuse and queued through Redis behind a FastAPI service.',
  swimlanes: {
    lanes: ['Scenarios', 'Agent', 'Evaluation', 'Service'],
    nodes: [
      { id: 'gen', lane: 'Scenarios', title: 'Synthetic calls', sub: 'several intents and language styles' },
      { id: 'noise', lane: 'Scenarios', title: 'ASR noise', sub: 'added on purpose; right answer known' },
      { id: 'agent', lane: 'Agent', title: 'Agent under test', sub: 'Gemini, Ollama or mock' },
      { id: 'prompt', lane: 'Agent', title: 'Static vs pruned prompt', sub: 'only the matching rules retrieved' },
      { id: 'rules', lane: 'Evaluation', title: 'Rule checks', sub: 'format, action, amounts, threats, disclosure, length' },
      { id: 'judge', lane: 'Evaluation', title: 'LLM judge', sub: 'must differ from the agent model' },
      { id: 'kappa', lane: 'Evaluation', title: 'Judge vs humans', sub: "Cohen's kappa, bias probes" },
      { id: 'api', lane: 'Service', title: 'FastAPI', sub: '/respond /evaluate /retrieve' },
      { id: 'pg', lane: 'Service', title: 'PostgreSQL + pgvector', sub: 'runs and policy chunks' },
      { id: 'redis', lane: 'Service', title: 'Redis + Langfuse', sub: 'judge cache, job queue, traces' },
    ],
    edges: [
      { from: 'gen', to: 'noise' }, { from: 'noise', to: 'agent', label: 'call' }, { from: 'agent', to: 'prompt' },
      { from: 'prompt', to: 'rules', label: 'reply + tool call' }, { from: 'rules', to: 'judge', label: 'what rules cannot see' },
      { from: 'judge', to: 'kappa' }, { from: 'api', to: 'pg' }, { from: 'api', to: 'redis' }, { from: 'pg', to: 'prompt', label: 'hybrid retrieval' },
    ],
  },
  sequence: [
    { from: 'Scenario generator', to: 'Agent', label: 'borrower turn with ASR noise' },
    { from: 'Agent', to: 'Retriever', label: 'fetch matching policy rules' },
    { from: 'Retriever', to: 'Agent', label: 'BM25 + embeddings, fused by RRF' },
    { from: 'Agent', to: 'Rule checks', label: 'reply and tool call' },
    { from: 'Rule checks', to: 'Judge', label: 'passes deterministic rules' },
    { from: 'Judge', to: 'Report', label: 'scores, or "unmeasured" without human labels' },
    { from: 'Rule checks', to: 'Report', label: 'pass/fail per rule' },
  ],
  dataModel: [
    { entity: 'Scenario', fields: ['intent (pay, need time, hardship, dispute, wrong number, abusive)', 'language style', 'expected action', 'noisy transcript'] },
    { entity: 'AgentRun', fields: ['scenario', 'prompt variant', 'reply', 'tool call', 'tokens', 'latency'] },
    { entity: 'RuleResult', fields: ['run', 'rule', 'pass', 'evidence'] },
    { entity: 'JudgeScore', fields: ['run', 'criterion', 'score', 'judge model', 'human label (optional)'] },
    { entity: 'PolicyChunk', fields: ['text', 'embedding (pgvector)', 'source rule'] },
  ],
  decisions: [
    { title: 'Judge must differ from the agent', body: 'Enforced in code, and the report prints "unmeasured" for any criterion with no human labels yet.' },
    { title: 'Hybrid over dense-only retrieval', body: 'A multilingual embedding model alone struggled on Hinglish queries; adding BM25 and fusing by reciprocal rank fusion recovered them.' },
    { title: 'Rules before judges', body: 'Clear-cut failures (threats, disclosure, wrong amounts) are caught by deterministic checks that are cheap, repeatable and never disagree with themselves.' },
    { title: 'Built for free-tier limits', body: 'Retries, a fail-fast on daily quota and an on-disk response cache mean a stopped run costs nothing to resume.' },
  ],
  demoDiffers:
    'The browser demo keeps only the deterministic rule layer, rewritten in JavaScript for three fictional transcripts, and runs it live as you edit. The LLM-judge panel shows prepared text for the unedited samples; there is no agent, retrieval, database or tracing in the browser.',
}

export default { meta, Demo, design }

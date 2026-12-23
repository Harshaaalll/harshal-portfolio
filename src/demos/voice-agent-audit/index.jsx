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
    'AI callers phone a Hinglish collections bot, every broken rule is pinned to the exact turn, and each run ends in a Green, Yellow or Red go-live verdict. Bot Studio, Test Studio and Monitor run in the browser with no API key. Underneath is the evaluation kit: rule checks, an LLM judge to be scored against human labels (not yet measured), hybrid retrieval evals, and a FastAPI service on PostgreSQL with pgvector.',
  tldr: {
    problem:
      'A voice agent that calls borrowers must follow strict rules: no threats, no invented fees, and never reveal loan details to a wrong number. You cannot test it on real calls, **and an LLM judge cannot be trusted until it has been checked against people**.',
    approach:
      "Synthetic Hinglish borrowers with speech-recognition noise, **seven rule checks**, a judge model whose agreement with human labels will be scored with Cohen's kappa once labels exist, BLEU and chrF with a fact check, harmless-edit tests, and **hybrid retrieval over a policy corpus in pgvector**, all behind a FastAPI service with Redis and Langfuse tracing.",
    impact:
      'On 120 real-model scenarios per prompt variant, retrieving only the matching rules cut prompt tokens by **43.5%** (806 to 455) and the right action was chosen **119/120** times. Hybrid retrieval reached **recall@3 0.53**, against 0.45 for BM25 alone. **175 tests** run without an API key.',
  },
  flow: {
    title: 'Synthetic call → agent → rule checks → judge, to be checked against humans → retrieval and service',
    caption:
      'Practice calls with known answers go to the agent. Rules catch the clear mistakes, and a second model judges the rest. Its agreement with human labels is to be measured before it is trusted; until labels exist it reads as unmeasured. The same agent is also served with retrieved policy, traced and queued.',
    stages: [
      {
        steps: [
          { id: 'calls', title: 'Synthetic calls', lines: ['6 intents, 3 language styles', 'ASR noise added on purpose', 'right answer known in advance'] },
          { id: 'agent', title: 'Agent under test', core: true, lines: ['Gemini, Ollama or mock', 'static vs pruned prompt', 'reply plus tool call'] },
          { id: 'rules', title: 'Rule checks', core: true, lines: ['7 deterministic checks:', 'format, action, amounts, threats, disclosure, length'] },
          { id: 'judge', title: 'Judge vs humans', core: true, lines: ['Judge must be a different model from the agent', "Cohen's kappa vs human labels, once they exist"], note: 'bias probes' },
        ],
      },
      {
        steps: [
          { id: 'retrieval', title: 'Hybrid retrieval', core: true, lines: ['Policy chunks in pgvector', 'BM25 + multilingual embeddings, fused by RRF'], note: 'recall@3 0.53 on 49 queries' },
          { id: 'api', title: 'FastAPI service', core: true, lines: ['/respond /evaluate /retrieve', 'PostgreSQL store', 'Docker Compose'], note: '175 tests, run offline' },
          { id: 'redis', title: 'Redis', core: true, lines: ['Judge-call cache', 'Job queue and worker'], note: 'runs resume after a stop' },
          { id: 'langfuse', title: 'Langfuse · Dashboard', lines: ['Traces, tokens, latency', 'Static HTML dashboard'], note: 'unmeasured is shown as such' },
        ],
      },
    ],
    footnote: 'Every number is either measured on the pipeline above or labeled as unmeasured.',
  },
  workflow: [
    {
      title: 'Synthetic calls',
      body: 'Generated borrowers across six intents (pay, need time, hardship, dispute, wrong number, abusive) and three language styles, with noise that mimics speech recognition. The correct action is known in advance.',
      tech: ['Python', 'seeded generator'],
    },
    {
      title: 'Layered checks',
      body: 'Seven deterministic rules, a judge model that must differ from the agent, kappa against human labels once they exist, bias probes for position and length, BLEU and chrF with a fact check, and metamorphic tests.',
      tech: ['pytest', 'promptfoo', 'CI'],
    },
    {
      title: 'Hybrid retrieval',
      body: '34 policy chunks in pgvector, searched with BM25 plus multilingual embeddings fused by reciprocal rank fusion, then scored with recall, hit rate and MRR.',
      tech: ['pgvector', 'BM25', 'RRF'],
    },
    {
      title: 'Service and tracing',
      body: 'FastAPI endpoints store runs in PostgreSQL. Redis caches judge calls and queues evaluation jobs for a worker. Langfuse traces each call, and real-model runs resume after a quota stop.',
      tech: ['FastAPI', 'Redis', 'Langfuse'],
    },
  ],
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
    {
      title: 'Hybrid over dense-only retrieval',
      body: 'A multilingual embedding model alone scored recall@3 0.54 on English queries but only 0.11 on Hinglish. Adding BM25 and fusing the two by reciprocal rank fusion recovered the Hinglish queries.',
    },
    { title: 'Rules before judges', body: 'Clear-cut failures (threats, disclosure, wrong amounts) are caught by deterministic checks that are cheap, repeatable and never disagree with themselves.' },
    { title: 'Built for free-tier limits', body: 'Retries, a fail-fast on daily quota and an on-disk response cache mean a stopped run costs nothing to resume.' },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { lead: 'Prompt pruning', text: '806 to 455 tokens; decision 120/120 (static) vs 119/120 (pruned); account-disclosure check 118/120 vs 115/120, within noise.' },
        {
          lead: 'RAG costs accuracy here',
          text: 'On 40 scenarios the decision was right 40/40 with the full static prompt, 39/40 pruned, and 31/40 with retrieved policy; context recall was only 0.39 (95% CI 0.26 to 0.53).',
        },
        { lead: 'Metric blind spot', text: 'BLEU scored a wrong-amount translation about 0.90; a fact check catches it.' },
        { lead: 'Process', text: 'An independent test agent found 29 issues across four slices (24 defects, 5 minor) before they were merged.' },
        { lead: 'Stack', text: 'Python, FastAPI, PostgreSQL with pgvector, Redis, Docker Compose, Langfuse, GitHub Actions, promptfoo.' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**The data is synthetic and the retrieval gold set is small, so these numbers show that the pipeline works and where retrieval breaks, not how a production agent performs.** Judge-versus-human agreement is reported only once human labels exist, and until then it is shown as unmeasured.',
    },
  ],
  demoDiffers:
    'The browser demo keeps only the deterministic rule layer, rewritten in JavaScript for three fictional transcripts, and runs it live as you edit. The LLM-judge panel shows prepared text for the unedited samples; there is no agent, retrieval, database or tracing in the browser.',
}

export default { meta, Demo, design }

import Demo from './Demo.jsx'

const meta = {
  slug: 'negotiation-gate',
  steps: [
    { title: 'Pick a call', body: 'Load one of four fictional collection calls with a made-up borrower and lender.' },
    { title: 'Step through turns', body: 'Each agent turn is a scripted tool call the model proposes. The gate approves or refuses it live, before anything is said.' },
    { title: 'Read the reasons', body: 'Every refusal names its rule: identity, the concession ladder, the date ladder, no repeated consequences, or the post-link hold.' },
    { title: 'Try your own move', body: 'Ask the gate about any offer, date, consequence or payment link at the current point of the call, and test the identity check.' },
  ],
}

const design = {
  headline: 'A gate between the model and the call',
  intro:
    'A production Gemini Live voice agent for loan-collection calls in 10 Indian languages, where negotiation policy lives in a Python state machine that approves or refuses every tool call before the model speaks. Delivered for 5 lenders.',
  tldr: {
    problem:
      'A collections call is regulated and irreversible, and **a policy written in a prompt is only a suggestion**. The model conceded early, hung up mid-negotiation, invented figures, read internal refusals aloud and disclosed loan details to strangers.',
    approach:
      'Move negotiation policy out of prose into a **deterministic Python gate** (4 gated tools, 6 severity bands, 3 concession steps) that approves or refuses each tool call in plain code, with no model call, before the model speaks. All situational content moved into tool responses, so the prompt carries only what is true on every turn.',
    impact:
      'Prompt tokens per turn fell **78%** (16,558 to 3,596). **49 defects** found in live-call reviews are each pinned by a committed regression check (201 at the first milestone), with the control arm byte-identical on every change. A simulated-borrower harness runs **500+ calls per change** in seconds.',
  },
  // Confirmed by Harshal on 28 Dec 2026.
  myPart: [
    'Built the real-time voice agent (Gemini Live, Pipecat, FastAPI)',
    'Wrote the gate',
    'Traced each live-call defect into a regression check',
    'Built the call simulator',
  ],
  flow: {
    title: 'Call → Gemini Live → gate → tool response → telemetry and regression',
    caption:
      'The model proposes a tool call, and the Python gate approves or refuses it with a reason before anything is said. Every call writes telemetry that is joined to payments. A simulator and a committed regression suite keep each change honest.',
    stages: [
      {
        steps: [
          { id: 'call', title: 'Borrower call', lines: ['Exotel telephony', '10 languages, barge-in', 'sub-200ms latency budget'] },
          { id: 'gemini', title: 'Gemini Live', core: true, lines: ['Native-audio speech to speech', 'Pipecat + FastAPI'], note: 'proposes a tool call' },
          { id: 'gate', title: 'Negotiation gate', core: true, lines: ['Python state machine', '4 gated tools, 6 severity bands'], note: 'approves or refuses first' },
          { id: 'response', title: 'Tool response', core: true, lines: ['Reason, floor, consequence', 'scenes and opener lines', 'sent only when relevant'], note: 'prompt stays small' },
        ],
      },
      {
        steps: [
          { id: 'telemetry', title: 'Telemetry + A/B arms', core: true, lines: ['33 fields persisted per call', 'joined to payments', 'arm by SHA-256 of account id'], note: 'control arm always represented' },
          { id: 'analytics', title: 'Post-call analytics', core: true, lines: ['Dispositions, commitments', 'Persona and promise-to-pay checks', 'text steps on OpenAI'], note: 'Gemini fallback per call' },
          { id: 'sim', title: 'Simulated borrowers', core: true, lines: ['5 archetypes, seeded', '500+ calls per change', 'no audio, model or database'], note: 'tests policy, not wording' },
          { id: 'regression', title: 'Regression suite', lines: ['One check per live defect', 'prompt and gate pinned to agree on shared rules'], note: 'control arm byte-identical' },
        ],
      },
    ],
    footnote: 'The gate verifies before the model speaks: speech is irreversible, and an LLM verifier would add 500ms+ per turn.',
  },
  workflow: [
    {
      title: 'Onboard clients',
      body: 'Mirrored the full contextual call stack for the first lender, then for each of the other lenders, 5 in all. Hindi, Tamil and eight more languages, with identity confirmed before any account detail is spoken.',
      tech: ['Gemini Live', 'Pipecat', 'Exotel'],
    },
    {
      title: 'Gate the policy',
      body: '20 consequences that never repeat in a call, a concession ladder from 1500 to 1200, 1000 and 750 rupees, a date ladder (today, 2 days, 7 days, then escalate) that never crosses the month, a figure ratchet and a post-link hold.',
      tech: ['Python', 'state machine'],
    },
    {
      title: 'Mine and measure',
      body: '36,091 call rows narrowed to 8,600 connected calls, 42 with a verified same-day payment, 26 analysed and 12 curated scenes. Same-day promises converted at 14.1% against 7.3% for next day (observed in call data, not an effect of the agent). Outcomes are joined to payments by arm.',
      tech: ['PostgreSQL', 'SQL', 'A/B arms'],
    },
    {
      title: 'Review live calls',
      body: 'Each live transcript was traced to a line of code across 16 review cycles, 49 defects in all, and pinned by a regression check. The simulator found two real bugs on its first run, lifting one case from 580 to 880 rupees per simulated call.',
      tech: ['pytest', 'simulator', 'QA signals'],
    },
  ],
  swimlanes: {
    lanes: ['Call', 'Model', 'Gate', 'After the call'],
    nodes: [
      { id: 'phone', lane: 'Call', title: 'Borrower call', sub: 'Exotel telephony, barge-in' },
      { id: 'speak', lane: 'Call', title: 'Spoken reply', sub: 'only after the gate approves' },
      { id: 'live', lane: 'Model', title: 'Gemini Live', sub: 'speech to speech via Pipecat' },
      { id: 'propose', lane: 'Model', title: 'Proposed tool call', sub: 'offer, date, consequence or link' },
      { id: 'identity', lane: 'Gate', title: 'Identity check', sub: 'runs ahead of every branch' },
      { id: 'policy', lane: 'Gate', title: 'Policy rules', sub: 'ladders, ratchet, no repeats, post-link hold' },
      { id: 'resp', lane: 'Gate', title: 'Tool response', sub: 'reason, floor, consequence text' },
      { id: 'tele', lane: 'After the call', title: 'Telemetry + A/B arms', sub: 'joined to payments' },
      { id: 'post', lane: 'After the call', title: 'Post-call analytics', sub: 'OpenAI text steps, Gemini fallback' },
      { id: 'reg', lane: 'After the call', title: 'Simulator + regression suite', sub: 'run on every change' },
    ],
    edges: [
      { from: 'phone', to: 'live', label: 'audio' },
      { from: 'live', to: 'propose' },
      { from: 'propose', to: 'identity', label: 'before anything is said' },
      { from: 'identity', to: 'policy', label: 'confirmed' },
      { from: 'policy', to: 'resp', label: 'approve or refuse' },
      { from: 'resp', to: 'live', label: 'reason and content' },
      { from: 'live', to: 'speak' },
      { from: 'speak', to: 'tele' },
      { from: 'tele', to: 'post' },
      { from: 'post', to: 'reg', label: 'defects become checks' },
    ],
  },
  sequence: [
    { from: 'Borrower', to: 'Gemini Live', label: 'speaks (any of the supported languages)' },
    { from: 'Gemini Live', to: 'Gate', label: 'proposes a tool call' },
    { from: 'Gate', to: 'Gate', label: 'identity first, then policy rules' },
    { from: 'Gate', to: 'Gemini Live', label: 'approve or refuse, with reason and content' },
    { from: 'Gemini Live', to: 'Borrower', label: 'speaks only what was approved' },
    { from: 'Gemini Live', to: 'Telemetry', label: 'call fields and arm written per call' },
    { from: 'Telemetry', to: 'Analytics', label: 'dispositions, commitments, joined to payments' },
  ],
  dataModel: [
    { entity: 'Call', fields: ['client', 'language', 'arm (SHA-256 of account id)', 'disposition', 'commitment'] },
    { entity: 'GateState', fields: ['identity confidence (latched)', 'concession step', 'date step', 'consequences said', 'link sent (post-link hold)'] },
    { entity: 'ToolCall', fields: ['tool (one of the gated tools)', 'arguments', 'decision', 'reason', 'tool response'] },
    { entity: 'Payment', fields: ['account', 'amount', 'date', 'joined call'] },
    { entity: 'RegressionCheck', fields: ['live defect it pins', 'transcript replay', 'expected gate decision'] },
  ],
  decisions: [
    {
      title: 'Deterministic gate over an LLM verifier',
      body: 'A verifier adds 500ms+ per turn against a sub-200ms voice budget, and speech cannot be unsaid, so the gate decides before the model speaks.',
    },
    {
      title: 'Situational content in tool responses, not the prompt',
      body: 'A system prompt is paid on every turn of every call, a tool response only once and only when relevant. Over six review rounds the prompt moved by 69 characters while the gate absorbed every new behaviour.',
    },
    {
      title: 'Identity as a confidence, not a coin flip',
      body: 'Strong signals latch, weak ones ask "Kya main X ji se baat kar raha hoon?" and disclose nothing, and the check runs ahead of every other branch.',
    },
    {
      title: 'Pin the prompt and the gate together',
      body: 'Three contradictions between the two shipped, so checks pin every shared rule, each verified by reintroducing the old contradiction and watching it fail.',
    },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { lead: 'Prompt cost', text: '16,558 to 3,596 tokens per turn; a real 22-turn call used about 101K tokens against roughly 370K on the old prompt.' },
        {
          lead: 'Compliance',
          text: '26 human-collector calls audited against RBI norms, 17 practices flagged and 9 locked as prohibited; three breach classes closed (disclosure, impersonation, prohibited advice).',
        },
        { lead: 'Prompt-cache bug', text: '117 of 140 cache creations were redundant, about 824,500 tokens; lookup-before-create took 10 restarts to 1 creation.' },
        {
          lead: 'Post-call analytics on OpenAI',
          text: 'Queue, prompt-builder and narrative steps moved from Gemini to an OpenAI model with a per-call Gemini fallback. Queue matched Gemini on 99.1% of 3,110 past calls; live in production at about 0.22 rupees per call against 0.58, across 8,402 calls with 15 fallbacks.',
        },
        { lead: 'Language fix', text: 'A sweep of 24,493 Hindi replies found 0 Tamil-script runs, down from 60 distinct runs before.' },
        { lead: 'Stack', text: 'Gemini Live, Vertex AI, Pipecat, FastAPI, OpenAI Responses API, PostgreSQL with asyncpg, AWS RDS, GCP, Exotel.' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**Broad patterns match the person they protect.** Three separate times a detector wide enough to catch a stranger also caught the borrower, for example "main bol raha hoon", which is how anyone answers a phone in Hindi. The identity latch is one-way, so a false positive costs the whole call while a false negative costs one turn. Each was found only by replaying a transcript, so every identity-detector change is now tested in both directions.',
    },
    {
      label: 'Repository',
      text: '**Private company repository** at OTO Capital. Open item: Hinglish transcription accuracy has not been measured against the roughly 400 romanised patterns the gate relies on.',
    },
  ],
  demoDiffers:
    'The browser demo re-creates only the gate, in JavaScript, on four fictional calls with a made-up borrower and lender: the identity check, the concession ladder, the date ladder, no repeated consequences and the post-link hold all run live. The model is not called: its tool-call proposals are scripted and its spoken lines are prepared text. There is no audio, telephony, telemetry, analytics, simulator or client data in the browser.',
}

export default { meta, Demo, design }

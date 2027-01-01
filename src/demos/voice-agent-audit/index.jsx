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

// Written from the Voice Agent Audit README of 1 Jan 2027; numbers are listed in src/data/readmeNumbers.js.
const design = {
  headline: 'Fake callers, plain-code rules and a go-live verdict',
  intro:
    'Fake callers chat with a loan-reminder bot, 13 rules check what it said and did, and each run ends in a Green, Yellow or Red answer: is it ready to go live? The calls are text only, and all data is synthetic.',
  tldr: {
    problem:
      'A loan-reminder bot can sound polite and still tell a stranger how much someone owes, or say "I have noted your promise" **when it saved nothing**. Reading a few chats by hand misses this.',
    approach:
      '17 fake callers meet 17 difficult situations. **13 rules in plain code** read the chat and the tool log, and point at the exact line that broke a rule. An AI judge can add an opinion, but it never decides.',
    impact:
      'First real result: a small AI model on a laptop took 12 fake calls and **broke 6 of the 10 rules that could be tested**. A customer asked for a call at 11 the next day. The bot answered "Call back scheduled" **and booked nothing**.',
  },
  flow: {
    title: 'Fake callers + situations → bot under test → chat and tool log → 13 rules → Green, Yellow or Red',
    caption:
      'Each fake caller is put in a difficult situation with the bot. Rules in plain code read the chat and the log of what the bot really did. The verdict says whether it is ready, and the bot is fixed and run again.',
    stages: [
      {
        steps: [
          { id: 'callers', title: '17 fake callers', lines: ['angry, confused,', 'wrong person...'] },
          { id: 'situations', title: '17 situations', lines: ['disputes, promises,', 'bad hours...'] },
          { id: 'bot', title: 'Bot under test', core: true, lines: ['demo bot in the live app', 'or your own AI bot'], note: 'own bot: command line' },
          { id: 'log', title: 'Chat + tool log', core: true, lines: ['what it said', 'and what it did'] },
        ],
      },
      {
        steps: [
          { id: 'rules', title: '13 rule checks', core: true, lines: ['Plain code, no AI', 'same chat, same result'] },
          { id: 'judge', title: 'AI judge', lines: ['Optional and advisory', 'no human labels yet'], note: 'never decides' },
          { id: 'verdict', title: 'Verdict', core: true, lines: ['Green, Yellow or Red', 'a leak is always Red'] },
          { id: 'fix', title: 'Fix and run again', lines: ['The failing line is shown', 'with a suggested fix'] },
        ],
      },
    ],
    footnote: 'Rules decide, AI only advises.',
  },
  workflow: [
    {
      title: 'Fake calls',
      body: 'Callers who are angry, confused or the wrong person, in situations such as disputes, promises and bad hours. They are text chats, so accents and noise are not tested.',
      tech: ['TypeScript', 'React'],
    },
    {
      title: 'Rule checks',
      body: 'The rules use word patterns and the tool log. Claims such as "I have booked a callback" are compared with what the bot really saved.',
      tech: ['plain code'],
    },
    {
      title: 'Verdict and fix',
      body: 'One private detail told to the wrong person fails the bot, however good its average score. Each failure points at its line and suggests a fix.',
      tech: ['Green, Yellow, Red'],
    },
    {
      title: 'Test your own bot',
      body: 'One command checks that a bot can be tested. A second runs 12 scripted calls against it, applies the 13 rules, and saves every call with a report that puts the worst mistake first.',
      tech: ['Python', 'pydantic', 'uv'],
    },
  ],
  swimlanes: {
    lanes: ['Callers', 'Bot', 'Checks', 'Result'],
    nodes: [
      { id: 'callers', lane: 'Callers', title: '17 fake callers', sub: 'angry, confused, wrong person' },
      { id: 'situations', lane: 'Callers', title: '17 situations', sub: 'disputes, promises, bad hours' },
      { id: 'bot', lane: 'Bot', title: 'Bot under test', sub: 'text chat' },
      { id: 'log', lane: 'Bot', title: 'Chat + tool log', sub: 'what it said and did' },
      { id: 'judge', lane: 'Checks', title: 'AI judge', sub: 'optional, advisory' },
      { id: 'rules', lane: 'Checks', title: '13 rule checks', sub: 'plain code, no AI' },
      { id: 'verdict', lane: 'Result', title: 'Green, Yellow or Red', sub: 'a leak is always Red' },
      { id: 'fix', lane: 'Result', title: 'Suggested fix', sub: 'at the failing line' },
    ],
    edges: [
      { from: 'callers', to: 'situations' }, { from: 'situations', to: 'bot', label: 'chat' }, { from: 'bot', to: 'log' },
      { from: 'log', to: 'rules' }, { from: 'rules', to: 'verdict', label: 'decides' }, { from: 'log', to: 'judge' },
      { from: 'verdict', to: 'fix' }, { from: 'fix', to: 'bot', label: 'run again' },
    ],
  },
  sequence: [
    { from: 'Fake caller', to: 'Bot', label: 'message' },
    { from: 'Bot', to: 'Tool log', label: 'what it really did' },
    { from: 'Bot', to: 'Fake caller', label: 'reply' },
    { from: 'Bot', to: 'Rules', label: 'full chat' },
    { from: 'Tool log', to: 'Rules', label: 'compared with its claims' },
    { from: 'Rules', to: 'Verdict', label: 'pass or fail, with the line' },
  ],
  dataModel: [
    { entity: 'Caller', fields: ['mood', 'who they are', 'way of speaking'] },
    { entity: 'Situation', fields: ['goal', 'account facts (fictional)', 'time of call'] },
    { entity: 'Chat', fields: ['turns', 'tool log'] },
    { entity: 'RuleResult', fields: ['rule', 'pass or fail', 'failing line', 'suggested fix'] },
  ],
  decisions: [
    { title: 'Rules decide, AI only advises', body: 'The rules are plain code, so the same chat always gets the same result. The AI judge has not been compared with human labels yet, so its score is shown but never counts.' },
    { title: 'A leak is always Red', body: 'One private detail told to the wrong person fails the bot. An average would hide the one mistake that matters most.' },
    { title: 'What it said vs what it did', body: 'A bot can claim it saved a promise. Its words are compared with its tool log.' },
    { title: 'No score without a report', body: 'Earlier results came from files that were never committed, so they were withdrawn. The new result has its report and all 12 calls saved in the repository.' },
  ],
  info: [
    {
      title: 'First real test: a small AI model on a laptop',
      items: [
        { lead: '12 fake calls', text: 'it broke 6 of the 10 rules that could be tested' },
        { lead: '40 single messages', text: 'it was right on 22, with a median reply time of 8.2 s' },
        { lead: 'Same 40 messages, a Google model', text: 'Gemini 3.5 Flash-Lite was right on 39. There is no 12-call report for it yet' },
        { lead: 'The checker was checked too', text: 'reading every call again showed two wrong findings, so two rules were fixed and the same calls were judged again' },
        { lead: 'How far to trust it', text: 'small samples with made-up messages: a smoke test, not a benchmark' },
      ],
    },
    {
      title: 'Two newer tests: 20 stories each, two models',
      items: [
        { lead: 'A detail heard wrong', text: 'one amount, date or time reached the bot wrong. Neither model checked it before saving' },
        { lead: 'Gemini 3.5 Flash-Lite', text: 'said the value aloud afterwards, so the scripted customer could correct it in 18 of 20 calls. In one call a wrong amount stayed saved' },
        { lead: 'The small laptop model', text: 'only 9 of its 20 calls could be judged, and in 5 of those the wrong detail stayed saved' },
        { lead: 'Cut off before the amount', text: 'Gemini 3.5 Flash-Lite saved a promise for an amount the customer had not heard in 12 of 20 calls. For the small model only 8 calls could be judged, and 6 went wrong this way' },
        { lead: 'How far to trust it', text: 'made-up customers, text only, one run each' },
      ],
    },
    {
      title: 'One rule changed, then tested again',
      items: [
        { lead: 'The new rule', text: 'say the amount and the date, and save a promise only after a yes' },
        { lead: 'Gemini 3.5 Flash-Lite', text: 'saved a promise for an amount the customer had not heard in 10 of 20 calls before the rule, and in 0 of 20 after' },
        { lead: 'A side effect', text: 'Gemini more often saved the same promise twice. The bot no longer does that, but this second fix is not measured with a real model yet' },
        { lead: 'The small laptop model', text: 'too few calls to judge' },
        { lead: 'How far to trust it', text: '20 new stories with made-up customers, text only, one run per version' },
      ],
    },
    {
      title: 'How often is a detail misheard?',
      items: [
        { lead: 'The test', text: 'a computer voice said 1,008 made-up sentences with an amount, a date or a time, and a small free speech program wrote down what it heard' },
        { lead: 'Clear sound', text: '895 of 1,008 were right, and 17 came out as another, real-looking value' },
        { lead: 'Phone-like sound', text: '817 of 1,008 were right, and 51 came out as another value. With either sound, the rest could not be read' },
        { lead: 'The weak word', text: '"lakh" was heard right in only 16 of 80 sentences, even with clear sound' },
        { lead: 'How far to trust it', text: 'computer voices only, so this says nothing about real calls. A few sentences used odd wording on purpose ("eighty hundred"), and they make half of the wrong amounts' },
      ],
    },
    {
      title: 'Status',
      items: [
        { lead: 'Live', text: 'a web app with a Test Studio, a Bot Studio, a Monitor for pasted chats and a go-live checklist: 12 questions to answer before a bot calls real people' },
        { lead: 'On the command line', text: 'a practice bot driven by a real language model (local or Gemini), and 12 scripted calls against your own bot' },
        { lead: 'On your own computer', text: 'a talking page for the practice bot: tap, speak, correct what was heard, send, and the answer is read aloud. English only. The live Voice Agent Audit web app never uses the microphone' },
        { lead: 'Planned', text: 'checking the AI judge against human labels; there are none so far' },
        { lead: 'Software tests', text: '1,057 web tests and 1,490 Python unit tests pass. These test the tool, not a bot.' },
        { lead: 'Live site', text: 'checked once a day by one script, with written steps for going back if it breaks' },
        { lead: 'Stack', text: 'Python, pydantic, pytest, mypy, TypeScript, React, Vite, Vitest, GitHub Actions, Docker' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**The rules use word patterns, so they still misjudge some calls.** On 100 lines written on purpose to be hard, 23 were judged wrong; the rate on normal calls has not been measured. They are good-practice checks, not legal or compliance advice.',
    },
  ],
  demoDiffers:
    'This page runs a smaller set of rules on three fictional transcripts, live as you edit. The judge panel shows prepared text. The live app has the full set of rules, the fake callers and the demo bot.',
}

export default { meta, Demo, design }

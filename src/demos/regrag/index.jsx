import Demo from './Demo.jsx'

const meta = {
  slug: 'regrag',
  steps: [
    { title: 'Ask', body: 'Type a question about RBI KYC rules, or pick a sample. One sample has no answer in the documents.' },
    { title: 'Retrieve', body: 'BM25 ranks the passages in your browser and shows the top five with their scores.' },
    { title: 'Gate', body: 'An evidence gate abstains when the best score is under the threshold. Drag the slider to make it stricter or looser.' },
    { title: 'Cite', body: 'Read the extractive answer. Every sentence carries the number of the passage it came from.' },
  ],
}

// Written from the CiteClause README of 28 Dec 2026; numbers are listed in src/data/readmeNumbers.js.
const design = {
  headline: 'Search, double-check, then prove the answer or refuse',
  intro:
    'CiteClause (formerly RegRAG) searches 14 RBI regulations inside the browser. It shows the page behind every result, and refuses when the match is weak. An AI can then write a short answer, shown only if its quotes are really in the rules.',
  tldr: {
    problem:
      'Banking regulation is long and full of cross-references, and a confident wrong answer is costly. **Most "chat with a PDF" tools answer even when the document does not.**',
    approach:
      'Keyword search and meaning search run side by side, their lists are joined, and **a small model double-checks the best 5 passages**. If the match is still weak, the app says "not found". When asked, Gemini writes a short answer and must quote the rule. **Code checks each quote word for word, and one bad quote hides the whole answer.**',
    impact:
      'On 620 held-back questions the right passage was in the top 5 for **511**, against 482 for keyword search alone. After refusals it was shown for **442**. Search alone lets 38 of 189 trick questions through; Gemini itself turned away 37 of those, so **1 of 189** still got an answer.',
  },
  flow: {
    title: 'Question → two searches → double-check → strong enough? → page or "not found" → written answer, if its quotes are real',
    caption:
      'The regulations are cut into passages that remember their page. A question is searched by keyword and by meaning, the two lists are joined, and a small model re-reads the best 5. A gate then shows the passages or refuses. A written answer comes last, and only with proof.',
    stages: [
      {
        steps: [
          { id: 'docs', title: '14 regulations', lines: ['RBI Master Directions', '1,466 pages, saved by hand'] },
          { id: 'passages', title: 'Passages', core: true, lines: ['2,630 passages', 'split by clause, page kept'] },
          { id: 'question', title: 'Question', lines: ['"Is an Aadhaar number mandatory for KYC?"'] },
          { id: 'keyword', title: 'Keyword search', core: true, lines: ['BM25'], note: 'always on' },
        ],
      },
      {
        steps: [
          { id: 'meaning', title: 'Meaning search', core: true, lines: ['bge-small embeddings', 'runs in the browser'], note: 'optional download' },
          { id: 'join', title: 'Join and double-check', core: true, lines: ['Two lists joined', 'MiniLM re-reads the best 5'] },
          { id: 'gate', title: 'Evidence gate', core: true, lines: ['Is the match strong enough?', 'settings tuned on separate questions'] },
          { id: 'answer', title: 'Page, answer or "not found"', lines: ['Passages with page links', 'Gemini answer, if every quote checks out'] },
        ],
      },
    ],
    footnote: 'Search runs in the browser. Only a written answer, when someone asks for one, calls Gemini.',
  },
  workflow: [
    {
      title: 'Corpus',
      body: '14 RBI Master Directions, 1,466 pages, split by clause into 2,630 passages that keep their page. RBI blocks scripted downloads, so the PDFs are saved by hand.',
      tech: ['Python'],
    },
    {
      title: 'Search in the browser',
      body: 'BM25 finds the exact words and bge-small finds the same meaning in other words. The lists are joined, then a MiniLM model re-reads the best 5 passages against the question.',
      tech: ['BM25', 'bge-small', 'MiniLM', 'Transformers.js'],
    },
    {
      title: 'Gate and written answers',
      body: 'Below a set strength the app refuses. Above it, Gemini can write a short answer that quotes the rule. Code looks for each quote in the text, and hides the answer if one is missing.',
      tech: ['Gemini', 'structured output', 'Vercel functions'],
    },
    {
      title: 'Benchmark',
      body: '1,212 questions, including 282 trick questions the rules do not answer. The scores come from the 809 held back from tuning, and are written to a report in the repository.',
      tech: ['Node', 'GitHub Actions'],
    },
  ],
  swimlanes: {
    lanes: ['Prepare', 'Search', 'Verify', 'Output'],
    nodes: [
      { id: 'pdf', lane: 'Prepare', title: '14 RBI PDFs', sub: '1,466 pages' },
      { id: 'pass', lane: 'Prepare', title: 'Passages', sub: 'split by clause, page kept' },
      { id: 'q', lane: 'Search', title: 'Question', sub: 'typed or picked' },
      { id: 'both', lane: 'Search', title: 'Two searches', sub: 'keywords (BM25) and meaning (bge-small)' },
      { id: 'join', lane: 'Verify', title: 'Join the lists', sub: 'equal weight' },
      { id: 'check', lane: 'Verify', title: 'Double-check', sub: 'MiniLM re-reads the best 5' },
      { id: 'gate', lane: 'Verify', title: 'Evidence gate', sub: 'strong enough?' },
      { id: 'nf', lane: 'Output', title: '"Not found"', sub: 'refuse over guess' },
      { id: 'ans', lane: 'Output', title: 'Passages', sub: 'with page links' },
      { id: 'write', lane: 'Output', title: 'Written answer', sub: 'Gemini; hidden if a quote is not real' },
    ],
    edges: [
      { from: 'pdf', to: 'pass' }, { from: 'pass', to: 'both' }, { from: 'q', to: 'both' },
      { from: 'both', to: 'join', label: 'two lists' }, { from: 'join', to: 'check' }, { from: 'check', to: 'gate' },
      { from: 'gate', to: 'nf', label: 'no' }, { from: 'gate', to: 'ans', label: 'yes' },
      { from: 'ans', to: 'write', label: 'if asked' },
    ],
  },
  sequence: [
    { from: 'User', to: 'Keyword search', label: 'question' },
    { from: 'User', to: 'Meaning search', label: 'question, if switched on' },
    { from: 'Keyword search', to: 'Joined list', label: 'ranked passages' },
    { from: 'Meaning search', to: 'Joined list', label: 'ranked passages' },
    { from: 'Joined list', to: 'Double-check', label: 'best 5' },
    { from: 'Double-check', to: 'Evidence gate', label: 'match strength' },
    { from: 'Evidence gate', to: 'User', label: 'passages with pages, or "not found"' },
    { from: 'User', to: 'Gemini', label: 'asks for a short answer' },
    { from: 'Gemini', to: 'Quote check', label: 'answer with quotes' },
    { from: 'Quote check', to: 'User', label: 'answer shown, or hidden' },
  ],
  dataModel: [
    { entity: 'Regulation', fields: ['title', 'source', 'updated date', 'page count'] },
    { entity: 'Passage', fields: ['text', 'regulation', 'clause', 'page', 'embedding'] },
    { entity: 'Question', fields: ['text', 'kind (answerable or trick)', 'gold passages', 'split (tuning or scored)'] },
    { entity: 'Result', fields: ['passages', 'match strength', 'verdict (shown or refused)'] },
    { entity: 'WrittenAnswer', fields: ['text', 'quotes', 'page', 'quote check (shown or hidden)'] },
  ],
  decisions: [
    { title: 'Refuse over guess', body: 'In banking rules a confident wrong answer costs more than "not found". The app also reports how often its refusals are wrong.' },
    { title: 'An answer must prove itself', body: 'Gemini has to quote the rule, and plain code checks the quote. The model never gets to vouch for its own answer.' },
    { title: 'Score the real thing', body: 'The benchmark runs the same code as the app, so the scores describe what people use.' },
    { title: 'Small models that fit a phone', body: 'The first choice of re-ranker was too large for a phone. MiniLM is smaller and re-reads only 5 passages.' },
  ],
  info: [
    {
      title: 'Key results, on questions held back from tuning',
      items: [
        { lead: 'Right passage in the top 5', text: 'keyword 482 of 620, with meaning search 511 of 620' },
        { lead: 'Right passage shown and not refused', text: 'keyword 307, with meaning 404, with the double-check 442 of 620' },
        { lead: 'Good questions wrongly refused', text: 'keyword 269, with meaning 148, with the double-check 109 of 620' },
        { lead: 'Trick questions let through', text: 'keyword 44, with meaning 42, with the double-check 38 of 189' },
        { lead: 'Trick questions that still got a written answer', text: '1 of 189' },
        { lead: 'Written answers judged right', text: '53 of 58, by an AI judge on a random sample; 4 of 62 were hidden because the proof failed' },
        { lead: 'Not scored yet', text: 'the separate Python pipelines (classic, hybrid, agentic) are written and unit-tested, with no end-to-end scores' },
      ],
    },
    {
      title: 'Status',
      items: [
        { lead: 'Live site', text: 'a script checks the pages, the search and one written answer once a day (the answer only while Gemini has free quota left). GitHub sends an email if the check fails' },
        { lead: 'Answer server', text: 'has its own automatic tests with a fake Gemini: bad requests, the limit for one visitor, no quota left, and Gemini being down' },
        { lead: 'When Gemini fails', text: 'a model that fails twice in a row is left alone for a minute, so visitors do not wait for nothing' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**AI agents wrote the questions from the passages, and no person has verified them.** Code confirmed that each quoted answer is in its passage, and a second AI check removed 31 doubtful trick questions. Questions taken from the text are easier than real ones, so treat the scores as a comparison between methods.',
    },
  ],
  demoDiffers:
    'This page keeps only keyword search (BM25, written from scratch) over a small set of paraphrased KYC passages, with a slider for the gate. The live app searches the full regulations and adds meaning search, the double-check and written answers.',
}

export default { meta, Demo, design }

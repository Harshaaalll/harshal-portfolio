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

const design = {
  headline: 'Guardrails, retrieval and an evidence gate',
  intro:
    'A question-answering tool and benchmark for RBI banking rules. It answers with page citations, says "not found" when the documents do not support an answer, and is built to compare six RAG designs on the same questions (the end-to-end benchmark is pending).',
  tldr: {
    problem:
      'Banking regulation is a hard test for RAG: long documents, clauses that cross-reference each other, tables, amendments, and answers where a wrong reply is costly. **Most RAG demos show one pipeline working, and none says where it fails.**',
    approach:
      'Six designs (classic, hybrid, graph, agentic, STAIR-inspired and OKF-style) on **the same questions**, with six techniques to be added one at a time and scored before and after. An **evidence gate** refuses to answer when the sources do not support it, and everything runs on a CPU-only laptop through Ollama.',
    impact:
      'Early result: on **26 KYC questions** over a 373-chunk corpus, hybrid retrieval put the right page in the top 5 for **92%** of questions (96% on a looser page match), ahead of BM25 at 85% and dense search at 88%. **The end-to-end benchmark has not been run yet**, so its result tables are empty on purpose.',
  },
  flow: {
    title: 'Question → guardrails → rewrite → pipeline → rerank → evidence gate → cited answer or "not found"',
    caption:
      'A question is checked for scope and personal data, rewritten, and sent to one of six retrieval designs. The top chunks are reranked, and an evidence gate decides whether the sources really support an answer. If they do not, the system abstains instead of guessing.',
    stages: [
      {
        steps: [
          { id: 'question', title: 'Question', lines: ['About RBI Master Directions', '"Is an Aadhaar number mandatory for KYC?"'] },
          { id: 'guardrails', title: 'Input guardrails', core: true, lines: ['Refuse off-topic questions', 'Mask Aadhaar, PAN, phone', 'No legal or financial advice'] },
          { id: 'rewrite', title: 'Query rewriting', core: true, lines: ['Clearer standalone query', 'added as one measured technique, not assumed'] },
          { id: 'pipelines', title: 'Six pipelines', core: true, lines: ['Classic · Hybrid · Graph', 'Agentic · STAIR-inspired', 'OKF-style'], note: 'same questions for all' },
        ],
      },
      {
        steps: [
          { id: 'chunks', title: 'Top chunks + metadata', core: true, lines: ['BM25 + bge-m3 embeddings', 'fused by RRF', 'document, chapter, date'], note: 'hybrid recall@5 0.92' },
          { id: 'rerank', title: 'Reranker', core: true, lines: ['bge-reranker-v2-m3', 'reorders the top 20', 'low score can stop early'], note: 'threshold not tuned yet' },
          { id: 'gate', title: 'Evidence gate', core: true, lines: ['NLI check on each claim', 'LLM-judge fallback', 'number-grounding check'], note: 'abstain over guess' },
          { id: 'answer', title: 'Answer or "not found"', lines: ['Document and page citation', '"Updated as on" date shown', 'stale-source warning'], note: 'no unsupported claims' },
        ],
      },
    ],
    footnote: 'Early development: the gate and guardrails are unit-tested with fake models and not yet measured end to end.',
  },
  workflow: [
    {
      title: 'Corpus and chunking',
      body: '14 RBI Master Directions registered with source URL, date, page count and SHA-256 (RBI blocks scripted downloads, so files are saved by hand). Four are indexed so far, split by chapter and clause with document, chapter, date and amended-flag metadata.',
      tech: ['Python', 'ChromaDB', 'MANIFEST.json'],
    },
    {
      title: 'Retrieval and reranking',
      body: 'BM25 keyword search and bge-m3 dense search fused by reciprocal rank fusion, then reordered by a cross-encoder reranker. Classic and hybrid pipelines are written; graph, agentic, STAIR-inspired and OKF-style follow.',
      tech: ['rank-bm25', 'bge-m3', 'bge-reranker-v2-m3'],
    },
    {
      title: 'Evidence gate and guardrails',
      body: 'Answers need a document and page citation or the system abstains. Retrieved text is treated as data, never as instructions. Personal numbers are masked in inputs and logs, and a 20-item safety set covers advice, off-topic, injection and stale-source cases.',
      tech: ['NLI', 'LLM judge', 'config.yaml'],
    },
    {
      title: 'Evaluation',
      body: '57 seed golden questions, tagged (lookup, table, multi-hop, amendment, unanswerable), are written for the full benchmark and not scored yet; the 26-question retrieval check is a separate set. A seeded train/test split means thresholds are tuned on one half and reported on the other. RAGAS and DeepEval are planned in GitHub Actions with thresholds.',
      tech: ['RAGAS', 'DeepEval', 'GitHub Actions'],
    },
  ],
  swimlanes: {
    lanes: ['Input', 'Retrieval', 'Verification', 'Output'],
    nodes: [
      { id: 'q', lane: 'Input', title: 'Question', sub: 'about RBI Master Directions' },
      { id: 'guard', lane: 'Input', title: 'Input guardrails', sub: 'scope, PII masking, no advice' },
      { id: 'rewrite', lane: 'Input', title: 'Query rewriting', sub: 'measured as one technique' },
      { id: 'pipe', lane: 'Retrieval', title: 'Six pipelines', sub: 'classic, hybrid, graph, agentic, STAIR-inspired, OKF-style' },
      { id: 'hybrid', lane: 'Retrieval', title: 'BM25 + bge-m3', sub: 'fused by reciprocal rank fusion' },
      { id: 'rerank', lane: 'Retrieval', title: 'Reranker', sub: 'bge-reranker-v2-m3 reorders candidates' },
      { id: 'gate', lane: 'Verification', title: 'Evidence gate', sub: 'NLI per claim, LLM-judge fallback' },
      { id: 'num', lane: 'Verification', title: 'Number grounding', sub: 'every figure must be in a source' },
      { id: 'ans', lane: 'Output', title: 'Cited answer', sub: 'document + page, "updated as on" date' },
      { id: 'nf', lane: 'Output', title: '"Not found"', sub: 'abstain over guess' },
    ],
    edges: [
      { from: 'q', to: 'guard' }, { from: 'guard', to: 'rewrite' }, { from: 'rewrite', to: 'pipe' },
      { from: 'pipe', to: 'hybrid', label: 'e.g. hybrid' }, { from: 'hybrid', to: 'rerank', label: 'top chunks' },
      { from: 'rerank', to: 'gate' }, { from: 'gate', to: 'num' },
      { from: 'num', to: 'ans', label: 'supported' }, { from: 'gate', to: 'nf', label: 'not supported' },
    ],
  },
  sequence: [
    { from: 'User', to: 'Guardrails', label: 'question' },
    { from: 'Guardrails', to: 'Rewriter', label: 'in scope, PII masked' },
    { from: 'Rewriter', to: 'Retriever', label: 'standalone query' },
    { from: 'Retriever', to: 'Reranker', label: 'candidate chunks + metadata' },
    { from: 'Reranker', to: 'Evidence gate', label: 'top chunks' },
    { from: 'Evidence gate', to: 'LLM (Ollama)', label: 'supported: draft with citations' },
    { from: 'LLM (Ollama)', to: 'Evidence gate', label: 'claims checked' },
    { from: 'Evidence gate', to: 'User', label: 'cited answer or "not found"' },
  ],
  dataModel: [
    { entity: 'SourceDocument', fields: ['title', 'source URL', 'date', 'page count', 'SHA-256 (MANIFEST.json)'] },
    { entity: 'Chunk', fields: ['text', 'document', 'chapter', 'clause', 'page', 'date', 'amended flag'] },
    { entity: 'GoldenQuestion', fields: ['question', 'tag (lookup, table, multi-hop, amendment, unanswerable)', 'gold pages', 'split (train/test)'] },
    { entity: 'Answer', fields: ['text', 'citations (document, page)', 'gate verdict', 'updated-as-on date'] },
  ],
  decisions: [
    {
      title: 'Measure, don\'t claim',
      body: 'Six techniques (chunking, metadata, hybrid search, query rewriting, reranking, strict prompt) are added one at a time with a before-and-after score, and the result tables stay empty until a number is measured.',
    },
    { title: 'Abstain over guess', body: 'An evidence gate refuses to answer when the retrieved sources do not support it, and every claim needs a document and page citation.' },
    {
      title: 'Local first',
      body: 'Query time runs on a CPU-only laptop with Ollama (qwen3:4b). Cloud models are optional, used only for one-time indexing or judging, and flagged wherever used.',
    },
    { title: 'Retrieved text is data', body: 'Passages are never treated as instructions, and personal numbers are masked in inputs and logs.' },
    { title: 'Honest evaluation', body: 'Every golden question is checked against the source PDF page by an LLM, not a human, and the README says so.' },
  ],
  info: [
    {
      title: 'Key results (early)',
      items: [
        {
          lead: 'Retrieval check, 26 questions, 373 chunks, recall@5 (strict / loose)',
          text: 'BM25 0.85 / 0.96, dense 0.88 / 0.92, hybrid 0.92 / 0.96, hybrid with reranker 0.92 / 0.96',
        },
        { lead: 'At rank 1', text: 'hybrid 0.69 / 0.88 against 0.58 / 0.69 for BM25 alone' },
        { lead: 'Reranker limit', text: 'it only reorders the same 20 candidates, so it cannot raise recall at 20' },
        {
          lead: 'Smoke test, not a measurement',
          text: 'with a small qwen3:1.7b model, 1 lookup was answered with a page citation, 3 unanswerable questions were correctly refused, and 1 multi-hop question was wrongly refused',
        },
        { lead: 'Stack', text: 'Python, Ollama, bge-m3, ChromaDB, rank-bm25, FastAPI, GitHub Actions; planned: LightRAG, RAGAS, DeepEval' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**Treat the differences between retrieval rows as noise.** Only 26 questions were used (one question is about 4 points), the corpus is small, the questions follow the document\'s own wording, and the gold pages were checked by an LLM rather than a person. The full benchmark across all six pipelines has not been run, and the project is in early development.',
    },
  ],
  demoDiffers:
    'This browser demo keeps only the keyword half of retrieval (BM25, written from scratch) over a small set of paraphrased KYC passages. The evidence gate is a score threshold plus term coverage instead of NLI, and the answer is extractive sentences instead of an Ollama-generated reply. No model, embedding or server is involved.',
}

export default { meta, Demo, design }

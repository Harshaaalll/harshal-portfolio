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
    'A question is checked for scope and personal data, rewritten, and sent to one of six retrieval designs over RBI Master Directions. The top chunks are reranked, and an evidence gate decides whether the sources really support an answer. If they do not, the system abstains instead of guessing. Query time runs on a CPU-only laptop through Ollama.',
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
    { title: 'Measure, don\'t claim', body: 'Techniques (chunking, metadata, hybrid search, query rewriting, reranking, strict prompt) are added one at a time with a before-and-after score, and result tables stay empty until a number is measured.' },
    { title: 'Abstain over guess', body: 'An evidence gate refuses to answer when the retrieved sources do not support it, and every claim needs a document and page citation.' },
    { title: 'Local first', body: 'Query time runs on a CPU-only laptop with Ollama. Cloud models are optional, used only for one-time indexing or judging, and flagged wherever used.' },
    { title: 'Retrieved text is data', body: 'Passages are never treated as instructions, and personal numbers are masked in inputs and logs.' },
  ],
  demoDiffers:
    'This browser demo keeps only the keyword half of retrieval (BM25, written from scratch) over a small set of paraphrased KYC passages. The evidence gate is a score threshold plus term coverage instead of NLI, and the answer is extractive sentences instead of an Ollama-generated reply. No model, embedding or server is involved.',
}

export default { meta, Demo, design }

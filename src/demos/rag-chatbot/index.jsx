import RagDemo from './RagDemo.jsx'

const meta = {
  slug: 'rag-chatbot',
  steps: [
    { title: 'Load docs', body: 'Load the four fictional company documents: a handbook, a leave policy, a travel FAQ and an IT guide.' },
    { title: 'Chunk', body: 'Move the chunk-size slider and watch the documents re-split into sentence-aligned chunks.' },
    { title: 'Ask', body: 'Ask a question. BM25 ranks the chunks and the answer quotes the best sentences with their sources.' },
    { title: 'Follow up', body: 'Ask "What about sick leave?" or "Does it need a doctor\'s note?" and see the question rewritten from memory.' },
  ],
}

const design = {
  headline: 'Two-phase RAG with conversational memory, fully on a laptop',
  intro:
    'Built at DG Liger Consulting. Analysts needed answers from confidential client PDFs without sending anything to a cloud API, so every stage ran locally: an index built once per document set, and a query path that rewrites follow-ups, retrieves, and generates a grounded answer with a quantised local model.',
  swimlanes: {
    lanes: ['Indexing (once)', 'Query (per question)', 'Local model'],
    nodes: [
      { id: 'pdf', lane: 'Indexing (once)', title: 'PDF loaders', sub: 'Client PDFs and web pages' },
      { id: 'split', lane: 'Indexing (once)', title: 'Recursive splitter', sub: 'Overlapping, sentence-aware chunks' },
      { id: 'embed', lane: 'Indexing (once)', title: 'Embeddings', sub: 'all-MiniLM-L6-v2 on CPU' },
      { id: 'faiss', lane: 'Indexing (once)', title: 'FAISS index', sub: 'Persisted to disk' },
      { id: 'q', lane: 'Query (per question)', title: 'User question', sub: 'Often a follow-up' },
      { id: 'mem', lane: 'Query (per question)', title: 'Question rewriter', sub: 'ConversationalRetrievalChain + buffer memory' },
      { id: 'ret', lane: 'Query (per question)', title: 'Retrieve top-k', sub: 'FAISS similarity search' },
      { id: 'ans', lane: 'Query (per question)', title: 'Answer + sources', sub: 'Stored back to memory' },
      { id: 'llm', lane: 'Local model', title: 'StableLM Zephyr 3B', sub: 'Quantised GGUF via llama.cpp' },
    ],
    edges: [
      { from: 'pdf', to: 'split' },
      { from: 'split', to: 'embed' },
      { from: 'embed', to: 'faiss' },
      { from: 'q', to: 'mem', label: 'with chat history' },
      { from: 'mem', to: 'ret', label: 'standalone query' },
      { from: 'faiss', to: 'ret', label: 'vectors' },
      { from: 'ret', to: 'llm', label: 'question + chunks' },
      { from: 'llm', to: 'ans', label: 'grounded answer' },
      { from: 'ans', to: 'mem', label: 'memory loop' },
    ],
  },
  sequence: [
    { from: 'Analyst', to: 'Chain', label: '"And what about the fees?"' },
    { from: 'Chain', to: 'Memory', label: 'load chat history' },
    { from: 'Chain', to: 'Local LLM', label: 'rewrite into a standalone question' },
    { from: 'Chain', to: 'FAISS', label: 'embed query, similarity search' },
    { from: 'FAISS', to: 'Chain', label: 'top-k chunks' },
    { from: 'Chain', to: 'Local LLM', label: 'question + retrieved context' },
    { from: 'Local LLM', to: 'Chain', label: 'grounded answer' },
    { from: 'Chain', to: 'Memory', label: 'save question and answer' },
    { from: 'Chain', to: 'Analyst', label: 'answer with source citations' },
  ],
  dataModel: [
    { entity: 'Document', fields: ['source path', 'loader type', 'pages'] },
    { entity: 'Chunk', fields: ['text', 'source document', 'page', 'embedding vector'] },
    { entity: 'ChatTurn', fields: ['question', 'standalone question', 'answer', 'source chunks'] },
    { entity: 'Memory', fields: ['ordered chat turns for the session'] },
  ],
  decisions: [
    { title: 'Local inference only', body: 'Client confidentiality ruled out cloud APIs. A quantised StableLM Zephyr 3B in GGUF format ran on ordinary laptops, shrinking the model from 6 GB to 2 GB.' },
    { title: 'Rewrite before retrieving', body: 'A follow-up such as "and the fees?" retrieves nothing useful on its own. ConversationalRetrievalChain rewrites it with the chat history into a standalone question first.' },
    { title: 'Small CPU embedding model', body: 'all-MiniLM-L6-v2 is small and fast enough to embed the whole document set on CPU, which kept the system laptop-friendly.' },
    { title: 'Persisted FAISS index', body: 'Indexing runs once; the index is saved to disk so later sessions start instantly.' },
  ],
  demoDiffers:
    'The browser demo swaps embeddings and FAISS for BM25 keyword retrieval, the LLM rewriter for a few transparent rewrite rules, and generation for extractive answers that quote the source sentences. It runs on four fictional documents, entirely in your browser.',
}

export default { meta, Demo: RagDemo, design }

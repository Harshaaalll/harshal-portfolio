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
  headline: 'Two-phase RAG pipeline with conversational memory, fully on a laptop',
  intro:
    "Built at DG Liger Consulting: a retrieval-augmented chatbot over proprietary client PDFs. LangChain's ConversationalRetrievalChain handles multi-turn questions, and StableLM Zephyr 3B runs locally, so there are no external API calls and no data leaves the network.",
  tldr: {
    problem:
      "A consulting firm had 30+ proprietary client PDFs, and analysts lost hours searching them for specific facts. They could not use ChatGPT: **client confidentiality forbids cloud APIs**.",
    approach:
      'A chatbot that **retrieves before it generates**. Every PDF is embedded into a local vector database, the most relevant chunks are retrieved for each question, and a small local LLM writes a grounded answer, with **full conversation memory**.',
    impact:
      'Analysts query proprietary documents in seconds. **No data leaves the network.** Multi-turn dialogue means follow-ups such as "and what about the fees?" just work. It runs on standard hardware thanks to 4-bit quantisation.',
  },
  flow: {
    title: 'Indexing phase (one-time) + Query phase (per question)',
    caption:
      'A RAG system has two separate workflows. The first row runs once, when documents are added. The second row runs every time a user asks a question.',
    stages: [
      {
        label: 'Phase 1 · Indexing (run once per document)',
        steps: [
          { id: 'pdf', title: 'PDF Documents', lines: ['Proprietary client docs', '+ web pages'] },
          { id: 'split', title: 'Recursive Splitter', lines: ['500 chars · 50 overlap', 'Sentence-boundary aware'] },
          { id: 'embed', title: 'Embeddings', core: true, lines: ['all-MiniLM-L6-v2', '384-dim vectors'] },
          { id: 'faiss', title: 'FAISS Index', core: true, lines: ['In-memory ANN search', 'Persisted to disk'] },
        ],
      },
      {
        label: 'Phase 2 · Query (run per user question)',
        steps: [
          { id: 'question', title: 'User Question', lines: ['"What about the fees?"'], note: 'often ambiguous!' },
          { id: 'rewrite', title: 'Question Rewriter', core: true, lines: ['+ ConvBufferMemory'], note: '→ standalone query' },
          { id: 'retrieve', title: 'FAISS Retrieve', lines: ['Top-k similar chunks', 'Cosine similarity'] },
          { id: 'llm', title: 'StableLM Zephyr 3B', core: true, lines: ['GGUF Q4_K_M · local', 'Grounded generation'] },
          { id: 'answer', title: 'Grounded Answer', core: true, lines: ['+ Source citations', 'Stored to memory'] },
        ],
      },
    ],
    links: [
      { from: 'faiss', to: 'retrieve', label: 'retrieved at query time' },
      { from: 'answer', to: 'rewrite', label: "conversation memory loop: every question and answer pair informs the next question's rewriting" },
    ],
  },
  workflow: [
    {
      title: 'Load & chunk documents',
      body: 'LangChain document loaders read PDFs and web pages. RecursiveCharacterTextSplitter cuts them into 500-character chunks with a 50-character overlap, respecting sentence boundaries.',
      tech: ['LangChain', 'RecursiveCharacterTextSplitter'],
    },
    {
      title: 'Embed every chunk',
      body: 'all-MiniLM-L6-v2 turns each chunk into a 384-dim vector. Small, fast and surprisingly accurate: chosen so that embedding the whole document set takes minutes, not hours, on a CPU.',
      tech: ['sentence-transformers', '384-dim'],
    },
    {
      title: 'Build FAISS index',
      body: 'Vectors go into an in-memory FAISS index for sub-millisecond similarity search. The index is saved to disk, so later runs start instantly.',
      tech: ['FAISS', 'IndexFlatL2'],
    },
    {
      title: 'Rewrite follow-ups',
      body: 'A question like "and what about the fees?" has no context on its own and retrieves nothing useful. ConversationalRetrievalChain combines it with the chat history and rewrites it into a standalone query the retriever can use.',
      tech: ['ConversationalRetrievalChain', 'BufferMemory'],
    },
    {
      title: 'Retrieve top-k chunks',
      body: 'The rewritten question is embedded with the same model, and FAISS returns the top-k most similar chunks. These become the grounding context for the LLM.',
      tech: ['FAISS similarity_search', 'top-k'],
    },
    {
      title: 'Generate grounded answer',
      body: 'StableLM Zephyr 3B (4-bit quantised, GGUF) receives the question and the retrieved chunks and writes an answer grounded in them. The source chunks are shown as citations.',
      tech: ['StableLM Zephyr 3B', 'llama.cpp'],
    },
  ],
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
    {
      title: 'Local inference only',
      body: 'Client confidentiality ruled out cloud APIs. A quantised StableLM Zephyr 3B in GGUF format ran on ordinary laptops without a GPU, shrinking the model from 6 GB to 2 GB.',
    },
    { title: 'Small CPU embedding model', body: 'all-MiniLM-L6-v2 is small and fast enough to embed the whole document set on a CPU, which kept the system laptop-friendly.' },
    { title: 'Persisted FAISS index', body: 'Indexing runs once. The saved index is loaded from disk, so a new session never re-embeds the documents.' },
  ],
  info: [
    {
      title: 'Why ConversationalRetrievalChain matters',
      items: [
        { text: 'Standard RetrievalQA treats each question in isolation.' },
        { text: 'Follow-up questions like **"What about the fees?"** have no context without history.' },
        { text: 'ConversationalRetrievalChain rephrases follow-up questions into standalone queries before searching.' },
        { text: 'ConversationBufferMemory stores the full conversation history.' },
        { text: 'Result: the chatbot keeps a coherent multi-turn dialogue across a session.' },
      ],
    },
    {
      title: 'Why StableLM Zephyr 3B?',
      items: [
        { lead: 'Local inference', text: 'No API costs, no delay from external calls, no data privacy risk.' },
        { lead: 'Q4_K_M quantisation', text: '4-bit weights shrink the model from 6 GB to 2 GB, so it fits on standard hardware.' },
        { lead: 'GGUF format', text: 'Optimised for CPU inference through llama.cpp.' },
        { lead: 'Instruction-tuned', text: 'The Zephyr variant is fine-tuned to follow instructions and stay grounded.' },
        { lead: 'Trade-off', text: 'Smaller than GPT-4, but enough for grounded Q&A over retrieved context.' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: 'The most important design decision was **local inference over API calls**. Running StableLM Zephyr locally in GGUF format means no ongoing API costs, no network delay, and no risk of sending proprietary client documents to outside servers. For a consulting firm handling sensitive client PDFs, this was not optional: it was the only correct architecture.',
    },
  ],
  demoDiffers:
    'The browser demo swaps embeddings and FAISS for BM25 keyword retrieval, the LLM rewriter for a few transparent rewrite rules, and generation for extractive answers that quote the source sentences. It runs on four fictional documents, entirely in your browser.',
}

export default { meta, Demo: RagDemo, design }

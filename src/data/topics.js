// The Projects page's topic tabs (grouping approved by Harshal, 28 Dec 2026). Every built project sits in
// exactly one topic; pages.test.jsx fails if a new project is left out.
export const topics = [
  { id: 'voice', label: 'Voice', slugs: ['negotiation-gate', 'voice-agent-audit', 'urdu-asr'] },
  { id: 'agents', label: 'Agents', slugs: ['sanwaad', 'opsagent', 'nvidia-catalog'] },
  {
    id: 'rag',
    label: 'RAG & documents',
    slugs: ['regrag', 'kg-rag', 'lma-clause', 'autotransflow', 'medical-bill-ocr', 'rag-chatbot', 'career-copilot'],
  },
  {
    id: 'ml',
    label: 'ML & data',
    slugs: ['cricket-ai', 'airfare-ml', 'hastkala-setu', 'market-sentiment', 'audit-insight', 'hydrera', 'road-safety', 'stemcells-dbms'],
  },
]

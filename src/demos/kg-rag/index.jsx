import Demo from './Demo.jsx'

const meta = {
  slug: 'kg-rag',
  steps: [
    { title: 'Ask', body: 'Type a legal question or pick a sample. The cases and statutes are fictional.' },
    { title: 'Search', body: 'BM25 over case summaries picks the seed cases, highlighted in the graph.' },
    { title: 'Expand graph', body: 'Citation, overruling and shared-statute edges pull in related cases. Toggle expansion to compare.' },
    { title: 'IRAC answer', body: 'Read the Issue, Rule, Application, Conclusion answer filled from the retrieved cases, with citations.' },
  ],
}

const design = {
  headline: 'Knowledge graph plus hybrid retrieval, then IRAC-constrained generation',
  intro:
    'A new case or legal question enters on the left. Entity extraction finds statutes, parties and legal concepts. Two retrieval paths run in parallel: Cypher queries over a Neo4j typed property graph for structure, and Vespa hybrid search (BM25 plus InLegalBERT embeddings) for meaning. Their results are merged and passed to Mistral 7B, which must answer in Issue, Rule, Application, Conclusion form.',
  swimlanes: {
    lanes: ['Input', 'Graph path', 'Search path', 'Generation'],
    nodes: [
      { id: 'case', lane: 'Input', title: 'New case or query', sub: 'case description' },
      { id: 'ner', lane: 'Input', title: 'Entity extraction', sub: 'statutes, parties, judges, concepts' },
      { id: 'kg', lane: 'Graph path', title: 'Neo4j knowledge graph', sub: 'typed nodes; CITES, OVERRULES, INTERPRETS' },
      { id: 'cypher', lane: 'Graph path', title: 'NER-to-Cypher traversal', sub: 'structural matches' },
      { id: 'vespa', lane: 'Search path', title: 'Vespa index', sub: 'BM25 + InLegalBERT embeddings' },
      { id: 'hyb', lane: 'Search path', title: 'Hybrid ranking', sub: 'lexical + semantic scores' },
      { id: 'merge', lane: 'Generation', title: 'Context assembly', sub: 'merge, deduplicate, rank' },
      { id: 'irac', lane: 'Generation', title: 'Mistral 7B, IRAC', sub: 'Issue, Rule, Application, Conclusion' },
    ],
    edges: [
      { from: 'case', to: 'ner' }, { from: 'ner', to: 'cypher', label: 'entities' }, { from: 'kg', to: 'cypher' },
      { from: 'ner', to: 'hyb', label: 'query text' }, { from: 'vespa', to: 'hyb' },
      { from: 'cypher', to: 'merge' }, { from: 'hyb', to: 'merge' }, { from: 'merge', to: 'irac', label: 'context' },
    ],
  },
  sequence: [
    { from: 'User', to: 'NER', label: 'case description' },
    { from: 'NER', to: 'Neo4j', label: 'Cypher query from entities' },
    { from: 'NER', to: 'Vespa', label: 'hybrid BM25 + embedding query' },
    { from: 'Neo4j', to: 'Assembler', label: 'linked precedents and statutes' },
    { from: 'Vespa', to: 'Assembler', label: 'similar cases' },
    { from: 'Assembler', to: 'Mistral 7B', label: 'merged context, IRAC instruction' },
    { from: 'Mistral 7B', to: 'User', label: 'structured IRAC analysis' },
  ],
  dataModel: [
    { entity: 'Case', fields: ['title', 'court', 'date', 'text', 'verdict', 'embedding (InLegalBERT)'] },
    { entity: 'Statute', fields: ['act', 'section', 'text'] },
    { entity: 'Judge / Party / Concept', fields: ['name', 'type'] },
    { entity: 'Relationship', fields: ['CITES', 'OVERRULES', 'INTERPRETS', 'APPLIES', 'from', 'to'] },
  ],
  decisions: [
    { title: 'Knowledge graph over pure vectors', body: 'Legal reasoning needs typed relationships. Vector similarity alone cannot tell citing a case from overruling it.' },
    { title: 'InLegalBERT over a general encoder', body: 'Domain-specific legal embeddings capture terminology that general-purpose models miss.' },
    { title: 'IRAC constraint', body: 'Forcing Issue, Rule, Application, Conclusion keeps the model from writing ungrounded legal opinions.' },
    { title: 'Report more than accuracy', body: 'Against GraphMERT, accuracy hid a collapse into one verdict class; MCC and Cohen\'s kappa are reported alongside it.' },
  ],
  demoDiffers:
    'The browser demo uses a small fictional graph instead of real Supreme Court cases. Search is BM25 plus a one-hop graph bonus written from scratch, the layout is a hand-written force simulation, and the IRAC answer is a fixed template filled from the retrieved cases rather than Mistral 7B output.',
}

export default { meta, Demo, design }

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
    'A hybrid pipeline: a Neo4j legal knowledge graph, Vespa hybrid search (BM25 plus InLegalBERT) and Mistral 7B constrained to IRAC form. It was benchmarked against GraphMERT on a 1,000-case corpus.',
  tldr: {
    problem:
      "**50M backlogged cases** in Indian courts. Generic RAG systems miss legal structure: they can't tell citing a statute from applying a precedent. Legal reasoning needs typed relationships, not just similarity search.",
    approach:
      'Neo4j typed property graph (**7 node types, 8 relationships**). Hybrid retrieval: NER-Cypher queries against the KG plus Vespa BM25 + InLegalBERT semantic search. **IRAC-constrained Mistral 7B** generates structured legal analysis.',
    impact:
      "**211 statutes, 1,285 precedents** indexed. Balanced verdict predictions vs GraphMERT's class collapse (92.4% in one class). Parser recovers 55% of UNKNOWN predictions. Always report MCC and Cohen's κ.",
  },
  flow: {
    title: 'Knowledge Graph + Vespa hybrid retrieval → IRAC-constrained generation',
    caption:
      'A new case enters on the left. Entity extraction identifies statutes, parties, and legal concepts. Two parallel retrieval paths, Neo4j KG (structural) and Vespa (semantic), converge to assemble context for IRAC-constrained Mistral 7B generation.',
    stages: [
      {
        steps: [
          { id: 'case', title: 'New Case', lines: ['Case description', 'Legal query'] },
          { id: 'ner', title: 'Entity Extraction', core: true, lines: ['NER for statutes', 'Parties · legal concepts'], note: 'typed entity recognition' },
        ],
      },
      {
        label: 'Two retrieval paths',
        parallel: true,
        steps: [
          { id: 'neo4j', title: 'Neo4j KG', core: true, lines: ['7 node types · 8 relationships', 'Cypher graph traversal'], note: 'MERGE for density · 11.1 mean degree' },
          { id: 'vespa', title: 'Vespa Search', core: true, lines: ['BM25 + InLegalBERT', '768-dim embeddings'], note: 'hybrid semantic + lexical' },
        ],
      },
      {
        steps: [
          { id: 'context', title: 'Context Assembly', lines: ['Merge KG + Vespa', 'Deduplicate · rank'] },
          { id: 'irac', title: 'IRAC Mistral 7B', core: true, lines: ['Issue · Rule', 'Application · Conclusion', 'Structured verdict'], note: 'prevents hallucination' },
        ],
      },
    ],
    footnote: "GraphMERT's 92.4% accuracy was illusory: predictions collapsed to one class. KG-RAG produces balanced recall.",
  },
  workflow: [
    {
      title: 'Entity extraction',
      body: 'NER identifies statutes, parties, judges, legal concepts, and case metadata from raw case text. Typed entities enable structured KG queries.',
      tech: ['NER', 'typed entity recognition'],
    },
    {
      title: 'Knowledge graph',
      body: 'Neo4j typed property graph with 7 node types and 8 relationship types. MERGE operations ensure graph density (11.1 mean degree). 211 statutes, 1,285 precedents indexed.',
      tech: ['Neo4j', 'Cypher', 'MERGE'],
    },
    {
      title: 'Vespa indexing',
      body: 'Case texts embedded with InLegalBERT (768-d, domain-specific legal embeddings). Indexed in Vespa for hybrid BM25 + semantic search.',
      tech: ['InLegalBERT', 'Vespa', '768-d'],
    },
    {
      title: 'Hybrid retrieval',
      body: 'Parallel retrieval: NER-Cypher queries traverse the KG for structural matches. Vespa combines BM25 lexical + InLegalBERT semantic scores. Results are merged and deduplicated.',
      tech: ['Cypher + Vespa hybrid'],
    },
    {
      title: 'IRAC generation',
      body: 'Mistral 7B constrained to IRAC format (Issue, Rule, Application, Conclusion). Sliding window attention handles long legal contexts. Structured output prevents hallucination.',
      tech: ['Mistral 7B', 'IRAC constraint'],
    },
    {
      title: 'Evaluation',
      body: "Benchmarked against GraphMERT. Report MCC and Cohen's κ alongside accuracy. Parser recovers 55% of UNKNOWN predictions through rule-based post-processing.",
      tech: ['MCC', "Cohen's κ", 'parser recovery'],
    },
  ],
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
    {
      title: 'Knowledge graph (KG) over pure vector search',
      body: 'Legal reasoning needs typed relationships (cites, overrules, interprets). Vector similarity alone cannot tell citing a case from overruling it.',
    },
    {
      title: 'InLegalBERT over MiniLM',
      body: 'Domain-specific legal embeddings capture legal terminology that general-purpose models such as MiniLM miss.',
    },
    {
      title: 'IRAC constraint',
      body: 'Forcing structured legal reasoning (Issue → Rule → Application → Conclusion) keeps the model from writing ungrounded legal opinions.',
    },
    {
      title: 'MERGE for graph density',
      body: 'Neo4j MERGE operations reuse nodes instead of duplicating them, which gives a denser, more connected knowledge graph (11.1 mean degree).',
    },
    {
      title: 'Mistral over LLaMA',
      body: 'Sliding window attention handles the long context lengths typical of legal documents more efficiently.',
    },
    {
      title: 'Report more than accuracy',
      body: "Against GraphMERT, accuracy hid a collapse into one verdict class; MCC and Cohen's kappa are reported alongside it.",
    },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { lead: '211 statutes', text: 'Indexed in Neo4j with typed relationships' },
        { lead: '1,285 precedents', text: 'Linked via CITES, OVERRULES, INTERPRETS edges' },
        { lead: '11.1 mean degree', text: 'Dense graph connectivity from MERGE operations' },
        { lead: 'Balanced predictions', text: "KG-RAG avoids GraphMERT's class collapse" },
        { lead: 'Parser recovers 55%', text: 'Rule-based post-processing salvages UNKNOWN verdicts' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: "**GraphMERT's accuracy was illusory: 92.4% of predictions fell into one class.** High accuracy masked complete failure on minority classes. KG-RAG produced balanced recall across all verdict types. The lesson: **always report MCC and Cohen's κ** alongside accuracy. A model that predicts \"allowed\" every time gets 92.4% accuracy but is legally useless.",
    },
    {
      label: 'Repository',
      text: '**Private repository**: BITS Pilani Study Project under Prof. Hrishikesh Rajesh Terdalkar. CS F266: Study Project, Hyderabad Campus.',
    },
  ],
  demoDiffers:
    'The browser demo uses a small fictional graph instead of real Supreme Court cases. Search is BM25 plus a one-hop graph bonus written from scratch, the layout is a hand-written force simulation, and the IRAC answer is a fixed template filled from the retrieved cases rather than Mistral 7B output.',
}

export default { meta, Demo, design }

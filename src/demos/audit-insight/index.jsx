import AuditDemo from './AuditDemo.jsx'

const meta = {
  slug: 'audit-insight',
  steps: [
    { title: 'Load findings', body: 'Load fictional audit observations or paste your own, one per line.' },
    { title: 'Score', body: 'Each finding gets a sentiment label and a risk score you can trace to its words.' },
    { title: 'Cluster', body: 'Similar findings are grouped with TF-IDF and k-means, and plotted in two dimensions.' },
    { title: 'Review themes', body: 'Read each theme’s keywords, filter the risk table, and inspect single findings.' },
  ],
}

const design = {
  headline: 'One preprocessing step, three parallel analyses (sentiment, topics, clusters), one dashboard.',
  intro:
    'Audit Insight ingests raw audit observations from CSV, cleans them with spaCy, then runs three analyses side by side: a RoBERTa transformer for sentiment with confidence, Gensim LDA for latent topics, and TF-IDF vectors reduced with SVD and t-SNE and grouped with KMeans. Results merge into one CSV and an interactive Streamlit dashboard, with a CLI for batch runs.',
  swimlanes: {
    lanes: ['Ingest', 'Preprocess', 'Analyse', 'Present'],
    nodes: [
      { id: 'csv', lane: 'Ingest', title: 'Audit CSV', sub: 'Observations, findings, recommendations' },
      { id: 'valid', lane: 'Ingest', title: 'Validation', sub: 'Text column, missing values' },
      { id: 'spacy', lane: 'Preprocess', title: 'spaCy', sub: 'Tokenise, lemmatise, stop words' },
      { id: 'roberta', lane: 'Analyse', title: 'RoBERTa sentiment', sub: 'Three classes with confidence' },
      { id: 'lda', lane: 'Analyse', title: 'Gensim LDA', sub: 'Latent topics, coherence scoring' },
      { id: 'km', lane: 'Analyse', title: 'TF-IDF → SVD → t-SNE → KMeans', sub: 'Groups of similar findings' },
      { id: 'merge', lane: 'Present', title: 'Results CSV', sub: 'Merged, export-ready' },
      { id: 'ui', lane: 'Present', title: 'Streamlit + CLI', sub: 'Upload, explore, export' },
    ],
    edges: [
      { from: 'csv', to: 'valid' },
      { from: 'valid', to: 'spacy' },
      { from: 'spacy', to: 'roberta', label: 'clean text' },
      { from: 'spacy', to: 'lda', label: 'tokens' },
      { from: 'spacy', to: 'km', label: 'tokens' },
      { from: 'roberta', to: 'merge' },
      { from: 'lda', to: 'merge' },
      { from: 'km', to: 'merge' },
      { from: 'merge', to: 'ui' },
    ],
  },
  sequence: [
    { from: 'Auditor', to: 'Dashboard', label: 'Upload findings CSV' },
    { from: 'Dashboard', to: 'Preprocessor', label: 'Raw text column' },
    { from: 'Preprocessor', to: 'Sentiment model', label: 'Clean sentences' },
    { from: 'Preprocessor', to: 'Topic model', label: 'Token lists' },
    { from: 'Preprocessor', to: 'Clusterer', label: 'Token lists' },
    { from: 'Clusterer', to: 'Dashboard', label: 'Cluster ids and 2-D coordinates' },
    { from: 'Topic model', to: 'Dashboard', label: 'Topic-word distributions' },
    { from: 'Sentiment model', to: 'Dashboard', label: 'Label and confidence' },
    { from: 'Dashboard', to: 'Auditor', label: 'Charts and merged CSV' },
  ],
  dataModel: [
    { entity: 'Finding', fields: ['finding_id', 'text', 'clean_text'] },
    { entity: 'Sentiment', fields: ['finding_id', 'label', 'confidence'] },
    { entity: 'Topic', fields: ['topic_id', 'top_words[]', 'finding_weights'] },
    { entity: 'Cluster', fields: ['finding_id', 'cluster_id', 'x', 'y'] },
  ],
  decisions: [
    { title: 'Three views of the same text', body: 'Sentiment says how bad, topics say what about, clusters say which findings belong together. Running them in parallel keeps each simple and lets one fail without blocking the others.' },
    { title: 'Transformer for tone, classical methods for structure', body: 'A pretrained RoBERTa handles nuanced wording; LDA and TF-IDF clustering are cheap, interpretable and fine on short audit texts.' },
    { title: 'Reduce before clustering and plotting', body: 'SVD shrinks the sparse TF-IDF space, and t-SNE gives a 2-D map where groups are visible at a glance.' },
    { title: 'CLI and UI', body: 'The same pipeline runs from the command line for batches and in Streamlit for exploration.' },
  ],
  demoDiffers:
    'In the browser, a small audit lexicon with negation handling stands in for RoBERTa, cluster keywords stand in for LDA topics, PCA by power iteration stands in for SVD plus t-SNE, and the risk score is a transparent formula written for this demo. TF-IDF and k-means are implemented from scratch and run live.',
}

export default { meta, Demo: AuditDemo, design }

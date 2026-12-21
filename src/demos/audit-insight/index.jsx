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
  headline: 'Multi-path NLP analysis',
  intro:
    'An end-to-end NLP pipeline for audit teams that need to surface risk patterns from thousands of audit texts in minutes, not weeks. It ingests raw audit observations, findings and recommendations from CSV, cleans them with spaCy, then runs three analyses side by side: a RoBERTa transformer for sentiment with confidence, Gensim LDA for latent topics, and TF-IDF vectors reduced with SVD and t-SNE and grouped with KMeans. Results merge into one CSV and an interactive Streamlit dashboard, with a CLI for batch runs.',
  tldr: {
    problem:
      'Audit teams read thousands of unstructured audit observations by hand to find risk patterns. The result: **inconsistent categories, missed links between similar findings**, and no systematic way to measure sentiment across audit reports.',
    approach:
      'An end-to-end pipeline: **spaCy preprocessing → RoBERTa transformer** for sentiment classification → **Gensim LDA** for latent topic discovery → TF-IDF + SVD + t-SNE for dimensionality reduction → **KMeans clustering** to group similar findings.',
    impact:
      '**Automatic sentiment scoring** with confidence levels. Latent topics surfaced across audit documents. Similar findings **clustered for batch review**. An interactive Streamlit dashboard with CSV export for further analysis.',
  },
  flow: {
    title: 'Parallel analysis pipeline: sentiment + topics + clustering',
    caption:
      'Raw audit observations go through spaCy preprocessing, then split into three parallel analysis paths (RoBERTa sentiment, LDA topic modelling and TF-IDF clustering) before meeting again in an interactive dashboard.',
    stages: [
      {
        steps: [
          { id: 'csv', title: 'Audit CSV', lines: ['Raw observations'] },
          { id: 'spacy', title: 'spaCy Preprocess', core: true, lines: ['Tokenize · Lemmatize', 'Stop-word removal'] },
        ],
      },
      {
        parallel: true,
        steps: [
          { id: 'roberta', title: 'RoBERTa Sentiment', core: true, lines: ['3-class + confidence', 'cardiffnlp model'] },
          { id: 'lda', title: 'Gensim LDA', core: true, lines: ['6 latent topics', 'Topic-word distributions'] },
          { id: 'km', title: 'TF-IDF → KMeans', core: true, lines: ['SVD → t-SNE → cluster', '5 document groups'] },
        ],
      },
      {
        steps: [
          { id: 'results', title: 'Results CSV', lines: ['Merged analysis', 'Export-ready'] },
          { id: 'streamlit', title: 'Streamlit', core: true, lines: ['Interactive dashboard', 'Upload + explore'] },
        ],
      },
    ],
  },
  workflow: [
    {
      title: 'Ingest audit CSV',
      body: 'Load raw audit observations from CSV. Validate the text column, handle missing values, and run basic data quality checks.',
      tech: ['pandas'],
    },
    {
      title: 'Preprocess text',
      body: 'spaCy tokenises, lemmatises and removes stop words, giving clean text for the models that follow.',
      tech: ['spaCy', 'en_core_web_sm'],
    },
    {
      title: 'Classify sentiment',
      body: 'A RoBERTa transformer labels each observation positive, neutral or negative, with a confidence score.',
      tech: ['cardiffnlp/twitter-roberta-base-sentiment'],
    },
    {
      title: 'Discover topics',
      body: 'Gensim LDA uncovers recurring themes across audit documents. The number of topics is configurable, with coherence scoring.',
      tech: ['Gensim LDA', 'TF-IDF'],
    },
    {
      title: 'Reduce & cluster',
      body: 'TF-IDF vectors → SVD dimensionality reduction → t-SNE 2-D projection → KMeans groups similar findings.',
      tech: ['scikit-learn', 'KMeans'],
    },
    {
      title: 'Dashboard & export',
      body: 'A Streamlit web UI with upload, real-time analysis and CSV export. A CLI is also available for batch processing.',
      tech: ['Streamlit', 'CLI'],
    },
  ],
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
    { title: 'Why RoBERTa', body: 'Pre-trained on 58M tweets, it is strong on short, informal text, which is close to how audit observations are written.' },
    { title: 'Why LDA over BERTopic', body: 'LDA gives interpretable topic-word distributions. BERTopic needs a GPU and adds complexity with no clear benefit at this text size.' },
    { title: 'KMeans over DBSCAN', body: 'The number of audit categories is known, which suits KMeans. DBSCAN is better when the number of clusters is unknown.' },
    {
      title: 't-SNE over UMAP: reduce before clustering and plotting',
      body: 'SVD shrinks the sparse TF-IDF space, and t-SNE gives a 2-D map where groups are visible at a glance. At this scale t-SNE keeps local structure better than UMAP for visualisation.',
    },
    { title: 'CLI and UI', body: 'The same pipeline runs from the command line for batches and in Streamlit for exploration.' },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { lead: 'Sentiment', text: '3-class classification with a confidence score for every observation.' },
        { lead: 'Topics', text: 'Configurable LDA, with the topic count chosen by coherence score.' },
        { lead: 'Clustering', text: 'KMeans grouping with silhouette scoring.' },
        { lead: 'Deployment', text: 'Streamlit dashboard + CLI, with a full pytest suite run by GitHub Actions CI.' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: 'The most useful design decision was building a **dual interface (CLI + Streamlit)**. The CLI allows batch processing in automated pipelines, while the Streamlit dashboard gives non-technical auditors a point-and-click screen. Keeping the two separate made the tool usable by both technical and business teams.',
    },
  ],
  demoDiffers:
    'In the browser, a small audit lexicon with negation handling stands in for RoBERTa, cluster keywords stand in for LDA topics, PCA by power iteration stands in for SVD plus t-SNE, and the risk score is a transparent formula written for this demo. TF-IDF and k-means are implemented from scratch and run live.',
}

export default { meta, Demo: AuditDemo, design }

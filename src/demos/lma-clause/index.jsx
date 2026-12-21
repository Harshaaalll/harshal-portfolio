import LmaDemo from './LmaDemo.jsx'

const meta = {
  slug: 'lma-clause',
  steps: [
    { title: 'Load agreement', body: 'Load the fictional facility agreement, or paste your own text.' },
    { title: 'Detect', body: 'Every clause gets a clause type and a confidence score.' },
    { title: 'Tune threshold', body: 'Slide the threshold and watch recall and false positives move together.' },
    { title: 'Export', body: 'Download the clauses above the threshold as a CSV review list.' },
  ],
}

const design = {
  headline: 'How the pipeline thinks',
  intro:
    'A production NLP pipeline built at Standard Chartered GBS on Dataiku DSS. It reads 100+ page Loan Market Association agreements and flags every legally significant clause that compliance auditors must review, such as sanctions, indemnities and governing law. It classifies every window of the agreement, drops the uncertain predictions, then confirms the rest against gold-standard clauses. It ships with confidence calibration, semantic search and a threshold tuning screen for auditors.',
  tldr: {
    problem:
      'Auditors at a global bank were reading **100+ page loan agreements** by hand to find about 30 specific compliance-critical clauses. One missed sanctions clause means a regulatory failure. The work was slow, error-prone, and did not scale.',
    approach:
      'Train a small, fast language model (**DistilBERT**) to recognise each clause type, then add a second-stage **semantic search** layer that confirms the match against gold-standard reference clauses. Filter out low-confidence predictions before showing them to people.',
    impact:
      '**90% reduction** in audit time. **98.6% recall** on rare clauses (the ones that matter most). 95%+ of false positives filtered before they reach auditors. The legal team can review **10× more agreements** in the same window.',
  },
  flow: {
    title: 'End-to-end clause identification pipeline',
    caption:
      'A 100+ page PDF enters at the start. By the time it comes out at the end, every legally significant clause has been classified, scored for confidence, and matched against a gold-standard reference, ready for auditor review.',
    stages: [
      { label: 'Input', steps: [{ id: 'pdf', title: 'LMA Agreement', lines: ['100+ page PDF'] }] },
      {
        label: 'Prep and ML core',
        steps: [
          { id: 'chunk', title: 'ETL Chunking', lines: ['250-token window · 50 overlap'] },
          {
            id: 'bert',
            title: 'DistilBERT Classifier',
            core: true,
            lines: ['Fine-tuned on labelled clauses', 'WeightedTrainer · 20× class boost'],
            note: 'handles 90%+ irrelevant text',
          },
        ],
      },
      {
        label: 'ML core and verify',
        steps: [
          {
            id: 'conf',
            title: 'Confidence Filter',
            core: true,
            lines: ['Min-correct-confidence threshold', 'Drops uncertain predictions'],
            note: 'filters 95%+ false positives',
          },
          {
            id: 'sbert',
            title: 'SBERT Semantic Search',
            lines: ['Fine-tuned with MultipleNegatives loss', 'Cosine vs gold-standard library'],
            note: 'catches synonym phrasings',
          },
        ],
      },
      {
        label: 'Output',
        steps: [
          { id: 'dash', title: 'Auditor Dashboard', core: true, lines: ['Clause · type · confidence · page ref', 'Threshold-tunable per auditor'] },
        ],
      },
    ],
    links: [{ from: 'dash', to: 'conf', label: 'threshold calibration feedback loop (the auditor recalibrates per loan type)' }],
  },
  workflow: [
    {
      title: 'Ingest the agreement',
      body: 'A 100+ page LMA PDF lands in the Dataiku dataset. Text is extracted page by page, keeping section markers so exact clause locations can be cited later.',
      tech: ['Dataiku DSS', 'PyMuPDF'],
    },
    {
      title: 'Slice into context windows',
      body: 'The full text is sliced into 250-token windows with a 50-token overlap. The overlap makes sure clauses that cross a window boundary are not cut in half. **An earlier 75-token version produced 1.0 F1, a red flag for data leakage.**',
      tech: ['HuggingFace tokenizer', 'sliding window'],
    },
    {
      title: 'Classify with DistilBERT',
      body: 'A fine-tuned DistilBERT puts each window into one of the clause types, or "irrelevant". DistilBERT was chosen because it is 40% smaller than BERT while keeping 97% of its accuracy, which matters when batch-processing 100+ page documents at speed.',
      tech: ['DistilBERT', 'WeightedTrainer (20× boost)'],
    },
    {
      title: 'Calibrate confidence',
      body: 'Each prediction’s softmax confidence is checked. The "minimum correct confidence" threshold is calibrated per clause type on validation data. Anything below the threshold is dropped before it reaches people.',
      tech: ['Custom thresholding', 'KDE rejected'],
    },
    {
      title: 'Verify with SBERT',
      body: 'Surviving predictions are embedded with a fine-tuned SBERT and cosine-matched against a curated library of gold-standard reference clauses. This catches reworded synonyms that the classifier alone might rank low.',
      tech: ['SBERT', 'MultipleNegativesRankingLoss'],
    },
    {
      title: 'Surface to auditors',
      body: 'Results appear in a Dataiku web app: each detected clause with its type, confidence, page reference and the matching gold-standard text. A separate screen lets non-technical auditors recalibrate thresholds without touching code.',
      tech: ['Dataiku Web App', 'threshold UI'],
    },
  ],
  swimlanes: {
    lanes: ['Input', 'Prep', 'ML core', 'Verify', 'Output'],
    nodes: [
      { id: 'pdf', lane: 'Input', title: 'LMA agreement', sub: 'Long PDF' },
      { id: 'extract', lane: 'Prep', title: 'Text extraction', sub: 'Page by page, section markers kept' },
      { id: 'chunk', lane: 'Prep', title: 'Sliding windows', sub: 'Overlapping token windows' },
      { id: 'bert', lane: 'ML core', title: 'DistilBERT classifier', sub: 'Fine-tuned, class-weighted trainer' },
      { id: 'conf', lane: 'ML core', title: 'Confidence filter', sub: 'Minimum-correct-confidence per type' },
      { id: 'sbert', lane: 'Verify', title: 'SBERT semantic search', sub: 'Cosine vs gold-standard clauses' },
      { id: 'app', lane: 'Output', title: 'Auditor web app', sub: 'Type, confidence, page reference' },
      { id: 'tune', lane: 'Output', title: 'Threshold UI', sub: 'Auditors recalibrate without code' },
    ],
    edges: [
      { from: 'pdf', to: 'extract' },
      { from: 'extract', to: 'chunk', label: 'text' },
      { from: 'chunk', to: 'bert', label: 'windows' },
      { from: 'bert', to: 'conf', label: 'class + softmax' },
      { from: 'conf', to: 'sbert', label: 'confident hits' },
      { from: 'sbert', to: 'app', label: 'matched gold text' },
      { from: 'tune', to: 'conf', label: 'new thresholds' },
    ],
  },
  sequence: [
    { from: 'Auditor', to: 'Dataiku flow', label: 'Upload agreement PDF' },
    { from: 'Dataiku flow', to: 'Chunker', label: 'Extracted text with page markers' },
    { from: 'Chunker', to: 'DistilBERT', label: 'Overlapping windows' },
    { from: 'DistilBERT', to: 'Threshold filter', label: 'Clause type and confidence per window' },
    { from: 'Threshold filter', to: 'SBERT', label: 'Predictions above threshold' },
    { from: 'SBERT', to: 'Dataiku flow', label: 'Closest gold-standard clause' },
    { from: 'Dataiku flow', to: 'Auditor', label: 'Review list with page references' },
  ],
  dataModel: [
    { entity: 'Agreement', fields: ['agreement_id', 'loan_type', 'pages[]'] },
    { entity: 'Window', fields: ['agreement_id', 'page', 'start_token', 'text'] },
    { entity: 'Prediction', fields: ['window_id', 'clause_type', 'confidence', 'kept'] },
    { entity: 'GoldClause', fields: ['clause_type', 'reference_text', 'embedding'] },
    { entity: 'ThresholdSetting', fields: ['clause_type', 'loan_type', 'min_confidence', 'set_by'] },
  ],
  decisions: [
    {
      title: 'Why DistilBERT, not a bigger model',
      body: 'An encoder-only model built for classification. It is 40% smaller than BERT and keeps 97% of its accuracy, so long documents can be batch-processed quickly.',
    },
    {
      title: 'Why 250-token windows: a perfect score was a red flag',
      body: '75-token windows gave a suspicious 1.0 F1, a sign of data leakage: clause text was showing up in both training and validation chunks. 250-token windows with document-level splits kept the context without the leak and gave honest metrics.',
    },
    {
      title: 'WeightedTrainer: weight the rare classes',
      body: '90%+ of an agreement is irrelevant text. A 20× class weight boost keeps the model from predicting “irrelevant” everywhere.',
    },
    {
      title: 'Minimum-correct-confidence threshold',
      body: 'A kernel-density (KDE) cut-off was tried and rejected, because wrong predictions did not form a clean probability curve. An empirical, data-driven minimum-correct-confidence per clause type filters false positives before auditors see them.',
    },
    {
      title: 'SBERT fine-tuning for semantic verification',
      body: 'SBERT is fine-tuned with a multiple-negatives ranking loss on legal anchor-positive pairs, so it learns synonym clauses by meaning rather than by matching words. It links reworded clauses that keywords miss to their gold-standard version.',
    },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { lead: 'Train accuracy', text: '0.96; validation accuracy 0.93; weighted F1 0.93.' },
        { lead: 'Recall on rare clauses', text: '98.6%. This matters most, because a missed sanctions clause is a compliance failure.' },
        { lead: 'False positive reduction', text: '95%+ filtered, so auditors only review high-confidence, relevant predictions.' },
        { lead: 'Token window size', text: '250 tokens, with a 50-token overlap between windows.' },
        { lead: 'Deployment', text: 'A Dataiku DSS pipeline plus a threshold-calibration web app for non-technical auditors.' },
        { lead: 'Business impact', text: 'The legal team reviews 10× more agreements in the same time window.' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key learning',
      text: 'The most important lesson: **a perfect F1 score is a red flag, not a success.** When 75-token windows produced 1.0 F1, I suspected data leakage: clause text was appearing in both training and validation chunks. Moving to 250-token windows with careful document-level splits fixed the leak and produced honest, deployable metrics. Trusting the suspicious result would have shipped a broken model into a regulated environment.',
    },
  ],
  demoDiffers:
    'The browser demo replaces DistilBERT and SBERT with a transparent rule-based scorer (weighted patterns plus a softmax), works clause by clause on a short fictional agreement instead of token windows over real documents, and measures recall live against labels written for that sample. Re-created on public/fictional data; the original ran on internal data.',
}

export default { meta, Demo: LmaDemo, design }

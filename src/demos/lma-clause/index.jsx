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
  headline: 'Classify every window of a long loan agreement, drop the uncertain predictions, then confirm the rest against gold-standard clauses.',
  intro:
    'Built at Standard Chartered GBS on Dataiku DSS. Auditors had to read 100+ page Loan Market Association agreements to find the clauses compliance must check. The pipeline extracts the text, slices it into overlapping token windows, classifies each window with a fine-tuned DistilBERT, removes predictions below a calibrated confidence threshold, and verifies the survivors with a fine-tuned SBERT against a library of gold-standard reference clauses before showing them to auditors.',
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
    { title: 'DistilBERT, not a bigger model', body: 'An encoder built for classification that is small enough to batch long documents quickly.' },
    { title: 'A perfect score was a red flag', body: 'Short windows gave a suspiciously perfect F1: clause text leaked between training and validation chunks. Longer windows with document-level splits fixed the leak and gave honest metrics.' },
    { title: 'Weight the rare classes', body: 'Most of an agreement is irrelevant text, so a class-weighted trainer keeps the model from predicting “irrelevant” everywhere.' },
    { title: 'Empirical confidence threshold', body: 'A kernel-density cut-off was tried and rejected; a data-driven minimum-correct-confidence per clause type filtered false positives before auditors saw them.' },
    { title: 'Semantic verification', body: 'SBERT fine-tuned with a multiple-negatives ranking loss matches synonym phrasings to gold-standard clauses that keywords miss.' },
  ],
  demoDiffers:
    'The browser demo replaces DistilBERT and SBERT with a transparent rule-based scorer (weighted patterns plus a softmax), works clause by clause on a short fictional agreement instead of token windows over real documents, and measures recall live against labels written for that sample. Re-created on public/fictional data; the original ran on internal data.',
}

export default { meta, Demo: LmaDemo, design }

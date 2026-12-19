import BillDemo from './BillDemo.jsx'

const meta = {
  slug: 'medical-bill-ocr',
  steps: [
    { title: 'Pick a bill', body: 'Choose one of four fictional hospital bills, or upload your own image.' },
    { title: 'Read it', body: 'OCR reads the bill in your browser and rules turn the text into line items and a total.' },
    { title: 'Run checks', body: 'Four independent checks look for outlier amounts, totals that do not add up, duplicates and suspicious patterns.' },
    { title: 'Decide', body: 'The checks combine into one risk score that suggests accept, review or reject. Move the thresholds and make the call.' },
  ],
}

const design = {
  headline: 'Two stages: turn a messy scan into structured data, then let independent fraud checks vote on a risk score.',
  intro:
    'Built for a datathon. Stage one cleans the scanned image, runs OCR and asks a local LLM to return a strict JSON bill. Stage two runs four fraud checks in parallel, each catching a different attack, and combines their sub-scores into one weighted risk score that routes the claim to accept, manual review or reject.',
  swimlanes: {
    lanes: ['Input', 'Extraction', 'Fraud checks', 'Decision'],
    nodes: [
      { id: 'scan', lane: 'Input', title: 'Scanned bill', sub: 'PNG or PDF, often skewed or blurry' },
      { id: 'cv', lane: 'Extraction', title: 'OpenCV cleanup', sub: 'Deskew, bilateral filter, CLAHE, threshold, upscale' },
      { id: 'ocr', lane: 'Extraction', title: 'PaddleOCR', sub: 'Angle classifier, detection, recognition' },
      { id: 'group', lane: 'Extraction', title: 'Line grouping', sub: 'Words on the same y-coordinate paired' },
      { id: 'llm', lane: 'Extraction', title: 'Qwen 7B via Ollama', sub: 'Raw text to strict JSON schema' },
      { id: 'iqr', lane: 'Fraud checks', title: 'IQR anomaly', sub: 'Inflated single line items' },
      { id: 'rec', lane: 'Fraud checks', title: 'Reconciliation', sub: 'Sum of items vs declared total' },
      { id: 'sha', lane: 'Fraud checks', title: 'SHA-256 dedup', sub: 'Same bill submitted again' },
      { id: 'pat', lane: 'Fraud checks', title: 'Pattern analysis', sub: 'Repeats, impossible combos, quantity spikes' },
      { id: 'risk', lane: 'Decision', title: 'Weighted risk score', sub: 'Sub-scores combined, between zero and one' },
      { id: 'route', lane: 'Decision', title: 'Route claim', sub: 'Accept, manual review or reject' },
    ],
    edges: [
      { from: 'scan', to: 'cv' },
      { from: 'cv', to: 'ocr', label: 'clean image' },
      { from: 'ocr', to: 'group', label: 'text + boxes' },
      { from: 'group', to: 'llm', label: 'lines' },
      { from: 'llm', to: 'iqr', label: 'bill JSON' },
      { from: 'llm', to: 'rec' },
      { from: 'llm', to: 'sha' },
      { from: 'llm', to: 'pat' },
      { from: 'iqr', to: 'risk' },
      { from: 'rec', to: 'risk' },
      { from: 'sha', to: 'risk' },
      { from: 'pat', to: 'risk' },
      { from: 'risk', to: 'route' },
    ],
  },
  sequence: [
    { from: 'Claims desk', to: 'Image cleanup', label: 'Upload scanned bill' },
    { from: 'Image cleanup', to: 'OCR', label: 'Deskewed, contrast-enhanced image' },
    { from: 'OCR', to: 'LLM extractor', label: 'Text lines with positions' },
    { from: 'LLM extractor', to: 'Fraud checks', label: 'Structured bill JSON' },
    { from: 'Fraud checks', to: 'Hash cache', label: 'Look up content hash' },
    { from: 'Hash cache', to: 'Fraud checks', label: 'Seen before or not' },
    { from: 'Fraud checks', to: 'Risk scorer', label: 'Four sub-scores' },
    { from: 'Risk scorer', to: 'Claims desk', label: 'Accept, review or reject' },
  ],
  dataModel: [
    { entity: 'Bill', fields: ['hospital_name', 'patient', 'date', 'items[]', 'total'] },
    { entity: 'LineItem', fields: ['item_name', 'quantity', 'amount'] },
    { entity: 'CheckResult', fields: ['check', 'sub_score', 'flagged', 'evidence'] },
    { entity: 'HashCacheEntry', fields: ['sha256', 'first_seen', 'claim_ref'] },
    { entity: 'Decision', fields: ['risk_score', 'route', 'check_results[]'] },
  ],
  decisions: [
    { title: 'Clean the image before OCR', body: 'Real bills are tilted, shadowed and low resolution. Deskewing, edge-preserving denoising and local contrast fixes do more for accuracy than swapping OCR engines.' },
    { title: 'LLM only for structure', body: 'OCR gives words, not fields. A local LLM with a strict JSON schema absorbs the variety of hospital templates, and keeps patient data on the machine.' },
    { title: 'Independent checks, not one model', body: 'Each check targets one attack: inflated items, inflated totals, resubmission, structural patterns. Running them separately keeps every flag explainable and lets one strong signal raise the risk on its own.' },
    { title: 'Route, do not just score', body: 'A risk score with thresholds sends only the uncertain claims to a person, so reviewers spend time where it matters.' },
  ],
  demoDiffers:
    'Here tesseract.js replaces PaddleOCR and runs in your browser on bills drawn in code (no image cleanup is needed), simple text rules replace the Qwen 7B extraction step, the reference prices and claims on file are fictional, and the duplicate store lives only in this tab.',
}

export default { meta, Demo: BillDemo, design }

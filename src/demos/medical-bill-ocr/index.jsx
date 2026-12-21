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
  headline: 'Extraction and parallel fraud detection',
  intro:
    'Built for a datathon: an end-to-end pipeline that pulls structured data out of scanned hospital bills and flags fraudulent claims with four independent anomaly checks running in parallel. Stage one cleans the scanned image, runs OCR and asks a local LLM to return a strict JSON bill. Stage two runs the fraud checks, each catching a different attack, and combines their sub-scores into one weighted risk score that routes the claim to accept, manual review or reject.',
  tldr: {
    problem:
      'Insurance companies process millions of scanned hospital bills. Manual review is slow, and fraudsters exploit this with **inflated totals, duplicated submissions, and impossible service combinations**. We needed an automated triage system.',
    approach:
      'A two-stage pipeline. Stage 1: **aggressive image cleanup → OCR → LLM extraction** turns noisy scans into clean JSON. Stage 2: **four independent fraud checks** vote on a risk score that routes the claim to ACCEPT / REVIEW / REJECT.',
    impact:
      '**90%+ extraction accuracy** on degraded scans. Four fraud signals catch issues a single check would miss. Risk-scored output means people only spend time on the **actually suspicious 10%**, not all 100%.',
  },
  flow: {
    title: 'Two-stage pipeline: image → structured data → risk score',
    caption:
      'The four fraud checks run in parallel, not one after another, and each catches a different attack pattern. Their outputs are weighted into a single risk score that drives an automated routing decision.',
    stages: [
      {
        label: 'Stage 1 · Data extraction',
        steps: [
          { id: 'scan', title: 'Scanned Bill', lines: ['PNG / PDF', 'Often blurry, skewed'] },
          { id: 'cv', title: 'OpenCV Cleanup', core: true, lines: ['Deskew · CLAHE · bilateral', '4× DPI upscale → 300 DPI'] },
          { id: 'ocr', title: 'PaddleOCR', core: true, lines: ['Angle classifier first', 'Text detection + recognition'] },
          { id: 'llm', title: 'Qwen 7B (Ollama)', lines: ['Raw text → structured JSON', 'Patient · items · totals'] },
          { id: 'bill', title: 'Structured Bill', core: true, lines: ['JSON: patient, items[], amounts, total, date'] },
        ],
      },
      {
        label: 'Stage 2 · Parallel fraud checks (4 independent signals)',
        parallel: true,
        steps: [
          {
            id: 'iqr',
            title: '① IQR Anomaly',
            lines: ['Flag charges > 95th percentile × 1.5', 'Bill-level context, not global'],
            note: 'Catches: inflated single line items',
          },
          {
            id: 'rec',
            title: '② Reconciliation',
            lines: ['Sum of line items vs declared total', '>1% mismatch = flagged'],
            note: 'Catches: inflated grand totals',
          },
          {
            id: 'sha',
            title: '③ SHA-256 Dedup',
            lines: ['Hash content, check 30-day cache', 'Reject exact duplicates'],
            note: 'Catches: same bill, multiple insurers',
          },
          {
            id: 'pat',
            title: '④ Pattern Analysis',
            lines: ['Same service billed 2× · impossible combos · spike quantities'],
            note: 'Catches: structural fraud patterns',
          },
        ],
      },
      {
        steps: [
          {
            id: 'risk',
            title: 'Weighted Risk Score (0–1)',
            core: true,
            lines: ['Each check contributes a sub-score; the weighted sum gives the final risk'],
          },
        ],
      },
      {
        label: 'Routing',
        parallel: true,
        steps: [
          { id: 'accept', title: '✓ Accept', lines: ['risk < 0.4'] },
          { id: 'review', title: '⚠ Manual review', lines: ['0.4 ≤ risk < 0.8'] },
          { id: 'reject', title: '✗ Reject', lines: ['risk ≥ 0.8'] },
        ],
      },
    ],
  },
  workflow: [
    {
      title: 'Aggressive image cleanup',
      body: 'Real bills are blurry, skewed and shadowed. The image is deskewed with a Hough transform, denoised with a bilateral filter (which keeps letter edges sharp), given local contrast with CLAHE, and upscaled 4× to reach 300 DPI, the resolution OCR engines expect.',
      tech: ['OpenCV', 'Hough', 'CLAHE', 'bilateral'],
    },
    {
      title: 'OCR with PaddleOCR',
      body: 'PaddleOCR runs an angle classifier first (for rotated documents), then text detection and recognition. The output is raw text with bounding boxes: words, but no structure yet.',
      tech: ['PaddleOCR', 'DB detector', 'CRNN'],
    },
    {
      title: 'LLM-based extraction',
      body: 'Qwen 7B (local, via Ollama) receives the raw OCR text and returns a strict JSON schema: patient name, line items, amounts, total, date. The LLM absorbs the formatting differences between hospital templates.',
      tech: ['Qwen 7B', 'Ollama', 'JSON schema'],
    },
    {
      title: 'Run all 4 fraud checks in parallel',
      body: 'IQR (outliers within the bill), reconciliation (sum vs declared total), SHA-256 (duplicate submission within a 30-day window) and pattern analysis (impossible combinations) each run on their own and produce a sub-score.',
      tech: ['NumPy', 'hashlib', 'rule engine'],
    },
    {
      title: 'Aggregate to risk score',
      body: 'The four sub-scores are combined into a single weighted risk score between 0 and 1. Each check has a tunable weight, calibrated against historical fraud cases.',
      tech: ['Weighted ensemble'],
    },
    {
      title: 'Route the claim',
      body: 'Below 0.4 → auto-accept, 0.4 to 0.8 → human review, 0.8 or above → auto-reject. People only see the 10–15% of bills the system is unsure about, which saves most of the review time.',
      tech: ['Threshold routing'],
    },
  ],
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
  info: [
    {
      title: 'The 4 fraud detection checks',
      items: [
        { lead: 'IQR Amount Anomaly', text: 'Flags charges above the 95th percentile × 1.5 on that bill. It adapts to the bill’s own context, not global averages.' },
        { lead: 'Reconciliation Check', text: 'Adds up all line items and compares them to the declared total. Any gap above 1% is flagged, because inflated totals are a classic fraud signal.' },
        { lead: 'SHA-256 Duplicate Detection', text: 'Hashes the bill content and checks it against a 30-day cache. This stops the same bill being sent to several insurers.' },
        { lead: 'Pattern Analysis', text: 'Finds the same service billed twice, unusually high quantities, and suspicious service combinations in one visit.' },
      ],
    },
    {
      title: 'Image preprocessing pipeline',
      items: [
        { lead: 'Deskewing', text: 'A Hough line transform finds the text angle and rotates the image to straighten it.' },
        { lead: 'Bilateral filter', text: 'Removes noise while keeping letter edges sharp (unlike a normal blur).' },
        { lead: 'CLAHE', text: 'Local contrast enhancement: brightens dark corners without overexposing the rest.' },
        { lead: 'Adaptive thresholding', text: 'Black-and-white conversion region by region, so shadows are handled correctly.' },
        { lead: '4× DPI scaling', text: 'Upscales toward 300 DPI for OCR accuracy.' },
      ],
    },
    {
      title: 'Key results',
      items: [{ lead: 'DPI target resolution', text: '300 DPI, the resolution OCR engines expect.' }],
    },
  ],
  insights: [
    {
      label: 'Key learning',
      text: 'No single fraud signal is reliable on its own, but **four independent signals combined are nearly impossible to fool**. A clever fraudster might get past IQR by spreading inflated amounts across many small line items, but that breaks reconciliation. They might avoid reconciliation issues but get caught by the SHA-256 duplicate check. Defence in depth, applied to model design.',
    },
  ],
  demoDiffers:
    'Here tesseract.js replaces PaddleOCR and runs in your browser on bills drawn in code (no image cleanup is needed), simple text rules replace the Qwen 7B extraction step, the reference prices and claims on file are fictional, and the duplicate store lives only in this tab.',
}

export default { meta, Demo: BillDemo, design }

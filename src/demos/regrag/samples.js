export const DEFAULT_THRESHOLD = 4

// The unanswerable sample comes first: the demo preloads it, because abstaining is the point.
export const SAMPLES = [
  { q: 'What is the current repo rate?', label: 'Unanswerable: repo rate', unanswerable: true },
  { q: 'Is an Aadhaar number mandatory for KYC?', label: 'Aadhaar mandatory?' },
  { q: 'How often must KYC be updated for a high risk customer?', label: 'Periodic updation' },
  { q: 'Can a bank tell a customer about a suspicious transaction report?', label: 'Tipping off' },
  { q: 'What documents does a proprietary firm need?', label: 'Proprietary firm' },
  { q: 'How long must banks keep transaction records?', label: 'Record keeping' },
]

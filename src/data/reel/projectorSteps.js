// Start here preview captions for the four flagship demos (docs/UPGRADE_SPEC.md F2).
// Titles and bodies are copied word for word from `meta.steps` in src/demos/<slug>/index.jsx.
// They live here so the home page never imports a demo bundle. Projector.test.jsx checks they still match.
// `video` stays null until a real recording exists: { src, poster, captions } (captions = a .vtt path).
// Once set, the frame plays that footage (muted, inline, only while on screen) instead of the step captions.

export const projectorSteps = {
  sanwaad: {
    steps: [
      { title: 'File complaint', body: 'Pick a sample complaint or write your own to a fictional bank.' },
      { title: 'Triage', body: 'Rules classify the author, category and urgency, and BM25 retrieves the matching policy.' },
      { title: 'Review draft', body: 'Read the reply drafted from that policy, and the money action the system proposes, if any.' },
      { title: 'Approve action', body: 'Approve or reject the held refund. Edit the amount first to see a stale approval refused.' },
    ],
    video: null,
  },
  regrag: {
    steps: [
      { title: 'Ask', body: 'Type a question about RBI KYC rules, or pick a sample. One sample has no answer in the documents.' },
      { title: 'Retrieve', body: 'BM25 ranks the passages in your browser and shows the top five with their scores.' },
      { title: 'Gate', body: 'An evidence gate abstains when the best score is under the threshold. Drag the slider to make it stricter or looser.' },
      { title: 'Cite', body: 'Read the extractive answer. Every sentence carries the number of the passage it came from.' },
    ],
    video: null,
  },
  'voice-agent-audit': {
    steps: [
      { title: 'Load call', body: 'Pick one of three fictional Hinglish payment-reminder calls.' },
      { title: 'Run checks', body: 'Deterministic rules check call hours, identity verification, disclosure, threats, pressure and amounts.' },
      { title: 'Inspect turns', body: 'Each flag is pinned to the turn that caused it. Edit any turn or the start time to break or fix the call.' },
      { title: 'Read verdict', body: 'See the live scorecard next to a prepared LLM-judge output for the original sample.' },
    ],
    video: null,
  },
  'negotiation-gate': {
    steps: [
      { title: 'Pick a call', body: 'Load one of four fictional collection calls with a made-up borrower and lender.' },
      { title: 'Step through turns', body: 'Each agent turn is a scripted tool call the model proposes. The gate approves or refuses it live, before anything is said.' },
      { title: 'Read the reasons', body: 'Every refusal names its rule: identity, the concession ladder, the date ladder, no repeated consequences, or the post-link hold.' },
      { title: 'Try your own move', body: 'Ask the gate about any offer, date, consequence or payment link at the current point of the call, and test the identity check.' },
    ],
    video: null,
  },
}

import CareerDemo from './CareerDemo.jsx'

const meta = {
  slug: 'career-copilot',
  steps: [
    { title: 'Paste resume', body: 'Use the fictional resume or paste your own as plain text.' },
    { title: 'Rank jobs', body: 'Fictional job posts are ranked by keyword coverage and text similarity.' },
    { title: 'See gaps', body: 'Pick a job to see which of its keywords your resume never mentions.' },
    { title: 'Improve', body: 'Add a template bullet for a gap and watch the ranking update.' },
  ],
}

const design = {
  headline: 'Two paths meet in one dashboard: a resume RAG index for matching, and a job discovery pipeline feeding a tracked funnel.',
  intro:
    'Career Copilot is a Streamlit job-search workspace made of independent modules. The resume is chunked, embedded with MiniLM and stored in a local FAISS index, so job descriptions can be matched against it and cover letters generated with retrieval. Job posts arrive from a scraper or manual paste, go through keyword extraction for ATS gap analysis, and move through a pipeline tracker from lead to offer. Groq-hosted LLaMA 3 handles generation.',
  swimlanes: {
    lanes: ['Resume path', 'Job path', 'AI modules', 'Dashboard'],
    nodes: [
      { id: 'pdf', lane: 'Resume path', title: 'Resume PDF', sub: 'Upload and extract text' },
      { id: 'chunk', lane: 'Resume path', title: 'Recursive chunking', sub: 'Overlapping chunks' },
      { id: 'faiss', lane: 'Resume path', title: 'MiniLM + FAISS', sub: 'Local vector index' },
      { id: 'scrape', lane: 'Job path', title: 'Scraper or paste', sub: 'Job descriptions in' },
      { id: 'kw', lane: 'Job path', title: 'JD processing', sub: 'Keyword extraction' },
      { id: 'match', lane: 'AI modules', title: 'Match analysis', sub: 'Vector similarity, opportunity score' },
      { id: 'ats', lane: 'AI modules', title: 'ATS optimiser', sub: 'Keyword gaps per section' },
      { id: 'gen', lane: 'AI modules', title: 'RAG generation', sub: 'Cover letters, interview prep (LLaMA 3)' },
      { id: 'funnel', lane: 'Dashboard', title: 'Pipeline tracker', sub: 'Lead to offer, conversion rates' },
      { id: 'cmd', lane: 'Dashboard', title: 'Command center', sub: 'Daily briefing' },
    ],
    edges: [
      { from: 'pdf', to: 'chunk' },
      { from: 'chunk', to: 'faiss', label: 'embeddings' },
      { from: 'scrape', to: 'kw' },
      { from: 'faiss', to: 'match' },
      { from: 'kw', to: 'match', label: 'JD' },
      { from: 'kw', to: 'ats', label: 'keywords' },
      { from: 'faiss', to: 'gen', label: 'retrieved chunks' },
      { from: 'match', to: 'funnel' },
      { from: 'funnel', to: 'cmd' },
    ],
  },
  sequence: [
    { from: 'User', to: 'Streamlit app', label: 'Upload resume' },
    { from: 'Streamlit app', to: 'FAISS index', label: 'Chunk and embed' },
    { from: 'User', to: 'Streamlit app', label: 'Add job description' },
    { from: 'Streamlit app', to: 'FAISS index', label: 'Similarity search with JD' },
    { from: 'FAISS index', to: 'Streamlit app', label: 'Closest resume chunks' },
    { from: 'Streamlit app', to: 'LLaMA 3 (Groq)', label: 'Prompt with retrieved context' },
    { from: 'LLaMA 3 (Groq)', to: 'Streamlit app', label: 'Match notes or cover letter' },
    { from: 'Streamlit app', to: 'User', label: 'Scores, gaps, drafts, funnel' },
  ],
  dataModel: [
    { entity: 'ResumeChunk', fields: ['chunk_id', 'text', 'embedding'] },
    { entity: 'Job', fields: ['job_id', 'title', 'company', 'description', 'source'] },
    { entity: 'MatchResult', fields: ['job_id', 'similarity', 'missing_keywords[]', 'opportunity_score'] },
    { entity: 'PipelineEntry', fields: ['job_id', 'stage', 'warm_or_cold', 'updated_at'] },
  ],
  decisions: [
    { title: 'Local vector store', body: 'FAISS runs in-process with no API cost and is plenty fast at resume scale.' },
    { title: 'Free hosted LLM', body: 'Groq’s free tier for LLaMA 3 is good enough for structured generation tasks in a personal project.' },
    { title: 'Independent modules', body: 'Each module (ATS optimiser, matcher, tracker) works alone, so a user can take only what they need.' },
    { title: 'Central session state', body: 'Many Streamlit modules sharing data caused rerun loops; one state registry initialised at startup fixed it.' },
  ],
  demoDiffers:
    'The browser demo skips embeddings, FAISS, scraping and the LLM. It ranks fictional job posts with TF-IDF cosine similarity and a keyword dictionary, and its bullet suggestions are fixed templates rather than generated text.',
}

export default { meta, Demo: CareerDemo, design }

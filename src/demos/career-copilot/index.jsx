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
  headline: 'RAG matching and a career funnel',
  intro:
    'Career Copilot 2.0 is not just another job tracker. It is a Streamlit “career operating system” that turns scattered applications into a data-driven funnel, built from 11 independent modules on LangChain, FAISS and Groq-hosted LLaMA 3. The resume is chunked, embedded with MiniLM and stored in a local FAISS index, so job descriptions can be matched against it and cover letters generated with retrieval. Job posts arrive from a scraper or manual paste, go through keyword extraction for ATS gap analysis, and move through a pipeline tracker from lead to offer.',
  tldr: {
    problem:
      'Job seekers follow a broken routine: apply everywhere, hope for replies, get ghosted, repeat. There is **no data-driven way** to prioritise applications, predict the chance of a response, or optimise a resume for ATS systems.',
    approach:
      'Build an **11-module AI operating system**: a Command Center with daily briefings, FAISS-powered resume-to-JD matching, response probability prediction, ghost job detection, a hidden market radar, **ATS keyword optimisation**, interview battle plans, salary intelligence, and RAG-powered cover letter generation.',
    impact:
      'A complete career funnel from **Lead → Qualified → Outreach → Interview → Offer** with conversion analytics. AI-scored application priority. ATS optimisation with keyword gap analysis.',
  },
  flow: {
    title: 'Dual-path pipeline: resume RAG index + job board scraping',
    caption:
      'The resume is chunked and embedded into a FAISS index for RAG matching. Job descriptions flow through a separate scraping pipeline. Both paths meet at the Command Center dashboard.',
    stages: [
      {
        label: 'Path 1 · Resume RAG index',
        steps: [
          { id: 'resume', title: 'Resume PDF', lines: ['Upload + extract'] },
          { id: 'chunk', title: 'Recursive Chunk', core: true, lines: ['500 chars · 50 overlap', 'MiniLM-L6-v2 embed'] },
          { id: 'faiss', title: 'FAISS Index', core: true, lines: ['Vector similarity', 'Resume ↔ JD matching'] },
        ],
      },
      {
        label: 'Path 1 outputs',
        parallel: true,
        steps: [
          { id: 'match', title: 'Match Analysis', lines: ['Opportunity scoring'] },
          { id: 'cover', title: 'Cover Letter Gen', lines: ['RAG-powered'] },
        ],
      },
      {
        label: 'Path 2 · Job discovery (runs alongside path 1)',
        steps: [
          { id: 'scraper', title: 'Selenium Scraper', core: true, lines: ['LinkedIn · Indeed'] },
          { id: 'jd', title: 'JD Processing', lines: ['Keyword extraction'] },
          { id: 'tracker', title: 'Pipeline Tracker', lines: ['Lead → Offer funnel'] },
        ],
      },
      {
        label: 'Both paths meet',
        steps: [
          { id: 'command', title: 'Command Center', core: true, lines: ['Daily AI briefings', 'Conversion analytics'], note: '11 modules unified' },
        ],
      },
    ],
    links: [
      { from: 'match', to: 'command', label: 'path 1 joins the dashboard' },
      { from: 'cover', to: 'command', label: 'path 1 joins the dashboard' },
    ],
  },
  workflow: [
    {
      title: 'Upload resume',
      body: 'PDF upload with text extraction, recursive chunking and MiniLM-L6-v2 embeddings. This builds a FAISS vector index for RAG-powered matching.',
      tech: ['LangChain', 'FAISS', 'sentence-transformers'],
    },
    {
      title: 'Discover jobs',
      body: 'Two ways in: a Selenium scraper for LinkedIn and Indeed with anti-detection, or pasting a JD by hand.',
      tech: ['Selenium', 'BeautifulSoup'],
    },
    {
      title: 'AI match scoring',
      body: 'FAISS vector similarity between resume chunks and the JD. Response probability is predicted from match strength, company signals and historical patterns.',
      tech: ['FAISS', 'Groq LLaMA 3'],
    },
    {
      title: 'ATS optimization',
      body: 'Keyword gap analysis against each JD: finds missing keywords and suggests improvements section by section.',
      tech: ['NLP keyword extraction'],
    },
    {
      title: 'Generate content',
      body: 'RAG-powered cover letters, likely interview questions with STAR framework scaffolding, and salary intelligence adjusted for location.',
      tech: ['LangChain RAG', 'Groq'],
    },
    {
      title: 'Track funnel',
      body: 'Pipeline stages (Lead → Qualified → Outreach → Interview → Offer) with conversion rates, warm vs cold tracking, and weekly trend snapshots.',
      tech: ['Streamlit', 'analytics'],
    },
  ],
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
    {
      title: 'Why FAISS over Pinecone',
      body: 'A local vector store that runs in-process with no API cost, and is plenty fast at resume scale (hundreds of chunks, not millions).',
    },
    {
      title: 'Why Groq over OpenAI',
      body: 'Groq’s free tier allows 30 requests a minute, and LLaMA 3 quality is close to GPT-3.5 for structured generation tasks, at zero cost for a personal project.',
    },
    {
      title: 'Why Selenium over APIs',
      body: 'LinkedIn and Indeed do not offer free job search APIs. The scraper uses stealth measures: random delays and user-agent rotation.',
    },
    {
      title: '11 modules, each independent',
      body: 'Each module (ATS optimiser, matcher, tracker and the rest) works alone, so a user can take only the ATS optimiser without the full pipeline.',
    },
    { title: 'Central session state', body: 'Many Streamlit modules sharing data caused rerun loops; one state registry initialised at startup fixed it (see the key insight below).' },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { text: 'Command Center with AI-generated daily strategy briefings.' },
        { text: 'RAG matching with an opportunity score for every job.' },
        { text: 'Ghost job detection and a hidden market radar.' },
        { text: 'Conversion funnel analytics with stage-to-stage rates.' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: 'The biggest lesson was that building 11 modules in Streamlit needs **careful session state management**. Every module shares data (resume index, job pipeline, API keys) through st.session_state, but circular dependencies between modules can cause endless reruns. The fix was a **central state registry** that sets up all shared state once at startup.',
    },
  ],
  demoDiffers:
    'The browser demo skips embeddings, FAISS, scraping and the LLM. It ranks fictional job posts with TF-IDF cosine similarity and a keyword dictionary, and its bullet suggestions are fixed templates rather than generated text.',
}

export default { meta, Demo: CareerDemo, design }

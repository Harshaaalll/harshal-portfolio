// Skills are derived from each project's `stack` and `tags`; this file only maps names to categories.
import { projects } from '../data/projects.js'

export const skillCategories = [
  { id: 'all', label: 'All' },
  { id: 'agents', label: 'Agents & RAG' },
  { id: 'voice', label: 'Voice & speech' },
  { id: 'evals', label: 'Evals' },
  { id: 'data', label: 'Data & ML' },
  { id: 'eng', label: 'Engineering' },
]

const CATEGORY = {
  agents: [
    'BM25 + dense embeddings', 'ChromaDB', 'Reranking', 'Ollama', 'pgvector', 'LangGraph', 'Gemini',
    'Hybrid RAG', 'Neo4j', 'Vespa', 'Mistral 7B', 'Qwen 7B', 'LangChain', 'FAISS', 'Groq LLaMA 3',
    'all-MiniLM-L6-v2', 'StableLM Zephyr 3B', 'Hybrid retrieval', 'Page citations', 'Human approval',
    'Plan-act-verify', 'Approval gates', 'Hybrid search', 'IRAC', 'Local LLM', 'Resume matching', 'RAG',
    'Multi-turn memory',
  ],
  voice: [
    'faster-whisper', 'Piper', 'Whisper', 'IndicBERT', 'pydub', 'Hinglish', 'Voice', 'Hindi voice', 'Low-resource',
  ],
  evals: [
    'Langfuse', 'LLM evals', 'Evidence gate', 'Rule checks', 'LLM judge', 'Trace evals', 'Step checking',
    'Confidence thresholds', 'Benchmarking',
  ],
  data: [
    'InLegalBERT', 'DistilBERT', 'SBERT', 'Dataiku DSS', 'NLLB-200', 'YOLO layout detection', 'PaddleOCR',
    'OpenCV', 'RoBERTa', 'spaCy', 'LDA', 'LightGBM', 'XGBoost', 'scikit-learn', 'SHAP', 'dbt', 'Power BI',
    'BART', 'SMOTE', 'Clause detection', 'Layout detection', 'OCR', 'Fraud checks', 'Sentiment', 'Topics',
    'Clustering', 'ATS keywords', 'Delay prediction', 'Summarisation', 'NER', 'Severity classification',
  ],
  eng: [
    'FastAPI', 'Playwright', 'SymPy', 'Streamlit', 'Flutter', 'Firebase', 'PostgreSQL', 'Flask', 'MySQL',
    'BeautifulSoup', 'Selenium', 'Local models', 'Quantised LLM', 'Dashboard', 'Scraping', 'SQL', 'CRUD',
  ],
}

// Labels that describe an event or context rather than a skill.
const IGNORE = new Set(['Datathon', 'Audit'])

const lookup = new Map()
for (const [cat, names] of Object.entries(CATEGORY)) names.forEach((n) => lookup.set(n, cat))

export function categoryOf(name) {
  return lookup.get(name) || 'eng'
}

/** [{ name, category, projects: [project] }] sorted by how many projects use it, then name. */
export function buildSkills(list = projects) {
  const map = new Map()
  for (const p of list) {
    for (const name of [...(p.stack || []), ...(p.tags || [])]) {
      if (IGNORE.has(name)) continue
      if (!map.has(name)) map.set(name, { name, category: categoryOf(name), projects: [] })
      const entry = map.get(name)
      if (!entry.projects.includes(p)) entry.projects.push(p)
    }
  }
  return [...map.values()].sort((a, b) => b.projects.length - a.projects.length || a.name.localeCompare(b.name))
}

export const skills = buildSkills()

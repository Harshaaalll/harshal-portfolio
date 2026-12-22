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
    'BM25 + dense embeddings', 'ChromaDB', 'Reranking', 'Ollama', 'pgvector', 'LangGraph', 'Gemini', 'MCP',
    'Hybrid RAG', 'Neo4j', 'Vespa', 'Mistral 7B', 'Qwen 7B', 'LangChain', 'FAISS', 'Groq LLaMA 3',
    'all-MiniLM-L6-v2', 'StableLM Zephyr 3B', 'Hybrid retrieval', 'Page citations', 'Human approval',
    'Plan-act-verify', 'Approval gates', 'Hybrid search', 'IRAC', 'Local LLM', 'Resume matching', 'RAG',
    'Multi-turn memory',
  ],
  voice: [
    'Gemini Live', 'Pipecat', 'faster-whisper', 'Piper', 'Whisper', 'IndicBERT', 'pydub', 'Voice',
  ],
  evals: [
    'Langfuse', 'LLM evals', 'Evidence gate', 'Rule checks', 'LLM judge', 'Trace evals', 'Step checking',
    'Confidence thresholds', 'Benchmarking', 'Regression checks', 'Deterministic gate',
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

// Labels that describe an event, a context or a product feature rather than a skill a team hires for.
const IGNORE = new Set([
  'Datathon', 'Audit',
  // Product features and outcomes, not skills
  'Go-live verdict', 'Customer vs Sales mode', 'Approval gates', 'CRUD', 'Dashboard', 'ATS keywords', 'AI callers',
  'Resume matching', 'Fraud checks', 'Delay prediction', 'Severity classification', 'Sourced extraction',
  'Page citations', 'Human approval', 'Multi-turn memory', 'IRAC', 'Topics',
  // Languages and settings, not tools
  'Hinglish', 'Hindi voice', 'Low-resource',
  // Duplicates of a clearer name
  'MCP tools',
])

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

/**
 * The compact default view: five rows, each led by what runs in production (OTO Capital's stack in the
 * fact bank), then the tools the projects use. Names must match skills above, so every chip can show
 * where it is used; a name no project lists is dropped rather than shown with no proof.
 */
export const skillGroups = [
  { id: 'agents', label: 'Agents & RAG', names: ['LangGraph', 'MCP', 'Hybrid retrieval', 'Reranking', 'Gemini', 'LangChain', 'pgvector', 'FAISS'] },
  { id: 'voice', label: 'Voice & speech', names: ['Gemini Live', 'Pipecat', 'Whisper', 'IndicBERT', 'pydub'] },
  { id: 'evals', label: 'Evals & observability', names: ['Langfuse', 'LLM evals', 'Regression checks', 'Deterministic gate', 'Trace evals', 'Evidence gate', 'Confidence thresholds'] },
  { id: 'data', label: 'Data & ML', names: ['DistilBERT', 'SBERT', 'XGBoost', 'LightGBM', 'SHAP', 'scikit-learn', 'RoBERTa', 'PaddleOCR'] },
  { id: 'eng', label: 'Engineering', names: ['FastAPI', 'PostgreSQL', 'Python', 'SQL', 'Playwright', 'Flask', 'Streamlit'] },
]

/** [{ id, label, skills: [skill] }] with only names that exist in `list`. */
export function groupSkills(groups = skillGroups, list = skills) {
  const byName = new Map(list.map((s) => [s.name, s]))
  return groups.map((g) => ({ id: g.id, label: g.label, skills: g.names.map((n) => byName.get(n)).filter(Boolean) }))
}

export const groupedSkills = groupSkills()

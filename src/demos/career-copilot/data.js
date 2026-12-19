// A fictional resume and fictional job posts written for this demo. No real person or company.

export const SAMPLE_RESUME = `Riya Kapoor (fictional)
Data analyst

Experience
- Built Python and SQL reports that track weekly sales for a regional retail chain.
- Cleaned and joined messy CSV exports with pandas, and automated the refresh with scheduled scripts.
- Designed Tableau dashboards for store managers and presented findings to leadership.
- Ran A/B tests on email campaigns and explained results with basic statistics.

Projects
- Trained a scikit-learn model to forecast product demand and wrote up the error analysis.
- Small text classifier for customer reviews using TF-IDF and logistic regression.

Skills
Python, SQL, pandas, scikit-learn, Tableau, Excel, statistics, Git, communication`

export const JOBS = [
  {
    id: 'ml-eng', title: 'Machine Learning Engineer', company: 'Brightline Labs (fictional)',
    text: `We are looking for a machine learning engineer to take models from notebook to production. You will build training pipelines in Python, serve models behind FastAPI services, package them with Docker and deploy on AWS. Experience with scikit-learn or PyTorch, SQL, Git and monitoring models in production is expected. Kubernetes is a plus.`,
  },
  {
    id: 'analyst', title: 'Senior Data Analyst', company: 'Harbour Retail Group (fictional)',
    text: `Join our analytics team to turn sales and customer data into decisions. You will write SQL, analyse data in Python with pandas, build Tableau or Power BI dashboards, design A/B tests and present insights to business stakeholders. Strong statistics and clear communication matter more than fancy models.`,
  },
  {
    id: 'genai', title: 'GenAI Application Developer', company: 'Quillstone AI (fictional)',
    text: `Build LLM applications for enterprise documents. You will design RAG pipelines with LangChain, manage embeddings in a vector database such as FAISS, write prompt templates, evaluate answer quality and ship APIs with FastAPI. Python and Git required; NLP background and Docker experience preferred.`,
  },
  {
    id: 'de', title: 'Data Engineer', company: 'Northwind Logistics (fictional)',
    text: `Own our data pipelines end to end. You will model data with dbt, orchestrate jobs with Airflow, process large datasets with Spark, and keep a PostgreSQL warehouse healthy. Strong SQL and Python, Git, Docker and experience with AWS are required.`,
  },
  {
    id: 'bi', title: 'Business Intelligence Developer', company: 'Saffron Finance (fictional)',
    text: `Create reporting for finance teams. You will build Power BI dashboards, write SQL against our warehouse, automate Excel reports and work with stakeholders to define metrics. Communication skills and attention to detail are essential; Python is a plus.`,
  },
]

/** ATS keyword dictionary: canonical name and the phrases that count as a mention. */
export const KEYWORDS = [
  ['Python', ['python']], ['SQL', ['sql']], ['pandas', ['pandas']], ['scikit-learn', ['scikit-learn', 'sklearn']],
  ['PyTorch', ['pytorch']], ['Tableau', ['tableau']], ['Power BI', ['power bi']], ['Excel', ['excel']],
  ['Statistics', ['statistics', 'statistical']], ['A/B testing', ['a/b test', 'ab test', 'a/b testing']],
  ['Git', ['git']], ['Docker', ['docker']], ['Kubernetes', ['kubernetes', 'k8s']], ['AWS', ['aws']],
  ['FastAPI', ['fastapi']], ['LangChain', ['langchain']], ['RAG', ['rag', 'retrieval-augmented']],
  ['LLM', ['llm', 'large language model']], ['Embeddings', ['embedding', 'embeddings']], ['FAISS', ['faiss']],
  ['NLP', ['nlp', 'natural language']], ['Prompt engineering', ['prompt template', 'prompt engineering', 'prompts']],
  ['dbt', ['dbt']], ['Airflow', ['airflow']], ['Spark', ['spark']], ['PostgreSQL', ['postgresql', 'postgres']],
  ['Model monitoring', ['monitoring models', 'model monitoring']], ['Communication', ['communication', 'present insights', 'presented']],
  ['Dashboards', ['dashboard', 'dashboards']], ['Evaluation', ['evaluate', 'evaluation', 'error analysis']],
]

/** Template bullets per keyword. Shown as templates: the visitor fills in real experience. */
export const BULLET_TEMPLATES = {
  Docker: 'Packaged [project] in Docker so it runs the same on any machine.',
  Kubernetes: 'Deployed [service] on Kubernetes with [replicas / autoscaling].',
  AWS: 'Deployed [project] on AWS ([service]) and kept monthly cost to [amount].',
  FastAPI: 'Served [model] behind a FastAPI endpoint used by [who].',
  PyTorch: 'Trained a PyTorch model for [task] and compared it with a [baseline].',
  LangChain: 'Built a LangChain pipeline that answers questions over [documents].',
  RAG: 'Built a retrieval-augmented QA tool over [documents] with cited answers.',
  LLM: 'Used an LLM to [task], with checks for [failure mode].',
  Embeddings: 'Indexed [documents] as embeddings for semantic search.',
  FAISS: 'Stored embeddings in FAISS for fast nearest-neighbour search over [data].',
  NLP: 'Applied NLP to [text source] to [classify / extract / summarise].',
  'Prompt engineering': 'Wrote and versioned prompt templates for [task] and tested them on [cases].',
  dbt: 'Modelled [domain] tables in dbt with tests on [key columns].',
  Airflow: 'Scheduled [pipeline] in Airflow with retries and alerts.',
  Spark: 'Processed [dataset] with Spark to [outcome].',
  PostgreSQL: 'Designed PostgreSQL tables and indexes for [use case].',
  'Power BI': 'Built Power BI dashboards that [team] uses for [decision].',
  'Model monitoring': 'Monitored [model] in production for drift and [metric].',
  Excel: 'Automated [report] in Excel, saving [time] each [period].',
  Evaluation: 'Evaluated [model / system] on [test set] and reported [metric].',
}
export const genericBullet = (kw) => `Used ${kw} to [what you did] for [project], resulting in [outcome].`

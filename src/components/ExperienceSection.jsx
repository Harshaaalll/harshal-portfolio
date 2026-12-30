import { Link } from 'react-router-dom'
import { demoSlugs } from '../demos/registry.js'
import WorkBlocks from './WorkBlocks.jsx'
import './ExperienceSection.css'

/*
 * Experience: dated rows a recruiter can scan in seconds. Every word and number below comes from the
 * resume fact bank (Harshal_Resume_Prompt.md v1.1):
 *   WE-01 OTO Capital: OT-01, OT-02 (what and where), OT-03 (tokens), OT-05 (defects, suite), OT-09 (replay, cost)
 *   WE-02 Standard Chartered GBS: SC-01 (pipeline, audit time), SC-03 (recall)
 *   WE-03 DG Liger Consulting: bullets D1 and D2 (DG-01, DG-02)
 *   EDUCATION: degree, minor and years only.
 * Date ranges are written with "to".
 *
 * `work`: the pieces of each job, each shown with a moving picture (src/covers/work). Sources:
 *   clause SC-01 and SC-04, rare SC-03, filter SC-05 and SC-06, pdfchat DG-01, shrink DG-02 (DG-03 is left to the
 *   Market Sentiment project, never both). For OTO: gate OT-04 and OT-05 (845 checks by October, 201 in the first suite), listen OT-05, sim OT-06,
 *   prompt OT-03 and OT-08, switch OT-09, audit OT-13.
 *   The wording of how each piece works (five borrower types, no audio, two bugs on the simulator's first run,
 *   the gate ruling before the agent speaks, defects traced to a line of code, safety fixes tested on the right
 *   person) comes from Harshal's own OTO work record (29 Dec 2026, kept outside this public repo).
 * Never here: lender or colleague names, money recovered (it was not measured), or "built the whole agent".
 * `metrics` and `summary` stay as the short text for Home (ExperienceBrief). This page shows the work blocks instead of
 * the metrics, and `intro` instead of the summary where the summary would repeat the blocks.
 */
export const EXPERIENCE = [
  {
    id: 'oto',
    role: 'AI Engineer',
    company: 'OTO Capital',
    place: 'Bangalore',
    dates: 'Aug 2026 to present',
    summary: [
      'Real-time Gemini Live voice agent for loan-collection calls (Pipecat, FastAPI, PostgreSQL), live for 5 lenders in 10 languages.',
    ],
    work: [
      {
        id: 'gate',
        title: 'Code decides, not the prompt',
        line: 'The agent asks first. Python code approves or refuses each action before the agent speaks.',
        value: '845',
        label: 'checks on the gate by October, up from a 201-check suite',
      },
      {
        id: 'listen',
        title: 'Listening to live calls',
        line: 'Each defect was traced to its line of code and fixed. Safety fixes are also tested on the right person.',
        value: '49',
        label: 'defects fixed over 16 review rounds',
      },
      {
        id: 'sim',
        title: 'Pretend borrowers',
        line: 'Five borrower types test the negotiation rules after every change, in seconds and with no audio. The first run found two real bugs.',
        value: '500+',
        label: 'simulated calls per change',
      },
      {
        id: 'prompt',
        title: 'A much shorter prompt',
        line: 'Rules moved out of the prompt and into code. Also fixed a caching bug that made 140 caches where 23 were needed.',
        value: '78%',
        label: 'fewer prompt tokens per turn (16,558 to 3,596)',
      },
      {
        id: 'switch',
        title: 'A safe model switch',
        line: 'Post-call analytics moved to a new model, with the old one kept as backup. Cost per call fell from INR 0.58 to INR 0.22 across 8,402 calls.',
        value: '99.1%',
        label: 'agreement in a 3,110-call replay before the switch',
      },
      {
        id: 'audit',
        title: 'Lessons from human calls',
        line: 'Audited human collector calls against RBI norms and locked the banned practices out of the agent.',
        value: '26',
        label: 'calls audited: 17 practices flagged, 9 locked out',
      },
    ],
    metrics: [
      { value: '78%', label: 'fewer prompt tokens per turn (16,558 to 3,596)' },
      { value: '49', label: 'live-call defects, each pinned in a 201-check regression suite' },
      { value: 'INR 0.22', label: 'analytics cost per call, down from INR 0.58 (8,402 calls)' },
    ],
    link: { slug: 'negotiation-gate', label: 'See the re-creation' },
  },
  {
    id: 'scb',
    role: 'Data Science Intern',
    company: 'Standard Chartered Global Business Services',
    place: 'Bangalore',
    dates: 'Jul 2025 to Dec 2025',
    summary: ['NLP clause-extraction pipeline on Dataiku for 100+ page LMA loan agreements.'],
    metrics: [
      { value: '90%', label: 'less audit time' },
      { value: '98.6%', label: 'recall on rare clauses' },
    ],
    work: [
      {
        id: 'clause',
        title: 'A clause finder for auditors',
        line: 'Reads long loan agreements and pulls out the clauses auditors need. It first screens out the text that does not matter: 90%+ of it.',
        value: '90%',
        label: 'less audit time',
      },
      {
        id: 'rare',
        title: 'Catching rare clauses',
        line: 'Fine-tuned DistilBERT with 20x more weight on rare legal clauses, so the uncommon ones are rarely missed.',
        value: '98.6%',
        label: 'recall on rare clauses',
      },
      {
        id: 'filter',
        title: 'Fewer false alarms',
        line: 'A confidence cut-off drops weak matches before a person reviews them. Semantic search shows the closest clauses first.',
        value: '95%+',
        label: 'of false positives removed before review',
      },
    ],
    link: { slug: 'lma-clause', label: 'See the clause finder' },
  },
  {
    id: 'dg',
    role: 'Machine Learning Engineer Intern',
    company: 'DG Liger Consulting',
    place: 'Gurgaon',
    dates: 'Jun 2024 to Jul 2024',
    summary: [
      'Multi-turn RAG chatbot (LangChain, all-MiniLM-L6-v2, FAISS) over 30+ client PDFs, with answers in under a second.',
      'Quantized StableLM Zephyr 3B from 6 GB to 2 GB so it runs on client laptops without a GPU.',
    ],
    intro: ['A chatbot over client documents, and a smaller version of its language model that runs on laptops without a GPU.'],
    metrics: [],
    work: [
      {
        id: 'pdfchat',
        title: 'A chatbot over client PDFs',
        line: 'Answers questions and follow-ups from the client documents, built with LangChain, all-MiniLM-L6-v2 and FAISS.',
        value: '30+',
        label: 'client PDFs, with answers in under a second',
      },
      {
        id: 'shrink',
        title: 'A model that fits a laptop',
        line: 'Quantized StableLM Zephyr 3B so it runs on client laptops without a GPU.',
        value: '6 GB to 2 GB',
        label: 'model size after quantizing',
      },
    ],
    link: { slug: 'rag-chatbot', label: 'See the chatbot' },
  },
]

export const EDUCATION = {
  school: 'BITS Pilani Hyderabad',
  degree: 'B.E. Electrical and Electronics Engineering, minor in Computing & Intelligence.',
  dates: '2022 to 2026',
}

export default function ExperienceSection({ hasDemo = (slug) => demoSlugs.has(slug) }) {
  return (
    <section id="experience" className="section experience" aria-labelledby="page-h">
      <div className="container">
        {/* The page head names the page; this keeps the heading order for screen readers. */}
        <h2 className="sr-only">Jobs and education</h2>
        <ol className="exp-list">
          {EXPERIENCE.map((r) => (
            <li key={r.id} className="exp-row">
              <p className="exp-dates">{r.dates}</p>
              <div className="exp-body">
                <h3 className="exp-role">{r.role}</h3>
                <p className="exp-company">
                  {r.company}, {r.place}
                </p>
                {(r.intro ?? r.summary).map((s) => (
                  <p key={s} className="exp-summary">
                    {s}
                  </p>
                ))}
                {!r.work && r.metrics.length > 0 && (
                  <ul className="exp-metrics" aria-label={`${r.company} results`}>
                    {r.metrics.map((m) => (
                      <li key={m.label} className="metric">
                        <strong>{m.value}</strong> {m.label}
                      </li>
                    ))}
                  </ul>
                )}
                {r.link && hasDemo(r.link.slug) && (
                  <Link className="exp-link" to={`/projects/${r.link.slug}`}>
                    {r.link.label}
                    <span className="sr-only">, a demo of the {r.company} work</span>
                  </Link>
                )}
              </div>
              {r.work && <WorkBlocks company={r.company} work={r.work} />}
            </li>
          ))}
        </ol>
        <div className="exp-row exp-edu">
          <p className="exp-dates">{EDUCATION.dates}</p>
          <div className="exp-body">
            <h3 className="exp-role">Education</h3>
            <p className="exp-company">{EDUCATION.school}</p>
            <p className="exp-summary">{EDUCATION.degree}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

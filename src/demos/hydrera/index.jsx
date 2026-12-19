import HydDemo from './HydDemo.jsx'

const meta = {
  slug: 'hydrera',
  steps: [
    { title: 'Filter', body: 'Pick localities, a builder or a price ceiling on fictional Hyderabad projects.' },
    { title: 'Compare builders', body: 'Read the builder scorecard: on-time record, complaints and a quartile-based tier.' },
    { title: 'Score delay risk', body: 'Tune the weights of a transparent delay-risk formula and watch projects re-rank.' },
    { title: 'Inspect project', body: 'Open a project to see exactly which factors make up its risk score.' },
  ],
}

const design = {
  headline: 'One ELT pipeline and one dbt DAG feed four analytical marts for Hyderabad real estate.',
  intro:
    'HydRERA Analytics turns raw public RERA data into tools for homebuyers. Python scripts extract and load the raw records into PostgreSQL without transforming them; a single dbt DAG builds staging models and four marts (builder scorecard, supply and demand, price fairness, delay prediction). Power BI dashboards read the marts, and a Jupyter notebook trains an XGBoost delay model explained with SHAP.',
  swimlanes: {
    lanes: ['Extract + load', 'Warehouse', 'Transform (dbt)', 'Consume'],
    nodes: [
      { id: 'rera', lane: 'Extract + load', title: 'RERA public data', sub: 'Hyderabad projects' },
      { id: 'py', lane: 'Extract + load', title: 'Python ingestion', sub: 'psycopg2, raw load' },
      { id: 'raw', lane: 'Warehouse', title: 'PostgreSQL raw schema', sub: 'Schema-on-read' },
      { id: 'stg', lane: 'Transform (dbt)', title: 'Staging models', sub: 'Clean, typed, deduplicated' },
      { id: 'score', lane: 'Transform (dbt)', title: 'Builder scorecard mart', sub: 'NTILE scoring, risk tiers' },
      { id: 'supply', lane: 'Transform (dbt)', title: 'Supply / demand mart', sub: 'Oversupply by micro-market' },
      { id: 'price', lane: 'Transform (dbt)', title: 'Price fairness mart', sub: 'Comparables, outliers' },
      { id: 'delay', lane: 'Transform (dbt)', title: 'Delay features mart', sub: 'Window functions over time' },
      { id: 'pbi', lane: 'Consume', title: 'Power BI', sub: 'Interactive dashboards' },
      { id: 'ml', lane: 'Consume', title: 'Jupyter: XGBoost + SHAP', sub: 'Delay prediction' },
    ],
    edges: [
      { from: 'rera', to: 'py' },
      { from: 'py', to: 'raw', label: 'raw tables' },
      { from: 'raw', to: 'stg' },
      { from: 'stg', to: 'score' },
      { from: 'stg', to: 'supply' },
      { from: 'stg', to: 'price' },
      { from: 'stg', to: 'delay' },
      { from: 'score', to: 'pbi' },
      { from: 'supply', to: 'pbi' },
      { from: 'price', to: 'pbi' },
      { from: 'delay', to: 'ml', label: 'features' },
    ],
  },
  sequence: [
    { from: 'Scheduler', to: 'Python loader', label: 'Run extract' },
    { from: 'Python loader', to: 'PostgreSQL', label: 'Insert raw records' },
    { from: 'Scheduler', to: 'dbt', label: 'dbt run' },
    { from: 'dbt', to: 'PostgreSQL', label: 'Build staging and marts' },
    { from: 'Power BI', to: 'PostgreSQL', label: 'Query marts' },
    { from: 'Jupyter', to: 'PostgreSQL', label: 'Read delay features' },
    { from: 'Jupyter', to: 'Analyst', label: 'Delay predictions with SHAP' },
  ],
  dataModel: [
    { entity: 'raw_projects', fields: ['rera_id', 'builder', 'locality', 'units', 'promised_date', 'status'] },
    { entity: 'stg_projects', fields: ['project_id', 'builder_id', 'locality', 'units', 'promised_date', 'progress'] },
    { entity: 'mart_builder_scorecard', fields: ['builder_id', 'on_time_ntile', 'complaint_ntile', 'score', 'tier'] },
    { entity: 'mart_supply_demand', fields: ['locality', 'quarter', 'launched_units', 'absorbed_units', 'oversupply_flag'] },
    { entity: 'mart_delay_features', fields: ['project_id', 'schedule_gap', 'builder_history', 'complaints', 'delayed'] },
  ],
  decisions: [
    { title: 'ELT, not ETL', body: 'Raw data lands untouched, so every business rule lives in versioned dbt SQL and can be re-run from source.' },
    { title: 'One DAG for all marts', body: 'All four modules share staging models, so a fix in cleaning flows to every dashboard at once.' },
    { title: 'Percentile scoring', body: 'NTILE ranks builders relative to each other, which is robust to outliers and easy to explain to buyers.' },
    { title: 'Explainable delay model', body: 'SHAP shows which factors push a project towards delay, so a prediction comes with reasons.' },
  ],
  demoDiffers:
    'The browser demo uses generated fictional builders and projects instead of RERA data, computes scorecards and aggregates in JavaScript instead of dbt and PostgreSQL, and replaces the XGBoost delay model with a transparent weighted formula whose weights you control.',
}

export default { meta, Demo: HydDemo, design }

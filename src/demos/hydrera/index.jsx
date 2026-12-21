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
  headline: 'ELT analytics pipeline: one dbt DAG feeds four analytical marts',
  intro:
    'An end-to-end data analytics platform for Hyderabad real estate that turns raw public RERA data into tools for homebuyers. An ELT pipeline (Python → PostgreSQL → dbt) powers four analytical modules: Python scripts extract and load the raw records into PostgreSQL without transforming them, and a single dbt DAG builds staging models and four marts (builder scorecard, supply and demand, price fairness, delay prediction). Power BI dashboards read the marts, and a Jupyter notebook trains an XGBoost delay model explained with SHAP.',
  tldr: {
    problem:
      'Homebuyers lack **data-driven tools to evaluate builders**. RERA data is public but raw: no scoring, no delay prediction, and no systematic way to compare builders across projects.',
    approach:
      'An ELT pipeline with **dbt transforms** that produces 4 analytical marts: Builder Scorecard, Supply/Demand analysis, Price Fairness detection, and **ML-driven Delay Prediction** with SHAP explainability.',
    impact:
      '**Builder risk tiers** from composite scoring. Oversupply flags by micro-market. Price fairness checks across comparable projects. **XGBoost delay prediction** with SHAP-driven feature importance.',
  },
  flow: {
    title: 'End-to-end ELT pipeline with 4 analytical modules',
    caption:
      'Raw RERA data flows through Python ingestion into PostgreSQL. dbt transforms the raw data into staging models and analytical marts. Power BI and Jupyter read the marts for dashboards and ML analysis.',
    stages: [
      {
        steps: [
          { id: 'src', title: 'Data Sources', lines: ['RERA public data', 'Hyderabad projects'] },
          { id: 'py', title: 'Python Ingestion', core: true, lines: ['Extract + load', 'Raw tables'] },
          { id: 'pg', title: 'PostgreSQL', core: true, lines: ['Raw storage', 'Schema-on-read'], note: 'ELT paradigm' },
          { id: 'dbt', title: 'dbt Transform', core: true, lines: ['Staging → marts', 'Single DAG'], note: 'all 4 modules' },
        ],
      },
      {
        label: '4 Analytical Modules',
        parallel: true,
        steps: [
          { id: 'score', title: 'Builder Scorecard', lines: ['NTILE scoring · risk tiers', 'Composite builder rating'] },
          { id: 'supply', title: 'Supply / Demand', lines: ['Micro-market analysis', 'Oversupply flags'] },
          { id: 'price', title: 'Price Fairness', lines: ['Comparable analysis', 'Outlier detection'] },
          { id: 'delay', title: 'Delay Prediction', core: true, lines: ['XGBoost + SHAP', 'ML-driven forecasting'] },
        ],
      },
      {
        label: 'Consumers of the marts',
        parallel: true,
        steps: [
          { id: 'pbi', title: 'Power BI', lines: ['Interactive dashboards'] },
          { id: 'jup', title: 'Jupyter', core: true, lines: ['ML delay prediction'] },
        ],
      },
    ],
    links: [{ from: 'delay', to: 'jup', label: 'delay features feed the ML notebook; the other marts feed Power BI' }],
    footnote: 'All 4 modules share the same data foundation: one dbt DAG produces all 4 marts.',
  },
  workflow: [
    {
      title: 'Data ingestion',
      body: 'Python scripts extract RERA public data. Raw records are loaded into PostgreSQL without transformation; the ELT approach keeps the source data exactly as it was.',
      tech: ['Python', 'psycopg2', 'ELT'],
    },
    {
      title: 'Raw storage',
      body: 'PostgreSQL stores raw tables with schema-on-read. No early transforms: dbt handles all business logic later in the pipeline.',
      tech: ['PostgreSQL', 'raw schema'],
    },
    {
      title: 'dbt transformation',
      body: 'A single dbt DAG transforms raw data into staging models, then into 4 analytical marts. NTILE scoring ranks builders, and window functions handle time-series analysis.',
      tech: ['dbt', 'SQL', 'Jinja macros'],
    },
    {
      title: 'Builder scorecard',
      body: 'Composite builder scores from NTILE percentiles across on-time delivery, project count and complaint ratio, grouped into risk tiers to guide buyers.',
      tech: ['NTILE', 'Power BI'],
    },
    {
      title: 'Delay prediction',
      body: 'An XGBoost classifier predicts the probability that a project is delayed. SHAP shows which builder and project features drive the delay risk.',
      tech: ['XGBoost', 'SHAP', 'Jupyter'],
    },
    {
      title: 'Visualization',
      body: 'Power BI dashboards for interactive exploration: supply and demand heatmaps, price fairness comparisons, and builder risk scorecards.',
      tech: ['Power BI', 'interactive filters'],
    },
  ],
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
    {
      title: 'ELT over ETL',
      body: 'Load raw data first and transform it inside the database. Raw data lands untouched, so every business rule lives in versioned dbt SQL, written declaratively, and can be re-run from source.',
    },
    {
      title: 'dbt over pandas',
      body: 'SQL transforms in dbt are reproducible, version-controlled and testable. Pandas transforms live in notebooks, which are fragile and hard to audit.',
    },
    { title: 'One DAG for all marts', body: 'All four modules share staging models, so a fix in cleaning flows to every dashboard at once.' },
    {
      title: 'NTILE for scoring',
      body: 'NTILE ranks builders by percentile, relative to each other. It works whatever the shape or skew of the builder metrics, is robust to outliers, and is easy to explain to buyers.',
    },
    {
      title: 'XGBoost for delay prediction',
      body: 'XGBoost handles mixed feature types (categorical and numeric) natively, and its SHAP integration shows which factors push a project towards delay, so every prediction comes with reasons.',
    },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { lead: '4 modules', text: 'Builder Scorecard, Supply/Demand, Price Fairness, Delay Prediction.' },
        { lead: 'Builder scoring', text: 'Composite NTILE-based risk tiers to guide buyers.' },
        { lead: 'Oversupply detection', text: 'Micro-market flags for areas with excess inventory.' },
        { lead: 'Price fairness', text: 'Outlier detection across comparable projects.' },
        { lead: 'Delay prediction', text: 'XGBoost + SHAP for explainable forecasts of delay risk.' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**All 4 modules share the same data foundation.** One dbt DAG produces all 4 analytical marts from the same raw PostgreSQL tables, so a single data quality fix reaches every module at once. The strength of ELT is that business logic lives in version-controlled SQL, not scattered across notebooks.',
    },
  ],
  demoDiffers:
    'The browser demo uses generated fictional builders and projects instead of RERA data, computes scorecards and aggregates in JavaScript instead of dbt and PostgreSQL, and replaces the XGBoost delay model with a transparent weighted formula whose weights you control.',
}

export default { meta, Demo: HydDemo, design }

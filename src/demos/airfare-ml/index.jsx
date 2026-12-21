import AirfareDemo from './AirfareDemo.jsx'

const meta = {
  slug: 'airfare-ml',
  steps: [
    { title: 'Choose a flight', body: 'Pick an airline, stops, booking lead time, departure time, duration and class.' },
    { title: 'Predict', body: 'Train a small boosted model in your browser and get a fare estimate.' },
    { title: 'Explain', body: 'See how much each input pushes the fare up or down.' },
    { title: 'Compare', body: 'Pin a flight, change one thing, and compare fares and models.' },
  ],
}

const design = {
  headline: 'Regression pipeline: feature engineering mattered more than the choice of algorithm',
  intro:
    'A production-grade machine learning system that predicts domestic airline ticket prices in India. Raw flight records go through feature engineering (cyclical sine and cosine encoding for time, target-guided ordinal encoding for categories, IQR outlier removal), then 6 regression models are benchmarked with k-fold cross-validation and tuned with Bayesian optimisation. LightGBM came out best with 93.91% R² and ₹689 MAE, and SHAP explains which features drive each price.',
  tldr: {
    problem:
      'Airlines use **dynamic pricing**, which makes ticket prices volatile. Travellers need predictive models to understand what drives price changes and when to book for the best deals.',
    approach:
      'A modular ML pipeline: **data ingestion → cyclical sin/cos encoding, target-guided ordinal encoding, IQR outlier removal → 6 regression algorithms** benchmarked with 5-fold CV → Bayesian optimisation for hyperparameter tuning.',
    impact:
      '**LightGBM 93.91% R²**, ₹689 MAE, 9.62% MAPE. The top 4 ensemble models were within 0.002 R² of each other: feature engineering matters more than the choice of algorithm.',
  },
  flow: {
    title: 'End-to-end airline price prediction pipeline',
    caption:
      'Raw flight data comes in first. Feature engineering transforms the time and category variables. Six regression models are benchmarked with cross-validation, and LightGBM comes out as the best performer.',
    stages: [
      {
        steps: [
          { id: 'raw', title: 'Raw Data', lines: ['Flights · prices', 'Routes · airlines'] },
          {
            id: 'fe',
            title: 'Feature Engineering',
            core: true,
            lines: ['Sin/cos cyclical encoding', 'Target-guided ordinal', 'IQR outlier removal'],
            note: 'temporal + categorical',
          },
        ],
      },
      {
        label: '6 models, each trained on the same features',
        parallel: true,
        steps: [
          { id: 'ridge', title: 'Ridge · 89.73% R²' },
          { id: 'dt', title: 'Decision Tree · 91.94% R²' },
          { id: 'lgbm', title: 'LightGBM · 93.91% R²', core: true },
          { id: 'rf', title: 'Random Forest · 93.79% R²' },
          { id: 'xgb', title: 'XGBoost · 93.6% R²' },
          { id: 'gb', title: 'Gradient Boost · 93.5% R²' },
        ],
      },
      {
        steps: [
          { id: 'cv', title: '5-Fold CV', core: true, lines: ['R² · MAE · MAPE', 'Bayesian optimization'], note: 'hyperparameter tuning' },
          { id: 'best', title: 'LightGBM', core: true, lines: ['93.91% R² · ₹689 MAE', 'Best performer'] },
        ],
      },
    ],
    links: [
      { from: 'lgbm', to: 'cv', label: 'main path into evaluation' },
      { from: 'rf', to: 'cv', label: 'also a top performer' },
      { from: 'xgb', to: 'cv', label: 'also a top performer' },
    ],
    footnote: 'Top 4 models within 0.002 R²: feature engineering dominates algorithm choice.',
  },
  workflow: [
    {
      title: 'Load data',
      body: 'Ingest the domestic flight dataset with airline, route, stops, departure and arrival times, and price. Handle missing values and validate data types.',
      tech: ['pandas', 'data validation'],
    },
    {
      title: 'Feature engineering',
      body: 'Cyclical sin/cos encoding for time features (departure hour, day of week). Target-guided ordinal encoding for categories. IQR-based outlier removal to keep prices stable.',
      tech: ['sin/cos', 'target-guided ordinal', 'IQR'],
    },
    {
      title: 'Exploratory data analysis',
      body: 'Price distributions by airline, route and time. Correlation analysis between features. Outlier plots, used to decide how to handle outliers.',
      tech: ['matplotlib', 'seaborn', 'statistical tests'],
    },
    {
      title: 'Train 6 models',
      body: 'Benchmark Ridge, Decision Tree, Random Forest, Gradient Boosting, XGBoost and LightGBM, each trained with 5-fold stratified cross-validation.',
      tech: ['scikit-learn', 'XGBoost', 'LightGBM'],
    },
    {
      title: 'Evaluate',
      body: 'Compare R², MAE, RMSE and MAPE across all models. Bayesian hyperparameter optimisation on the top performers. Residual analysis to diagnose each model.',
      tech: ['Optuna', 'Bayesian optimization'],
    },
    {
      title: 'Select best',
      body: 'LightGBM selected: 93.91% R², ₹689 MAE, 9.62% MAPE. Its leaf-wise tree growth beats level-wise growth here, and feature importance analysis confirms the engineering choices.',
      tech: ['LightGBM', 'leaf-wise growth'],
    },
  ],
  swimlanes: {
    lanes: ['Data', 'Features', 'Models', 'Evaluation'],
    nodes: [
      { id: 'raw', lane: 'Data', title: 'Flight dataset', sub: 'Airline, route, stops, times, price' },
      { id: 'clean', lane: 'Data', title: 'Validation', sub: 'Missing values, types' },
      { id: 'cyc', lane: 'Features', title: 'Cyclical encoding', sub: 'Sin/cos of hour and weekday' },
      { id: 'ord', lane: 'Features', title: 'Target-guided ordinal', sub: 'Categories ranked by mean price' },
      { id: 'iqr', lane: 'Features', title: 'IQR outlier removal', sub: 'Stabilise the target' },
      { id: 'lin', lane: 'Models', title: 'Ridge, decision tree', sub: 'Baselines' },
      { id: 'ens', lane: 'Models', title: 'RF, GBM, XGBoost, LightGBM', sub: 'Tree ensembles' },
      { id: 'cv', lane: 'Evaluation', title: 'k-fold CV', sub: 'R², MAE, MAPE' },
      { id: 'bayes', lane: 'Evaluation', title: 'Bayesian tuning', sub: 'Hyperparameter search' },
      { id: 'shap', lane: 'Evaluation', title: 'SHAP', sub: 'Price drivers per prediction' },
    ],
    edges: [
      { from: 'raw', to: 'clean' },
      { from: 'clean', to: 'cyc' },
      { from: 'clean', to: 'ord' },
      { from: 'ord', to: 'iqr' },
      { from: 'iqr', to: 'lin', label: 'feature matrix' },
      { from: 'iqr', to: 'ens', label: 'feature matrix' },
      { from: 'lin', to: 'cv' },
      { from: 'ens', to: 'cv' },
      { from: 'cv', to: 'bayes', label: 'best family' },
      { from: 'bayes', to: 'shap', label: 'final model' },
    ],
  },
  sequence: [
    { from: 'Notebook', to: 'Loader', label: 'Read and validate flights' },
    { from: 'Loader', to: 'Feature builder', label: 'Clean records' },
    { from: 'Feature builder', to: 'Trainer', label: 'Encoded features, outliers removed' },
    { from: 'Trainer', to: 'Cross-validator', label: 'Six candidate models' },
    { from: 'Cross-validator', to: 'Tuner', label: 'Scores per fold' },
    { from: 'Tuner', to: 'Explainer', label: 'Tuned LightGBM' },
    { from: 'Explainer', to: 'Notebook', label: 'SHAP values and plots' },
  ],
  dataModel: [
    { entity: 'Flight', fields: ['airline', 'source', 'destination', 'stops', 'dep_time', 'duration', 'class', 'days_left', 'price'] },
    { entity: 'FeatureRow', fields: ['airline_rank', 'hour_sin', 'hour_cos', 'stops', 'duration', 'days_left', 'class'] },
    { entity: 'ModelRun', fields: ['model', 'params', 'fold', 'r2', 'mae', 'mape'] },
    { entity: 'Explanation', fields: ['flight_id', 'feature', 'shap_value'] },
  ],
  decisions: [
    {
      title: 'Why cyclical encoding: time is a circle',
      body: 'Time features (hour, day) wrap around: 23:00 is close to 00:00. Sine and cosine keep late night next to early morning, which a plain hour number or one-hot encoding cannot.',
    },
    {
      title: 'Why target-guided ordinal: rank categories by price',
      body: 'Each category is encoded by its mean price. This captures the order that label encoding misses, avoids the many sparse columns of one-hot encoding, and gives tree models one ordered column per category.',
    },
    { title: 'Why IQR over z-score', body: 'IQR is robust to non-normal distributions. Flight prices are right-skewed, which makes z-score thresholds unreliable.' },
    {
      title: 'LightGBM wins',
      body: 'Leaf-wise growth finds deeper interactions than the level-wise growth of XGBoost, and histogram-based splitting is faster on large datasets.',
    },
    { title: 'Benchmark, then tune', body: 'Six models under the same cross-validation showed the top ensembles were close, so effort went into features and tuning rather than chasing algorithms.' },
    { title: 'Explain every prediction', body: 'SHAP values turn the model into statements like “booking late adds this much”, which is what a traveller actually wants to know.' },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { lead: 'LightGBM', text: '93.91% R², the best overall performer, with ₹689 MAE.' },
        { lead: 'Random Forest', text: '93.79% R², within 0.12% of LightGBM.' },
        { lead: 'Ensemble top 4', text: 'All above 93% R², within 0.002 of each other.' },
        { lead: 'Decision Tree', text: '91.94% R², a strong and interpretable baseline.' },
        { lead: 'Ridge', text: '89.73% R², a linear baseline that confirms the data is non-linear.' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**Feature engineering matters more than algorithm choice.** The top 4 ensemble models were within 0.002 R² of each other, which shows that once features are well engineered, most modern ensemble algorithms reach similar performance. The real gains came from cyclical time encoding and target-guided ordinal encoding, not from hyperparameter tuning.',
    },
  ],
  demoDiffers:
    'The browser demo trains gradient-boosted one-feature stumps and a ridge baseline on synthetic flights from a made-up generator, not the original dataset or LightGBM model. Contributions come straight from the additive model rather than a SHAP library, and the scores shown are computed live on held-out synthetic data.',
}

export default { meta, Demo: AirfareDemo, design }

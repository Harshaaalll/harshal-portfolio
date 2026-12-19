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
  headline: 'A modular regression pipeline where feature engineering mattered more than the choice of algorithm.',
  intro:
    'AirFare-ML predicts domestic airline ticket prices in India. Raw flight records go through feature engineering (cyclical sine and cosine encoding for time, target-guided ordinal encoding for categories, IQR outlier removal), then six regression models are benchmarked with k-fold cross-validation and tuned with Bayesian optimisation. LightGBM came out best, and SHAP explains which features drive each price.',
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
    { title: 'Encode time as a circle', body: 'Sine and cosine put late night next to early morning, which a plain hour number cannot.' },
    { title: 'Rank categories by price', body: 'Target-guided ordinal encoding gives tree models one ordered column per category instead of many sparse dummies.' },
    { title: 'Benchmark, then tune', body: 'Six models under the same cross-validation showed the top ensembles were close, so effort went into features and tuning rather than chasing algorithms.' },
    { title: 'Explain every prediction', body: 'SHAP values turn the model into statements like “booking late adds this much”, which is what a traveller actually wants to know.' },
  ],
  demoDiffers:
    'The browser demo trains gradient-boosted one-feature stumps and a ridge baseline on synthetic flights from a made-up generator, not the original dataset or LightGBM model. Contributions come straight from the additive model rather than a SHAP library, and the scores shown are computed live on held-out synthetic data.',
}

export default { meta, Demo: AirfareDemo, design }

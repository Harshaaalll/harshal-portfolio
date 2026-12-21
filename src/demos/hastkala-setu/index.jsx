import HastkalaDemo from './HastkalaDemo.jsx'

const meta = {
  slug: 'hastkala-setu',
  steps: [
    { title: 'Speak a product', body: 'Describe a handicraft in Hindi by voice, typing, or a sample phrase.' },
    { title: 'Preview listing', body: 'Watch product, material, price and stock fill in, then check the listing card.' },
    { title: 'Explore the study', body: 'Switch to the study explorer and train a model on a synthetic illustrative survey.' },
    { title: 'Read drivers', body: 'See which factors move the prediction, and check the method follows the data.' },
  ],
}

const design = {
  headline: 'Dual-track pipeline: an explainable ML study and a Hindi-first artisan app',
  intro:
    'Hastkala Setu is a BITS Pilani design project in two parts that share one research base. Track one is an ML pipeline for cross-cultural conflict resolution analysis: scale reliability with Cronbach’s alpha, group differences with MANOVA, then a benchmark of classifiers in which XGBoost did best, explained with SHAP. Track two is a Flutter mobile app for Indian handicraft artisans, with Hindi voice input that understands compositional numbers, a Firebase backend and sales charts.',
  tldr: {
    problem:
      'Two linked challenges: understanding the **cultural and psychological factors in conflict resolution** across demographic groups, and Indian handicraft **artisans lacking digital tools** to manage their business.',
    approach:
      "A 6-step ML pipeline on **776 adults**: Cronbach's α validation → MANOVA → XGBoost classification → SHAP explainability. Alongside it, a Flutter app with **Hindi voice input**, a Firebase backend and FL Chart visualisations.",
    impact:
      '**0.938 AUC** with XGBoost. SHAP identified Instrumental Attitude as the #1 predictor. The Flutter app was tested with **8 artisans** and reached 80% Hindi voice input accuracy.',
  },
  flow: {
    title: 'Parallel tracks: ML conflict analysis + Flutter artisan app',
    caption:
      'Two independent pipelines share a common research foundation. Track 1 analyses conflict resolution patterns with ML. Track 2 supports artisans with a Hindi-first mobile app.',
    stages: [
      {
        label: 'Track 1 · ML conflict resolution analysis',
        steps: [
          { id: 'survey', title: 'Survey Data', lines: ['776 adults', 'Cross-cultural'] },
          { id: 'alpha', title: "Cronbach's α", core: true, lines: ['Scale reliability', 'MANOVA analysis'], note: "Wilks' Λ = 0.933" },
          {
            id: 'ml',
            title: 'ML Classification',
            core: true,
            lines: ['12 models benchmarked', 'XGBoost best: 0.938 AUC'],
            note: 'tertile encoding · SMOTE',
          },
          { id: 'shap', title: 'SHAP Analysis', lines: ['Feature importance', 'Instrumental Attitude #1'], note: 'explainable predictions' },
        ],
      },
      {
        label: 'Track 2 · Flutter artisan app (runs separately from track 1)',
        steps: [
          { id: 'input', title: 'Artisan Input', core: true, lines: ['Product details', 'Sales records'] },
          { id: 'voice', title: 'Hindi Voice', lines: ['80% accuracy', 'Compositional numbers'] },
          { id: 'fire', title: 'Firebase', lines: ['Cloud Firestore', 'Real-time sync'] },
          { id: 'chart', title: 'FL Chart', core: true, lines: ['Sales visualisations', 'Business insights'] },
        ],
      },
    ],
    footnote: 'Two independent systems sharing a common research foundation: tradition meets technology.',
  },
  workflow: [
    {
      title: 'Load survey data',
      body: 'Ingest survey responses from 776 adults across demographic groups. Check response quality, handle missing data, and prepare for psychometric analysis.',
      tech: ['pandas', 'survey design'],
    },
    {
      title: "Cronbach's α analysis",
      body: "Check the internal consistency of the psychological scales by computing Cronbach's alpha for each construct, then run MANOVA for group differences across several measures at once (Wilks' Λ = 0.933).",
      tech: ['pingouin', 'scipy', 'MANOVA'],
    },
    {
      title: 'ML classification',
      body: 'Benchmark 12 classification models. Conflict resolution styles are tertile-encoded. SMOTE is applied selectively, only for the Compromising style, where classes are imbalanced.',
      tech: ['scikit-learn', 'XGBoost', 'SMOTE'],
    },
    {
      title: 'SHAP explainability',
      body: 'SHAP TreeExplainer on the best XGBoost model. Instrumental Attitude comes out as the #1 predictor, and psychological variables outweigh demographics.',
      tech: ['SHAP', 'TreeExplainer'],
    },
    {
      title: 'Recoded analysis',
      body: 'Re-run the pipeline with alternative variable coding to validate the findings. This stability check makes sure the SHAP rankings hold across encoding choices.',
      tech: ['robustness testing'],
    },
    {
      title: 'Flutter app',
      body: 'A cross-platform mobile app for artisans: Hindi voice input with compositional number parsing, a Firebase backend for storing data, and FL Chart for sales analytics.',
      tech: ['Flutter', 'Firebase', 'FL Chart'],
    },
  ],
  swimlanes: {
    lanes: ['Study data', 'Study analysis', 'App input', 'App backend'],
    nodes: [
      { id: 'survey', lane: 'Study data', title: 'Survey responses', sub: 'Adults across demographic groups' },
      { id: 'alpha', lane: 'Study data', title: 'Cronbach’s alpha', sub: 'Scale reliability' },
      { id: 'manova', lane: 'Study analysis', title: 'MANOVA', sub: 'Group differences' },
      { id: 'models', lane: 'Study analysis', title: 'Classifier benchmark', sub: 'Tertile encoding, selective SMOTE' },
      { id: 'shap', lane: 'Study analysis', title: 'XGBoost + SHAP', sub: 'Which factors drive style' },
      { id: 'voice', lane: 'App input', title: 'Hindi voice input', sub: 'Compositional number parsing' },
      { id: 'form', lane: 'App input', title: 'Product + sales entry', sub: 'Flutter screens' },
      { id: 'fire', lane: 'App backend', title: 'Cloud Firestore', sub: 'Real-time sync' },
      { id: 'chart', lane: 'App backend', title: 'FL Chart', sub: 'Sales insights' },
    ],
    edges: [
      { from: 'survey', to: 'alpha' },
      { from: 'alpha', to: 'manova', label: 'valid scales' },
      { from: 'manova', to: 'models' },
      { from: 'models', to: 'shap', label: 'best model' },
      { from: 'voice', to: 'form', label: 'parsed fields' },
      { from: 'form', to: 'fire', label: 'listings, sales' },
      { from: 'fire', to: 'chart' },
    ],
  },
  sequence: [
    { from: 'Artisan', to: 'Flutter app', label: 'Speaks product details in Hindi' },
    { from: 'Flutter app', to: 'Speech recogniser', label: 'Audio' },
    { from: 'Speech recogniser', to: 'Flutter app', label: 'Hindi transcript' },
    { from: 'Flutter app', to: 'Number parser', label: 'Transcript' },
    { from: 'Number parser', to: 'Flutter app', label: 'Price, quantity, product' },
    { from: 'Flutter app', to: 'Firestore', label: 'Save listing' },
    { from: 'Firestore', to: 'Flutter app', label: 'Synced sales for charts' },
  ],
  dataModel: [
    { entity: 'Respondent', fields: ['attitude_scales[]', 'age', 'gender', 'region', 'conflict_style'] },
    { entity: 'ModelResult', fields: ['model', 'auc', 'shap_values[]'] },
    { entity: 'Product', fields: ['artisan_id', 'craft', 'material', 'price', 'stock', 'description'] },
    { entity: 'Sale', fields: ['product_id', 'quantity', 'amount', 'date'] },
  ],
  decisions: [
    { title: 'Validate scales before modelling', body: 'Reliability and MANOVA come first, so the classifier is trained on constructs that actually hold together.' },
    { title: 'Explain, then re-check', body: 'SHAP shows which factors matter; re-running with alternative variable coding checks the ranking is stable.' },
    { title: 'XGBoost over deep learning', body: '776 samples is too small for neural networks. Tree-based methods handle small tabular datasets better.' },
    {
      title: 'Tertile encoding',
      body: 'Conflict resolution scores are split into low, medium and high tertiles. This keeps their order while turning the task into classification.',
    },
    {
      title: 'SMOTE only for Compromising',
      body: 'Not every style had class imbalance, and applying SMOTE everywhere would distort the balanced classes. Oversampling only where a style was genuinely rare avoids inventing patterns elsewhere.',
    },
    {
      title: 'Hindi voice parser: numbers spoken naturally',
      body: 'Artisans say prices like “बारह सौ पचास” or “ek hazaar paanch sau” (1500), so a custom compositional number parser reads Hindi numbers instead of expecting digits.',
    },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { lead: 'XGBoost', text: '0.938 AUC, the best performer across all conflict styles.' },
        { lead: 'Random Forest', text: '0.897 AUC, a strong second.' },
        { lead: 'SHAP #1', text: 'Instrumental Attitude, the most predictive variable.' },
        { lead: 'MANOVA', text: "Wilks' Λ = 0.933, showing significant differences across several measures at once." },
        { lead: 'Flutter app', text: '80% Hindi voice accuracy, tested with 8 artisans.' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**Psychological variables predict conflict resolution style better than demographic ones.** SHAP consistently ranked Instrumental Attitude, Subjective Norms and Perceived Behavioral Control above age, gender and education. The finding held across the recoded analyses: how people think about conflict matters more than who they are.',
    },
  ],
  demoDiffers:
    'The study explorer uses a synthetic illustrative dataset generated in your browser with a logistic regression and permutation importance, not the original survey, XGBoost or SHAP. The artisan tab is a mock listing screen using the browser’s speech recognition where available; nothing is stored.',
}

export default { meta, Demo: HastkalaDemo, design }

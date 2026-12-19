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
  headline: 'Two tracks on one research base: an explainable ML study of conflict-resolution styles, and a Hindi-first app for artisans.',
  intro:
    'Hastkala Setu is a BITS Pilani design project in two parts. Track one analyses a cross-cultural survey: scale reliability with Cronbach’s alpha, group differences with MANOVA, then a benchmark of classifiers in which XGBoost did best, explained with SHAP. Track two is a Flutter app for Indian handicraft artisans, with Hindi voice input that understands compositional numbers, a Firebase backend and sales charts.',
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
    { title: 'Selective oversampling', body: 'SMOTE only where a style was genuinely rare, to avoid inventing patterns elsewhere.' },
    { title: 'Hindi first, numbers spoken naturally', body: 'Artisans say prices like “बारह सौ पचास”, so the app parses compositional Hindi numbers instead of expecting digits.' },
  ],
  demoDiffers:
    'The study explorer uses a synthetic illustrative dataset generated in your browser with a logistic regression and permutation importance, not the original survey, XGBoost or SHAP. The artisan tab is a mock listing screen using the browser’s speech recognition where available; nothing is stored.',
}

export default { meta, Demo: HastkalaDemo, design }

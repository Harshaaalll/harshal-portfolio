import MarketDemo from './MarketDemo.jsx'

const meta = {
  slug: 'market-sentiment',
  steps: [
    { title: 'Load feed', body: 'Stream in a feed of fictional financial headlines across a trading week.' },
    { title: 'Score', body: 'Every headline is scored live by a transparent lexicon scorer. Type your own headline to see its score as you type.' },
    { title: 'Aggregate', body: 'Read the gauge and the per-day trend; filter by company to see which one is dragging sentiment down.' },
    { title: 'Inspect', body: 'Click a headline to see the word weights, negations and the formula behind its score, plus its prepared summary.' },
  ],
}

const design = {
  headline: 'Scrape, summarise, score, serve: a local financial-news sentiment pipeline',
  intro:
    'A personal project. Markets move on news, but nobody can read every article, and generic sentiment APIs are tuned for consumer text. The pipeline scraped financial articles, condensed long ones with a two-pass BART summariser, scored each summary with RoBERTa as a continuous compound score, and served the results through a Flask API and a dashboard.',
  swimlanes: {
    lanes: ['Ingest', 'Summarise', 'Score', 'Serve'],
    nodes: [
      { id: 'scrape', lane: 'Ingest', title: 'BeautifulSoup scraper', sub: 'Headline, body, date, tickers' },
      { id: 'split', lane: 'Ingest', title: 'LangChain splitter', sub: 'Long articles → model-sized chunks' },
      { id: 'pass1', lane: 'Summarise', title: 'BART pass one', sub: 'Summarise each chunk (beam search)' },
      { id: 'pass2', lane: 'Summarise', title: 'BART pass two', sub: 'Summarise the chunk summaries' },
      { id: 'roberta', lane: 'Score', title: 'RoBERTa sentiment', sub: 'Softmax over three classes' },
      { id: 'compound', lane: 'Score', title: 'Compound score', sub: 'Continuous, not a single class' },
      { id: 'smote', lane: 'Score', title: 'SMOTE (training only)', sub: 'Applied after the train/test split' },
      { id: 'api', lane: 'Serve', title: 'Flask API', sub: 'Sentiment per ticker' },
      { id: 'dash', lane: 'Serve', title: 'Dashboard', sub: 'Live sentiment trends' },
    ],
    edges: [
      { from: 'scrape', to: 'split' },
      { from: 'split', to: 'pass1', label: 'chunks' },
      { from: 'pass1', to: 'pass2', label: 'chunk summaries' },
      { from: 'pass2', to: 'roberta', label: 'final summary' },
      { from: 'roberta', to: 'compound' },
      { from: 'smote', to: 'roberta', label: 'balanced training data' },
      { from: 'compound', to: 'api' },
      { from: 'api', to: 'dash' },
    ],
  },
  sequence: [
    { from: 'Scheduler', to: 'Scraper', label: 'fetch new articles' },
    { from: 'Scraper', to: 'Splitter', label: 'article text' },
    { from: 'Splitter', to: 'BART', label: 'chunks (pass one)' },
    { from: 'BART', to: 'BART', label: 'summaries of summaries (pass two)' },
    { from: 'BART', to: 'RoBERTa', label: 'final summary' },
    { from: 'RoBERTa', to: 'Store', label: 'class probabilities → compound score' },
    { from: 'Dashboard', to: 'Flask API', label: 'GET sentiment by ticker' },
    { from: 'Flask API', to: 'Store', label: 'query scores' },
    { from: 'Flask API', to: 'Dashboard', label: 'scores and trend' },
  ],
  dataModel: [
    { entity: 'Article', fields: ['url', 'headline', 'body', 'published at', 'tickers'] },
    { entity: 'Summary', fields: ['article', 'chunk summaries', 'final summary'] },
    { entity: 'SentimentScore', fields: ['article', 'positive / neutral / negative probabilities', 'compound score'] },
    { entity: 'TickerTrend', fields: ['ticker', 'time bucket', 'mean compound'] },
  ],
  decisions: [
    { title: 'Two-pass summarisation', body: 'Many articles exceed BART\'s context window, so chunks are summarised first and the chunk summaries are summarised again, keeping earnings, guidance and risk signals.' },
    { title: 'Continuous compound score', body: 'A softmax-weighted score across positive, neutral and negative is more useful for tracking trends than one discrete class per article.' },
    { title: 'SMOTE after the split', body: 'For the supervised classifier, oversampling was applied only to the training portion, so no synthetic samples leaked into evaluation.' },
    { title: 'Local models, simple serving', body: 'Everything ran locally with open models; a Flask endpoint exposed scores to the dashboard and any downstream consumer.' },
  ],
  demoDiffers:
    'The browser demo uses fictional headlines with prepared summaries instead of scraping and BART, and scores them with a small lexicon scorer standing in for RoBERTa. Scores, the gauge, the trend chart and the per-company ranking are all computed live.',
}

export default { meta, Demo: MarketDemo, design }

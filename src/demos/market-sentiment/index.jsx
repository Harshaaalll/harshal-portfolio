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
  headline: 'Scrape → summarise → score → serve: a local financial-news sentiment pipeline',
  intro:
    'A personal project: an automated financial-news sentiment pipeline. It scrapes, summarises and analyses 500+ articles with BART and RoBERTa, and serves real-time sentiment scores through a Flask API with a Streamlit dashboard.',
  tldr: {
    problem:
      'Markets move on news, but no person can read 500+ articles a day. Existing sentiment APIs are either too generic (tuned for consumer Twitter text) or too expensive at scale. We needed a **financial-domain pipeline** running locally.',
    approach:
      "A three-stage pipeline. Scrape with BeautifulSoup. Summarise with **two-pass BART**, which handles articles longer than the model's 1024-token limit. Score with **RoBERTa** trained on financial text, using a continuous compound score instead of a single class.",
    impact:
      '**500+ articles/day** processed. **70% length reduction** from summarisation while keeping the financial signals. A real-time API and a Streamlit dashboard show sentiment trends live. SMOTE was applied **correctly**: only on training data, with no leakage.',
  },
  flow: {
    title: 'Two-pass summarisation pipeline with continuous sentiment scoring',
    caption:
      "The interesting part is the two-pass BART in the middle. Many financial articles are longer than BART's 1024-token context window, so chunks are summarised first, and then the chunk summaries are summarised again.",
    stages: [
      {
        steps: [
          { id: 'soup', title: 'BeautifulSoup', lines: ['500+ articles scraped', 'Financial sources'] },
          { id: 'split', title: 'LangChain Split', lines: ['Article → chunks', '≤ 1024 tokens each'] },
        ],
      },
      {
        label: 'Two-Pass BART · facebook/bart-large-cnn · 4-beam',
        steps: [
          { id: 'pass1', title: 'Pass 1: summarise each chunk', core: true, lines: ['→ N chunk-summaries'] },
          { id: 'pass2', title: 'Pass 2: summarise the summaries', core: true, note: '→ 70% length reduction' },
          { id: 'final', title: 'Final Summary', lines: ['Earnings · guidance · risk', '~ 30% of original'] },
        ],
      },
      {
        steps: [
          {
            id: 'roberta',
            title: 'RoBERTa Sentiment',
            core: true,
            lines: ['cardiffnlp/twitter-roberta-base', 'softmax → compound score'],
            note: 'continuous, not discrete',
          },
          {
            id: 'smote',
            title: 'SMOTE Balancing',
            core: true,
            lines: ['Pre-SMOTE class split: 55:46', 'Applied AFTER train/test split'],
            note: 'no synthetic data leakage',
          },
          {
            id: 'serve',
            title: 'Serving Layer',
            core: true,
            lines: ['Flask REST API · /sentiment', 'Streamlit live dashboard', 'Real-time market signals'],
          },
        ],
      },
      {
        label: 'Critical: SMOTE applied to training set only; applying it before split would leak synthetic samples into the test set',
        steps: [
          {
            id: 'sample',
            title: 'Output sample',
            lines: ['{"ticker": "AAPL", "compound": +0.62, "headline": "...", "trend_24h": "↑"}'],
          },
        ],
      },
    ],
  },
  workflow: [
    {
      title: 'Scrape financial news',
      body: 'BeautifulSoup pulls 500+ articles a day from financial sources: headline, body text, publish date and ticker mentions.',
      tech: ['BeautifulSoup', 'requests'],
    },
    {
      title: 'Chunk long articles',
      body: "Articles longer than BART's 1024-token limit are split into model-sized chunks with LangChain's unstructured-text workflow.",
      tech: ['LangChain', 'token-aware splitter'],
    },
    {
      title: 'Two-pass BART summarisation',
      body: 'Pass 1 summarises each chunk on its own. Pass 2 summarises the combined chunk summaries into one final summary per article. 4-beam search keeps 4 options open at each step, which gives better summaries than greedy decoding.',
      tech: ['facebook/bart-large-cnn', '4-beam'],
    },
    {
      title: 'Score sentiment with RoBERTa',
      body: 'cardiffnlp/twitter-roberta-base-sentiment scores the summary. Instead of argmax (one class), a softmax-weighted compound score across positive, neutral and negative gives a continuous signal that is more useful for tracking trends.',
      tech: ['RoBERTa', 'softmax compound'],
    },
    {
      title: 'Balance training data — correctly',
      body: 'For the supervised classifier the classes were 55:46. SMOTE was applied **only after the train/test split**, on the training portion. Applying it earlier would leak synthetic samples into validation and inflate accuracy.',
      tech: ['imblearn', 'SMOTE (post-split)'],
    },
    {
      title: 'Serve via API + dashboard',
      body: 'A Flask endpoint returns sentiment per ticker for any downstream consumer. A Streamlit dashboard shows live sentiment trends: green when positive sentiment dominates, red when negative does.',
      tech: ['Flask', 'Streamlit', 'WebSocket'],
    },
  ],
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
    { title: 'Local models, simple serving', body: 'Everything ran locally with open models, and one Flask endpoint served the scores to the dashboard and to any downstream consumer.' },
  ],
  info: [
    {
      title: 'Why two-pass BART summarisation?',
      items: [
        { text: "Financial news articles are often longer than BART's **1024-token context limit**." },
        { lead: 'Pass 1', text: 'Split the article into chunks and summarise each one on its own.' },
        { lead: 'Pass 2', text: 'Summarise the combined chunk summaries into one final summary.' },
        { text: '4-beam search gives better quality than greedy decoding: it considers 4 possible next tokens at each step.' },
        { text: 'Result: 70% length reduction while keeping the key financial signals (earnings, guidance, risk factors).' },
      ],
    },
    {
      title: 'Why RoBERTa over BERT for sentiment?',
      items: [
        { text: 'cardiffnlp/twitter-roberta-base-sentiment is trained on financial Twitter data, a closer domain than generic models.' },
        { lead: 'Compound score', text: 'Instead of argmax (pick one class), compute a softmax-weighted sum across positive, neutral and negative.' },
        { text: 'This gives a continuous sentiment score rather than a discrete class, which is more useful for tracking trends over time.' },
        {
          lead: 'SMOTE only on training data',
          text: 'A common mistake is to apply SMOTE before splitting, which leaks synthetic samples into validation. Here it was applied correctly.',
        },
      ],
    },
    {
      title: 'Key results',
      items: [{ lead: 'Class split (pre-SMOTE)', text: '55:46 for the supervised classifier, before SMOTE balanced the training portion.' }],
    },
  ],
  insights: [
    {
      label: 'Key learning',
      text: 'The most important data-science lesson from this project: **SMOTE must only be applied to training data, never before the train/test split.** Applying SMOTE to the full dataset before splitting causes data leakage: synthetic samples made from real training examples end up in the test set and inflate accuracy. The correct order is to split first, then apply SMOTE only to the training portion.',
    },
  ],
  demoDiffers:
    'The browser demo uses fictional headlines with prepared summaries instead of scraping and BART, and scores them with a small lexicon scorer standing in for RoBERTa. Scores, the gauge, the trend chart and the per-company ranking are all computed live.',
}

export default { meta, Demo: MarketDemo, design }

import RoadDemo from './RoadDemo.jsx'

const meta = {
  slug: 'road-safety',
  steps: [
    { title: 'Load news', body: 'Load a set of fictional accident reports from Hyderabad, or write your own snippet.' },
    { title: 'Extract places', body: 'A gazetteer of Hyderabad localities highlights every place mentioned, including aliases.' },
    { title: 'Classify severity', body: 'Keyword rules label each report Fatal, Severe, Moderate or Minor, ignoring negated words like "no one was hurt".' },
    { title: 'Map', body: 'Pins drop onto a hand-drawn schematic map, coloured by severity. Click a pin or a report to link them.' },
  ],
}

const design = {
  headline: 'Iterative data pipeline: from scattered news reports to a severity-labelled, geocoded accident list',
  intro:
    'A BITS Pilani design project: NLP classification of road-accident severity from news articles. It took 4 data-collection phases to find a usable source, then 8 Hyderabad news outlets were scraped, spaCy NER extracted where each accident happened, and each place was geocoded for mapping.',
  tldr: {
    problem:
      '**Road safety data in India is fragmented.** There is no central system that tracks accident severity across cities. Official data is late, incomplete, and not detailed enough for targeted action.',
    approach:
      'Data collection in 4 iterations (Twitter → Nitter → YouTube → **news articles**). 8 Hyderabad outlets scraped. **spaCy NER** for location extraction plus Nominatim geocoding. Severity classified as Fatal, Severe, Moderate or Minor.',
    impact:
      'An automated pipeline from **raw news to severity-classified, geocoded accidents**. A reusable framework that can be adapted to any Indian city. 3 failed data sources documented, which showed the value of iterating.',
  },
  flow: {
    title: 'Multi-source scraping pipeline with NER extraction',
    caption:
      'Three data sources were tried and rejected before news articles proved usable. The pipeline scrapes 8 outlets, extracts the text, runs spaCy NER for locations, classifies severity, and geocodes the results.',
    stages: [
      {
        label: 'Tried and rejected: 3 sources rejected → pivoted to news articles',
        parallel: true,
        steps: [
          { id: 'twitter', title: 'Twitter API', lines: ['Rejected: rate limits'] },
          { id: 'nitter', title: 'Nitter', lines: ['Rejected: shut down'] },
          { id: 'youtube', title: 'YouTube', lines: ['Rejected: unstructured'] },
        ],
      },
      {
        steps: [
          { id: 'news', title: '8 News Sources', core: true, lines: ['Hyderabad outlets', 'Verified · structured'], note: 'freely accessible' },
          { id: 'scraper', title: 'Scraper', lines: ['Multi-keyword filter', 'Article extraction'] },
          { id: 'text', title: 'Text Extraction', lines: ['Clean article body', 'Remove boilerplate'] },
          { id: 'ner', title: 'spaCy NER', core: true, lines: ['Location extraction', 'Entity recognition'], note: 'GPE + LOC entities' },
        ],
      },
      {
        parallel: true,
        steps: [
          { id: 'severity', title: 'Severity Class', lines: ['Fatal · Severe', 'Moderate · Minor'] },
          { id: 'geo', title: 'Geocoded Output', core: true, lines: ['Nominatim geocoding', 'Mapped analysis'] },
        ],
      },
    ],
    footnote: 'Failures documented: 3 data sources abandoned before news articles proved viable.',
  },
  workflow: [
    {
      title: 'Source selection',
      body: 'Tried the Twitter API (rate-limited), Nitter (shut down) and YouTube comments (unstructured). Pivoted to 8 Hyderabad news outlets: verified, structured and freely accessible.',
      tech: ['iterative evaluation', '4 phases'],
    },
    {
      title: 'Article scraping',
      body: 'A custom scraper for each outlet, with multi-keyword filtering (accident, crash, collision and so on). Requests were rate-limited to respect robots.txt.',
      tech: ['BeautifulSoup', 'requests', 'Selenium'],
    },
    {
      title: 'NER extraction',
      body: 'spaCy NER pulls GPE (geo-political entity) and LOC (location) entities from the article text. Off-the-shelf spaCy misses many Indian locality names, so custom rules for Indian place-name patterns fill the gap.',
      tech: ['spaCy', 'en_core_web_sm'],
    },
    {
      title: 'Severity classification',
      body: 'Rule-based labels: Fatal (death keywords), Severe (hospitalisation), Moderate (injuries), Minor (property damage only).',
      tech: ['keyword matching', 'rule engine'],
    },
    {
      title: 'Geocoding',
      body: 'Nominatim turns the extracted place names into latitude and longitude for spatial analysis and mapping.',
      tech: ['Nominatim', 'geopy'],
    },
    {
      title: 'Analysis output',
      body: 'A structured dataset of severity-classified, geocoded accidents. The framework can be reused for any Indian city by swapping the news sources.',
      tech: ['pandas', 'output pipeline'],
    },
  ],
  swimlanes: {
    lanes: ['Sources', 'Scraping', 'NLP', 'Output'],
    nodes: [
      { id: 'tw', lane: 'Sources', title: 'Twitter API / Nitter', sub: 'Dropped: rate limits, shutdown' },
      { id: 'yt', lane: 'Sources', title: 'YouTube comments', sub: 'Dropped: unstructured' },
      { id: 'news', lane: 'Sources', title: 'Hyderabad news outlets', sub: 'Verified, structured, accessible' },
      { id: 'scraper', lane: 'Scraping', title: 'Per-outlet scrapers', sub: 'BeautifulSoup, Selenium' },
      { id: 'filter', lane: 'Scraping', title: 'Keyword filter', sub: 'accident, crash, collision…' },
      { id: 'clean', lane: 'Scraping', title: 'Text extraction', sub: 'Article body, boilerplate removed' },
      { id: 'ner', lane: 'NLP', title: 'spaCy NER', sub: 'GPE and LOC entities + Indian place rules' },
      { id: 'sev', lane: 'NLP', title: 'Severity rules', sub: 'Fatal · Severe · Moderate · Minor' },
      { id: 'geo', lane: 'Output', title: 'Nominatim geocoding', sub: 'Place → latitude/longitude' },
      { id: 'out', lane: 'Output', title: 'Mapped analysis', sub: 'Severity by location' },
    ],
    edges: [
      { from: 'tw', to: 'news', label: 'pivot' },
      { from: 'yt', to: 'news', label: 'pivot' },
      { from: 'news', to: 'scraper' },
      { from: 'scraper', to: 'filter' },
      { from: 'filter', to: 'clean' },
      { from: 'clean', to: 'ner', label: 'article text' },
      { from: 'clean', to: 'sev' },
      { from: 'ner', to: 'geo', label: 'place names' },
      { from: 'sev', to: 'out', label: 'severity label' },
      { from: 'geo', to: 'out', label: 'coordinates' },
    ],
  },
  sequence: [
    { from: 'Scheduler', to: 'Scraper', label: 'crawl outlet listing pages' },
    { from: 'Scraper', to: 'Scraper', label: 'keep accident-related articles' },
    { from: 'Scraper', to: 'NLP', label: 'clean article text' },
    { from: 'NLP', to: 'spaCy', label: 'named-entity recognition' },
    { from: 'spaCy', to: 'NLP', label: 'location entities' },
    { from: 'NLP', to: 'NLP', label: 'apply severity keyword rules' },
    { from: 'NLP', to: 'Nominatim', label: 'geocode each location' },
    { from: 'Nominatim', to: 'NLP', label: 'latitude, longitude' },
    { from: 'NLP', to: 'Store', label: 'accident record' },
  ],
  dataModel: [
    { entity: 'Article', fields: ['outlet', 'url', 'published at', 'title', 'body'] },
    { entity: 'LocationMention', fields: ['article', 'text span', 'entity label', 'latitude', 'longitude'] },
    { entity: 'Accident', fields: ['article', 'severity level', 'matched keywords', 'primary location'] },
  ],
  decisions: [
    {
      title: 'News over social media',
      body: 'News articles are verified, structured and freely accessible. Social media is noisy, rate-limited and often unreliable. Each social source failed for a different reason, and documenting why, then pivoting to news, was the turning point of the project.',
    },
    {
      title: 'spaCy over BERT NER',
      body: 'spaCy is fast and good enough for Indian place names once its GPE and LOC entities are backed by custom rules. BERT NER adds delay without a real accuracy gain for this task.',
    },
    { title: 'Multi-keyword filtering', body: 'A Boolean OR across accident-related keywords keeps recall high across different reporting styles.' },
    { title: '8 sources for diversity', body: "Several outlets reduce bias from any one publication's reporting habits." },
    {
      title: 'Transparent severity rules',
      body: 'With no labelled dataset, keyword rules (death, hospitalisation, injury, property damage) gave explainable labels that could be checked by hand.',
    },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { lead: '4 phases documented', text: 'Twitter → Nitter → YouTube → news articles (final).' },
        { lead: '8 news sources', text: 'A range of Hyderabad outlets for wide coverage.' },
        { lead: 'spaCy NER + Nominatim', text: 'Automatic location extraction and geocoding, so severity can be analysed on a map.' },
        { lead: 'Severity classification', text: '4-level system (Fatal / Severe / Moderate / Minor).' },
        { lead: 'Reusable framework', text: 'Can be adapted to any Indian city by swapping the source configs.' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: "**Failures taught the most.** Three data sources were dropped before news articles proved usable. Twitter's API rate limits, Nitter's shutdown and YouTube's unstructured content each taught a lesson about judging a data source. News articles won because they are **verified, structured and freely accessible**, the three things a reliable data source needs.",
    },
  ],
  demoDiffers:
    'The browser demo replaces scraping with fictional snippets, spaCy NER with a gazetteer of Hyderabad localities, and Nominatim with approximate coordinates on a hand-drawn schematic map. The severity rules work the same way and everything runs live, with no external requests.',
}

export default { meta, Demo: RoadDemo, design }

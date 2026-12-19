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
  headline: 'From scattered news reports to a severity-labelled, geocoded accident list',
  intro:
    'A BITS Pilani design project. Road-accident data in India is fragmented and slow to publish, so the project built a pipeline that collects accident reports for Hyderabad, extracts where each happened, classifies how severe it was, and geocodes it for mapping. Getting usable data took several iterations: the Twitter API, Nitter and YouTube comments were tried and dropped before local news articles proved reliable.',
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
    { title: 'Iterate on the data source', body: 'Each social source failed for a different reason; documenting why and pivoting to news articles was the turning point of the project.' },
    { title: 'NER plus place rules', body: 'Off-the-shelf spaCy misses many Indian locality names, so custom rules supplemented its GPE and LOC entities.' },
    { title: 'Transparent severity rules', body: 'With no labelled dataset, keyword rules (death, hospitalisation, injury, property damage) gave explainable labels that could be checked by hand.' },
    { title: 'Geocode for maps', body: 'Nominatim turned place names into coordinates so severity could be analysed spatially.' },
  ],
  demoDiffers:
    'The browser demo replaces scraping with fictional snippets, spaCy NER with a gazetteer of Hyderabad localities, and Nominatim with approximate coordinates on a hand-drawn schematic map. The severity rules work the same way and everything runs live, with no external requests.',
}

export default { meta, Demo: RoadDemo, design }

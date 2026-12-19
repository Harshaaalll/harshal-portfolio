import Demo from './Demo.jsx'

const meta = {
  slug: 'nvidia-catalog',
  steps: [
    { title: 'Pick a question', body: 'Choose a buyer question. It fills the requirement builder for you.' },
    { title: 'Set requirements', body: 'Tick or change requirements: fanless, operating temperature, PoE, 5G, power budget, memory, ranking.' },
    { title: 'See sourced matches', body: 'Read match, partial and excluded groups. Every value has a source chip with its page and how it was read.' },
    { title: 'Switch mode', body: 'Flip Customer and Sales on the same query to see end-of-life products hidden or listed, then read the recorded agent answer.' },
  ],
}

const design = {
  headline: 'Code decides, the model explains',
  intro:
    'Part I is code and config only: a Python pipeline reads the datasheet PDFs, normalises every printed attribute to a key with units, and writes a fact list where each value keeps its file, page and source type, then an Excel catalog built from those facts. Part II gives Claude Desktop catalog tools through an MCP server, so filtering, comparing and ranking happen in code and the model only words the answer.',
  swimlanes: {
    lanes: ['Pipeline (no LLM)', 'Catalog', 'Tools', 'Agent'],
    nodes: [
      { id: 'pdf', lane: 'Pipeline (no LLM)', title: 'Datasheet PDFs', sub: 'modules, edge systems, kits' },
      { id: 'extract', lane: 'Pipeline (no LLM)', title: 'Extract', sub: 'title, summary, table rows with pages (pdfplumber)' },
      { id: 'norm', lane: 'Pipeline (no LLM)', title: 'Normalise', sub: 'attribute names to keys, units, types (YAML)' },
      { id: 'facts', lane: 'Catalog', title: 'Facts + QA flags', sub: 'one row per value: file, page, source type' },
      { id: 'xlsx', lane: 'Catalog', title: 'Excel catalog', sub: 'Products, Sources, Facts, QA_Flags and more' },
      { id: 'api', lane: 'Tools', title: 'Catalog API', sub: 'filter, compare, rank; mode rules in code' },
      { id: 'mcp', lane: 'Tools', title: 'MCP server', sub: 'customer or Sales mode set at start' },
      { id: 'claude', lane: 'Agent', title: 'Claude Desktop', sub: 'answers with a source on every line' },
      { id: 'log', lane: 'Agent', title: 'Follow-up log', sub: 'hand-offs to Sales or the AE' },
    ],
    edges: [
      { from: 'pdf', to: 'extract' }, { from: 'extract', to: 'norm' }, { from: 'norm', to: 'facts' },
      { from: 'facts', to: 'xlsx' }, { from: 'xlsx', to: 'api' }, { from: 'api', to: 'mcp' },
      { from: 'mcp', to: 'claude', label: 'tool results' }, { from: 'claude', to: 'mcp', label: 'tool calls' }, { from: 'mcp', to: 'log' },
    ],
  },
  sequence: [
    { from: 'Buyer', to: 'Claude Desktop', label: 'question' },
    { from: 'Claude Desktop', to: 'MCP server', label: 'search_products(requirements)' },
    { from: 'MCP server', to: 'Catalog API', label: 'filter in the server\'s mode' },
    { from: 'Catalog API', to: 'MCP server', label: 'matches, partials, excluded, each value sourced' },
    { from: 'MCP server', to: 'Claude Desktop', label: 'tool result' },
    { from: 'Claude Desktop', to: 'MCP server', label: 'request_followup (gaps, EOL, pricing)' },
    { from: 'Claude Desktop', to: 'Buyer', label: 'answer with file and page per line' },
  ],
  dataModel: [
    { entity: 'Fact', fields: ['product', 'canonical key', 'mode (base / Super)', 'value, unit', 'source file', 'page', 'source type (table, summary, derived)', 'derivation rule'] },
    { entity: 'Product', fields: ['one column per key, units in the name', 'lifecycle status', 'summary text'] },
    { entity: 'Source', fields: ['same shape as Product', 'file, page and source type per cell'] },
    { entity: 'QA flag', fields: ['type', 'audience (customer / Sales)', 'product', 'key', 'message'] },
    { entity: 'Attribute', fields: ['printed names', 'unit', 'type', 'tier', 'why it matters', 'comparability note'] },
  ],
  decisions: [
    { title: 'No LLM in the pipeline', body: 'Extraction is code and config only, so every value can be traced and the build can be repeated exactly; a test fails if an AI library appears in the pipeline.' },
    { title: 'Code decides, the model explains', body: 'Filtering, comparing and ranking happen in tools; the prompt only shapes the wording. The mode comes from the server, so the model cannot switch to Sales.' },
    { title: 'Missing is not "No"', body: 'A product with a missing value becomes a partial match, and a partial match is never a recommendation.' },
    { title: 'Like for like only', body: 'AI performance is ranked only when the stated basis (precision and sparsity) does not conflict, and TOPS is never ranked against FP4 TFLOPS.' },
  ],
  demoDiffers:
    'The browser ships a trimmed copy of the committed catalog (core fields, their sources and the QA flags) and a JavaScript port of the key catalog_api.py rules, so filters, modes and ranking run live. There is no PDF pipeline, MCP server or model here: the agent answers are the recorded Claude Desktop transcripts, shown verbatim.',
}

export default { meta, Demo, design }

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
    'A take-home assignment for a Forward Deployed Engineer role at Rapidflare: a pre-sales demo built on 20 product datasheets. A Python pipeline turns the PDFs into one Excel catalog with no LLM, and every value keeps its file and page. A demo agent then answers product questions from that catalog: code filters, compares and ranks, and the model only explains.',
  tldr: {
    problem:
      "A sales rep needs to answer buyers' product questions from 20 datasheets. Headline figures in the summaries often differ from the spec tables, and **a wrong spec or an end-of-life product recommended to a customer is costly.**",
    approach:
      'A deterministic pipeline (no LLM, checked by a test) builds a fact list where **every value carries its file, page and how it was read**. An MCP server exposes five catalog tools to Claude Desktop, and the rules (customer vs Sales mode, end-of-life handling, comparability) **live in code, not in the prompt**.',
    impact:
      'One run turns **20 PDFs into 652 sourced facts** across a 7-sheet workbook. All **466 table values were found on their cited page** by an automated check, **89 QA flags** are routed to customers or Sales, and the build is byte-for-byte repeatable.',
  },
  flow: {
    title: 'Datasheet PDFs → extract → normalise → sourced facts → Excel catalog → catalog tools → Claude Desktop',
    caption:
      'Part I is code and config only. Part II gives the model tools that filter, compare and rank, so it never answers from memory.',
    stages: [
      {
        label: 'Part I · pipeline, no LLM',
        steps: [
          { id: 'pdfs', title: '20 datasheet PDFs', lines: ['modules, edge systems, developer and board kits'] },
          { id: 'extract', title: 'Extract', core: true, lines: ['title, summary, table rows with page numbers'], note: 'pdfplumber' },
          { id: 'normalise', title: 'Normalise', core: true, lines: ['77 attribute names to keys, units and types (YAML config)'] },
          { id: 'facts', title: 'Facts + QA flags', core: true, lines: ['one row per value', 'file, page, source type'], note: 'the only source of truth' },
        ],
      },
      {
        label: 'Part II · demo agent',
        steps: [
          { id: 'excel', title: 'Excel catalog', core: true, lines: ['7 sheets: Products, Sources, Facts, QA_Flags and more'] },
          { id: 'api', title: 'Catalog API', core: true, lines: ['filter, compare, rank', 'mode rules in code'] },
          { id: 'mcp', title: 'MCP server', core: true, lines: ['5 tools, customer or Sales mode set at start'] },
          { id: 'claude', title: 'Claude Desktop', lines: ['answers with a source on every line'], note: 'the model only explains' },
        ],
      },
    ],
    footnote: 'A test scans every import in the pipeline and fails if an AI library or AI API host appears.',
  },
  workflow: [
    {
      title: 'Extract and normalise',
      body: 'Each PDF gives a title, a summary paragraph and a spec table. All 77 printed attribute names map to keys with units in the column names, and base and Super power modes stay in separate columns.',
      tech: ['Python', 'pdfplumber', 'PyYAML'],
    },
    {
      title: 'Facts and checks',
      body: 'Every value becomes one fact with its file, page and source type. The table wins over the summary, a blank never means "No", and conflicts, gaps and notes become QA flags with an audience: customer or Sales.',
      tech: ['Fact model', 'QA_Flags', 'pytest'],
    },
    {
      title: 'Excel catalog',
      body: 'Products and Sources are two pivots of the same fact list, so a person can check any cell in seconds. Two builds give the same bytes, which a test checks.',
      tech: ['openpyxl', 'CSV exports'],
    },
    {
      title: 'Demo agent',
      body: 'An MCP server gives Claude Desktop tools to list attributes, search, get one product, compare products and log a follow-up. The mode comes from the server, so the model cannot switch to Sales mode.',
      tech: ['MCP', 'Claude Desktop'],
    },
  ],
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
  info: [
    {
      title: 'What review found',
      items: [
        { lead: 'Headline figures are often Super mode figures', text: 'all four summary-vs-table conflicts came from this.' },
        { lead: 'TOPS figures are rarely like for like', text: 'of 15 products with a TOPS row, 9 state no basis at all.' },
        { lead: 'Summary text is the weak spot', text: '73 of 134 summary clauses were not read by any pattern, and the README says so.' },
        { lead: 'Stack', text: 'Python, pdfplumber, openpyxl, PyYAML, MCP, pytest, Claude Desktop' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**Put the rules where the model cannot bend them.** Customer mode never lists an end-of-life product because the server, not the prompt, decides the mode. The model still words the answer, and that wording is not checked by code: the README lists this and the other limits openly.',
    },
  ],
  demoDiffers:
    'The browser ships a trimmed copy of the committed catalog (core fields, their sources and the QA flags) and a JavaScript port of the key catalog_api.py rules, so filters, modes and ranking run live. There is no PDF pipeline, MCP server or model here: the agent answers are the recorded Claude Desktop transcripts, shown verbatim.',
}

export default { meta, Demo, design }

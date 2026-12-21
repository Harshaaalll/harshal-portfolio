import AtfDemo from './AtfDemo.jsx'

const meta = {
  slug: 'autotransflow',
  steps: [
    { title: 'Load page', body: 'Open a fictional one-page bank notice with headings, two columns, a table and a signature box.' },
    { title: 'Detect layout', body: 'See every block’s box and type, and the reading order worked out from the layout.' },
    { title: 'Translate', body: 'Switch to Hindi, Tamil or Bengali. The text changes; the boxes stay exactly where they were.' },
    { title: 'Check fit', body: 'Blocks whose translated text no longer fits are flagged live. Try auto-shrink, or edit a block to break it.' },
  ],
}

const design = {
  headline: 'Vision-first translation',
  intro:
    'A layout-preserving PDF translator for financial and legal documents. It translates into 200 languages while keeping the exact layout (headings, tables, columns, signatures) intact, and runs entirely on local models with zero external API calls. Ordinary PDF text extraction reads a page as one stream and loses that structure, so AutoTransFlow solves the geometry first with a vision model, then translates inside known boxes and redraws the text at the same coordinates.',
  tldr: {
    problem:
      'Legal documents must be readable across 200+ jurisdictions. Google Translate destroys layout (it turns tables into paragraphs), and Standard Chartered policy **forbids sending sensitive PDFs to external APIs**. We needed a translator that runs internally and keeps every visual structure.',
    approach:
      'Treat each PDF page as an **image first, text second**. A YOLO-based layout model finds every text block’s bounding box; then NLLB-200 translates the text inside each box; finally each translation is drawn back at its original coordinates.',
    impact:
      '**200 languages** supported · **0 external API calls** · **100% layout fidelity**. The translated PDF looks identical to the original (same tables, same columns, same signatures), just in the target language.',
  },
  flow: {
    title: 'Layout-aware PDF translation pipeline',
    caption:
      'The trick: solve a translation problem with a computer vision model first. By detecting the geometry of every text block before translating, we know where each translated word must go on the page.',
    stages: [
      {
        label:
          'The vision-first insight: traditional PDF tools extract text linearly and lose structure. We treat each page as an image, solve the geometry first with computer vision, then translate inside known boxes.',
        steps: [
          { id: 'src', title: 'Source PDF', lines: ['Financial / legal', 'English origin', 'Captures “what it says”'] },
          { id: 'render', title: 'Render Page', lines: ['PDF → image', 'Normalised [0,1]', 'Captures “what it looks like”'] },
          {
            id: 'yolo',
            title: 'doc-layout-yolo',
            core: true,
            lines: ['Detects every text block', 'Outputs (x, y, w, h, type)', 'Confidence > 0.25', 'Captures “where text lives”'],
            note: 'heading / para / table',
          },
          {
            id: 'nllb',
            title: 'NLLB-200',
            core: true,
            lines: ['600M params · local', 'forced_bos_token_id', '200 target languages', 'Captures “what it means”'],
            note: 'translates each block',
          },
          { id: 'rerender', title: 'Re-render', lines: ['BabelDoc font embed', 'Original coordinates', 'Captures “reassemble doc”'] },
        ],
      },
      {
        steps: [
          {
            id: 'final',
            title: 'Final PDF',
            core: true,
            lines: ['original document with translated text in identical layout — appended after source page'],
          },
        ],
      },
    ],
  },
  workflow: [
    {
      title: 'Duplicate & embed fonts',
      body: 'BabelDoc makes a copy of the source PDF and embeds fonts for the target script (Devanagari, CJK, Arabic and others) so translated characters render correctly.',
      tech: ['BabelDoc', 'font embedding'],
    },
    {
      title: 'Render to pixmap',
      body: 'Each page is turned into an image and its pixel values are normalised to [0,1], the input format the layout model expects.',
      tech: ['PyMuPDF', 'NumPy'],
    },
    {
      title: 'Detect layout with YOLO',
      body: 'doc-layout-yolo predicts a bounding box and a class (heading, paragraph, table, caption) for every text block. A confidence threshold of 0.25 keeps recall high: a false detection is cheaper to filter out than missing text.',
      tech: ['doc-layout-yolo', '0.25 threshold'],
    },
    {
      title: 'Translate per block',
      body: 'The text inside each box is sent to NLLB-200 with forced_bos_token_id set to the target language code (for example hin_Deva). The model runs entirely on internal hardware.',
      tech: ['NLLB-200', '600M', 'local inference'],
    },
    {
      title: 'Re-render at original coords',
      body: 'Translated text is drawn back into each bounding box at its original (x, y, w, h), keeping the visual structure exactly. Automatic font-size adjustment handles languages that run longer or shorter.',
      tech: ['PyMuPDF', 'text-fit logic'],
    },
    {
      title: 'Stitch & deliver',
      body: 'Each original page and its translated version are placed together in the final PDF, so auditors get a side-by-side reference. The modular backend lets the translation engine be swapped (for example for Argos Translate).',
      tech: ['Final PDF assembly'],
    },
  ],
  swimlanes: {
    lanes: ['Input', 'Vision', 'Language', 'Output'],
    nodes: [
      { id: 'pdf', lane: 'Input', title: 'Source PDF', sub: 'Financial or legal document' },
      { id: 'fonts', lane: 'Input', title: 'Copy + embed fonts', sub: 'BabelDoc, target-script fonts' },
      { id: 'raster', lane: 'Vision', title: 'Render page', sub: 'PyMuPDF pixmap, normalised' },
      { id: 'yolo', lane: 'Vision', title: 'doc-layout-yolo', sub: 'Box + class per text block' },
      { id: 'extract', lane: 'Language', title: 'Text per box', sub: 'Read text inside each box' },
      { id: 'nllb', lane: 'Language', title: 'NLLB-200', sub: 'Local, target language code forced' },
      { id: 'fit', lane: 'Output', title: 'Re-render', sub: 'Original coordinates, font fitting' },
      { id: 'out', lane: 'Output', title: 'Final PDF', sub: 'Original and translated pages together' },
    ],
    edges: [
      { from: 'pdf', to: 'fonts' },
      { from: 'fonts', to: 'raster', label: 'page' },
      { from: 'raster', to: 'yolo', label: 'image' },
      { from: 'yolo', to: 'extract', label: 'boxes + types' },
      { from: 'extract', to: 'nllb', label: 'block text' },
      { from: 'nllb', to: 'fit', label: 'translation' },
      { from: 'fit', to: 'out' },
    ],
  },
  sequence: [
    { from: 'User', to: 'Pipeline', label: 'PDF and target language' },
    { from: 'Pipeline', to: 'BabelDoc', label: 'Duplicate document, embed fonts' },
    { from: 'Pipeline', to: 'Layout model', label: 'Rendered page image' },
    { from: 'Layout model', to: 'Pipeline', label: 'Boxes with heading, paragraph, table classes' },
    { from: 'Pipeline', to: 'NLLB-200', label: 'Text of each box' },
    { from: 'NLLB-200', to: 'Pipeline', label: 'Translated text' },
    { from: 'Pipeline', to: 'Renderer', label: 'Text + original box' },
    { from: 'Renderer', to: 'User', label: 'Translated PDF, same layout' },
  ],
  dataModel: [
    { entity: 'Document', fields: ['source_pdf', 'target_lang', 'pages[]'] },
    { entity: 'Page', fields: ['page_no', 'image', 'blocks[]'] },
    { entity: 'Block', fields: ['x', 'y', 'w', 'h', 'class', 'confidence', 'source_text'] },
    { entity: 'Translation', fields: ['block_id', 'target_lang', 'text', 'font_size'] },
  ],
  decisions: [
    { title: 'Vision first', body: 'Detecting geometry before reading text is what keeps tables and columns intact; a text stream cannot tell a table cell from a paragraph.' },
    { title: 'Low detection threshold', body: 'A permissive confidence cut-off of 0.25 keeps recall high: an extra box is cheap to ignore, a missed box means untranslated text.' },
    { title: 'Local models only', body: 'NLLB-200 (600M parameters) runs on internal hardware, so documents never leave the machine and no external API is called.' },
    { title: 'Fit text to the box', body: 'Translations run longer or shorter than the source, so the renderer adjusts font size to keep text inside its original box.' },
    { title: 'Swappable engine', body: 'The translation step is a module, so another engine such as Argos Translate can replace NLLB without touching layout code.' },
  ],
  info: [
    {
      title: 'Why not pdfplumber or PyMuPDF text extraction?',
      items: [
        { text: 'Traditional PDF libraries extract text as a **linear stream**, with no understanding of visual structure.' },
        { text: 'They cannot tell headings from paragraphs, or tables from captions.' },
        { text: 'The spatial relationships between text blocks are completely lost.' },
        { text: 'The output would be one long unformatted block of text, legally unusable for financial documents.' },
        { lead: 'Solution', text: 'Treat the page as an image, and use computer vision to understand the layout first.' },
      ],
    },
    {
      title: 'Why NLLB-200 over Google Translate?',
      items: [
        { lead: 'Data privacy', text: 'Standard Chartered policy prohibits sending documents to external cloud APIs.' },
        { text: 'NLLB-200 runs entirely on internal servers, so no data leaves the network.' },
        { lead: 'forced_bos_token_id', text: 'Steers the decoder to the target language (for example eng_Latn, hin_Deva).' },
        { text: 'Covers 200 languages, including low-resource languages that Google handles poorly.' },
        { text: 'Modular design: the translation backend can be swapped (Argos Translate as an alternative).' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: 'The key idea is treating document translation as a **computer vision problem first, not a text problem**. Because doc-layout-yolo maps the visual structure before any text is extracted, the system knows exactly where every word lives on the page, not just what it says. That makes it possible to put translated text back in exactly the right place, keeping the legal and structural integrity of the document.',
    },
  ],
  demoDiffers:
    'In the browser, the layout boxes come with the page and the Hindi, Tamil and Bengali texts are prepared translations (no YOLO or NLLB model runs). What is live is the layout logic: reading order by XY-cut, word wrapping with your browser’s fonts, overflow detection and auto font-size fitting.',
}

export default { meta, Demo: AtfDemo, design }

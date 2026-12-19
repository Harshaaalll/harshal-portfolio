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
  headline: 'Solve the geometry first with a vision model, then translate inside known boxes and redraw at the same coordinates.',
  intro:
    'Ordinary PDF text extraction reads a page as one stream and loses tables, columns and headings, and sensitive documents could not go to an external translation API. AutoTransFlow treats each page as an image: a YOLO layout model finds every text block and its type, NLLB-200 translates the text inside each block on local hardware, and the translation is drawn back into the original box with font fitting, so the translated page keeps the original layout.',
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
    { title: 'Low detection threshold', body: 'A permissive confidence cut-off keeps recall high: an extra box is cheap to ignore, a missed box means untranslated text.' },
    { title: 'Local models only', body: 'NLLB-200 runs on internal hardware, so documents never leave the machine and no external API is called.' },
    { title: 'Fit text to the box', body: 'Translations run longer or shorter than the source, so the renderer adjusts font size to keep text inside its original box.' },
    { title: 'Swappable engine', body: 'The translation step is a module, so another engine such as Argos Translate can replace NLLB without touching layout code.' },
  ],
  demoDiffers:
    'In the browser, the layout boxes come with the page and the Hindi, Tamil and Bengali texts are prepared translations (no YOLO or NLLB model runs). What is live is the layout logic: reading order by XY-cut, word wrapping with your browser’s fonts, overflow detection and auto font-size fitting.',
}

export default { meta, Demo: AtfDemo, design }

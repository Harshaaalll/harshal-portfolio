import StemDemo from './StemDemo.jsx'

const meta = {
  slug: 'stemcells-dbms',
  steps: [
    { title: 'Open DB', body: 'Load the SQLite engine (WebAssembly) and create the schema with fictional seed rows. The dashboard counts come from SQL.' },
    { title: 'Add a donor', body: 'Fill the form, or use the sample donor, and insert it. Validation mirrors the schema\'s CHECK constraints.' },
    { title: 'Match', body: 'Pick a patient and find available donors whose HLA codes match, then record the match in one transaction.' },
    { title: 'Query', body: 'Run your own read-only SELECT in the SQL console, or pick an example query.' },
  ],
}

const design = {
  headline: 'A Flask and MySQL registry for donors, patients, hospitals and staff',
  intro:
    'A course project: stem cell registries need one place to track donors, patients, hospitals and staff, with data integrity that spreadsheets cannot enforce. The original is a server-rendered Flask app over a normalised MySQL schema, with registration forms for each entity and a dashboard of live counts.',
  swimlanes: {
    lanes: ['Browser', 'Flask server', 'MySQL'],
    nodes: [
      { id: 'forms', lane: 'Browser', title: 'Registration forms', sub: 'Bootstrap, client-side checks' },
      { id: 'dash', lane: 'Browser', title: 'Dashboard', sub: 'Entity counts' },
      { id: 'routes', lane: 'Flask server', title: 'Routes', sub: 'One per form and the dashboard' },
      { id: 'valid', lane: 'Flask server', title: 'Validation', sub: 'Server-side checks, error messages' },
      { id: 'jinja', lane: 'Flask server', title: 'Jinja2 templates', sub: 'Server-side rendering' },
      { id: 'conn', lane: 'MySQL', title: 'mysql-connector', sub: 'Parameterised statements' },
      { id: 'tables', lane: 'MySQL', title: 'Entity tables', sub: 'Donors, patients, hospitals, staff' },
      { id: 'fk', lane: 'MySQL', title: 'Foreign keys', sub: 'Referential integrity' },
    ],
    edges: [
      { from: 'forms', to: 'routes', label: 'POST form' },
      { from: 'routes', to: 'valid' },
      { from: 'valid', to: 'conn', label: 'INSERT / UPDATE / DELETE' },
      { from: 'conn', to: 'tables' },
      { from: 'tables', to: 'fk' },
      { from: 'routes', to: 'jinja', label: 'COUNT queries' },
      { from: 'jinja', to: 'dash', label: 'rendered HTML' },
    ],
  },
  sequence: [
    { from: 'Staff user', to: 'Browser', label: 'fill donor form' },
    { from: 'Browser', to: 'Flask', label: 'POST /register/donor' },
    { from: 'Flask', to: 'Flask', label: 'validate fields' },
    { from: 'Flask', to: 'MySQL', label: 'INSERT INTO donors' },
    { from: 'MySQL', to: 'Flask', label: 'ok or constraint error' },
    { from: 'Flask', to: 'MySQL', label: 'SELECT COUNT(*) per entity' },
    { from: 'Flask', to: 'Browser', label: 'redirect to dashboard with new counts' },
  ],
  dataModel: [
    { entity: 'Donor', fields: ['id', 'name', 'blood group', 'HLA type', 'contact details'] },
    { entity: 'Patient', fields: ['id', 'name', 'details', 'manager / region'] },
    { entity: 'Hospital', fields: ['id', 'name', 'city', 'manager id'] },
    { entity: 'Staff', fields: ['id', 'name', 'responsibility for donors, patients or hospitals'] },
  ],
  decisions: [
    { title: 'Flask over Django', body: 'A small CRUD app did not need Django\'s ORM and admin; Flask routes and Jinja2 templates kept it simple.' },
    { title: 'MySQL over SQLite', body: 'A server database supports several users at once; SQLite\'s file locking would bottleneck a shared registry.' },
    { title: 'Constraints in the schema', body: 'Foreign keys and normalised tables keep the data consistent even if a form check is bypassed.' },
    { title: 'Dashboard as the home page', body: 'Counts that change with every registration make the system visibly alive, not just a database wrapper.' },
  ],
  demoDiffers:
    'The demo runs SQLite compiled to WebAssembly (sql.js) inside your browser tab instead of Flask and MySQL, with fictional seed rows. It adds a matches table and a simplified HLA matching query for the walkthrough, plus a read-only SQL console.',
}

export default { meta, Demo: StemDemo, design }

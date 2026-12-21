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
  headline: 'Full-stack CRUD application: a Flask and MySQL registry for donors, patients, hospitals and staff',
  intro:
    'A course project: a full-stack donor, patient, hospital and staff management system. It is a server-rendered Flask app over a normalised MySQL schema, with a registration form for each entity and a dynamic dashboard with real-time entity counts.',
  tldr: {
    problem:
      'Stem cell registries need **central tracking** of donors, patients, hospitals and staff. Manual spreadsheets do not scale, cannot enforce data integrity, and give no real-time view.',
    approach:
      'A **Flask + MySQL** full-stack application. A dynamic dashboard with real-time entity counts. Registration forms for all 4 entity types. A normalised relational schema with foreign key constraints.',
    impact:
      'A **real-time dashboard** with dynamic counts. Full CRUD operations for donors, patients, hospitals and staff. A responsive UI that makes the system feel alive, not just a database wrapper.',
  },
  flow: {
    title: 'Flask + MySQL donor management pipeline',
    caption:
      'User actions go through a Flask server to MySQL. Four entity tables (Donors, Patients, Hospitals, Staff) feed a dynamic dashboard with real-time counts.',
    stages: [
      {
        steps: [
          { id: 'browser', title: 'User Browser', lines: ['Registration forms', 'Dashboard view'] },
          { id: 'flask', title: 'Flask Server', core: true, lines: ['REST routes', 'Jinja2 templates', 'Form validation'], note: 'CRUD operations' },
          { id: 'mysql', title: 'MySQL', core: true, lines: ['Normalized schema', 'Foreign key constraints', 'Data integrity'], note: 'multi-user support' },
        ],
      },
      {
        label: '4 entity tables',
        parallel: true,
        steps: [
          { id: 'donors', title: 'Donors' },
          { id: 'patients', title: 'Patients' },
          { id: 'hospitals', title: 'Hospitals' },
          { id: 'staff', title: 'Staff' },
        ],
      },
      {
        steps: [{ id: 'dashboard', title: 'Dashboard', core: true, lines: ['Real-time counts', 'Dynamic from base 25'], note: 'live system' }],
      },
    ],
    footnote: 'The dynamic dashboard with real-time entity counting makes the system feel alive.',
  },
  workflow: [
    {
      title: 'Database schema',
      body: 'A normalised MySQL schema with 4 entity tables: Donors, Patients, Hospitals and Staff. Foreign key constraints keep every relationship consistent, even if a form check is bypassed.',
      tech: ['MySQL', 'normalized design'],
    },
    {
      title: 'Flask backend',
      body: 'RESTful Flask routes for all CRUD operations, using mysql-connector with parameterised statements. Jinja2 templates render pages on the server. Form validation and error handling protect data integrity.',
      tech: ['Flask', 'Jinja2', 'REST'],
    },
    {
      title: 'Registration forms',
      body: 'Responsive HTML forms (Bootstrap) to register donors, patients, hospitals and staff. Client-side checks give instant feedback; server-side checks keep the data safe.',
      tech: ['HTML forms', 'validation'],
    },
    {
      title: 'Dynamic dashboard',
      body: 'The home page. Entity counts start from a base of 25 and update as new records are added, with visual indicators for system health.',
      tech: ['Jinja2', 'dynamic counts'],
    },
  ],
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
    {
      title: 'Flask over Django',
      body: "Simpler for an app that is mostly CRUD. Django's ORM and admin panel add complexity a 4-entity system does not need; Flask routes and Jinja2 templates kept it simple.",
    },
    {
      title: 'MySQL over SQLite',
      body: "Proper multi-user support with concurrent connections. SQLite's file-based locking would bottleneck a shared registry.",
    },
    {
      title: 'Dynamic counts from base 25',
      body: 'The dashboard starts from a base count and goes up with each real registration, so the system feels populated and active from day one. Counts that change with every registration make it visibly alive.',
    },
  ],
  info: [
    {
      title: 'Key results',
      items: [
        { lead: 'CRUD operations', text: 'Full Create, Read, Update and Delete for all 4 entity types.' },
        { lead: 'Dynamic dashboard', text: 'Real-time counts with visual entity cards.' },
        { lead: 'Responsive forms', text: 'Client and server validation for data integrity.' },
        { lead: 'Normalized schema', text: 'Foreign key constraints across all relationships.' },
      ],
    },
  ],
  insights: [
    {
      label: 'Key insight',
      text: '**The gap between knowing SQL and building a working app is huge.** Writing SELECT queries from a textbook is nothing like building a full CRUD system with form validation, error handling and a responsive UI. The dynamic dashboard, with real-time counts that update on every new registration, was the feature that made the system feel alive, not just a database wrapper.',
    },
  ],
  demoDiffers:
    'The demo runs SQLite compiled to WebAssembly (sql.js) inside your browser tab instead of Flask and MySQL, with fictional seed rows. It adds a matches table and a simplified HLA matching query for the walkthrough, plus a read-only SQL console.',
}

export default { meta, Demo: StemDemo, design }

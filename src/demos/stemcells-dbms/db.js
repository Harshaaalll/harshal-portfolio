// Schema, fictional seed data and queries for the StemCells DBMS demo.
// Works with any sql.js `SQL` namespace (browser WASM in the demo, Node in tests).

export const TABLES = ['hospitals', 'staff', 'donors', 'patients', 'matches']

export const SCHEMA = `
PRAGMA foreign_keys = ON;
CREATE TABLE hospitals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL
);
CREATE TABLE staff (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('Coordinator', 'Doctor', 'Lab technician')),
  hospital_id INTEGER NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE
);
CREATE TABLE donors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  blood_group TEXT NOT NULL CHECK (blood_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  hla_a TEXT NOT NULL, hla_b TEXT NOT NULL, hla_drb1 TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age BETWEEN 18 AND 60),
  city TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Reserved', 'Inactive'))
);
CREATE TABLE patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  blood_group TEXT NOT NULL,
  hla_a TEXT NOT NULL, hla_b TEXT NOT NULL, hla_drb1 TEXT NOT NULL,
  diagnosis TEXT NOT NULL,
  hospital_id INTEGER NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE
);
CREATE TABLE matches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  donor_id INTEGER NOT NULL REFERENCES donors(id) ON DELETE CASCADE,
  patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'Proposed',
  UNIQUE (donor_id, patient_id)
);`

// All names and records are fictional.
export const SEED = `
INSERT INTO hospitals (name, city) VALUES
  ('Lakeview General', 'Hyderabad'), ('Riverside Care', 'Pune'), ('Hillcrest Institute', 'Chennai');
INSERT INTO staff (name, role, hospital_id) VALUES
  ('Anika Rao', 'Coordinator', 1), ('Dev Malhotra', 'Doctor', 1), ('Sara Fernandes', 'Lab technician', 2),
  ('Kabir Sen', 'Doctor', 2), ('Meera Iyer', 'Coordinator', 3);
INSERT INTO donors (name, blood_group, hla_a, hla_b, hla_drb1, age, city, status) VALUES
  ('Rohan Varma', 'O+', 'A*02', 'B*07', 'DRB1*15', 29, 'Hyderabad', 'Available'),
  ('Ishita Ghosh', 'A+', 'A*11', 'B*35', 'DRB1*04', 34, 'Pune', 'Available'),
  ('Farhan Qureshi', 'B+', 'A*02', 'B*44', 'DRB1*15', 41, 'Hyderabad', 'Available'),
  ('Lena D''Souza', 'O-', 'A*24', 'B*07', 'DRB1*07', 26, 'Chennai', 'Available'),
  ('Vikram Nair', 'AB+', 'A*01', 'B*08', 'DRB1*03', 38, 'Pune', 'Inactive'),
  ('Tara Kulkarni', 'A-', 'A*11', 'B*35', 'DRB1*01', 23, 'Chennai', 'Available');
INSERT INTO patients (name, blood_group, hla_a, hla_b, hla_drb1, diagnosis, hospital_id) VALUES
  ('Arjun Pillai', 'O+', 'A*02', 'B*07', 'DRB1*15', 'Leukaemia', 1),
  ('Neha Joshi', 'A+', 'A*11', 'B*35', 'DRB1*04', 'Aplastic anaemia', 2),
  ('Samir Khan', 'B-', 'A*24', 'B*51', 'DRB1*07', 'Lymphoma', 3);
INSERT INTO matches (donor_id, patient_id, score, status) VALUES (2, 2, 3, 'Proposed');
UPDATE donors SET status = 'Reserved' WHERE id = 2;`

export function createDb(SQL) {
  const db = new SQL.Database()
  db.exec(SCHEMA)
  db.exec(SEED)
  return db
}

/** Turn sql.js exec output into { columns, rows } (rows as objects). */
export function toRows(res) {
  if (!res || !res.length) return { columns: [], rows: [] }
  const { columns, values } = res[0]
  return { columns, rows: values.map((v) => Object.fromEntries(columns.map((c, i) => [c, v[i]]))) }
}

export const COUNTS_SQL = TABLES.map((t) => `SELECT '${t}' AS entity, COUNT(*) AS n FROM ${t}`).join('\nUNION ALL\n')

export function counts(db) {
  return Object.fromEntries(toRows(db.exec(COUNTS_SQL)).rows.map((r) => [r.entity, r.n]))
}

export function listTable(db, table) {
  if (!TABLES.includes(table)) throw new Error('Unknown table')
  return toRows(db.exec(`SELECT * FROM ${table} ORDER BY id`))
}

/** Form definitions for the add-record forms. Validation mirrors the CHECK constraints. */
export const FORMS = {
  donors: ['name', 'blood_group', 'hla_a', 'hla_b', 'hla_drb1', 'age', 'city'],
  patients: ['name', 'blood_group', 'hla_a', 'hla_b', 'hla_drb1', 'diagnosis', 'hospital_id'],
  hospitals: ['name', 'city'],
  staff: ['name', 'role', 'hospital_id'],
}
export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
export const ROLES = ['Coordinator', 'Doctor', 'Lab technician']

export function validate(table, rec) {
  const errors = {}
  for (const f of FORMS[table] || []) {
    if (rec[f] === undefined || String(rec[f]).trim() === '') errors[f] = 'Required'
  }
  if (rec.blood_group && !BLOOD_GROUPS.includes(rec.blood_group)) errors.blood_group = 'Unknown blood group'
  if (table === 'donors' && rec.age !== undefined && rec.age !== '') {
    const a = Number(rec.age)
    if (!Number.isInteger(a) || a < 18 || a > 60) errors.age = 'Donors must be 18 to 60'
  }
  if (table === 'staff' && rec.role && !ROLES.includes(rec.role)) errors.role = 'Unknown role'
  for (const f of ['hla_a', 'hla_b', 'hla_drb1']) {
    if (rec[f] && !/^(A|B|DRB1)\*\d{2}$/.test(String(rec[f]).trim())) errors[f] = 'Use a code like A*02'
  }
  return errors
}

/** Parameterised INSERT. Returns { id, sql }. Throws on validation or constraint errors. */
export function insert(db, table, rec) {
  const errors = validate(table, rec)
  if (Object.keys(errors).length) throw Object.assign(new Error('Validation failed'), { errors })
  const cols = FORMS[table]
  const sql = `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`
  db.run(sql, cols.map((c) => (typeof rec[c] === 'string' ? rec[c].trim() : rec[c])))
  const id = db.exec('SELECT last_insert_rowid()')[0].values[0][0]
  return { id, sql }
}

export function remove(db, table, id) {
  if (!TABLES.includes(table)) throw new Error('Unknown table')
  const sql = `DELETE FROM ${table} WHERE id = ?`
  db.run(sql, [id])
  return { sql }
}

export function setDonorStatus(db, id, status) {
  const sql = 'UPDATE donors SET status = ? WHERE id = ?'
  db.run(sql, [status, id])
  return { sql }
}

/** Simplified matching rule for the demo (not clinical logic): count equal HLA loci, keep 2 or more. */
export const MATCH_SQL = `SELECT d.id AS donor_id, d.name AS donor, d.blood_group, d.city,
  (d.hla_a = p.hla_a) + (d.hla_b = p.hla_b) + (d.hla_drb1 = p.hla_drb1) AS score
FROM donors d, patients p
WHERE p.id = ? AND d.status = 'Available'
  AND (d.hla_a = p.hla_a) + (d.hla_b = p.hla_b) + (d.hla_drb1 = p.hla_drb1) >= 2
ORDER BY score DESC, d.age ASC`

export function findMatches(db, patientId) {
  const stmt = db.prepare(MATCH_SQL)
  stmt.bind([patientId])
  const rows = []
  while (stmt.step()) rows.push(stmt.getAsObject())
  stmt.free()
  return rows
}

export function recordMatch(db, donorId, patientId, score) {
  db.exec('BEGIN')
  try {
    db.run('INSERT INTO matches (donor_id, patient_id, score) VALUES (?, ?, ?)', [donorId, patientId, score])
    db.run("UPDATE donors SET status = 'Reserved' WHERE id = ?", [donorId])
    db.exec('COMMIT')
  } catch (e) {
    db.exec('ROLLBACK')
    throw e
  }
  return { sql: 'BEGIN; INSERT INTO matches ...; UPDATE donors SET status = \'Reserved\' ...; COMMIT' }
}

/** Read-only console: one SELECT/WITH statement, executed with PRAGMA query_only on. */
export function runReadOnly(db, sql) {
  const clean = sql.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').trim().replace(/;\s*$/, '')
  if (!clean) throw new Error('Type a query first.')
  if (clean.includes(';')) throw new Error('Only one statement at a time.')
  if (!/^(select|with)\b/i.test(clean)) throw new Error('The console is read-only: start with SELECT or WITH.')
  db.exec('PRAGMA query_only = 1')
  try {
    return toRows(db.exec(clean))
  } finally {
    db.exec('PRAGMA query_only = 0')
  }
}

export const EXAMPLE_QUERIES = [
  { label: 'Donors by blood group', sql: 'SELECT blood_group, COUNT(*) AS donors\nFROM donors\nGROUP BY blood_group\nORDER BY donors DESC;' },
  { label: 'Patients with their hospital', sql: 'SELECT p.name, p.diagnosis, h.name AS hospital, h.city\nFROM patients p JOIN hospitals h ON h.id = p.hospital_id;' },
  { label: 'Matches with names', sql: 'SELECT m.id, d.name AS donor, p.name AS patient, m.score, m.status\nFROM matches m\nJOIN donors d ON d.id = m.donor_id\nJOIN patients p ON p.id = m.patient_id;' },
  { label: 'Staff per hospital', sql: 'SELECT h.name AS hospital, COUNT(s.id) AS staff\nFROM hospitals h LEFT JOIN staff s ON s.hospital_id = h.id\nGROUP BY h.id;' },
  { label: 'Try a write (blocked)', sql: "DELETE FROM donors WHERE city = 'Pune';" },
]

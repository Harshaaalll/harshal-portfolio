// Fictional hospital bills and a fictional reference price table. No real hospital, patient or price.

/** @typedef {{ name: string, qty: number, amount: number }} Item */

export const BILLS = [
  {
    id: 'clean',
    label: 'Bill A: routine visit',
    hint: 'A clean bill. Everything should pass.',
    hospital: 'Sunrise Valley Hospital',
    address: 'Plot 12, Imaginary Lane, Fictional City',
    billNo: 'SVH-2025-0412',
    date: '14/03/2025',
    patient: 'Asha Verma',
    items: [
      { name: 'Consultation fee', qty: 1, amount: 800 },
      { name: 'Complete blood count', qty: 1, amount: 450 },
      { name: 'Chest X-ray', qty: 1, amount: 950 },
      { name: 'Ward charges per day', qty: 2, amount: 3000 },
      { name: 'Pharmacy', qty: 1, amount: 1265 },
    ],
    total: 6465,
  },
  {
    id: 'total',
    label: 'Bill B: total does not add up',
    hint: 'The declared total is higher than the sum of the line items.',
    hospital: 'Lakeview Care Clinic',
    address: '4 Story Road, Fictional City',
    billNo: 'LCC-88213',
    date: '02/04/2025',
    patient: 'Rohan Mehta',
    items: [
      { name: 'Consultation fee', qty: 1, amount: 700 },
      { name: 'Ultrasound abdomen', qty: 1, amount: 1450 },
      { name: 'Lipid profile', qty: 1, amount: 620 },
      { name: 'Pharmacy', qty: 1, amount: 935 },
    ],
    total: 4705,
  },
  {
    id: 'duplicate',
    label: 'Bill C: resubmitted claim',
    hint: 'Same visit as a claim already on file, with a new bill number.',
    hospital: 'Riverside General Hospital',
    address: '77 Sample Street, Fictional City',
    billNo: 'RGH-55190-B',
    date: '21/02/2025',
    patient: 'Meera Iyer',
    items: [
      { name: 'Consultation fee', qty: 1, amount: 900 },
      { name: 'MRI knee', qty: 1, amount: 6800 },
      { name: 'Physiotherapy session', qty: 3, amount: 1800 },
    ],
    total: 9500,
  },
  {
    id: 'outlier',
    label: 'Bill D: inflated items',
    hint: 'One amount far above the reference prices, and a service billed twice.',
    hospital: 'Greenfield Multispeciality',
    address: '9 Example Avenue, Fictional City',
    billNo: 'GFM-30077',
    date: '09/05/2025',
    patient: 'Kabir Singh',
    items: [
      { name: 'Consultation fee', qty: 1, amount: 1000 },
      { name: 'Consultation fee', qty: 1, amount: 1000 },
      { name: 'MRI brain', qty: 1, amount: 24000 },
      { name: 'Complete blood count', qty: 1, amount: 500 },
      { name: 'Pharmacy', qty: 1, amount: 3000 },
    ],
    total: 29500,
  },
]

/** Claims already on file before this session (fictional). Bill C repeats the first one. */
export const CLAIMS_ON_FILE = [
  {
    ref: 'Claim on file #1',
    hospital: 'Riverside General Hospital',
    date: '21/02/2025',
    patient: 'Meera Iyer',
    items: BILLS[2].items,
    total: 9500,
  },
  {
    ref: 'Claim on file #2',
    hospital: 'Lakeview Care Clinic',
    date: '11/01/2025',
    patient: 'Dev Rao',
    items: [{ name: 'Consultation fee', qty: 1, amount: 700 }],
    total: 700,
  },
]

/** Fictional reference prices (INR) seen for each service across other fictional bills. */
export const REFERENCE_PRICES = [
  { key: 'consultation', label: 'Consultation', keywords: ['consult'], prices: [600, 700, 750, 800, 800, 900, 1000, 1100] },
  { key: 'cbc', label: 'Complete blood count', keywords: ['blood count', 'cbc'], prices: [350, 400, 420, 450, 480, 500, 550, 600] },
  { key: 'xray', label: 'X-ray', keywords: ['x-ray', 'xray', 'x ray'], prices: [700, 800, 850, 900, 950, 1000, 1100, 1200] },
  { key: 'ward', label: 'Ward charges per day', keywords: ['ward'], prices: [1200, 1300, 1400, 1500, 1500, 1600, 1800, 2000] },
  { key: 'mri', label: 'MRI scan', keywords: ['mri'], prices: [5500, 6000, 6200, 6500, 6800, 7000, 7500, 8000] },
  { key: 'usg', label: 'Ultrasound', keywords: ['ultrasound', 'usg'], prices: [1100, 1200, 1300, 1400, 1450, 1500, 1600, 1800] },
  { key: 'lipid', label: 'Lipid profile', keywords: ['lipid'], prices: [450, 500, 550, 600, 620, 650, 700, 800] },
  { key: 'physio', label: 'Physiotherapy session', keywords: ['physio'], prices: [400, 450, 500, 550, 600, 600, 650, 700] },
]

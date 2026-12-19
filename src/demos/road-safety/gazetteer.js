// Gazetteer of Hyderabad localities with APPROXIMATE coordinates, used to place pins on a schematic map.
// Coordinates are rough centres for illustration only.

export const PLACES = [
  { name: 'Charminar', lat: 17.362, lon: 78.475 },
  { name: 'Secunderabad', lat: 17.44, lon: 78.498 },
  { name: 'Gachibowli', lat: 17.44, lon: 78.349 },
  { name: 'HITEC City', lat: 17.447, lon: 78.376, aliases: ['Hitech City', 'Hi-Tech City', 'Hitec City'] },
  { name: 'Madhapur', lat: 17.448, lon: 78.392 },
  { name: 'Kondapur', lat: 17.469, lon: 78.364 },
  { name: 'Kukatpally', lat: 17.495, lon: 78.4 },
  { name: 'Miyapur', lat: 17.496, lon: 78.357 },
  { name: 'Ameerpet', lat: 17.437, lon: 78.448 },
  { name: 'Begumpet', lat: 17.444, lon: 78.466 },
  { name: 'Panjagutta', lat: 17.426, lon: 78.451, aliases: ['Punjagutta'] },
  { name: 'Banjara Hills', lat: 17.413, lon: 78.439 },
  { name: 'Jubilee Hills', lat: 17.432, lon: 78.407 },
  { name: 'Mehdipatnam', lat: 17.396, lon: 78.433 },
  { name: 'Tolichowki', lat: 17.399, lon: 78.414 },
  { name: 'Lakdikapul', lat: 17.404, lon: 78.465 },
  { name: 'Nampally', lat: 17.389, lon: 78.468 },
  { name: 'Abids', lat: 17.392, lon: 78.476 },
  { name: 'Koti', lat: 17.385, lon: 78.486 },
  { name: 'Malakpet', lat: 17.373, lon: 78.5 },
  { name: 'Dilsukhnagar', lat: 17.369, lon: 78.525 },
  { name: 'LB Nagar', lat: 17.347, lon: 78.552, aliases: ['L.B. Nagar', 'L B Nagar'] },
  { name: 'Uppal', lat: 17.406, lon: 78.559 },
  { name: 'Kompally', lat: 17.536, lon: 78.487 },
  { name: 'Shamshabad', lat: 17.254, lon: 78.43 },
]

export const BOUNDS = { latMin: 17.22, latMax: 17.57, lonMin: 78.3, lonMax: 78.6 }
export const MAP = { w: 400, h: 380, pad: 22 }

/** Project lat/lon into the schematic SVG space (simple equirectangular, north up). */
export function project(lat, lon) {
  const { latMin, latMax, lonMin, lonMax } = BOUNDS
  const x = MAP.pad + ((lon - lonMin) / (lonMax - lonMin)) * (MAP.w - 2 * MAP.pad)
  const y = MAP.pad + ((latMax - lat) / (latMax - latMin)) * (MAP.h - 2 * MAP.pad)
  return [x, y]
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** All surface forms, longest first, so "Banjara Hills" wins over a shorter overlapping name. */
const FORMS = PLACES.flatMap((p) => [p.name, ...(p.aliases || [])].map((form) => ({ form, place: p }))).sort(
  (a, b) => b.form.length - a.form.length,
)

/**
 * Gazetteer lookup: find every place mention (case-insensitive, whole words, no overlaps).
 * Returns [{ place, text, start, end }] in reading order.
 */
export function extractPlaces(text) {
  const taken = []
  const found = []
  for (const { form, place } of FORMS) {
    const re = new RegExp(`(?<![A-Za-z])${escape(form).replace(/ /g, '\\s+')}(?![A-Za-z])`, 'gi')
    let m
    while ((m = re.exec(text))) {
      const start = m.index
      const end = start + m[0].length
      if (taken.some(([s, e]) => start < e && end > s)) continue
      taken.push([start, end])
      found.push({ place, text: m[0], start, end })
    }
  }
  return found.sort((a, b) => a.start - b.start)
}

/** Split text into plain and place segments for highlighting. */
export function segments(text, found) {
  const out = []
  let i = 0
  for (const f of found) {
    if (f.start > i) out.push({ text: text.slice(i, f.start) })
    out.push({ text: text.slice(f.start, f.end), place: f.place })
    i = f.end
  }
  if (i < text.length) out.push({ text: text.slice(i) })
  return out
}

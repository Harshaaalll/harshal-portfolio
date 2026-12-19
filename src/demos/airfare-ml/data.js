// Synthetic flight data. The generator below is invented for this demo: it is shaped like a domestic
// fare dataset (airline, stops, booking lead time, departure slot, duration, class) but every price is
// produced by this formula plus noise. It is not the original dataset or model.

export const AIRLINES = ['Kestrel Air', 'Monsoon Jet', 'Saffron Wings', 'Coral Air', 'Peak Airways', 'Lotus Express']
const AIRLINE_FACTOR = [0.86, 0.94, 1.0, 1.06, 1.14, 1.24]

export const SLOTS = [
  { id: 'early', label: 'Early morning', hour: 5 },
  { id: 'morning', label: 'Morning', hour: 9 },
  { id: 'afternoon', label: 'Afternoon', hour: 14 },
  { id: 'evening', label: 'Evening', hour: 18 },
  { id: 'night', label: 'Night', hour: 21 },
  { id: 'late', label: 'Late night', hour: 1 },
]

export const CLASSES = ['Economy', 'Business']

/** Small seeded PRNG so the dataset is the same on every visit. */
export function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const gauss = (rand) => {
  const u = Math.max(rand(), 1e-12)
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand())
}

/** Noise-free price for a flight under the synthetic generator. */
export function truePrice(f) {
  const base = 2600 + 320 * f.duration
  const airline = AIRLINE_FACTOR[f.airline]
  const stops = [1, 1.18, 1.32][f.stops]
  const lead = 1 + 1.1 * Math.exp(-f.days / 6) + (f.days > 45 ? 0.05 : 0)
  const hour = SLOTS[f.slot].hour
  const time = 1 + 0.12 * Math.cos((2 * Math.PI * (hour - 8)) / 24) + 0.06 * Math.cos((2 * Math.PI * (hour - 19)) / 12)
  const cls = f.cls === 1 ? 2.7 : 1
  return base * airline * stops * lead * time * cls
}

export function randomFlight(rand) {
  const stops = rand() < 0.45 ? 0 : rand() < 0.8 ? 1 : 2
  const duration = Math.round((1 + stops * 2.5 + rand() * (2 + stops * 6)) * 4) / 4
  return {
    airline: Math.floor(rand() * AIRLINES.length),
    stops,
    days: 1 + Math.floor(rand() * 59),
    slot: Math.floor(rand() * SLOTS.length),
    duration,
    cls: rand() < 0.15 ? 1 : 0,
  }
}

/** n synthetic flights with noisy prices, deterministic for a given seed. */
export function generate(n = 3000, seed = 7) {
  const rand = mulberry32(seed)
  const rows = []
  for (let i = 0; i < n; i++) {
    const f = randomFlight(rand)
    const price = truePrice(f) * Math.exp(0.08 * gauss(rand))
    rows.push({ ...f, price: Math.round(price) })
  }
  return rows
}

// Hindi voice-input helpers: compositional number parsing ("बारह सौ पचास" = 1250) and a rule-based
// parser that turns a spoken product description into listing fields.

const UNITS = ('एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस ' +
  'इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस ' +
  'इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ ' +
  'इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी अस्सी ' +
  'इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानबे बानबे तिरानबे चौरानबे पचानबे छियानबे सत्तानबे अट्ठानबे निन्यानबे').split(' ')

export const WORD_VALUE = Object.fromEntries(UNITS.map((w, i) => [w, i + 1]))
Object.assign(WORD_VALUE, { 'पांच': 5, 'छः': 6, 'छे': 6, 'शून्य': 0, 'सोला': 16 })
const MULT = { 'सौ': 100, 'हज़ार': 1000, 'हजार': 1000, 'लाख': 100000 }
const FRACTION = { 'डेढ़': 1.5, 'ढाई': 2.5 }
const toAscii = (s) => s.replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)))

export const isNumberWord = (w) => w in WORD_VALUE || w in MULT || w in FRACTION || w === 'साढ़े' || w === 'सवा' || /^[\d०-९][\d०-९,]*$/.test(w)

/** Parse a run of Hindi number words (or digits) into a number. Returns NaN if nothing numeric. */
export function parseHindiNumber(words) {
  const ws = Array.isArray(words) ? words : String(words).trim().split(/\s+/)
  let total = 0, cur = 0, seen = false, plusHalf = false, quarter = false
  for (const raw of ws) {
    const w = toAscii(raw)
    if (/^\d[\d,]*$/.test(w)) { cur += Number(w.replace(/,/g, '')); seen = true }
    else if (w in WORD_VALUE) { cur += WORD_VALUE[w]; seen = true }
    else if (w in FRACTION) { cur += FRACTION[w]; seen = true }
    else if (w === 'साढ़े') plusHalf = true
    else if (w === 'सवा') quarter = true
    else if (w in MULT) {
      let base = cur || 1
      if (plusHalf) { base += 0.5; plusHalf = false }
      if (quarter) { base += 0.25; quarter = false }
      if (MULT[w] === 100) cur = base * 100
      else { total += base * MULT[w]; cur = 0 }
      seen = true
    }
  }
  return seen ? total + cur : NaN
}

/** Find the number phrase that ends right before one of the marker words. */
function numberBefore(tokens, markers) {
  for (let i = 0; i < tokens.length; i++) {
    if (!markers.some((m) => tokens[i].startsWith(m))) continue
    let j = i
    while (j > 0 && isNumberWord(tokens[j - 1])) j--
    if (j < i) return parseHindiNumber(tokens.slice(j, i))
  }
  return NaN
}

/** Number phrase right after a marker ("कीमत बारह सौ"). */
function numberAfter(tokens, markers) {
  for (let i = 0; i < tokens.length; i++) {
    if (!markers.some((m) => tokens[i].startsWith(m))) continue
    let j = i + 1
    while (j < tokens.length && !isNumberWord(tokens[j]) && j < i + 3) j++
    let k = j
    while (k < tokens.length && isNumberWord(tokens[k])) k++
    if (k > j) return parseHindiNumber(tokens.slice(j, k))
  }
  return NaN
}

export const CRAFTS = [
  { hi: ['मधुबनी'], en: 'Madhubani painting' }, { hi: ['पेंटिंग', 'चित्र'], en: 'Painting' },
  { hi: ['साड़ी', 'साडी'], en: 'Saree' }, { hi: ['दुपट्टा'], en: 'Dupatta' }, { hi: ['टोकरी'], en: 'Basket' },
  { hi: ['कालीन', 'दरी'], en: 'Rug' }, { hi: ['चूड़ी', 'चूड़ियाँ', 'चूड़ियां'], en: 'Bangles' }, { hi: ['बर्तन', 'मटका', 'घड़ा'], en: 'Pottery' },
  { hi: ['खिलौना', 'खिलौने'], en: 'Toy' }, { hi: ['दीया', 'दीये', 'दिया'], en: 'Diya lamp' }, { hi: ['मूर्ति'], en: 'Figurine' },
]
export const MATERIALS = [
  { hi: ['मिट्टी'], en: 'Clay' }, { hi: ['लकड़ी', 'लकड़ी'], en: 'Wood' }, { hi: ['पीतल'], en: 'Brass' }, { hi: ['बांस', 'बाँस'], en: 'Bamboo' },
  { hi: ['रेशम', 'रेशमी', 'सिल्क'], en: 'Silk' }, { hi: ['सूती', 'कपास', 'कॉटन'], en: 'Cotton' }, { hi: ['कागज़', 'कागज'], en: 'Paper' }, { hi: ['जूट'], en: 'Jute' },
]

const findTerm = (text, list) => list.find((c) => c.hi.some((h) => text.includes(h)))?.en || ''

/** Turn a Hindi product description into listing fields. Unknown fields stay empty. */
export function parseListing(text) {
  const clean = String(text).replace(/[,।.!?]/g, ' ')
  const tokens = clean.split(/\s+/).filter(Boolean)
  let price = numberBefore(tokens, ['रुपये', 'रुपए', 'रुपया', 'रु', '₹'])
  if (Number.isNaN(price)) price = numberAfter(tokens, ['कीमत', 'दाम', 'मूल्य'])
  const qty = numberBefore(tokens, ['पीस', 'नग', 'टुकड़े', 'जोड़ी', 'सेट'])
  const craft = findTerm(text, CRAFTS)
  const material = findTerm(text, MATERIALS)
  return { craft, material, price: Number.isNaN(price) ? null : price, qty: Number.isNaN(qty) ? null : qty }
}

export const SAMPLE_PHRASES = [
  'मधुबनी पेंटिंग कागज़ पर, कीमत बारह सौ पचास रुपये, पाँच पीस',
  'मिट्टी के दीये, डेढ़ सौ रुपये, चालीस पीस',
  'बांस की टोकरी, साढ़े तीन सौ रुपये, बारह नग',
  'रेशमी साड़ी, दो हज़ार पाँच सौ रुपये, तीन पीस',
]

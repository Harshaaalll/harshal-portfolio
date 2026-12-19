// Layout checks that run live: word wrap inside a fixed box, overflow detection, auto font-size
// fitting, and reading order by recursive XY-cut. `measure(text, size)` returns a width in page units.

export const PAD = 4
export const lineHeightFor = (lang) => (lang === 'en' ? 1.3 : 1.55)

export function wrapLines(text, maxWidth, measure) {
  const out = []
  for (const para of String(text).split('\n')) {
    const words = para.split(/\s+/).filter(Boolean)
    let line = ''
    for (const w of words) {
      const next = line ? `${line} ${w}` : w
      if (!line || measure(next) <= maxWidth) line = next
      else {
        out.push(line)
        line = w
      }
    }
    out.push(line)
  }
  return out
}

export function fitText(text, box, size, measure, lh = 1.3) {
  const availW = box.w - 2 * PAD
  const availH = box.h - 2 * PAD
  const m = (s) => measure(s, size)
  const lines = wrapLines(text, availW, m)
  const height = lines.length * size * lh
  const widest = Math.max(0, ...lines.map(m))
  const overflow = height > availH + 0.01 || widest > availW + 0.01
  return { lines, height, widest, overflow, fill: height / availH }
}

/** Largest font size between `size` and `size * minScale` that fits; null if none does. */
export function fitSize(text, box, size, measure, lh = 1.3, minScale = 0.6) {
  for (let s = size; s >= size * minScale - 1e-9; s -= 0.25) {
    if (!fitText(text, box, s, measure, lh).overflow) return Math.round(s * 100) / 100
  }
  return null
}

/** Biggest empty band along one axis: returns { gap, at } or null. */
function bestGap(blocks, start, end) {
  const sorted = [...blocks].sort((a, b) => start(a) - start(b))
  let reach = end(sorted[0])
  let best = null
  for (let i = 1; i < sorted.length; i++) {
    const s = start(sorted[i])
    if (s >= reach - 0.5 && (!best || s - reach > best.gap)) best = { gap: s - reach, at: (s + reach) / 2 }
    reach = Math.max(reach, end(sorted[i]))
  }
  return best
}

/** Recursive XY-cut: split at the widest empty band (rows before columns on ties), then recurse. */
export function readingOrder(blocks) {
  if (blocks.length <= 1) return [...blocks]
  const h = bestGap(blocks, (b) => b.y, (b) => b.y + b.h)
  const v = bestGap(blocks, (b) => b.x, (b) => b.x + b.w)
  if (h && (!v || h.gap >= v.gap)) {
    const top = blocks.filter((b) => b.y + b.h / 2 < h.at)
    const rest = blocks.filter((b) => b.y + b.h / 2 >= h.at)
    if (top.length && rest.length) return [...readingOrder(top), ...readingOrder(rest)]
  }
  if (v) {
    const left = blocks.filter((b) => b.x + b.w / 2 < v.at)
    const rest = blocks.filter((b) => b.x + b.w / 2 >= v.at)
    if (left.length && rest.length) return [...readingOrder(left), ...readingOrder(rest)]
  }
  return [...blocks].sort((a, b) => a.y - b.y || a.x - b.x)
}

/** Canvas-based measurer using the browser's own fonts (cached per font string). */
export function makeCanvasMeasure(family) {
  const ctx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null
  const cache = new Map()
  return (text, size, weight = 400) => {
    const key = `${weight}|${size}|${text}`
    if (cache.has(key)) return cache.get(key)
    let w
    if (ctx) {
      ctx.font = `${weight} ${size}px ${family}`
      w = ctx.measureText(text).width
    } else w = text.length * size * 0.55
    cache.set(key, w)
    return w
  }
}

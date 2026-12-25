// Where every grain lies when the grains make a figure such as "49" or "119/120".
// Adapted from the Stoop website's grain motion (apps/site/src/client/shapes.ts), cut down to figures only.
// A shape is { p, a, n, size, tone, halfW, halfH }: place, the way each grain lies and the way the surface
// under it faces (x, y, z each), half a grain's length, how light it is (0 to 1), and how far it reaches.
// The figure is centred on (0, 0); one unit is half the height of the band at zoom 1.

let state = 4
/** The same grains every time, so the page looks like the one that was checked. */
export function chance() {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0
  return state / 4294967296
}
/** Starts the sequence again (tests). */
export function resetChance(seed = 4) {
  state = seed >>> 0
}

/** The size of a grain when `area` is covered by `count` of them. */
export const cover = (area, count) => 1.02 * Math.sqrt(area / Math.max(1, count))

/** A shape in the making. */
export class Pile {
  constructor(count) {
    this.count = count
    this.at = 0
    this.shape = {
      p: new Float32Array(count * 3),
      a: new Float32Array(count * 3),
      n: new Float32Array(count * 3),
      size: new Float32Array(count),
      tone: new Float32Array(count),
      halfW: 0,
      halfH: 0,
    }
  }
  /** Puts one grain down. Without a way to lie it lies anyhow, flat on its surface. */
  put([x, y, z], [nx, ny, nz], size, tone = 1, along) {
    if (this.at >= this.count) return
    const { shape } = this
    const i = this.at++
    let [ax, ay, az] = along ?? [chance() - 0.5, chance() - 0.5, chance() - 0.5]
    if (!along) {
      const into = (ax * nx + ay * ny + az * nz) * 0.86
      ax -= nx * into
      ay -= ny * into
      az -= nz * into
    }
    const long = Math.hypot(ax, ay, az) || 1
    shape.p.set([x, y, z], i * 3)
    shape.a.set([ax / long, ay / long, az / long], i * 3)
    shape.n.set([nx, ny, nz], i * 3)
    shape.size[i] = size * (0.88 + chance() * 0.24)
    shape.tone[i] = tone
  }
  /**
   * What is left over lies spilled in a low drift under the figure, thick in the middle and thin at the ends.
   * `reach` is half its width, `floor` the height it lies at.
   */
  spill(size, reach = 1.2, floor = -0.9) {
    while (this.at < this.count) {
      // The middle one of three throws: most lie half way out, none at the very end.
      const throws = [chance(), chance(), chance()].sort((a, b) => a - b)
      const x = (throws[1] * 2 - 1) * reach
      const up = size * 0.4 + chance() * size * 2.2 * Math.max(0, 1 - Math.abs(x) / reach)
      this.put([x, floor + up, (chance() - 0.5) * 0.3], [0, 1, 0], size, 0.7 + chance() * 0.3)
    }
    return this.finish()
  }
  /** Measures how far the grains reach, for fitting the camera. */
  finish() {
    const { p } = this.shape
    let w = 0
    let h = 0
    for (let i = 0; i < this.at; i++) {
      w = Math.max(w, Math.abs(p[i * 3]))
      h = Math.max(h, Math.abs(p[i * 3 + 1]))
    }
    this.shape.halfW = w
    this.shape.halfH = h
    return this.shape
  }
}

/**
 * A mask (alpha bytes, W x H, as from getImageData; any byte >= 128 is ink) blown up like a balloon and
 * covered with grains. Pure: no canvas needed, so it can be tested with a made-up mask.
 * The ink's box is scaled to fit `wide` x `tall` world units and centred on (0, 0).
 * @param {Uint8ClampedArray | Uint8Array} ink RGBA bytes
 */
export function puffedFromMask(count, ink, W, H, { wide = 4, tall = 1.5, stride = 4 } = {}) {
  const far = new Float32Array(W * H)
  let [left, right, top, bottom] = [W, 0, H, 0]
  for (let i = 0; i < W * H; i++) {
    if (ink[i * stride + stride - 1] < 128) continue
    far[i] = 1e6
    const x = i % W
    const y = (i - x) / W
    if (x < left) left = x
    if (x > right) right = x
    if (y < top) top = y
    if (y > bottom) bottom = y
  }
  const pile = new Pile(count)
  if (right <= left || bottom <= top) return pile.spill(0.02)
  // How far each inked pixel is from the edge (two passes of a chamfer distance).
  const near = (i, j, d) => {
    const by = (far[j] ?? 0) + d
    if (by < far[i]) far[i] = by
  }
  for (let i = W; i < W * H; i++) {
    if (!far[i]) continue
    near(i, i - 1, 1)
    near(i, i - W, 1)
    near(i, i - W - 1, 1.414)
    near(i, i - W + 1, 1.414)
  }
  for (let i = W * (H - 1); i >= 0; i--) {
    if (!far[i]) continue
    near(i, i + 1, 1)
    near(i, i + W, 1)
    near(i, i + W + 1, 1.414)
    near(i, i + W - 1, 1.414)
  }
  let deepest = 0
  for (let i = 0; i < far.length; i++) if (far[i] > deepest) deepest = far[i]
  const high = (i) => {
    const t = 1 - (far[i] ?? 0) / deepest
    return deepest * 0.8 * Math.sqrt(Math.max(0, 1 - t * t))
  }
  const spots = []
  let area = 0
  for (let y = top; y <= bottom; y++)
    for (let x = left; x <= right; x++) {
      const i = y * W + x
      if (!far[i]) continue
      const gx = (high(i + 2) - high(i - 2)) / 4
      const gy = (high(i + 2 * W) - high(i - 2 * W)) / 4
      const steep = Math.min(3, Math.hypot(1, gx, gy))
      spots.push(x, y, gx, gy, steep)
      area += steep
    }
  const unit = Math.min(wide / (right - left), tall / (bottom - top))
  const lying = Math.round(count * 0.96)
  const size = cover(area * unit * unit * 1.35, lying)
  const mid = [(left + right) / 2, (top + bottom) / 2]
  // Most grains on the side that faces the eye, a few behind so a gap never shows the page through it.
  for (const [side, share] of [
    [1, 0.74],
    [-1, 0.26],
  ]) {
    const rate = (lying * share) / area
    for (let k = 0; k < spots.length; k += 5) {
      const x = spots[k]
      const y = spots[k + 1]
      const gx = spots[k + 2]
      const gy = spots[k + 3]
      const steep = spots[k + 4]
      // An even scatter without a pattern: a pixel gets a grain when its own share is under the rate.
      if ((x * 0.754877 + y * 0.56984 + (side < 0 ? 0.4 : 0)) % 1 >= rate * steep) continue
      const long = Math.hypot(1, gx, gy)
      const z = high(y * W + x) * unit * side
      pile.put([(x - mid[0]) * unit, (mid[1] - y) * unit, z], [-gx / long, gy / long, side / long], size, 0.82 + chance() * 0.18)
    }
  }
  const halfW = ((right - left) / 2) * unit
  const halfH = ((bottom - top) / 2) * unit
  return pile.spill(size * 1.15, halfW * 1.05, -halfH - size * 2)
}

/** The CSS font for the figure: the site's body font (--font-sans) at a weight that holds grains well. */
export const figureFont = (family, px) => `600 ${px}px ${family || 'system-ui, sans-serif'}`

const FONT_PX = 400
const DRAWN = 0.65 // drawn smaller than its box: quicker, and no grain shows the difference

/** How wide the drawing box must be for `value` (long values such as "119/120" need more than 1200). */
export const boxWidth = (textWidth) => Math.max(1200, Math.ceil(textWidth + 120))

/**
 * A figure such as "49" or "119/120" in the site's own font, as grains.
 * Waits for the font so the grains never take the shape of a fallback face.
 * @param {number} count
 * @param {string} value
 * @param {{ family?: string, wide?: number, tall?: number, doc?: Document }} [opts]
 */
export async function figure(count, value, { family, wide = 6, tall = 1.5, doc = document } = {}) {
  const font = figureFont(family, FONT_PX)
  try {
    await doc.fonts?.load(font, value)
  } catch {
    /* the fallback face still makes a figure */
  }
  const measure = doc.createElement('canvas').getContext('2d')
  measure.font = font
  if ('letterSpacing' in measure) measure.letterSpacing = '-8px'
  const W0 = boxWidth(measure.measureText(value).width)
  const [W, H] = [Math.round(W0 * DRAWN), Math.round(480 * DRAWN)]
  const canvas = doc.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const pen = canvas.getContext('2d', { willReadFrequently: true })
  pen.scale(DRAWN, DRAWN)
  pen.font = font
  if ('letterSpacing' in pen) pen.letterSpacing = '-8px'
  pen.fillText(value, 60, 400)
  const ink = pen.getImageData(0, 0, W, H).data
  return puffedFromMask(count, ink, W, H, { wide, tall })
}

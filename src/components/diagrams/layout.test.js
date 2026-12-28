// Every project's swimlane diagram: edge labels stay off the boxes, off each other and inside the drawing.
import { describe, expect, it } from 'vitest'
import { layoutSwimlanes } from './layout.js'

const mods = { ...import.meta.glob('../../demos/*/index.jsx', { eager: true }), ...import.meta.glob('../../designs/*.js', { eager: true }) }
const designs = Object.entries(mods)
  .map(([path, m]) => [path.replace(/^(\.\.\/)+/, ''), (m.default ?? m).design ?? m.default])
  .filter(([, d]) => d?.swimlanes)

const hit = (a, b) => a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2

describe('swimlane labels', () => {
  it('finds the diagrams', () => expect(designs.length).toBeGreaterThan(15))

  it.each(designs)('%s', (_, d) => {
    const L = layoutSwimlanes(d.swimlanes)
    const boxes = L.nodes.map((n) => ({ name: n.title, x1: n.x, x2: n.x + L.nodeW, y1: n.y, y2: n.y + L.nodeH }))
    const labels = L.edges.filter((e) => e.label).map((e) => ({ name: e.label, x1: e.lx - e.lw / 2, x2: e.lx + e.lw / 2, y1: e.ly - 9, y2: e.ly + 9 }))
    const bad = []
    labels.forEach((l, i) => {
      for (const o of [...boxes, ...labels.slice(i + 1)]) if (hit(l, o)) bad.push(`"${l.name}" covers "${o.name}"`)
      if (l.x1 < 0 || l.x2 > L.width) bad.push(`"${l.name}" leaves the drawing`)
    })
    // No line runs behind a box. Two lines from different boxes share a stretch only as plain, unlabelled lines into one box.
    const runs = L.edges.map((e) => {
      const segs = []
      let x, y
      for (const [, c, n, m] of e.path.matchAll(/([MVH])([\d.]+)(?: ([\d.]+))?/g)) {
        const [px, py] = [x, y]
        if (c === 'M') [x, y] = [+n, +m]
        else {
          if (c === 'H') x = +n
          else y = +n
          segs.push({ x1: Math.min(px, x), x2: Math.max(px, x), y1: Math.min(py, y), y2: Math.max(py, y) })
        }
      }
      return { e, segs }
    })
    const inner = boxes.map((b) => ({ name: b.name, x1: b.x1 + 1, x2: b.x2 - 1, y1: b.y1 + 1, y2: b.y2 - 1 }))
    runs.forEach(({ e, segs }, i) => {
      for (const g of segs) {
        for (const b of inner) if (hit(g, b)) bad.push(`line ${e.from} to ${e.to} runs behind "${b.name}"`)
        for (const o of runs.slice(i + 1)) {
          if (o.e.from === e.from || (o.e.to === e.to && !o.e.label && !e.label)) continue
          for (const h of o.segs) if (g.y1 === g.y2 && h.y1 === h.y2 && g.y1 === h.y1 && Math.min(g.x2, h.x2) - Math.max(g.x1, h.x1) > 30) bad.push(`lines ${e.from} to ${e.to} and ${o.e.from} to ${o.e.to} share a stretch`)
        }
      }
    })
    // A line that arrives where another one leaves, in the same gap, reads as one line with the wrong start.
    const at = Object.fromEntries(L.nodes.map((n) => [n.id, n]))
    for (const a of L.edges) for (const b of L.edges) {
      const [from, end, start, to] = [at[a.from], at[a.to], at[b.from], at[b.to]]
      if (a === b || end.id === start.id || (from.li === end.li && !a.path.includes('H')) || start.li === to.li || end.li !== start.li) continue
      if (end.row > from.row && end.row === start.row + 1 && to.row === end.row && b.path.startsWith(`M${end.x + L.nodeW / 2} `)) bad.push(`"${from.title}" looks joined to "${to.title}"`)
    }
    expect(bad).toEqual([])
    // One row per box at most: a loop in the data once stretched three diagrams to thousands of pixels.
    expect(Math.max(...L.nodes.map((n) => n.row))).toBeLessThan(L.nodes.length)
  })
})

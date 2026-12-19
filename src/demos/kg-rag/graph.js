// Knowledge graph, hybrid search (BM25 seeds + neighbour expansion), IRAC template and a tiny force layout.
import { buildIndex, search as bm25 } from './bm25.js'
import { CASES, STATUTES } from './data.js'

export function buildGraph(cases = CASES, statutes = STATUTES) {
  const nodes = [
    ...cases.map((c) => ({ id: c.id, kind: 'case', label: c.name, data: c })),
    ...statutes.map((s) => ({ id: s.id, kind: 'statute', label: s.name, data: s })),
  ]
  const edges = []
  cases.forEach((c) => {
    c.statutes.forEach((s) => edges.push({ from: c.id, to: s, type: 'applies' }))
    c.links.forEach(([to, type]) => edges.push({ from: c.id, to, type }))
  })
  const overruledBy = {}
  edges.filter((e) => e.type === 'overrules').forEach((e) => (overruledBy[e.to] = e.from))
  return { nodes, edges, overruledBy, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) }
}

const WEIGHT = { cites: 0.3, distinguishes: 0.25, overrules: 0.35, applies: 0.15 }

/**
 * Hybrid search. Seeds: BM25 top `k` cases with score > 0. Expansion: every case one hop away from a
 * seed (directly, or through a shared statute) gains its strongest seedScore * edge weight. Overruled cases are kept
 * but flagged, and whichever case overruled them is pulled in.
 */
export function hybridSearch(graph, index, query, { k = 3, expand = true } = {}) {
  const seeds = bm25(index, query, k).filter((r) => r.score > 0)
  const base = new Map()
  const bonus = new Map()
  const via = new Map()
  seeds.forEach((r) => { base.set(r.doc.id, r.score); via.set(r.doc.id, { kind: 'bm25', matched: r.matched }) })
  const used = []
  if (expand) {
    for (const s of seeds) {
      for (const e of graph.edges) {
        let other = null
        if (e.type !== 'applies' && (e.from === s.doc.id || e.to === s.doc.id)) other = e.from === s.doc.id ? e.to : e.from
        if (other) add(other, s, e, WEIGHT[e.type])
        if (e.type === 'applies' && e.from === s.doc.id) {
          used.push(e)
          graph.edges.filter((f) => f.type === 'applies' && f.to === e.to && f.from !== s.doc.id).forEach((f) => add(f.from, s, f, WEIGHT.applies, e.to))
        }
      }
    }
    for (const id of Array.from(via.keys())) { // snapshot: add() grows the map
      const by = graph.overruledBy[id]
      if (by && !via.has(by)) add(by, { doc: { id }, score: base.get(id) || bonus.get(id) || 0 }, { from: by, to: id, type: 'overrules' }, 1)
    }
  }
  function add(id, seed, edge, w, statute) {
    const gain = seed.score * w
    if (!via.has(id)) via.set(id, { kind: 'graph', from: seed.doc.id, type: edge.type, statute })
    bonus.set(id, Math.max(bonus.get(id) || 0, gain))
    used.push(edge)
  }
  const results = [...via.keys()]
    .map((id) => [id, (base.get(id) || 0) + (bonus.get(id) || 0)])
    .map(([id, score]) => ({ id, score, node: graph.byId[id], via: via.get(id), overruledBy: graph.overruledBy[id] || null }))
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
  return { seeds: seeds.map((s) => s.doc.id), results, edges: used }
}

export const makeIndex = (cases = CASES) =>
  buildIndex(cases.map((c) => ({ ...c, title: c.name, text: `${c.facts} ${c.holding}` })))

/** Fill an IRAC template from the top results that are still good law. No language model. */
export function irac(graph, query, results, n = 3) {
  const good = results.filter((r) => !r.overruledBy).slice(0, n)
  if (!good.length) return null
  const bad = results.filter((r) => r.overruledBy)
  const statutes = [...new Set(good.flatMap((r) => r.node.data.statutes))].map((id) => graph.byId[id].data)
  const lead = good[0].node.data
  const against = good.slice(1).filter((r) => r.node.data.outcome !== lead.outcome).map((r) => r.node.data.name)
  const leaning = lead.outcome === 'allowed' ? 'in favour of the claimant' : 'against the claimant'
  const contrary = against.length ? ` ${against.join(' and ')} went the other way on different facts, so the answer turns on which facts match.` : ' The other retrieved cases agree.'
  return {
    issue: `The question asked: "${query.trim()}" The closest retrieved case framed it as: ${lead.facts}`,
    rule: statutes.map((s) => ({ text: `${s.name}: ${s.text}`, cite: s.id })),
    application: good.map((r) => ({ text: `In ${r.node.data.name} (${r.node.data.year}), ${lowerFirst(r.node.data.facts)} The court held: ${r.node.data.holding}`, cite: r.id })),
    caution: bad.map((r) => ({ text: `${r.node.data.name} was overruled by ${graph.byId[r.overruledBy].data.name}; it is not relied on.`, cite: r.id })),
    conclusion: { text: `The closest precedent, ${lead.name}, was ${lead.outcome}, which points ${leaning}.${contrary}`, cite: good[0].id },
  }
}
const lowerFirst = (s) => s.replace(/^\w/, (m) => m.toLowerCase())

/**
 * Small deterministic force layout: pairwise repulsion, spring attraction along edges, pull to centre.
 * Returns { id: {x, y} } inside [pad, w-pad] x [pad, h-pad].
 */
export function forceLayout(nodes, edges, { w = 640, h = 460, iterations = 300, pad = 28 } = {}) {
  const P = nodes.map((n, i) => {
    const a = (2 * Math.PI * i) / nodes.length
    return { id: n.id, x: w / 2 + Math.cos(a) * w * 0.35, y: h / 2 + Math.sin(a) * h * 0.35, vx: 0, vy: 0 }
  })
  const at = Object.fromEntries(P.map((p, i) => [p.id, i]))
  const L = 95
  for (let it = 0; it < iterations; it++) {
    const cool = 1 - it / iterations
    for (let i = 0; i < P.length; i++) {
      for (let j = i + 1; j < P.length; j++) {
        let dx = P[i].x - P[j].x, dy = P[i].y - P[j].y
        const d2 = Math.max(dx * dx + dy * dy, 25)
        const f = 7000 / d2
        const d = Math.sqrt(d2)
        dx /= d; dy /= d
        P[i].vx += dx * f; P[i].vy += dy * f; P[j].vx -= dx * f; P[j].vy -= dy * f
      }
    }
    for (const e of edges) {
      const a = P[at[e.from]], b = P[at[e.to]]
      if (!a || !b) continue
      const dx = b.x - a.x, dy = b.y - a.y
      const d = Math.max(Math.hypot(dx, dy), 1)
      const f = (d - L) * 0.04
      a.vx += (dx / d) * f; a.vy += (dy / d) * f; b.vx -= (dx / d) * f; b.vy -= (dy / d) * f
    }
    for (const p of P) {
      p.vx += (w / 2 - p.x) * 0.004; p.vy += (h / 2 - p.y) * 0.005
      const step = Math.min(Math.hypot(p.vx, p.vy), 12 * cool + 0.5)
      const m = Math.hypot(p.vx, p.vy) || 1
      p.x = Math.min(w - pad, Math.max(pad, p.x + (p.vx / m) * step))
      p.y = Math.min(h - pad, Math.max(pad, p.y + (p.vy / m) * step))
      p.vx *= 0.5; p.vy *= 0.5
    }
  }
  return Object.fromEntries(P.map((p) => [p.id, { x: p.x, y: p.y }]))
}

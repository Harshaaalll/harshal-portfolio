// Pure layout helpers for the System design diagrams (no React, unit-testable).

export const textWidth = (s, px = 6.4) => Math.ceil(String(s).length * px)

export function wrap(text, max = 24, maxLines = 2) {
  const words = String(text).split(/\s+/)
  const lines = []
  let cur = ''
  for (const w of words) {
    if (!cur) cur = w
    else if ((cur + ' ' + w).length <= max) cur += ' ' + w
    else {
      lines.push(cur)
      cur = w
    }
  }
  if (cur) lines.push(cur)
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines)
    kept[maxLines - 1] = kept[maxLines - 1].slice(0, max - 1) + '…'
    return kept
  }
  return lines
}

const clip = (s, max) => (s && s.length > max ? s.slice(0, max - 1) + '…' : s)

/** Rows: longest path over forward edges (cycles broken by DFS), then nodes keep array order within a lane. */
export function assignRows(nodes, edges) {
  const ids = nodes.map((n) => n.id)
  const out = Object.fromEntries(ids.map((id) => [id, []]))
  edges.forEach((e) => out[e.from] && out[e.to] && out[e.from].push(e.to))

  const state = {}
  const forward = []
  const visit = (id) => {
    state[id] = 1
    for (const t of out[id]) {
      if (state[t] === 1) continue // back edge: ignore for ranking
      forward.push([id, t])
      if (!state[t]) visit(t)
    }
    state[id] = 2
  }
  ids.forEach((id) => !state[id] && visit(id))

  const row = Object.fromEntries(ids.map((id) => [id, 0]))
  const byLane = {}
  nodes.forEach((n) => (byLane[n.lane] ||= []).push(n.id))

  for (let iter = 0; iter < 60; iter++) {
    let changed = false
    for (const [a, b] of forward) {
      if (row[b] < row[a] + 1) {
        row[b] = row[a] + 1
        changed = true
      }
    }
    for (const list of Object.values(byLane)) {
      for (let i = 1; i < list.length; i++) {
        if (row[list[i]] < row[list[i - 1]] + 1) {
          row[list[i]] = row[list[i - 1]] + 1
          changed = true
        }
      }
    }
    if (!changed) break
  }
  return row
}

export function layoutSwimlanes({ lanes = [], nodes = [], edges = [] }) {
  const laneW = 214
  const nodeW = 180
  const nodeH = 66
  const rowH = 112
  const top = 52
  const laneIndex = Object.fromEntries(lanes.map((l, i) => [l, i]))
  const laneX = (i) => i * laneW
  const rows = assignRows(nodes, edges)
  const maxRow = Math.max(0, ...Object.values(rows))

  const placed = nodes.map((n) => {
    const li = laneIndex[n.lane] ?? 0
    return {
      ...n,
      row: rows[n.id],
      x: laneX(li) + (laneW - nodeW) / 2,
      y: top + rows[n.id] * rowH,
      titleLines: wrap(n.title, 24, 2),
      sub: clip(n.sub, 30),
      li,
    }
  })
  const pos = Object.fromEntries(placed.map((n) => [n.id, n]))

  const routed = edges
    .filter((e) => pos[e.from] && pos[e.to])
    .map((e) => {
      const a = pos[e.from]
      const b = pos[e.to]
      const ax = a.x + nodeW / 2
      const bx = b.x + nodeW / 2
      let path, lx, ly
      if (b.row > a.row) {
        if (a.li === b.li) {
          path = `M${ax} ${a.y + nodeH} V${b.y}`
          lx = ax
          ly = (a.y + nodeH + b.y) / 2
        } else {
          const ym = b.y - 22
          path = `M${ax} ${a.y + nodeH} V${ym} H${bx} V${b.y}`
          lx = (ax + bx) / 2
          ly = ym
        }
      } else if (b.row === a.row && a.id !== b.id) {
        if (Math.abs(a.li - b.li) === 1) {
          const right = b.li > a.li
          const x1 = right ? a.x + nodeW : a.x
          const x2 = right ? b.x : b.x + nodeW
          const y = a.y + nodeH / 2
          path = `M${x1} ${y} H${x2}`
          lx = (x1 + x2) / 2
          ly = y - 14
        } else {
          const ym = a.y - 22
          path = `M${ax} ${a.y} V${ym} H${bx} V${b.y}`
          lx = (ax + bx) / 2
          ly = ym
        }
      } else {
        // Back edge (or self loop): route around the right-hand side.
        const xr = Math.max(a.x, b.x) + nodeW + 12
        const ya = a.y + nodeH / 2
        const yb = b.y + nodeH / 2 + (a.id === b.id ? 14 : 0)
        path = `M${a.x + nodeW} ${ya} H${xr} V${yb} H${b.x + nodeW}`
        lx = xr
        ly = (ya + yb) / 2
      }
      const label = e.label ? clip(e.label, 28) : ''
      return { ...e, path, lx, ly, label, lw: textWidth(label) + 14 }
    })

  return {
    lanes,
    laneW,
    nodeW,
    nodeH,
    laneX,
    nodes: placed,
    edges: routed,
    width: Math.max(1, lanes.length) * laneW,
    height: top + (maxRow + 1) * rowH,
  }
}

/** Participants in order of first mention; one row per message. */
export function layoutSequence(sequence = []) {
  const parts = []
  sequence.forEach((m) => {
    if (!parts.includes(m.from)) parts.push(m.from)
    if (!parts.includes(m.to)) parts.push(m.to)
  })
  const colW = 170
  const top = 64
  const stepH = 50
  const px = (i) => colW / 2 + i * colW
  const messages = sequence.map((m, i) => {
    const x1 = px(parts.indexOf(m.from))
    const x2 = px(parts.indexOf(m.to))
    return { ...m, n: i + 1, x1, x2, y: top + 24 + i * stepH, self: m.from === m.to, label: clip(m.label || '', 34) }
  })
  return {
    parts,
    px,
    colW,
    messages,
    width: Math.max(1, parts.length) * colW,
    height: top + 24 + sequence.length * stepH + 16,
  }
}

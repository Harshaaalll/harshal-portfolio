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

/**
 * Rows: longest path. A lane always keeps its nodes in array order; each edge then points down too, unless that
 * would contradict what is already placed (a loop back up), in which case it does not affect the rows.
 */
export function assignRows(nodes, edges) {
  const next = Object.fromEntries(nodes.map((n) => [n.id, new Set()]))
  const last = {}
  for (const n of nodes) {
    if (last[n.lane]) next[last[n.lane]].add(n.id)
    last[n.lane] = n.id
  }
  const reaches = (from, to) => from === to || [...next[from]].some((id) => reaches(id, to))
  for (const e of edges) if (next[e.from] && next[e.to] && !reaches(e.to, e.from)) next[e.from].add(e.to)

  const row = Object.fromEntries(nodes.map((n) => [n.id, 0]))
  const push = (id) => {
    for (const to of next[id]) {
      if (row[to] > row[id]) continue
      row[to] = row[id] + 1
      push(to)
    }
  }
  nodes.forEach((n) => push(n.id))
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
      // A two-line title leaves room for one line under it, a one-line title for two.
      subLines: n.sub ? wrap(n.sub, 30, wrap(n.title, 24, 2).length > 1 ? 1 : 2) : [],
      li,
    }
  })
  const pos = Object.fromEntries(placed.map((n) => [n.id, n]))

  const known = edges.filter((e) => pos[e.from] && pos[e.to])
  // Lines that cross lanes run in the gap above their target row. When two unrelated ones would lie on top of
  // each other, the labelled one keeps the lower track, next to its target, and the other takes the upper one.
  const crossing = known.filter((e) => pos[e.to].row > pos[e.from].row && pos[e.from].li !== pos[e.to].li)
  const span = (e) => [pos[e.from].li, pos[e.to].li].sort((x, y) => x - y)
  const clash = (e) =>
    crossing.find((o) => {
      if (o === e || pos[o.to].row !== pos[e.to].row || o.from === e.from || (o.to === e.to && !o.label && !e.label)) return false
      const [a1, a2] = span(e)
      const [b1, b2] = span(o)
      return a1 < b2 && b1 < a2
    })
  const track = (e) => {
    const other = clash(e)
    if (!other) return 22
    const lower = Boolean(e.label) === Boolean(other.label) ? crossing.indexOf(e) < crossing.indexOf(other) : Boolean(e.label)
    return lower ? 14 : 32
  }

  // A line that would run down behind a box in its own lane steps out to the lane's edge and goes round it.
  const gutter = (e, to) => {
    const [a, b] = [pos[e.from], pos[e.to]]
    if (!placed.some((n) => n.li === a.li && n.row > a.row && n.row < b.row)) return ''
    return `V${a.y + nodeH + 10} H${laneX(a.li) + (b.li > a.li ? laneW - 7 : 7)} V${to} `
  }

  // A line leaving a box in the gap where another line arrives starts a little to the side, towards its target,
  // so the two never read as one line.
  const exitShift = (e) => {
    const [a, b] = [pos[e.from], pos[e.to]]
    const sideways = known.filter((o) => crossing.includes(o) || (pos[o.to].row > pos[o.from].row && gutter(o, 0)))
    const meets = sideways.some((o) => o.to !== e.from && pos[o.to].li === a.li && pos[o.to].row === b.row && b.row === a.row + 1)
    return crossing.includes(e) && meets ? Math.sign(b.li - a.li) * 60 : 0
  }

  const routed = known
    .map((e) => {
      const a = pos[e.from]
      const b = pos[e.to]
      const ax = a.x + nodeW / 2
      const bx = b.x + nodeW / 2
      let path, lx, ly
      let slide = null // for labels that may move along their line: its two ends
      if (b.row > a.row) {
        if (a.li === b.li) {
          const around = gutter(e, b.y - 22)
          path = `M${ax} ${a.y + nodeH} ${around}${around && `H${bx} `}V${b.y}`
          lx = ax
          ly = b.y - (rowH - nodeH) / 2 // the gap above the target, also when the line skips a row
        } else {
          const ym = b.y - track(e)
          const sx = ax + exitShift(e)
          path = `M${sx} ${a.y + nodeH} ${gutter(e, ym) || `V${ym} `}H${bx} V${b.y}`
          lx = (sx + bx) / 2
          ly = ym
          slide = [sx, bx]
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
        // The label sits on the open stretch beside the target, or else in a gap between rows: never on a box.
        const stretch = xr - (b.x + nodeW)
        if (stretch > laneW) {
          lx = b.x + nodeW + stretch / 2
          ly = yb
        } else {
          lx = xr
          ly = a.id === b.id ? (ya + yb) / 2 : top + Math.floor((a.row + b.row - 1) / 2) * rowH + nodeH + (rowH - nodeH) / 2
        }
      }
      const label = e.label ? clip(e.label, 28) : ''
      const lw = textWidth(label) + 14
      lx = Math.min(Math.max(lx, lw / 2 + 4), Math.max(1, lanes.length) * laneW - lw / 2 - 4)
      return { ...e, path, lx, ly, label, lw, slide }
    })

  // Two labels in the same gap: slide the one on a crossing line along it until they are apart.
  const labels = routed.filter((e) => e.label)
  const touches = (e) => labels.some((o) => o !== e && Math.abs(o.ly - e.ly) < 18 && Math.abs(o.lx - e.lx) < (o.lw + e.lw) / 2)
  for (const e of labels) {
    if (!e.slide || !touches(e)) continue
    const mid = e.lx
    const spot = [0.25, 0.75].find((t) => {
      e.lx = e.slide[0] + (e.slide[1] - e.slide[0]) * t
      return !touches(e)
    })
    if (spot === undefined) e.lx = mid
  }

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

import { useEffect, useState } from 'react'
import { forceLayout } from './graph.js'

export const W = 640
export const H = 460

/** Snapshots of the layout at increasing iteration counts, played back so the graph visibly settles. */
export function layoutFrames(graph) {
  const frames = []
  for (let it = 0; it <= 240; it += 12) frames.push(forceLayout(graph.nodes, graph.edges, { w: W, h: H, iterations: it }))
  return frames
}

export default function GraphView({ graph, frames, reduced, roles, activeEdges, selected, onSelect }) {
  const [f, setF] = useState(reduced ? frames.length - 1 : 0)
  useEffect(() => {
    if (reduced) { setF(frames.length - 1); return undefined }
    let i = 0
    const id = setInterval(() => { i += 1; setF(Math.min(i, frames.length - 1)); if (i >= frames.length - 1) clearInterval(id) }, 45)
    return () => clearInterval(id)
  }, [frames, reduced])
  const pos = frames[f]
  const hot = new Set(activeEdges.map((e) => `${e.from}>${e.to}`))

  return (
    <svg className="kg-svg" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Knowledge graph of fictional cases and statutes">
      <defs>
        <marker id="kg-arrow" viewBox="0 0 10 10" refX="16" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="var(--muted)" />
        </marker>
      </defs>
      <g aria-hidden="true">
        {graph.edges.map((e, i) => {
          const a = pos[e.from], b = pos[e.to]
          const on = hot.has(`${e.from}>${e.to}`)
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={`kg-edge t-${e.type} ${on ? 'is-on' : ''}`} markerEnd={e.type === 'applies' ? undefined : 'url(#kg-arrow)'} />
        })}
      </g>
      {graph.nodes.map((n) => {
        const p = pos[n.id]
        const role = roles[n.id] || 'idle'
        const isSel = selected === n.id
        const label = `${n.kind === 'case' ? 'Case' : 'Statute'} ${n.id}: ${n.label}${role !== 'idle' ? `, ${role}` : ''}`
        return (
          <g key={n.id} className={`kg-node k-${n.kind} r-${role} ${isSel ? 'is-sel' : ''}`} transform={`translate(${p.x} ${p.y})`}
            tabIndex={0} role="button" aria-label={label} aria-pressed={isSel}
            onClick={() => onSelect(n.id)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(n.id))}>
            <title>{n.label}</title>
            {n.kind === 'case' ? <circle r="13" /> : <rect x="-12" y="-12" width="24" height="24" rx="5" />}
            <text dy="4" textAnchor="middle">{n.id}</text>
            {(role !== 'idle' || isSel) && n.kind === 'case' && (
              <text className="kg-label" dy="28" textAnchor="middle">{n.label.split(' v. ')[0]}</text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

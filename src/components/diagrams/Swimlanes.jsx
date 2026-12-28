import { useId } from 'react'
import { layoutSwimlanes } from './layout.js'

/** Lanes as columns, nodes stacked by flow order, orthogonal edges with labels. */
export default function Swimlanes({ data, title, desc = 'The same content is listed as text under the diagram.' }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const L = layoutSwimlanes(data)
  const marker = `arrow-${uid}`

  return (
    <div className="diagram-scroll">
      <svg
        className="diagram swimlanes"
        viewBox={`0 0 ${L.width} ${L.height}`}
        width={L.width}
        height={L.height}
        // Shrinks to fit its card, down to the smallest size that still reads; below that the card scrolls.
        style={{ minWidth: Math.round(L.width * 0.85) }}
        role="img"
        aria-labelledby={`${uid}-title ${uid}-desc`}
      >
        <title id={`${uid}-title`}>{title || 'Swimlane diagram'}</title>
        <desc id={`${uid}-desc`}>{desc}</desc>
        <defs>
          <marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" className="d-arrowhead" />
          </marker>
        </defs>

        {L.lanes.map((lane, i) => (
          <g key={lane}>
            <rect x={L.laneX(i) + 4} y={4} width={L.laneW - 8} height={L.height - 8} rx="12" className={i % 2 ? 'd-lane d-lane-alt' : 'd-lane'} />
            <text x={L.laneX(i) + L.laneW / 2} y={30} textAnchor="middle" className="d-lane-title">
              {lane}
            </text>
          </g>
        ))}

        {L.edges.map((e, i) => (
          <g key={i}>
            <path d={e.path} className="d-edge" markerEnd={`url(#${marker})`} fill="none" />
          </g>
        ))}

        {L.nodes.map((n) => (
          <g key={n.id} transform={`translate(${n.x} ${n.y})`}>
            <rect width={L.nodeW} height={L.nodeH} rx="10" className="d-node" />
            <text x={L.nodeW / 2} y={n.subLines.length ? 24 : 33} textAnchor="middle" className="d-node-title">
              {n.titleLines.map((t, k) => (
                <tspan key={k} x={L.nodeW / 2} dy={k ? 14 : 0}>{t}</tspan>
              ))}
            </text>
            {n.subLines.length > 0 && (
              <text x={L.nodeW / 2} y={n.titleLines.length > 1 ? 52 : 41} textAnchor="middle" className="d-node-sub">
                {n.subLines.map((t, k) => (
                  <tspan key={k} x={L.nodeW / 2} dy={k ? 13 : 0}>{t}</tspan>
                ))}
              </text>
            )}
          </g>
        ))}

        {L.edges.map((e, i) =>
          e.label ? (
            <g key={`l${i}`} transform={`translate(${e.lx} ${e.ly})`}>
              <rect x={-e.lw / 2} y={-9} width={e.lw} height={18} rx="9" className="d-edge-label-bg" />
              <text textAnchor="middle" y={4} className="d-edge-label">{e.label}</text>
            </g>
          ) : null,
        )}
      </svg>
    </div>
  )
}

import { useId } from 'react'
import { layoutSequence, wrap } from './layout.js'

/** Lifeline diagram: participants across the top, numbered messages down the page. */
export default function SequenceDiagram({ data, title, desc = 'The same messages are listed as text under the diagram.' }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const L = layoutSequence(data)
  const marker = `seq-arrow-${uid}`
  const boxW = L.colW - 24

  return (
    <div className="diagram-scroll">
      <svg
        className="diagram sequence"
        viewBox={`0 0 ${L.width} ${L.height}`}
        width={L.width}
        height={L.height}
        role="img"
        aria-labelledby={`${uid}-title ${uid}-desc`}
      >
        <title id={`${uid}-title`}>{title || 'Sequence diagram'}</title>
        <desc id={`${uid}-desc`}>{desc}</desc>
        <defs>
          <marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" className="d-arrowhead" />
          </marker>
        </defs>

        {L.parts.map((p, i) => {
          const lines = wrap(p, 18, 2)
          return (
            <g key={p}>
              <line x1={L.px(i)} x2={L.px(i)} y1={52} y2={L.height - 8} className="d-lifeline" />
              <rect x={L.px(i) - boxW / 2} y={8} width={boxW} height={44} rx="10" className="d-node" />
              <text x={L.px(i)} y={lines.length > 1 ? 26 : 34} textAnchor="middle" className="d-node-title">
                {lines.map((t, k) => (
                  <tspan key={k} x={L.px(i)} dy={k ? 14 : 0}>{t}</tspan>
                ))}
              </text>
            </g>
          )
        })}

        {L.messages.map((m) =>
          m.self ? (
            <g key={m.n}>
              <path d={`M${m.x1} ${m.y - 8} h34 v18 h-34`} className="d-edge" fill="none" markerEnd={`url(#${marker})`} />
              <text x={m.x1 + 40} y={m.y + 4} className="d-msg-label">
                {m.n}. {m.label}
              </text>
            </g>
          ) : (
            <g key={m.n}>
              <line x1={m.x1} x2={m.x2} y1={m.y} y2={m.y} className="d-edge" markerEnd={`url(#${marker})`} />
              <text x={(m.x1 + m.x2) / 2} y={m.y - 7} textAnchor="middle" className="d-msg-label">
                {m.n}. {m.label}
              </text>
            </g>
          ),
        )}
      </svg>
    </div>
  )
}

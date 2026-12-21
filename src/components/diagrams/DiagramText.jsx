/**
 * "Show as text" for the SVG diagrams: the same data as lists, so screen readers and
 * small screens get every node, edge and message without reading a drawing.
 */
export function SwimlanesText({ data }) {
  if (!data?.lanes) return null
  const titleOf = Object.fromEntries(data.nodes.map((n) => [n.id, n.title]))
  return (
    <details className="diagram-text">
      <summary>Show as text</summary>
      <ul>
        {data.lanes.map((lane) => (
          <li key={lane}>
            <strong>{lane}:</strong>{' '}
            {data.nodes
              .filter((n) => n.lane === lane)
              .map((n) => (n.sub ? `${n.title} (${n.sub})` : n.title))
              .join('; ')}
          </li>
        ))}
      </ul>
      {data.edges?.length > 0 && (
        <>
          <p className="diagram-text-sub">Connections</p>
          <ul>
            {data.edges.map((e, i) => (
              <li key={i}>
                {titleOf[e.from]} → {titleOf[e.to]}
                {e.label ? `: ${e.label}` : ''}
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  )
}

export function SequenceText({ data = [] }) {
  if (!data.length) return null
  return (
    <details className="diagram-text">
      <summary>Show as text</summary>
      <ol>
        {data.map((m, i) => (
          <li key={i}>
            {m.from} → {m.to}: {m.label}
          </li>
        ))}
      </ol>
    </details>
  )
}

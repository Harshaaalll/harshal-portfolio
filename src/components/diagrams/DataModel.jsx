/** Data model as entity cards. Fields may be strings ("id: uuid") or { name, type }. */
export default function DataModel({ data = [] }) {
  return (
    <div className="entity-grid">
      {data.map((d) => (
        <section key={d.entity} className="entity-card" aria-label={`Entity ${d.entity}`}>
          <h4 className="entity-name mono">{d.entity}</h4>
          <ul className="entity-fields">
            {d.fields.map((f, i) => {
              const [name, type] =
                typeof f === 'string' ? (f.includes(':') ? f.split(/:(.*)/s).map((s) => s.trim()) : [f, '']) : [f.name, f.type]
              return (
                <li key={i}>
                  <span className="mono">{name}</span>
                  {type && <span className="entity-type mono">{type}</span>}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

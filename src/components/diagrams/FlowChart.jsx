import { useId } from 'react'

/**
 * Workflow diagram ported from the old portfolio (docs/SYSTEM_DESIGN_SPEC.md §4).
 * Plain HTML, not SVG: stages run top to bottom, steps inside a stage run left to right
 * (or wrap as a grid when `parallel`). Under ~720px of width every stage turns into a
 * vertical column. Arrows are decorative CSS; the order is carried by the ordered lists,
 * and any arrow that is not "next step" is written out in `links`.
 */
export default function FlowChart({ flow }) {
  const uid = useId()
  if (!flow?.stages?.length) return null
  const titleOf = Object.fromEntries(flow.stages.flatMap((s) => s.steps.map((st) => [st.id, st.title])))
  const hasCore = flow.stages.some((s) => s.steps.some((st) => st.core))

  return (
    <figure className="flow" aria-labelledby={`${uid}-t`} aria-describedby={flow.caption ? `${uid}-c` : undefined}>
      <figcaption className="flow-head">
        <p id={`${uid}-t`} className="flow-title">{flow.title}</p>
        {flow.caption && <p id={`${uid}-c`} className="flow-caption">{flow.caption}</p>}
        {hasCore && (
          <p className="flow-legend">
            <span className="flow-legend-swatch" aria-hidden="true" />
            Highlighted boxes are the core path.
          </p>
        )}
      </figcaption>

      <ol className="flow-stages">
        {flow.stages.map((stage, si) => (
          <li key={si} className={`flow-stage${stage.parallel ? ' is-parallel' : ''}`}>
            {(stage.label || stage.parallel) && (
              <p className="flow-stage-label">
                {stage.label}
                {stage.parallel && <span className="flow-parallel">{stage.label ? ' · ' : ''}steps run in parallel</span>}
              </p>
            )}
            <ol className={stage.parallel ? 'flow-steps flow-par' : 'flow-steps flow-seq'} style={{ '--n': stage.steps.length }}>
              {stage.steps.map((st) => (
                <li key={st.id} id={`${uid}-${st.id}`} className={`flow-step${st.core ? ' is-core' : ''}`}>
                  <p className="flow-step-title">{st.title}</p>
                  {st.lines?.map((l, k) => (
                    <p key={k} className="flow-line">{l}</p>
                  ))}
                  {st.note && <p className="flow-note">{st.note}</p>}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>

      {flow.links?.length > 0 && (
        <ul className="flow-links" aria-label="Other connections">
          {flow.links.map((l, i) => (
            <li key={i}>
              <span aria-hidden="true">↪ </span>
              <strong>{titleOf[l.from] ?? l.from}</strong> to <strong>{titleOf[l.to] ?? l.to}</strong>
              {l.label ? `: ${l.label}` : ''}
            </li>
          ))}
        </ul>
      )}
      {flow.footnote && <p className="flow-footnote">{flow.footnote}</p>}
    </figure>
  )
}

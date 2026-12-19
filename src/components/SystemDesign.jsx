import { useId, useRef, useState } from 'react'
import Swimlanes from './diagrams/Swimlanes.jsx'
import SequenceDiagram from './diagrams/SequenceDiagram.jsx'
import DataModel from './diagrams/DataModel.jsx'

const TABS = [
  { id: 'swimlanes', label: 'Swimlanes' },
  { id: 'sequence', label: 'Sequence' },
  { id: 'data', label: 'Data model' },
]

/** System design view (SPEC §6) driven entirely by a demo's `design` object. */
export default function SystemDesign({ design }) {
  const [tab, setTab] = useState('swimlanes')
  const uid = useId()
  const tabRefs = useRef([])

  const onKey = (e, i) => {
    let next = null
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length
    if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = TABS.length - 1
    if (next !== null) {
      e.preventDefault()
      setTab(TABS[next].id)
      tabRefs.current[next]?.focus()
    }
  }

  return (
    <div className="system-design">
      <header className="sd-head">
        <span className="eyebrow">System design</span>
        <h2 className="sd-headline">{design.headline}</h2>
        {design.intro && <p className="sd-intro">{design.intro}</p>}
      </header>

      <div className="tabs sd-tabs" role="tablist" aria-label="Diagram views">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => (tabRefs.current[i] = el)}
            type="button"
            role="tab"
            id={`${uid}-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`${uid}-panel`}
            tabIndex={tab === t.id ? 0 : -1}
            className="tab"
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${tab}`} className="sd-panel card" tabIndex={0}>
        {tab === 'swimlanes' && <Swimlanes data={design.swimlanes} title={`${design.headline}: swimlane diagram`} />}
        {tab === 'sequence' && <SequenceDiagram data={design.sequence} title={`${design.headline}: sequence diagram`} />}
        {tab === 'data' && <DataModel data={design.dataModel} />}
      </div>

      {design.decisions?.length > 0 && (
        <section className="sd-section" aria-labelledby={`${uid}-dec`}>
          <h2 id={`${uid}-dec`}>Design decisions</h2>
          <div className="decision-grid">
            {design.decisions.map((d) => (
              <article key={d.title} className="decision-card card">
                <h3>{d.title}</h3>
                <p>{d.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {design.demoDiffers && (
        <section className="sd-section sd-differs" aria-labelledby={`${uid}-diff`}>
          <h2 id={`${uid}-diff`}>How this demo differs</h2>
          <p>{design.demoDiffers}</p>
        </section>
      )}
    </div>
  )
}

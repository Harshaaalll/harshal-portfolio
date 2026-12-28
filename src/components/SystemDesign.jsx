import { useId, useRef, useState } from 'react'
import Swimlanes from './diagrams/Swimlanes.jsx'
import SequenceDiagram from './diagrams/SequenceDiagram.jsx'
import DataModel from './diagrams/DataModel.jsx'
import FlowChart from './diagrams/FlowChart.jsx'
import { SwimlanesText, SequenceText } from './diagrams/DiagramText.jsx'
import RichText from './RichText.jsx'
import { useActiveSection } from '../lib/useActiveSection.js'

const TABS = [
  { id: 'swimlanes', label: 'Swimlanes', has: (d) => d.swimlanes?.nodes?.length > 0 },
  { id: 'sequence', label: 'Sequence', has: (d) => d.sequence?.length > 0 },
  { id: 'data', label: 'Data model', has: (d) => d.dataModel?.length > 0 },
]

const TLDR = [
  ['problem', 'The problem'],
  ['approach', 'The approach'],
  ['impact', 'The impact'],
]

/**
 * System design page body (docs/SYSTEM_DESIGN_SPEC.md). Every block is optional, so a design
 * object in the older shape (headline, intro, swimlanes, sequence, dataModel, decisions,
 * demoDiffers) still renders. Order: At a glance → How it works → Architecture →
 * Decisions and results → How this demo differs.
 */
export default function SystemDesign({ design, project }) {
  const uid = useId()
  const tabs = TABS.filter((t) => t.has(design))
  const [tab, setTab] = useState(tabs[0]?.id)
  const tabRefs = useRef([])

  const kpis = (project?.kpis?.length ? project.kpis : project?.metrics) ?? []
  const tldr = design.tldr && TLDR.filter(([k]) => design.tldr[k])
  const myPart = design.myPart ?? []
  const steps = design.workflow ?? []
  const info = design.info ?? []
  const insights = design.insights ?? []
  const hasDecisions = design.decisions?.length > 0 || info.length > 0 || insights.length > 0

  const parts = [
    (kpis.length > 0 || tldr?.length > 0 || myPart.length > 0) && ['glance', 'At a glance'],
    (design.flow || steps.length > 0) && ['how', 'How it works'],
    tabs.length > 0 && ['arch', 'Architecture'],
    hasDecisions && ['decide', 'Decisions and results'],
    design.demoDiffers && ['diff', 'How this demo differs'],
  ].filter(Boolean)

  // Readable, stable anchors for the in-page links (one System design view per page).
  const sid = (k) => `sd-${k}`
  const hasToc = parts.length > 2
  const [active, setActive] = useActiveSection(hasToc ? parts.map(([k]) => sid(k)) : [])

  const onKey = (e, i) => {
    let next = null
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length
    if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = tabs.length - 1
    if (next !== null) {
      e.preventDefault()
      setTab(tabs[next].id)
      tabRefs.current[next]?.focus()
    }
  }

  return (
    <div
      className={hasToc ? 'system-design sd-has-rail' : 'system-design'}
      style={hasToc ? { '--sd-rows': parts.length + 1 } : undefined}
    >
      <header className="sd-head">
        <h2 className="sd-headline">{design.headline}</h2>
        {design.intro && <p className="sd-intro">{design.intro}</p>}
      </header>

      {/* Wide screens: a sticky left column whose active link follows the scroll. Narrow: a link row. */}
      {hasToc && (
        <nav className="sd-toc" aria-label="On this page">
          {parts.map(([k, label]) => (
            <a
              key={k}
              href={`#${sid(k)}`}
              aria-current={active === sid(k) ? 'true' : undefined}
              onClick={() => setActive(sid(k))}
            >
              <span className="sd-toc-line" aria-hidden="true" />
              <span className="sd-toc-label">{label}</span>
            </a>
          ))}
        </nav>
      )}

      {(kpis.length > 0 || tldr?.length > 0 || myPart.length > 0) && (
        <section className="sd-section" aria-labelledby={sid('glance')}>
          <h2 id={sid('glance')} className="sd-h2">At a glance</h2>
          {kpis.length > 0 && (
            <dl className="kpi-grid">
              {kpis.map((m) => (
                <div key={`${m.value} ${m.label}`} className="kpi" data-source={m.id}>
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {tldr?.length > 0 && (
            <div className="tldr-grid">
              {tldr.map(([k, label]) => (
                <section key={k} className={`tldr-card card tldr-${k}`} aria-label={label}>
                  <h3>{label}</h3>
                  <p>
                    <RichText text={design.tldr[k]} />
                  </p>
                </section>
              ))}
            </div>
          )}
          {myPart.length > 0 && (
            <section className="my-part" aria-label="My part">
              <h3>My part</h3>
              <ul>
                {myPart.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </section>
          )}
        </section>
      )}

      {(design.flow || steps.length > 0) && (
        <section className="sd-section" aria-labelledby={sid('how')}>
          <h2 id={sid('how')} className="sd-h2">How it works</h2>
          {design.flow && (
            <div className="card sd-flow">
              <FlowChart flow={design.flow} />
            </div>
          )}
          {steps.length > 0 && (
            <>
              <h3 className="sd-h3">Step by step</h3>
              <ol className="wf-steps">
                {steps.map((s, i) => (
                  <li key={s.title} className="wf-step card">
                    <span className="wf-num" aria-hidden="true">{i + 1}</span>
                    <h4>{s.title}</h4>
                    <p>
                      <RichText text={s.body} />
                    </p>
                    {s.tech?.length > 0 && (
                      <p className="wf-tech">
                        <span className="sr-only">Built with: </span>
                        {s.tech.map((t) => (
                          <span key={t} className="wf-chip mono">{t}</span>
                        ))}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      )}

      {tabs.length > 0 && (
        <section className="sd-section" aria-labelledby={sid('arch')}>
          <h2 id={sid('arch')} className="sd-h2">Architecture</h2>
          <p className="sd-note muted">Three views of the same system: who owns each part, the order of calls, and the stored data.</p>
          <div className="tabs sd-tabs" role="tablist" aria-label="Architecture views">
            {tabs.map((t, i) => (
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
            {tab !== 'data' && <p className="scroll-hint muted">Wide diagram: scroll sideways, or open “Show as text”.</p>}
            {tab === 'swimlanes' && (
              <>
                <Swimlanes data={design.swimlanes} title={`${design.headline}: swimlane diagram`} />
                <SwimlanesText data={design.swimlanes} />
              </>
            )}
            {tab === 'sequence' && (
              <>
                <SequenceDiagram data={design.sequence} title={`${design.headline}: sequence diagram`} />
                <SequenceText data={design.sequence} />
              </>
            )}
            {tab === 'data' && <DataModel data={design.dataModel} />}
          </div>
        </section>
      )}

      {hasDecisions && (
        <section className="sd-section" aria-labelledby={sid('decide')}>
          <h2 id={sid('decide')} className="sd-h2">Decisions and results</h2>
          {design.decisions?.length > 0 && (
            <div className="decision-grid">
              {design.decisions.map((d) => (
                <article key={d.title} className="decision-card card">
                  <h3>{d.title}</h3>
                  <p>
                    <RichText text={d.body} />
                  </p>
                </article>
              ))}
            </div>
          )}
          {info.length > 0 && (
            <div className="info-grid">
              {info.map((b) => (
                <section key={b.title} className="info-block card" aria-label={b.title}>
                  <h3>{b.title}</h3>
                  <ul>
                    {b.items.map((it, i) => (
                      <li key={i}>
                        {it.lead && <strong>{it.lead}: </strong>}
                        <RichText text={it.text} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
          {insights.map((ins, i) => (
            <aside key={i} className="insight" aria-label={ins.label || 'Key insight'}>
              <p className="insight-label">{ins.label || 'Key insight'}</p>
              <p>
                <RichText text={ins.text} />
              </p>
            </aside>
          ))}
        </section>
      )}

      {design.demoDiffers && (
        <section className="sd-section sd-differs" aria-labelledby={sid('diff')}>
          <h2 id={sid('diff')} className="sd-h2">How this demo differs</h2>
          <p>{design.demoDiffers}</p>
        </section>
      )}
    </div>
  )
}

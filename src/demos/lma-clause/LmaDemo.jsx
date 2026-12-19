import { useMemo, useState } from 'react'
import { SampleButton, WhatHappened, Prepared } from '../../components/demo-kit.jsx'
import { SAMPLE_TEXT, SAMPLE_TITLE, GOLD } from './agreement.js'
import { detect, applyThreshold, evaluate, toCsv, TYPE_LABEL, TYPES } from './detector.js'
import { TradeoffChart } from './TradeoffChart.jsx'
import './d25.css'
import './lma.css'

const STEPS = ['Load agreement', 'Detect', 'Tune threshold', 'Export']
const TYPE_COLOR = {
  sanctions: '#c2546f', indemnity: '#c9862b', 'governing-law': '#2f6fbf', jurisdiction: '#6d5bd0',
  default: '#0e8a76', assignment: '#5b7f2a', representations: '#2f8fa0',
}

export default function LmaDemo() {
  const [text, setText] = useState('')
  const [preds, setPreds] = useState(null)
  const [threshold, setThreshold] = useState(0.5)
  const [exported, setExported] = useState(false)
  const [editing, setEditing] = useState(false)

  const isSample = text === SAMPLE_TEXT
  const shown = useMemo(() => (preds ? applyThreshold(preds, threshold) : null), [preds, threshold])
  const metrics = shown && isSample ? evaluate(shown, GOLD) : null
  const step = exported ? 3 : preds ? 2 : text ? 1 : 0

  const load = () => { setText(SAMPLE_TEXT); setPreds(null); setExported(false); setEditing(false) }
  const run = (t = text) => { setPreds(detect(t)); setExported(false); setEditing(false) }
  const sample = () => { setText(SAMPLE_TEXT); setThreshold(0.5); run(SAMPLE_TEXT) }

  const exportCsv = () => {
    const blob = new Blob([toCsv(shown)], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'clause-review-list.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    setExported(true)
  }

  const flagged = shown ? shown.filter((p) => p.flagged) : []
  const filtered = shown ? shown.filter((p) => p.type !== 'none' && !p.flagged) : []

  return (
    <div className="d25 lma">
      <p className="lma-banner">
        <Prepared>Rule-based stand-in for the fine-tuned DistilBERT; re-created on fictional text.</Prepared>
      </p>
      <div className="d25-toolbar">
        <SampleButton onClick={sample}>Try it: detect clauses in the sample agreement</SampleButton>
        <ol className="d25-steps" aria-label="Progress">
          {STEPS.map((s, i) => <li key={s} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>{i + 1}. {s}</li>)}
        </ol>
      </div>

      <div className="d25-grid d25-wide-left">
        <section className="d25-panel" aria-label="Agreement">
          <div className="lma-head">
            <h3 className="d25-h">Agreement</h3>
            <div className="d25-toolbar">
              <button type="button" className="btn btn-sm" onClick={load}>Load sample</button>
              <button type="button" className="btn btn-sm" aria-pressed={editing} onClick={() => setEditing((e) => !e)}>{editing ? 'Done editing' : 'Paste or edit'}</button>
              <button type="button" className="btn btn-primary btn-sm" disabled={!text.trim()} onClick={() => run()}>Detect clauses</button>
            </div>
          </div>
          {isSample && <p className="d25-note">{SAMPLE_TITLE}. Every party and term is invented.</p>}
          {(editing || (!preds && text)) && (
            <label className="d25-field" style={{ marginTop: '.6rem' }}>
              <span>Agreement text (numbered clauses like “12. Governing law” work best)</span>
              <textarea className="d25-textarea lma-text" value={text} onChange={(e) => { setText(e.target.value); setPreds(null) }} />
            </label>
          )}
          {!text && !editing && <div className="d25-empty" style={{ marginTop: '.6rem' }}>Load the sample agreement or paste your own text.</div>}
          {shown && !editing && (
            <ol className="lma-doc" key={preds.length + text.length}>
              {shown.map((p, i) => {
                const state = p.flagged ? 'flagged' : p.type !== 'none' ? 'filtered' : 'plain'
                return (
                  <li key={p.no} className={`lma-clause d25-fade is-${state}`} style={{ '--c': TYPE_COLOR[p.type] || 'var(--border)', animationDelay: `${Math.min(i, 20) * 45}ms` }}>
                    <div className="lma-clause-top">
                      <strong>{p.heading ? `${p.no}. ${p.heading}` : `Paragraph ${p.no}`}</strong>
                      {p.type !== 'none' && (
                        <span className="d25-chip lma-tag">{TYPE_LABEL[p.type]} · {p.confidence.toFixed(2)}{state === 'filtered' && ' · below threshold'}</span>
                      )}
                    </div>
                    <p>{p.body}</p>
                    {p.flagged && p.hits.length > 0 && <p className="lma-hits">Matched: {p.hits.join(', ')}</p>}
                  </li>
                )
              })}
            </ol>
          )}
        </section>

        <section className="d25-panel lma-side" aria-label="Review">
          <h3 className="d25-h">Tune threshold</h3>
          <label className="d25-field">
            <span>Show clauses with confidence ≥ {threshold.toFixed(2)}</span>
            <input className="d25-range" type="range" min="0.3" max="1" step="0.01" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} disabled={!preds} />
          </label>
          {!preds && <p className="d25-note">Run detection to see confidence scores.</p>}
          {metrics && (
            <div className="d25-fade">
              <div className="lma-metrics" aria-live="polite">
                <div><span>Recall on tracked clauses</span><strong>{Math.round(metrics.recall * 100)}%</strong><small>{metrics.tp} of {metrics.relevant}</small></div>
                <div><span>False positives shown</span><strong>{metrics.fp}</strong><small>of {metrics.shown} shown</small></div>
              </div>
              <p className="d25-note">Computed live against reviewer labels for this fictional sample.</p>
              <TradeoffChart preds={preds} gold={GOLD} threshold={threshold} />
            </div>
          )}
          {preds && !isSample && <p className="d25-note">Your own text has no reviewer labels, so recall is not measured. The review list still updates.</p>}

          {shown && (
            <>
              <h3 className="d25-h" style={{ marginTop: '1rem' }}>Review list ({flagged.length})</h3>
              <ul className="lma-list">
                {flagged.map((p) => (
                  <li key={p.no} style={{ '--c': TYPE_COLOR[p.type] }}>
                    <span className="lma-swatch" aria-hidden="true" />
                    <span>{p.heading || `Paragraph ${p.no}`}</span>
                    <span className="muted">{TYPE_LABEL[p.type]} · {p.confidence.toFixed(2)}</span>
                  </li>
                ))}
                {!flagged.length && <li className="muted">Nothing above the threshold.</li>}
              </ul>
              {filtered.length > 0 && <p className="d25-note">{filtered.length} candidate clause(s) held back below the threshold.</p>}
              <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: '.6rem' }} onClick={exportCsv} disabled={!flagged.length}>Export review list (CSV)</button>
              {exported && <p className="d25-note" role="status">Downloaded clause-review-list.csv.</p>}
            </>
          )}
          <div className="lma-legend" aria-label="Clause types">
            {TYPES.map((t) => <span key={t.id} style={{ '--c': TYPE_COLOR[t.id] }}><i aria-hidden="true" />{t.label}</span>)}
          </div>
        </section>
      </div>

      <WhatHappened items={[
        { title: 'Load agreement.', body: 'A short fictional facility agreement, written for this demo, or any text you paste.' },
        { title: 'Detect.', body: 'The text is split at numbered headings. Each clause is scored against weighted keyword and phrase patterns per clause type, and a softmax against a fixed “irrelevant” score turns that evidence into a confidence. This rule set stands in for the fine-tuned classifier.' },
        { title: 'Tune threshold.', body: 'Only predictions at or above the threshold reach the review list. Raising it removes the decoy in the confidentiality clause but starts dropping real clauses worded less directly. Recall and false positives are recomputed against the sample’s reviewer labels on every move.' },
        { title: 'Export.', body: 'The review list downloads as CSV with clause number, type, confidence, matched terms and an excerpt, built in your browser.' },
      ]} />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { SampleButton, WhatHappened } from '../../components/demo-kit.jsx'
import { useReducedMotion } from '../../lib/motion.js'
import { PRODUCTS } from './catalog.js'
import { search } from './search.js'
import { QUESTIONS } from './questions.js'
import Builder, { EMPTY, toQuery, fromQuery } from './Builder.jsx'
import Results from './Results.jsx'
import Compare from './Compare.jsx'
import Replay from './Replay.jsx'
import './nv.css'

export default function Demo() {
  const reduced = useReducedMotion()
  const [qid, setQid] = useState(null)
  const [b, setB] = useState(EMPTY)
  const [mode, setMode] = useState('customer')
  const [tab, setTab] = useState('results')
  const [picked, setPicked] = useState(['Jetson AGX Orin 64GB', 'Jetson AGX Orin Industrial', ''])
  const query = useMemo(() => toQuery(b), [b])
  const r = useMemo(() => search({ ...query, mode, limit: 20 }), [query, mode])
  const q = QUESTIONS.find((x) => x.id === qid)
  const touched = query.requirements.length > 0 || query.productType || query.sortBy

  function pick(x) { setQid(x.id); setB(fromQuery(x.query)); setTab('results') }

  return (
    <div className="nv">
      <p className="nv-note-top">
        Data: the {PRODUCTS.length} products, sourced values and QA flags from the committed catalog in Harshal's public repo
        (values come from public product datasheets). Filters, ranking and both modes run live in your browser;
        agent answers are replays.
      </p>
      <div className="nv-bar">
        <div className="nv-samples" role="group" aria-label="Questions">
          {QUESTIONS.map((x) => <SampleButton key={x.id} onClick={() => pick(x)} aria-pressed={qid === x.id}>{x.label}</SampleButton>)}
        </div>
        <div className="nv-mode" role="group" aria-label="Catalog mode">
          {['customer', 'sales'].map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{m === 'customer' ? 'Customer' : 'Sales'}</button>
          ))}
        </div>
      </div>
      {q && <p className="nv-question"><strong>Question:</strong> {q.text}</p>}

      <div className="nv-grid">
        <section className="nv-panel" aria-labelledby="nv-b-h">
          <h2 className="nv-h" id="nv-b-h">Requirements</h2>
          <Builder b={b} set={(x) => { setB(x); setQid(null) }} />
          <p className="nv-meta">{PRODUCTS.length} products in the catalog. Every requirement is tested on the spec-table value; a blank never passes or fails.</p>
        </section>

        <section className="nv-panel" aria-labelledby="nv-r-h">
          <div className="nv-row">
            <h2 className="nv-h" id="nv-r-h">{mode === 'customer' ? 'Customer mode' : 'Sales mode'}</h2>
            <div className="nv-tabs" role="group" aria-label="View">
              {[['results', 'Sourced results'], ['compare', 'Compare'], ['agent', 'Agent answer']].map(([k, l]) => (
                <button key={k} type="button" className="tab" aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>
              ))}
            </div>
          </div>
          <div className="nv-view" key={`${tab}-${mode}`} aria-live="polite">
            {tab === 'results' && (touched ? <Results r={r} reduced={reduced} /> : (
              <div className="nv-empty-big">
                <strong>Pick a question or set a requirement</strong>
                <span>Then switch between Customer and Sales: the same query changes what you see.</span>
              </div>
            ))}
            {tab === 'compare' && <Compare picked={picked} setPicked={setPicked} mode={mode} />}
            {tab === 'agent' && <Replay key={qid || 'none'} ids={q?.transcripts || []} mode={mode} />}
          </div>
        </section>
      </div>

      <WhatHappened items={[
        { title: 'Pick a question.', body: 'A question fills the requirement builder. Each requirement becomes a field, an operator and a value, exactly as the original catalog tools take them.' },
        { title: 'Set requirements.', body: 'Code from catalog_api.py, ported to JavaScript, tests each product on its spec-table value. A missing value makes a partial match, never a pass or a fail. Power is tested in base mode, with the Super-mode value shown beside it.' },
        { title: 'See sourced matches.', body: 'Results come in three groups: match, partial and excluded. Every value carries a chip with its page and how it was read (table, summary or derived); hover for the file and rule. Ranking by AI performance only happens when the stated bases (precision, sparsity) do not conflict.' },
        { title: 'Switch mode.', body: 'Customer mode never shows an end-of-life product, only a count of those it hid. Sales mode lists them, labelled EOL. The Agent answer tab shows the recorded Claude Desktop answer for the same question, unchanged.' },
      ]} />
    </div>
  )
}

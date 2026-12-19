import { useMemo, useState } from 'react'
import { SampleButton, WhatHappened } from '../../components/demo-kit.jsx'
import { generate, LOCALITIES } from './data.js'
import { scorecards, delayRisk, filterProjects, byLocality, FACTORS, DEFAULT_WEIGHTS } from './analytics.js'
import { PriceBars, ProgressScatter, RiskBreakdown, bandColor } from './Charts.jsx'
import './d25.css'
import './hyd.css'

const STEPS = ['Filter', 'Compare builders', 'Score delay risk', 'Inspect project']
const TIER_TONE = { A: 'ok', B: 'warn', C: 'bad' }
const BAND_TONE = { Low: 'ok', Medium: 'warn', High: 'bad' }

export default function HydDemo() {
  const data = useMemo(() => generate(), [])
  const maxAll = Math.max(...data.projects.map((p) => p.price))
  const [localities, setLocalities] = useState([])
  const [builder, setBuilder] = useState('')
  const [maxPrice, setMaxPrice] = useState(maxAll)
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS)
  const [selected, setSelected] = useState(null)
  const [step, setStep] = useState(-1)
  const touch = (s) => setStep((x) => Math.max(x, s))

  const bmap = useMemo(() => Object.fromEntries(data.builders.map((b) => [b.name, b])), [data])
  const cards = useMemo(() => scorecards(data.builders, data.projects), [data])
  const shown = filterProjects(data.projects, { localities, builder, maxPrice })
  const scored = shown.map((p) => ({ p, risk: delayRisk(p, bmap[p.builder], weights) })).sort((a, b) => b.risk.score - a.risk.score)
  const sel = scored.find((s) => s.p.id === selected) || null

  const toggleLoc = (l) => { setLocalities((x) => (x.includes(l) ? x.filter((v) => v !== l) : [...x, l])); touch(0) }
  const sample = () => {
    setLocalities(['Kokapet', 'Gachibowli', 'Kondapur']); setBuilder(''); setMaxPrice(maxAll); setWeights(DEFAULT_WEIGHTS)
    const top = filterProjects(data.projects, { localities: ['Kokapet', 'Gachibowli', 'Kondapur'], builder: '', maxPrice: maxAll })
      .map((p) => ({ p, s: delayRisk(p, bmap[p.builder]).score })).sort((a, b) => b.s - a.s)[0]
    setSelected(top?.p.id ?? null); setStep(3)
  }

  return (
    <div className="d25 hyd">
      <p className="hyd-banner">Fictional dashboard: builders, projects and every figure are generated in your browser. Locality names are real; the data is not RERA data.</p>
      <div className="d25-toolbar">
        <SampleButton onClick={sample}>Try it: riskiest project in the western corridor</SampleButton>
        <ol className="d25-steps" aria-label="Progress">
          {STEPS.map((s, i) => <li key={s} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>{i + 1}. {s}</li>)}
        </ol>
      </div>

      <section className="d25-panel" aria-label="Filters">
        <h3 className="d25-h">1 · Filter</h3>
        <div className="hyd-locs" role="group" aria-label="Localities">
          {LOCALITIES.map((l) => <button key={l} type="button" className="hyd-loc" aria-pressed={localities.includes(l)} onClick={() => toggleLoc(l)}>{l}</button>)}
        </div>
        <div className="hyd-filter-row">
          <label className="d25-field"><span>Builder</span>
            <select className="d25-select" value={builder} onChange={(e) => { setBuilder(e.target.value); touch(0) }}>
              <option value="">All builders</option>
              {data.builders.map((b) => <option key={b.name}>{b.name}</option>)}
            </select>
          </label>
          <label className="d25-field"><span>Max price per sq ft: ₹{maxPrice.toLocaleString('en-IN')}</span>
            <input className="d25-range" type="range" min="4000" max={maxAll} step="50" value={maxPrice} onChange={(e) => { setMaxPrice(Number(e.target.value)); touch(0) }} />
          </label>
          <p className="d25-note">{shown.length} of {data.projects.length} projects match.</p>
        </div>
      </section>

      <div className="d25-grid">
        <section className="d25-panel" aria-label="Builder scorecards">
          <h3 className="d25-h">2 · Compare builders</h3>
          <div className="d25-scroll">
            <table className="d25-table hyd-cards">
              <thead><tr><th>Builder</th><th className="num">On time</th><th className="num">Complaints /100 units</th><th className="num">Score</th></tr></thead>
              <tbody>
                {cards.map((c) => (
                  <tr key={c.name} className={builder === c.name ? 'is-sel' : ''} onClick={() => { setBuilder(builder === c.name ? '' : c.name); touch(1) }}>
                    <td><button type="button" className="hyd-link">{c.name}</button><small> · {c.active} active</small></td>
                    <td className="num">{c.onTime}/{c.past}</td>
                    <td className="num">{c.complaintRate.toFixed(1)}</td>
                    <td className="num"><span className="d25-chip" data-tone={TIER_TONE[c.tier]}>{c.tier} · {c.score}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="d25-note">Score = NTILE quartiles of on-time rate (half), complaints (lower is better) and track record, as in a dbt mart. Click a builder to filter.</p>
          <h3 className="d25-h" style={{ marginTop: '1rem' }}>Average price per sq ft</h3>
          <PriceBars rows={byLocality(shown)} />
        </section>

        <section className="d25-panel" aria-label="Delay risk">
          <h3 className="d25-h">3 · Score delay risk</h3>
          <div className="hyd-weights">
            {FACTORS.map((f) => (
              <label key={f.id} className="d25-field"><span>{f.label}: {weights[f.id]}</span>
                <input className="d25-range" type="range" min="0" max="50" value={weights[f.id]} onChange={(e) => { setWeights((w) => ({ ...w, [f.id]: Number(e.target.value) })); touch(2) }} />
              </label>
            ))}
          </div>
          <ProgressScatter items={scored} selected={selected} onSelect={(id) => { setSelected(id); touch(3) }} />
          <p className="d25-note">Dots below the diagonal have used more time than they have built. Colour = risk band from your weights.</p>
          <ol className="hyd-top">
            {scored.slice(0, 5).map(({ p, risk }) => (
              <li key={p.id}><button type="button" className="hyd-link" onClick={() => { setSelected(p.id); touch(3) }}>{p.name}</button>
                <span className="d25-chip" data-tone={BAND_TONE[risk.band]}>{risk.score}</span></li>
            ))}
          </ol>
        </section>
      </div>

      {sel && (
        <section className="d25-panel d25-fade" key={sel.p.id} aria-label="Project detail">
          <h3 className="d25-h">4 · Inspect project</h3>
          <div className="hyd-detail">
            <div>
              <p className="hyd-pname">{sel.p.name} <small>{sel.p.id}</small></p>
              <p className="d25-note">{sel.p.builder} · {sel.p.locality} · ₹{sel.p.price.toLocaleString('en-IN')}/sq ft</p>
              <dl className="hyd-kv">
                <div><dt>Progress</dt><dd>{sel.p.progress}%</dd></div>
                <div><dt>Time used</dt><dd>{sel.p.elapsed} of {sel.p.promised} months</dd></div>
                <div><dt>Sold</dt><dd>{sel.p.sold} of {sel.p.units} units</dd></div>
                <div><dt>Complaints</dt><dd>{sel.p.complaints}</dd></div>
                <div><dt>Approvals</dt><dd>{sel.p.approvalsPending ? 'Pending' : 'In place'}</dd></div>
              </dl>
            </div>
            <div>
              <p className="hyd-score" style={{ color: bandColor(sel.risk.band) }}>{sel.risk.score}<small> / 100 · {sel.risk.band} risk</small></p>
              <RiskBreakdown risk={sel.risk} />
              <p className="d25-note">Each bar is factor (scaled 0 to 1) × its weight share; they add up to the score.</p>
            </div>
          </div>
        </section>
      )}

      <WhatHappened items={[
        { title: 'Filter.', body: 'A seeded generator creates fictional builders (with past delivery records) and projects under construction. Filters run on that list in your browser.' },
        { title: 'Compare builders.', body: 'Each builder is ranked into quartiles (SQL-style NTILE) on on-time delivery, complaints per hundred units and number of past projects; a weighted composite gives a score and tier.' },
        { title: 'Score delay risk.', body: 'Delay risk is a transparent formula, not a trained model: five factors scaled to 0 to 1 (schedule gap, builder late history, complaints, unsold share, pending approvals) are combined with the weights you set.' },
        { title: 'Inspect project.', body: 'The breakdown shows exactly how much each factor adds to a project’s score, the kind of answer SHAP gave for the original model.' },
      ]} />
    </div>
  )
}

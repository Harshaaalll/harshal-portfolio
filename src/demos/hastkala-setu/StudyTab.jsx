import { useState } from 'react'
import { FEATURES, PRESETS, runStudy } from './study.js'

export function StudyTab({ onStep }) {
  const [preset, setPreset] = useState('attitudes')
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)

  const train = (p = preset) => {
    setBusy(true)
    setTimeout(() => { setRes({ ...runStudy(PRESETS[p].weights), preset: p }); setBusy(false); onStep(3) }, 30)
  }
  const pick = (p) => { setPreset(p); setRes(null); onStep(2) }
  const maxImp = res ? Math.max(0.01, ...res.importance) : 1
  const order = res ? FEATURES.map((f, i) => ({ ...f, imp: res.importance[i], w: res.model.w[i] })).sort((a, b) => b.imp - a.imp) : []

  return (
    <div className="d25-grid">
      <section className="d25-panel" aria-label="Study setup">
        <h3 className="d25-h">3 · Explore the study</h3>
        <p className="hks-warn">Synthetic illustrative dataset, not the study’s survey data. Respondents are generated in your browser, and the generator’s built-in weights decide which factors matter.</p>
        <p className="d25-note">Outcome: does a respondent prefer a collaborating conflict style? Inputs: four attitude scales and three demographic factors.</p>
        <div className="d25-seg" role="group" aria-label="Generator">
          {Object.entries(PRESETS).map(([k, p]) => <button key={k} type="button" aria-pressed={preset === k} onClick={() => pick(k)}>{p.label}</button>)}
        </div>
        <p className="d25-note">“Attitudes drive style” mirrors the study’s qualitative finding that psychological factors outweighed demographics. Switch to the other generator to check the model follows the data, not the story.</p>
        <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: '.6rem' }} onClick={() => train()} disabled={busy}>{busy ? 'Training…' : 'Generate data and train'}</button>
        {res && (
          <div className="hks-stats d25-fade">
            <div><span>Respondents</span><strong>{res.n}</strong></div>
            <div><span>Test AUC (live)</span><strong>{res.testAuc.toFixed(3)}</strong></div>
            <div><span>Final log-loss</span><strong>{res.model.loss[res.model.loss.length - 1].toFixed(3)}</strong></div>
          </div>
        )}
        {res && <p className="d25-note">Logistic regression, batch gradient descent on standardised inputs; AUC on {res.nTest} held-out synthetic respondents. These are not the original project’s results.</p>}
      </section>

      <section className="d25-panel" aria-label="Drivers" aria-live="polite">
        <h3 className="d25-h">4 · Read drivers</h3>
        {!res ? <div className="d25-empty">{busy ? <span className="d25-pulse">Training…</span> : 'Train the model to see which factors drive the outcome.'}</div> : (
          <ul className="hks-bars" key={res.preset}>
            {order.map((f, i) => (
              <li key={f.id} className="d25-fade" style={{ animationDelay: `${i * 70}ms` }}>
                <span className="hks-bar-label">{f.label} <small className={`hks-kind ${f.kind}`}>{f.kind === 'psych' ? 'attitude' : 'demographic'}</small></span>
                <span className="d25-bar"><span style={{ width: `${(f.imp / maxImp) * 100}%`, background: f.kind === 'psych' ? 'var(--accent)' : '#c9862b' }} /></span>
                <span className="hks-bar-val">{f.imp.toFixed(3)} <small>{f.w >= 0 ? '↑' : '↓'}</small></span>
              </li>
            ))}
          </ul>
        )}
        {res && <p className="d25-note">Bar = permutation importance: how much test AUC drops when that column is shuffled. Arrow = direction of the model’s coefficient. The original used XGBoost with SHAP; this is a lighter stand-in.</p>}
      </section>
    </div>
  )
}

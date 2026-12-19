import { useEffect, useMemo, useRef, useState } from 'react'
import { SampleButton, WhatHappened } from '../../components/demo-kit.jsx'
import { generate, AIRLINES, SLOTS, CLASSES } from './data.js'
import { prepare, makeGbm, predictGbm, explainGbm, fitRidge, predictRidge, metrics, encode } from './model.js'
import { FlightForm, Contributions, LossCurve, inr } from './parts.jsx'
import './d25.css'
import './afm.css'

const ROUNDS = 300
const STEPS = ['Choose a flight', 'Predict', 'Explain', 'Compare']
const PRESETS = {
  lastMinute: { label: 'Last-minute business trip', f: { airline: 4, stops: 1, days: 2, slot: 1, duration: 5, cls: 1 } },
  planned: { label: 'Planned economy getaway', f: { airline: 0, stops: 0, days: 40, slot: 2, duration: 2, cls: 0 } },
}
const describe = (f) => `${AIRLINES[f.airline]}, ${['non-stop', '1 stop', '2 stops'][f.stops]}, ${f.days} d ahead, ${SLOTS[f.slot].label.toLowerCase()}, ${f.duration} h, ${CLASSES[f.cls].toLowerCase()}`

export default function AirfareDemo() {
  const [flight, setFlight] = useState(PRESETS.planned.f)
  const [progress, setProgress] = useState(0)
  const [loss, setLoss] = useState([])
  const [ready, setReady] = useState(false)
  const [pinned, setPinned] = useState(null)
  const [touched, setTouched] = useState(false)
  const data = useMemo(() => prepare(generate(3000, 7)), [])
  const trainer = useRef(null)
  const ridge = useRef(null)
  const [scores, setScores] = useState(null)
  const alive = useRef(true)

  function train() {
    if (trainer.current) return
    trainer.current = makeGbm(data.Xtr, data.ytr)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const tick = () => {
      if (!alive.current) return
      trainer.current.step(reduce ? ROUNDS : 10)
      const m = trainer.current.model
      setLoss([...m.loss]); setProgress(m.stumps.length / ROUNDS)
      if (m.stumps.length < ROUNDS) requestAnimationFrame(tick)
      else {
        ridge.current = fitRidge(data.Xtr, data.ytr)
        const yt = data.yte.map(Math.exp)
        setScores({
          gbm: metrics(yt, data.Xte.map((x) => Math.exp(predictGbm(m, x)))),
          ridge: metrics(yt, data.Xte.map((x) => Math.exp(predictRidge(ridge.current, x)))),
        })
        setReady(true)
      }
    }
    requestAnimationFrame(tick)
  }
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const x = encode(data.enc, flight)
  const exp = ready ? explainGbm(trainer.current.model, x) : null
  const price = ready ? Math.exp(predictGbm(trainer.current.model, x)) : null
  const ridgePrice = ready ? Math.exp(predictRidge(ridge.current, x)) : null
  const pinnedPrice = ready && pinned ? Math.exp(predictGbm(trainer.current.model, encode(data.enc, pinned))) : null
  const step = pinned ? 3 : ready ? 2 : progress > 0 ? 1 : touched ? 0 : -1

  const choose = (f) => { setFlight(f); setTouched(true) }
  const sample = () => { choose(PRESETS.lastMinute.f); train() }

  return (
    <div className="d25 afm">
      <p className="afm-banner">Synthetic data shaped like the original; this is not the original model. Every fare here comes from a made-up formula plus noise.</p>
      <div className="d25-toolbar">
        <SampleButton onClick={sample}>Try it: price a last-minute business trip</SampleButton>
        <ol className="d25-steps" aria-label="Progress">
          {STEPS.map((s, i) => <li key={s} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>{i + 1}. {s}</li>)}
        </ol>
      </div>

      <div className="d25-grid">
        <section className="d25-panel" aria-label="Flight">
          <h3 className="d25-h">1 · Choose a flight</h3>
          <div className="d25-toolbar" style={{ marginBottom: '.8rem' }}>
            {Object.entries(PRESETS).map(([k, p]) => <button key={k} type="button" className="btn btn-sm" onClick={() => choose(p.f)}>{p.label}</button>)}
          </div>
          <FlightForm flight={flight} set={choose} />
          <div className="afm-train">
            <button type="button" className="btn btn-primary btn-sm" onClick={train} disabled={progress > 0}>
              {ready ? 'Model trained' : progress > 0 ? 'Training…' : 'Train model and predict'}
            </button>
            {progress > 0 && (
              <div className="afm-train-stats">
                <div className="d25-bar" aria-hidden="true"><span style={{ width: `${progress * 100}%` }} /></div>
                <p className="d25-note">{trainer.current?.model.stumps.length ?? 0} of {ROUNDS} stumps · training RMSE (log fare) {loss.length ? loss[loss.length - 1].toFixed(3) : '—'}</p>
                <LossCurve loss={loss} total={ROUNDS} />
              </div>
            )}
            <p className="d25-note">Trains gradient-boosted decision stumps in your browser on {data.ytr.length.toLocaleString('en-IN')} synthetic flights.</p>
          </div>
        </section>

        <section className="d25-panel" aria-label="Prediction" aria-live="polite">
          {!ready ? (
            <div className="d25-empty">{progress > 0 ? <span className="d25-pulse">Training…</span> : 'Pick a flight, then train the model to see a predicted fare and what drives it.'}</div>
          ) : (
            <div className="d25-fade">
              <h3 className="d25-h">2 · Predict</h3>
              <p className="afm-price">{inr(price)}</p>
              <p className="d25-note">Estimate for: {describe(flight)}. Computed live by the in-browser model.</p>
              <h3 className="d25-h" style={{ marginTop: '1rem' }}>3 · Explain</h3>
              <Contributions base={exp.base} contrib={exp.contrib} />
              <p className="d25-note">The model is a sum of one-feature stumps on log fare, so these effects multiply the baseline exactly into the estimate (SHAP-style, read straight off the model).</p>

              <h3 className="d25-h" style={{ marginTop: '1rem' }}>4 · Compare</h3>
              <div className="d25-toolbar">
                <button type="button" className="btn btn-sm" onClick={() => setPinned(flight)}>Pin this flight</button>
                {pinned && <button type="button" className="btn btn-sm" onClick={() => setPinned(null)}>Clear pin</button>}
              </div>
              {pinned && (
                <div className="afm-compare d25-fade">
                  <div><span>Pinned</span><strong>{inr(pinnedPrice)}</strong><small>{describe(pinned)}</small></div>
                  <div><span>Current</span><strong>{inr(price)}</strong><small>{price >= pinnedPrice ? '+' : '−'}{inr(Math.abs(price - pinnedPrice))} vs pinned</small></div>
                </div>
              )}
              {!pinned && <p className="d25-note">Pin a flight, change one input, and see how the fare moves.</p>}
              <div className="d25-scroll" style={{ marginTop: '.8rem' }}>
                <table className="d25-table">
                  <caption className="d25-note" style={{ captionSide: 'bottom', textAlign: 'left' }}>Computed live on held-out synthetic flights, not the original project’s results.</caption>
                  <thead><tr><th>Model</th><th className="num">This flight</th><th className="num">R² (synthetic)</th><th className="num">MAE (synthetic)</th></tr></thead>
                  <tbody>
                    <tr><td>Boosted stumps</td><td className="num">{inr(price)}</td><td className="num">{scores.gbm.r2.toFixed(3)}</td><td className="num">{inr(scores.gbm.mae)}</td></tr>
                    <tr><td>Ridge baseline</td><td className="num">{inr(ridgePrice)}</td><td className="num">{scores.ridge.r2.toFixed(3)}</td><td className="num">{inr(scores.ridge.mae)}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>

      <WhatHappened items={[
        { title: 'Choose a flight.', body: 'Six inputs: a fictional airline, stops, days before departure, departure time, duration and class.' },
        { title: 'Predict.', body: 'A seeded generator makes synthetic flights whose fares follow a made-up formula plus noise. In your browser, airlines are encoded by their average fare rank (target-guided ordinal) and departure hour by sine and cosine, then gradient boosting adds one-feature decision stumps on log fare, each fixing part of the remaining error.' },
        { title: 'Explain.', body: 'Because each stump uses one feature, the prediction splits exactly into a baseline plus one effect per feature. Shown as percentages, they multiply the baseline into the estimate.' },
        { title: 'Compare.', body: 'Pin a flight to compare fares, and see the boosted model beside a ridge regression baseline, both scored live on synthetic flights the models never saw.' },
      ]} />
    </div>
  )
}

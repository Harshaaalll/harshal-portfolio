import { useEffect, useMemo, useRef, useState } from 'react'
import { SampleButton, WhatHappened } from '../../components/demo-kit.jsx'
import { NEWS, SAMPLE_CUSTOM } from './news.js'
import { extractPlaces, segments } from './gazetteer.js'
import { classifySeverity, tally, LEVELS, ruleText } from './severity.js'
import MapSvg from './MapSvg.jsx'
import './kit.css'
import './road.css'

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const STAGES = ['Load news', 'Extract places', 'Classify severity', 'Map']

export default function RoadDemo() {
  const [stage, setStage] = useState(0) // 0 = nothing; 1..4 = stages done
  const [custom, setCustom] = useState([])
  const [draft, setDraft] = useState('')
  const [newsOn, setNewsOn] = useState(false)
  const [sel, setSel] = useState(null)
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const rows = useMemo(
    () => [...(newsOn ? NEWS : []), ...custom].map((n) => {
      const found = extractPlaces(n.text)
      return { ...n, found, segs: segments(n.text, found), sev: classifySeverity(n.text) }
    }),
    [newsOn, custom],
  )
  const t = tally(rows.map((r) => r.sev))
  const pins = rows.flatMap((r) => r.found.filter((f, i, a) => a.findIndex((g) => g.place === f.place) === i).map((f) => ({ key: `${r.id}-${f.place.name}`, id: r.id, place: f.place, level: r.sev.level, label: r.text.slice(0, 60) })))
  const unmapped = rows.filter((r) => !r.found.length).length

  function runAll() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setSel(null)
    setNewsOn(true)
    if (reduced()) return setStage(4)
    setStage(1)
    ;[2, 3, 4].forEach((s, i) => timers.current.push(setTimeout(() => setStage(s), 700 * (i + 1))))
  }

  function addCustom(e) {
    e?.preventDefault()
    const text = draft.trim()
    if (!text) return
    const id = `c${Date.now()}`
    setCustom((c) => [...c, { id, source: 'Your snippet', text }])
    setStage((s) => Math.max(s, 4))
    setSel(id)
    setDraft('')
  }

  return (
    <div className="dk rs">
      <p className="dk-note">Fictional news snippets written for this demo; the localities are real Hyderabad areas, the incidents are invented. Extraction and severity are computed live with a gazetteer and keyword rules.</p>
      <div className="dk-top">
        <span className="dk-top-label">Try it</span>
        <SampleButton onClick={runAll}>Load sample news and run</SampleButton>
        <SampleButton onClick={() => setDraft(SAMPLE_CUSTOM)}>Write a sample snippet</SampleButton>
      </div>

      <ol className="rs-stages" aria-label="Pipeline progress">
        {STAGES.map((s, i) => (
          <li key={s} className={stage > i ? 'is-done' : stage === i ? 'is-next' : ''}>
            <button type="button" disabled={stage !== i} onClick={() => { if (i === 0) setNewsOn(true); setStage(i + 1) }}>
              <span className="rs-stage-n" aria-hidden="true">{stage > i ? '✓' : i + 1}</span> {s}
            </button>
          </li>
        ))}
      </ol>

      <div className="dk-grid dk-even">
        <section className="dk-panel" aria-labelledby="rs-news-h">
          <div className="dk-head"><h3 id="rs-news-h">News snippets</h3><span className="dk-small dk-muted">{rows.length} loaded</span></div>
          <form className="rs-add" onSubmit={addCustom}>
            <label className="dk-sr" htmlFor="rs-draft">Your own snippet</label>
            <textarea id="rs-draft" className="dk-input" rows={2} placeholder="Paste or write an accident report that mentions a Hyderabad locality…" value={draft} onChange={(e) => setDraft(e.target.value)} />
            <button type="submit" className="dk-btn" disabled={!draft.trim()}>Analyse</button>
          </form>
          {rows.length === 0 ? (
            <div className="dk-empty">No news yet. Load the sample news or analyse your own snippet.</div>
          ) : (
            <ul className="rs-list">
              {rows.map((r) => (
                <li key={r.id} className="dk-in">
                  <button type="button" className={`rs-item${sel === r.id ? ' is-on' : ''}`} aria-pressed={sel === r.id} onClick={() => setSel(r.id)}>
                    <span className="rs-src dk-mono">{r.source}</span>
                    <span className="rs-text">
                      {r.segs.map((s, i) => (s.place && stage >= 2 ? <mark key={i} className="rs-place" title={`Gazetteer: ${s.place.name}`}>{s.text}</mark> : <span key={i}>{s.text}</span>))}
                    </span>
                    {stage >= 3 && (
                      <span className="rs-sev dk-in">
                        <span className={`rs-badge rs-${r.sev.level.toLowerCase()}`}>{r.sev.level}</span>
                        <span className="dk-small dk-muted">{r.sev.evidence.length ? `matched: ${r.sev.evidence.join(', ')}` : r.sev.rule}{r.sev.negated.length ? ` · ignored (negated): ${r.sev.negated.join(', ')}` : ''}</span>
                      </span>
                    )}
                    {stage >= 2 && !r.found.length && <span className="dk-small dk-muted">No gazetteer place found: not mapped.</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div>
          <section className="dk-panel" aria-labelledby="rs-map-h">
            <div className="dk-head"><h3 id="rs-map-h">Map</h3>{stage >= 4 && <span className="dk-small dk-muted">{pins.length} pins · {unmapped} unmapped</span>}</div>
            <MapSvg pins={pins} selected={sel} onSelect={setSel} showPins={stage >= 4} />
            <ul className="rs-legend dk-small" aria-label="Severity colours">
              {LEVELS.map((l) => <li key={l}><span className={`rs-swatch rs-${l.toLowerCase()}`} aria-hidden="true" />{l}</li>)}
            </ul>
          </section>
          <section className="dk-panel" aria-labelledby="rs-tab-h">
            <div className="dk-head"><h3 id="rs-tab-h">Severity table</h3><span className="dk-small dk-muted">computed live</span></div>
            {stage < 3 ? <div className="dk-empty">Classify severity to fill the table.</div> : (
              <table className="dk-table rs-table">
                <thead><tr><th scope="col">Level</th><th scope="col">Rule</th><th scope="col">Snippets</th></tr></thead>
                <tbody>
                  {[...LEVELS, ...(t.Unknown ? ['Unknown'] : [])].map((l) => (
                    <tr key={l}>
                      <td><span className={`rs-badge rs-${l.toLowerCase()}`}>{l}</span></td>
                      <td className="dk-small">{l === 'Unknown' ? 'No severity keyword' : ruleText(l)}</td>
                      <td><div className="rs-count"><strong>{t[l]}</strong><div className="dk-bar"><span className={`rs-fill rs-${l.toLowerCase()}`} style={{ width: `${rows.length ? (t[l] / rows.length) * 100 : 0}%` }} /></div></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>
      </div>

      <WhatHappened
        items={[
          { title: 'Load news.', body: 'Short accident reports arrive as plain text. The original project scraped Hyderabad news outlets after Twitter, Nitter and YouTube proved unworkable.' },
          { title: 'Extract places.', body: 'A gazetteer of Hyderabad localities (with aliases such as "Hitech City") is matched against each snippet, longest names first and whole words only. The original used spaCy NER plus geocoding.' },
          { title: 'Classify severity.', body: 'Keyword rules check Fatal, then Severe, then Moderate, then Minor. Words after "no" or "not" nearby, as in "no one was hurt", are ignored.' },
          { title: 'Map.', body: 'Each place gets a pin on a hand-drawn schematic map, coloured by severity. Click a pin or a snippet to link the two.' },
        ]}
      />
    </div>
  )
}

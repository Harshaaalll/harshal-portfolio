import { useEffect, useMemo, useRef, useState } from 'react'
import { SampleButton, WhatHappened, Prepared } from '../../components/demo-kit.jsx'
import { CLIPS } from './samples.js'
import { runPipeline, wer, STAGES } from './urdu.js'
import './kit.css'
import './urdu.css'

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const pct = (x) => `${(x * 100).toFixed(1)}%`

function Wave({ seed, active }) {
  const bars = useMemo(() => {
    let h = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
    return Array.from({ length: 48 }, (_, i) => {
      h = (h * 1103515245 + 12345) >>> 0
      const env = Math.sin((i / 47) * Math.PI) * 0.7 + 0.3
      return 4 + ((h % 100) / 100) * 22 * env
    })
  }, [seed])
  return (
    <svg className={`ua-wave${active ? ' is-active' : ''}`} viewBox="0 0 192 32" preserveAspectRatio="none" aria-hidden="true">
      {bars.map((b, i) => <rect key={i} x={i * 4 + 1} y={16 - b / 2} width="2.4" height={b} rx="1.2" style={{ animationDelay: `${i * 18}ms` }} />)}
    </svg>
  )
}

export default function UrduDemo() {
  const [clipId, setClipId] = useState(null)
  const [raw, setRaw] = useState('')
  const [enabled, setEnabled] = useState({ unicode: true, chars: true, dict: true })
  const [shown, setShown] = useState(0)
  const timers = useRef([])
  const clip = CLIPS.find((c) => c.id === clipId)

  const result = useMemo(() => (clip ? runPipeline(raw, enabled) : null), [clip, raw, enabled])
  const before = clip ? wer(clip.ref, raw) : null
  const after = clip && result ? wer(clip.ref, result.text) : null

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  function pick(id) {
    const c = CLIPS.find((x) => x.id === id)
    timers.current.forEach(clearTimeout)
    timers.current = []
    setClipId(id)
    setRaw(c.raw)
    if (reduced()) return setShown(5)
    setShown(0)
    for (let i = 1; i <= 5; i++) timers.current.push(setTimeout(() => setShown(i), i * 420))
  }

  const toggle = (id) => setEnabled((e) => ({ ...e, [id]: !e[id] }))

  return (
    <div className="dk ua">
      <p className="dk-note">
        No audio is processed here. Each clip is represented by a <strong>prepared raw ASR output</strong>: fictional Urdu sentences written for this demo, with errors typical of zero-shot Whisper. The post-processing and the WER are computed live.
      </p>
      <div className="dk-top">
        <span className="dk-top-label">Try a clip</span>
        {CLIPS.map((c) => <SampleButton key={c.id} onClick={() => pick(c.id)}>{c.title}</SampleButton>)}
      </div>

      <div className="dk-grid">
        <div>
          <section className="dk-panel" aria-labelledby="ua-clips-h">
            <div className="dk-head"><h3 id="ua-clips-h">Sample clips</h3></div>
            <ul className="ua-clips">
              {CLIPS.map((c) => (
                <li key={c.id}>
                  <button type="button" className={`ua-clip${clipId === c.id ? ' is-on' : ''}`} aria-pressed={clipId === c.id} onClick={() => pick(c.id)}>
                    <Wave seed={c.id} active={clipId === c.id} />
                    <strong>{c.title}</strong>
                    <span className="dk-small dk-muted">{c.gloss}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section className="dk-panel" aria-labelledby="ua-stages-h">
            <div className="dk-head"><h3 id="ua-stages-h">Pipeline stages</h3></div>
            <div className="dk-stack">
              {STAGES.map((s, i) => (
                <label key={s.id} className="ua-switch">
                  <input type="checkbox" checked={enabled[s.id]} onChange={() => toggle(s.id)} />
                  <span className="ua-knob" aria-hidden="true" />
                  <span><strong>{i + 1}. {s.title}</strong>{s.id === 'dict' && <span className="dk-small dk-muted"> · stand-in for the IndicBERT masked-LM step</span>}</span>
                </label>
              ))}
            </div>
            <p className="dk-small dk-muted">Switch a stage off and watch the WER move.</p>
          </section>
        </div>

        <section className="dk-panel" aria-labelledby="ua-run-h" aria-live="polite">
          <div className="dk-head"><h3 id="ua-run-h">Transcript</h3>{clip && <span className="dk-small dk-muted">{clip.gloss}</span>}</div>
          {!clip ? (
            <div className="dk-empty">Pick a clip to load its prepared raw transcript.</div>
          ) : (
            <ol className="ua-steps">
              <li className={`ua-step${shown >= 1 ? ' is-in' : ''}`}>
                <div className="ua-step-h"><span>Raw transcript</span><Prepared>Prepared raw ASR output</Prepared></div>
                <label className="dk-sr" htmlFor="ua-raw">Raw transcript (editable)</label>
                <textarea id="ua-raw" className="dk-input ua-ur" dir="rtl" lang="ur" rows={2} value={raw} onChange={(e) => setRaw(e.target.value)} />
                <span className="dk-small dk-muted">Editable: break or fix it and everything below recomputes.</span>
              </li>
              {result.trace.map((t, i) => (
                <li key={t.id} className={`ua-step${shown >= i + 2 ? ' is-in' : ''}${t.on ? '' : ' is-off'}`}>
                  <div className="ua-step-h"><span>{i + 1}. {t.title}</span><span className="dk-tag">{t.on ? `${t.changes.length} change${t.changes.length === 1 ? '' : 's'}` : 'off'}</span></div>
                  {t.on && t.changes.length > 0 && (
                    <ul className="ua-changes">
                      {t.changes.map((ch, k) => (
                        <li key={k} className="dk-small">
                          {ch.from && <span className="ua-ur ua-pair" dir="rtl" lang="ur"><del>{ch.from}</del> ← <ins>{ch.to}</ins></span>}
                          <span className="dk-muted">{ch.rule}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {t.id === 'dict' && <p className="ua-ur ua-out" dir="rtl" lang="ur">{t.text}</p>}
                </li>
              ))}
              <li className={`ua-step${shown >= 5 ? ' is-in' : ''}`}>
                <div className="ua-step-h"><span>Compare with the reference</span><span className="dk-tag">computed live</span></div>
                <p className="ua-ur ua-diff" dir="rtl" lang="ur">
                  {after.ops.map((o, k) => (
                    <span key={k} className={`ua-tok ua-${o.op}`} title={o.op === 'sub' ? `heard "${o.hyp}", reference "${o.ref}"` : o.op}>
                      {o.op === 'del' ? o.ref : o.hyp}
                      {o.op === 'sub' && <small> ({o.ref})</small>}
                    </span>
                  ))}
                </p>
                <div className="ua-legend dk-small"><span className="ua-tok ua-ok">match</span><span className="ua-tok ua-sub">substituted</span><span className="ua-tok ua-del">missing</span><span className="ua-tok ua-ins">extra</span></div>
                <div className="ua-wer">
                  {[['Raw', before], ['After pipeline', after]].map(([label, w]) => (
                    <div key={label}>
                      <div className="dk-row ua-wer-h"><span>{label}</span><strong className="dk-mono">WER {pct(w.wer)}</strong></div>
                      <div className="dk-bar"><span style={{ width: `${Math.min(100, w.wer * 100)}%` }} /></div>
                      <span className="dk-small dk-muted">{w.sub} sub · {w.del} del · {w.ins} ins over {w.n} reference words</span>
                    </div>
                  ))}
                </div>
              </li>
            </ol>
          )}
        </section>
      </div>

      <WhatHappened
        items={[
          { title: 'Raw transcript.', body: 'In the original project Whisper transcribed the audio zero-shot. Here the raw text is prepared, written to show the kinds of errors it makes.' },
          { title: 'Unicode normalisation.', body: 'Arabic letter forms that look the same as Urdu letters (yeh, kaf) are mapped to the Urdu code points, and diacritics and invisible marks are removed, so equal words compare equal.' },
          { title: 'Character fixes and correction.', body: 'Arabic heh becomes Urdu gol he; then unknown words are replaced by the closest word in a small lexicon, known spelling variants are standardised, and a plural-verb rule fixes ہے after a plural verb. This dictionary step stands in for the IndicBERT masked-LM corrector.' },
          { title: 'Word error rate.', body: after ? `Word-level edit distance against the reference: ${pct(before.wer)} before and ${pct(after.wer)} after, computed live for this clip. Some errors, like a valid but wrong word, need context the dictionary does not have.` : 'Word-level edit distance between the corrected text and the reference, divided by the number of reference words.' },
        ]}
      />
    </div>
  )
}

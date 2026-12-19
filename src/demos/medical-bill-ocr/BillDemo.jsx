import { useEffect, useRef, useState } from 'react'
import { SampleButton, WhatHappened } from '../../components/demo-kit.jsx'
import { BILLS, CLAIMS_ON_FILE, REFERENCE_PRICES } from './bills.js'
import { billToText, parseBill } from './parse.js'
import { dedupKey, riskScore, route, runAllChecks, sha256 } from './checks.js'
import { drawBill, ocrCanvas } from './render.js'
import { CheckCard, Decision, ParsedTable, Progress } from './parts.jsx'
import './d25.css'
import './bill.css'

const STEPS = ['Pick a bill', 'Read it', 'Run checks', 'Decide']

export default function BillDemo() {
  const canvasRef = useRef(null)
  const progressRef = useRef(null)
  const [billId, setBillId] = useState('clean')
  const [upload, setUpload] = useState(null)
  const [phase, setPhase] = useState('idle') // idle | ocr | done | error
  const [progress, setProgress] = useState({ status: '', p: 0 })
  const [source, setSource] = useState('')
  const [rawText, setRawText] = useState('')
  const [parsed, setParsed] = useState(null)
  const [results, setResults] = useState(null)
  const [thresholds, setThresholds] = useState({ review: 0.4, reject: 0.8 })
  const [store, setStore] = useState([])
  const [decisions, setDecisions] = useState([])
  const [error, setError] = useState('')

  const bill = BILLS.find((b) => b.id === billId)
  const step = results ? 3 : parsed ? 2 : phase === 'ocr' ? 1 : 0

  useEffect(() => {
    let alive = true
    Promise.all(CLAIMS_ON_FILE.map(async (c) => ({ ref: c.ref, hash: await sha256(dedupKey(c)) }))).then((s) => alive && setStore(s))
    return () => { alive = false }
  }, [])

  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    if (upload) {
      c.width = upload.width
      c.height = upload.height
      c.getContext('2d').drawImage(upload, 0, 0)
    } else drawBill(c, bill)
  }, [bill, upload])

  progressRef.current = (m) => setProgress({ status: m.status || '', p: typeof m.progress === 'number' ? m.progress : 0 })

  const reset = () => {
    setRawText(''); setParsed(null); setResults(null); setError(''); setPhase('idle'); setSource('')
  }
  const pick = (id) => { setBillId(id); setUpload(null); reset() }

  async function analyse(text, label, from) {
    const p = parseBill(text)
    setRawText(text); setParsed(p); setSource(from)
    const res = await runAllChecks(p, { table: REFERENCE_PRICES, store })
    setResults(res)
    const hash = res.find((r) => r.id === 'duplicate').hash
    setStore((s) => [...s, { ref: `${label} (checked this session)`, hash }])
    setPhase('done')
  }

  async function readWithOcr(id = billId, img = upload) {
    reset()
    setPhase('ocr')
    setProgress({ status: 'loading OCR engine', p: 0 })
    try {
      const c = canvasRef.current
      if (!img) drawBill(c, BILLS.find((b) => b.id === id))
      const text = await ocrCanvas(c, progressRef)
      await analyse(text, img ? 'Your upload' : BILLS.find((b) => b.id === id).label.split(':')[0], 'OCR (tesseract.js, in your browser)')
    } catch (e) {
      setError(`OCR could not run here (${e?.message || 'unknown error'}). You can still use "Skip OCR".`)
      setPhase('error')
    }
  }

  const skipOcr = () => { reset(); analyse(billToText(bill), bill.label.split(':')[0], "Known text of the sample bill (OCR skipped)") }

  const onFile = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const img = new Image()
    img.onload = () => { setUpload(img); reset() }
    img.src = URL.createObjectURL(f)
  }

  const risk = results ? riskScore(results) : null
  const decision = risk == null ? null : route(risk, thresholds)

  const sampleRun = () => { pick('duplicate'); setTimeout(() => readWithOcr('duplicate', null), 0) }

  return (
    <div className="d25 mbo">
      <div className="d25-toolbar">
        <SampleButton onClick={sampleRun} disabled={phase === 'ocr'}>Try it: read and screen Bill C</SampleButton>
        <ol className="d25-steps" aria-label="Progress">
          {STEPS.map((s, i) => <li key={s} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>{i + 1}. {s}</li>)}
        </ol>
      </div>

      <div className="d25-grid">
        <section className="d25-panel" aria-label="Bill">
          <h3 className="d25-h">1 · Pick a bill</h3>
          <div className="d25-seg" role="group" aria-label="Sample bills">
            {BILLS.map((b) => (
              <button key={b.id} type="button" aria-pressed={!upload && b.id === billId} onClick={() => pick(b.id)}>{b.label.split(':')[0]}</button>
            ))}
          </div>
          <p className="d25-note">{upload ? 'Your own image. It stays in this browser tab.' : <><strong>{bill.label.split(': ')[1]}.</strong> {bill.hint} All bills are fictional.</>}</p>
          <div className="mbo-paper">
            <canvas ref={canvasRef} role="img" aria-label={upload ? 'Uploaded bill image' : `Fictional bill from ${bill.hospital}`} />
            {phase === 'ocr' && <div className="mbo-scan" aria-hidden="true" />}
          </div>
          <div className="d25-toolbar" style={{ marginTop: '.8rem' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => readWithOcr()} disabled={phase === 'ocr'}>Read it with OCR</button>
            <button type="button" className="btn btn-sm" onClick={skipOcr} disabled={phase === 'ocr' || !!upload}>Skip OCR</button>
            <label className="btn btn-sm mbo-upload">Upload a bill image<input type="file" accept="image/*" onChange={onFile} /></label>
          </div>
          <p className="d25-note">OCR uses tesseract.js. The engine and English language data download once on first use, then everything runs in your browser.</p>
          {phase === 'ocr' && <Progress status={progress.status} p={progress.p} />}
          {error && <p className="d25-note mbo-error" role="alert">{error}</p>}
        </section>

        <section className="d25-panel" aria-label="Results" aria-live="polite">
          {!parsed && <div className="d25-empty">Pick a bill and press “Read it with OCR”. The parsed bill and the four checks appear here.</div>}
          {parsed && (
            <div className="d25-fade" key={rawText}>
              <h3 className="d25-h">2 · What the OCR read</h3>
              <p className="d25-note">Source: {source}</p>
              <details className="mbo-raw"><summary>Raw text</summary><pre className="d25-mono">{rawText}</pre></details>
              <ParsedTable parsed={parsed} />
            </div>
          )}
          {results && (
            <div className="d25-fade" style={{ marginTop: '1rem' }}>
              <h3 className="d25-h">3 · Four checks, run independently</h3>
              <div className="mbo-checks">
                {results.map((r, i) => <CheckCard key={r.id} r={r} i={i} />)}
              </div>
              <Decision risk={risk} decision={decision} thresholds={thresholds} setThresholds={setThresholds}
                onDecide={(d) => setDecisions((x) => [{ bill: parsed.billNo || 'upload', suggested: decision, chosen: d }, ...x].slice(0, 6))} />
              {decisions.length > 0 && (
                <ul className="mbo-log">{decisions.map((d, i) => <li key={i} className="d25-mono">{d.bill}: suggested {d.suggested}, you chose {d.chosen}</li>)}</ul>
              )}
            </div>
          )}
        </section>
      </div>

      <WhatHappened items={[
        { title: 'Pick a bill.', body: 'Four fictional bills are drawn onto a canvas in code, like a clean scan. You can also upload your own image.' },
        { title: 'Read it.', body: 'tesseract.js reads the canvas in your browser. Simple rules then pull out the hospital, bill number, date, patient, line items and the declared total (the original used an LLM for this step).' },
        { title: 'Run checks.', body: 'Outlier amounts compare each unit price to the upper IQR fence of a fictional reference price table. Reconciliation adds the line items and compares with the declared total. Duplicate detection hashes the normalised key fields (not the bill number) with SHA-256 and looks for the same hash among claims on file and bills checked this session. The pattern check looks for a service billed twice and mostly round amounts.' },
        { title: 'Decide.', body: `Each check's sub-score is weighted and combined into one risk score, which routes the claim by the thresholds you set. ${store.length} hashes are in the duplicate store right now; read the same bill twice to see the duplicate check fire.` },
      ]} />
    </div>
  )
}

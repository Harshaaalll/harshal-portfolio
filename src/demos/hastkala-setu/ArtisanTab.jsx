import { useEffect, useRef, useState } from 'react'
import { SAMPLE_PHRASES, parseListing } from './hindi.js'

const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null

export function ArtisanTab({ transcript, setTranscript, onStep }) {
  const [listening, setListening] = useState(false)
  const [err, setErr] = useState('')
  const recRef = useRef(null)
  const parsed = parseListing(transcript)
  const [edits, setEdits] = useState({})
  const field = (k) => edits[k] ?? parsed[k] ?? ''

  useEffect(() => { setEdits({}) }, [transcript])
  useEffect(() => () => recRef.current?.abort(), [])

  const listen = () => {
    if (!SR) return
    if (listening) { recRef.current?.stop(); return }
    setErr('')
    const rec = new SR()
    rec.lang = 'hi-IN'
    rec.interimResults = true
    rec.onresult = (e) => { setTranscript([...e.results].map((r) => r[0].transcript).join(' ')); onStep(0) }
    rec.onerror = (e) => setErr(e.error === 'not-allowed' ? 'Microphone permission was refused. You can type instead.' : `Speech recognition stopped (${e.error}). You can type instead.`)
    rec.onend = () => setListening(false)
    recRef.current = rec
    rec.start()
    setListening(true)
  }

  const price = Number(field('price'))
  const qty = Number(field('qty'))
  const title = [field('craft'), field('material') && `(${field('material')})`].filter(Boolean).join(' ') || 'Untitled product'

  return (
    <div className="d25-grid">
      <section className="d25-panel" aria-label="Product input">
        <h3 className="d25-h">1 · Speak a product</h3>
        <div className="d25-toolbar">
          <button type="button" className={`btn btn-sm hks-mic${listening ? ' is-on' : ''}`} onClick={listen} disabled={!SR} aria-pressed={listening}>
            <span aria-hidden="true">●</span> {listening ? 'Listening… tap to stop' : 'Speak in Hindi'}
          </button>
        </div>
        <p className="d25-note">{SR ? 'Uses your browser’s speech recognition (hi-IN); some browsers send audio to their own speech service.' : 'Voice input is not supported in this browser, so type or pick a sample phrase instead.'}</p>
        {err && <p className="d25-note" role="alert">{err}</p>}
        <p className="d25-note">Or pick a sample phrase:</p>
        <div className="hks-phrases">
          {SAMPLE_PHRASES.map((p) => <button key={p} type="button" className="hks-phrase" lang="hi" onClick={() => { setTranscript(p); onStep(1) }}>{p}</button>)}
        </div>
        <label className="d25-field" style={{ marginTop: '.8rem' }}>
          <span>Transcript (editable)</span>
          <textarea className="d25-textarea" lang="hi" style={{ minHeight: '5rem' }} value={transcript} onChange={(e) => { setTranscript(e.target.value); onStep(0) }} placeholder="जैसे: मिट्टी के दीये, डेढ़ सौ रुपये, चालीस पीस" />
        </label>
        <div className="hks-fields">
          {[['craft', 'Product'], ['material', 'Material'], ['price', 'Price (₹)'], ['qty', 'Stock']].map(([k, l]) => (
            <label key={k} className="d25-field"><span>{l}</span>
              <input className="d25-input" value={field(k)} inputMode={k === 'price' || k === 'qty' ? 'numeric' : undefined} onChange={(e) => setEdits((x) => ({ ...x, [k]: e.target.value }))} />
            </label>
          ))}
        </div>
        <p className="d25-note">Fields fill live from the transcript: product and material from a word list, price and stock from Hindi number words such as “बारह सौ पचास”.</p>
      </section>

      <section className="d25-panel hks-phone-wrap" aria-label="Listing preview">
        <h3 className="d25-h">2 · Preview listing</h3>
        <div className="hks-phone">
          <div className="hks-phone-bar" aria-hidden="true" />
          <article className="hks-card d25-fade" key={title + price + qty}>
            <div className="hks-thumb" aria-hidden="true"><span>{(field('craft') || '?').slice(0, 1)}</span></div>
            <h4>{title}</h4>
            <p className="hks-price">{Number.isFinite(price) && price > 0 ? `₹${price.toLocaleString('en-IN')}` : 'Price not set'}</p>
            <p className="hks-stock">{Number.isFinite(qty) && qty > 0 ? `${qty} in stock` : 'Stock not set'}</p>
            <p className="hks-desc" lang="hi">{transcript || 'Description appears here.'}</p>
            <button type="button" className="btn btn-primary btn-sm" disabled>Publish (demo)</button>
          </article>
        </div>
        <p className="d25-note">A mock of the artisan app’s listing screen. Nothing is saved or sent.</p>
      </section>
    </div>
  )
}

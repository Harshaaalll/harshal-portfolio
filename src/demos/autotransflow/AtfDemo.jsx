import { useEffect, useMemo, useState } from 'react'
import { SampleButton, WhatHappened, Prepared } from '../../components/demo-kit.jsx'
import { BLOCKS, LANGS, TYPE_LABEL } from './page.js'
import { fitText, fitSize, lineHeightFor, makeCanvasMeasure, readingOrder } from './fit.js'
import { PageView } from './PageView.jsx'
import './d25.css'
import './atf.css'

const FAMILY = "'Inter Variable', 'Nirmala UI', 'Noto Sans Devanagari', 'Noto Sans Tamil', 'Noto Sans Bengali', 'Mangal', 'Latha', 'Vrinda', system-ui, sans-serif"
const STEPS = ['Load page', 'Detect layout', 'Translate', 'Check fit']

export default function AtfDemo() {
  const [loaded, setLoaded] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [lang, setLang] = useState('en')
  const [showBoxes, setShowBoxes] = useState(true)
  const [showOrder, setShowOrder] = useState(false)
  const [autoShrink, setAutoShrink] = useState(false)
  const [edits, setEdits] = useState({})
  const [selected, setSelected] = useState(null)
  const [fontsReady, setFontsReady] = useState(0)

  useEffect(() => {
    let alive = true
    document.fonts?.ready.then(() => alive && setFontsReady((n) => n + 1))
    return () => { alive = false }
  }, [])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const measure = useMemo(() => makeCanvasMeasure(FAMILY), [fontsReady])
  const textOf = (b) => edits[`${b.id}:${lang}`] ?? b.text[lang]
  const order = useMemo(() => readingOrder(BLOCKS), [])

  const fits = useMemo(() => {
    const out = {}
    const lh = lineHeightFor(lang)
    for (const b of BLOCKS) {
      const m = (t, s) => measure(t, s, b.weight)
      const text = edits[`${b.id}:${lang}`] ?? b.text[lang]
      let size = b.size
      let r = fitText(text, b, size, m, lh)
      let shrunk = false
      if (r.overflow && autoShrink) {
        const s = fitSize(text, b, b.size, m, lh)
        if (s) { size = s; r = fitText(text, b, s, m, lh); shrunk = true }
      }
      out[b.id] = { ...r, size, lh, shrunk }
    }
    return out
  }, [lang, edits, autoShrink, measure])

  const over = BLOCKS.filter((b) => fits[b.id].overflow)
  const shrunk = BLOCKS.filter((b) => fits[b.id].shrunk)
  const step = !loaded ? -1 : !revealed ? 0 : lang === 'en' ? 1 : 3
  const sel = BLOCKS.find((b) => b.id === selected)

  const detect = () => { setLoaded(true); setRevealed(false); requestAnimationFrame(() => setRevealed(true)) }
  const sample = () => { setLoaded(true); setRevealed(true); setShowBoxes(true); setShowOrder(false); setAutoShrink(false); setEdits({}); setLang('ta') }

  return (
    <div className="d25 atf">
      <div className="d25-toolbar">
        <SampleButton onClick={sample}>Try it: translate the notice into Tamil</SampleButton>
        <ol className="d25-steps" aria-label="Progress">
          {STEPS.map((s, i) => <li key={s} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>{i + 1}. {s}</li>)}
        </ol>
      </div>

      <div className="d25-grid d25-wide-left">
        <section className="d25-panel" aria-label="Document page">
          <div className="d25-toolbar" style={{ justifyContent: 'space-between', marginBottom: '.6rem' }}>
            <h3 className="d25-h" style={{ margin: 0 }}>Page</h3>
            <div className="d25-toolbar">
              <button type="button" className="btn btn-sm" onClick={() => { setLoaded(true); setRevealed(false) }}>Load page</button>
              <button type="button" className="btn btn-primary btn-sm" onClick={detect} disabled={!loaded}>Detect layout</button>
            </div>
          </div>
          {!loaded ? (
            <div className="d25-empty atf-empty">Load the fictional bank notice to begin.</div>
          ) : (
            <PageView blocks={BLOCKS} fits={fits} order={order} showBoxes={showBoxes} showOrder={showOrder}
              revealed={revealed} selected={selected} onSelect={setSelected} lang={lang} />
          )}
          {revealed && <p className="d25-note"><Prepared>Prepared output</Prepared> Box positions are defined with this page; the original found them with a YOLO layout model. Click any block to edit its text.</p>}
        </section>

        <section className="d25-panel" aria-label="Controls and fit report">
          <h3 className="d25-h">Translate</h3>
          <div className="d25-seg" role="group" aria-label="Language">
            {LANGS.map((l) => (
              <button key={l.id} type="button" aria-pressed={lang === l.id} disabled={!revealed} onClick={() => setLang(l.id)}>
                {l.label}{l.id !== 'en' && <span lang={l.id} className="atf-native"> {l.note}</span>}
              </button>
            ))}
          </div>
          <p className="d25-note"><Prepared>Prepared translations for this demo</Prepared> Boxes stay fixed; only the text inside them changes.</p>

          <div className="atf-toggles">
            <label><input type="checkbox" checked={showBoxes} onChange={(e) => setShowBoxes(e.target.checked)} /> Show layout boxes</label>
            <label><input type="checkbox" checked={showOrder} onChange={(e) => setShowOrder(e.target.checked)} /> Show reading order</label>
            <label><input type="checkbox" checked={autoShrink} onChange={(e) => setAutoShrink(e.target.checked)} /> Auto-shrink text to fit</label>
          </div>

          <h3 className="d25-h" style={{ marginTop: '1rem' }}>Check fit (live)</h3>
          {revealed ? (
            <div className="d25-fade" key={lang + autoShrink} aria-live="polite">
              <p className="atf-summary">
                <span className="d25-chip" data-tone={over.length ? 'bad' : 'ok'}><span className="d25-dot" />{over.length ? `${over.length} block(s) overflow` : 'Every block fits'}</span>
                {shrunk.length > 0 && <span className="d25-chip" data-tone="warn"><span className="d25-dot" />{shrunk.length} shrunk to fit</span>}
              </p>
              <div className="d25-scroll atf-report">
                <table className="d25-table">
                  <thead><tr><th>Block</th><th className="num">Fill</th><th>Status</th></tr></thead>
                  <tbody>
                    {order.map((b) => {
                      const f = fits[b.id]
                      return (
                        <tr key={b.id} className={selected === b.id ? 'is-selected' : ''}>
                          <td><button type="button" className="atf-link" onClick={() => setSelected(b.id)}>{TYPE_LABEL[b.type]} · {b.id}</button></td>
                          <td className="num">{Math.round(f.fill * 100)}%</td>
                          <td>{f.overflow ? 'Overflows' : f.shrunk ? `Shrunk to ${f.size}px` : 'Fits'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <p className="d25-note">Fill = height of the wrapped text over the box height, measured with your browser’s fonts.</p>
            </div>
          ) : <p className="d25-note">Detect the layout first.</p>}

          {sel && (
            <div className="atf-editor d25-fade" key={sel.id + lang}>
              <label className="d25-field">
                <span>Edit {TYPE_LABEL[sel.type].toLowerCase()} “{sel.id}” ({LANGS.find((l) => l.id === lang).label})</span>
                <textarea className="d25-textarea" lang={lang} style={{ minHeight: '5rem' }} value={textOf(sel)}
                  onChange={(e) => setEdits((x) => ({ ...x, [`${sel.id}:${lang}`]: e.target.value }))} />
              </label>
              <div className="d25-toolbar" style={{ marginTop: '.4rem' }}>
                <button type="button" className="btn btn-sm" onClick={() => setEdits((x) => { const n = { ...x }; delete n[`${sel.id}:${lang}`]; return n })}>Reset text</button>
                <button type="button" className="btn btn-sm" onClick={() => setSelected(null)}>Close</button>
              </div>
            </div>
          )}
        </section>
      </div>

      <WhatHappened items={[
        { title: 'Load page.', body: 'A fictional one-page bank notice is laid out as positioned blocks: headings, two text columns, a table, a signature box and a footer.' },
        { title: 'Detect layout.', body: 'Each block’s box is shown with its type. Reading order is computed live by recursive XY-cut: split the page at the widest empty band, rows before columns, and repeat inside each part.' },
        { title: 'Translate.', body: 'Switching language swaps each block’s text for a prepared translation while every box keeps its position and size, which is the point of layout-preserving translation.' },
        { title: 'Check fit.', body: 'Each text is word-wrapped inside its box using your browser’s own font measurements. Blocks whose wrapped text is taller or wider than the box are flagged. Auto-shrink lowers the font size step by step until the text fits, like the original’s text-fit logic.' },
      ]} />
    </div>
  )
}

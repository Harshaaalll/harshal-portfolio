import { useState } from 'react'
import { SampleButton, WhatHappened } from '../../components/demo-kit.jsx'
import { SAMPLE_FINDINGS } from './findings.js'
import { sentiment, riskScore, tfidf, kmeans, pca2, topTerms } from './nlp.js'
import { SentimentBar, Scatter, Themes, RiskTable } from './parts.jsx'
import './d25.css'
import './aud.css'

const STEPS = ['Load findings', 'Score', 'Cluster', 'Review themes']
const parse = (text) => text.split('\n').map((l) => l.trim()).filter((l) => l.length > 3)

function score(lines) {
  return lines.map((text) => { const sent = sentiment(text); return { text, sent, risk: riskScore(text, sent) } })
}

function cluster(rows, k) {
  const t = tfidf(rows.map((r) => r.text))
  const km = kmeans(t.vectors, k)
  const points = pca2(t.vectors)
  const clusters = km.centroids.map((c, id) => {
    const members = rows.filter((_, i) => km.labels[i] === id)
    return {
      id, terms: topTerms(c, t.vocab, 3), size: members.length,
      neg: members.filter((m) => m.sent.label === 'negative').length,
      avgRisk: members.length ? Math.round(members.reduce((a, m) => a + m.risk.score, 0) / members.length) : 0,
    }
  }).filter((c) => c.size).sort((a, b) => b.avgRisk - a.avgRisk)
  return { labels: km.labels, points, clusters, iterations: km.iterations, cohesion: km.cohesion, vocab: t.vocab.length }
}

export default function AuditDemo() {
  const [text, setText] = useState('')
  const [k, setK] = useState(6)
  const [rows, setRows] = useState(null)
  const [cl, setCl] = useState(null)
  const [focus, setFocus] = useState(null)
  const [selected, setSelected] = useState(null)

  const lines = parse(text)
  const step = focus != null || selected != null ? 3 : cl ? 2 : rows ? 1 : text ? 0 : -1
  const edit = (v) => { setText(v); setRows(null); setCl(null); setFocus(null); setSelected(null) }
  const doScore = () => { setRows(score(lines)); setCl(null); setFocus(null); setSelected(null) }
  const doCluster = (r = rows, kk = k) => { setCl(cluster(r, Math.min(kk, r.length))); setFocus(null) }
  const sample = () => {
    const t = SAMPLE_FINDINGS.join('\n')
    setText(t)
    const r = score(parse(t))
    setRows(r); doCluster(r, k); setSelected(null)
  }
  const sel = selected != null && rows ? rows[selected] : null

  return (
    <div className="d25 aud">
      <div className="d25-toolbar">
        <SampleButton onClick={sample}>Try it: analyse the sample findings</SampleButton>
        <ol className="d25-steps" aria-label="Progress">
          {STEPS.map((s, i) => <li key={s} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>{i + 1}. {s}</li>)}
        </ol>
      </div>

      <div className="d25-grid">
        <section className="d25-panel" aria-label="Findings">
          <h3 className="d25-h">1 · Load findings</h3>
          <div className="d25-toolbar" style={{ marginBottom: '.5rem' }}>
            <button type="button" className="btn btn-sm" onClick={() => edit(SAMPLE_FINDINGS.join('\n'))}>Load sample findings</button>
            <button type="button" className="btn btn-sm" onClick={() => edit('')} disabled={!text}>Clear</button>
          </div>
          <label className="d25-field">
            <span>One finding per line ({lines.length}). The sample findings are fictional; you can paste your own.</span>
            <textarea className="d25-textarea aud-text" value={text} onChange={(e) => edit(e.target.value)} placeholder="Paste audit observations, one per line" />
          </label>
          <div className="d25-toolbar" style={{ marginTop: '.7rem' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={doScore} disabled={lines.length < 2}>2 · Score</button>
            <label className="aud-k">Clusters (k): <strong>{k}</strong>
              <input className="d25-range" type="range" min="2" max="8" value={k} onChange={(e) => { const v = Number(e.target.value); setK(v); if (cl) doCluster(rows, v) }} />
            </label>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => doCluster()} disabled={!rows || rows.length < 2}>3 · Cluster</button>
          </div>
          {rows && <div className="d25-fade" style={{ marginTop: '.8rem' }}><SentimentBar rows={rows} /></div>}
        </section>

        <section className="d25-panel" aria-label="Clusters" aria-live="polite">
          {!cl ? (
            <div className="d25-empty">{rows ? 'Scored. Now cluster the findings to see themes.' : 'Load findings and score them; clusters and themes appear here.'}</div>
          ) : (
            <div className="d25-fade" key={cl.labels.join('')}>
              <h3 className="d25-h">4 · Review themes</h3>
              <Scatter points={cl.points} labels={cl.labels} selected={selected} focus={focus} onSelect={setSelected} />
              <p className="d25-note">TF-IDF over {cl.vocab} terms, k-means converged in {cl.iterations} iteration(s), mean cosine to centroid {cl.cohesion.toFixed(2)}. Axes are the top two principal components. Click a theme to filter.</p>
              <Themes clusters={cl.clusters} focus={focus} setFocus={setFocus} />
              {sel && <blockquote className="aud-sel d25-fade" key={selected}>#{selected + 1} · {sel.text}</blockquote>}
            </div>
          )}
        </section>
      </div>

      {rows && (
        <section className="d25-panel d25-fade" aria-label="Risk table">
          <h3 className="d25-h">Risk table{focus != null && ' (filtered by theme)'}</h3>
          <RiskTable rows={rows} labels={cl?.labels} focus={focus} selected={selected} onSelect={setSelected} />
        </section>
      )}

      <WhatHappened items={[
        { title: 'Load findings.', body: 'Each line is one audit observation. The sample set is fictional.' },
        { title: 'Score.', body: 'A small audit lexicon counts positive and negative words, flipping a positive word that follows “not”, “no” or “without”. Risk is a transparent formula: negativity of the wording plus weights for severe terms such as fraud, breach or unauthorised.' },
        { title: 'Cluster.', body: 'Findings become TF-IDF vectors (crude lemmatising, stop words removed). Spherical k-means with k-means++ starts, best of several seeded runs, groups findings by cosine similarity. PCA by power iteration projects the vectors to two dimensions for the scatter.' },
        { title: 'Review themes.', body: 'Each cluster is named by its highest-weight terms and ranked by average risk. Click a theme or a dot to focus the risk table.' },
      ]} />
    </div>
  )
}

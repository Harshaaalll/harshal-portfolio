import { useEffect, useMemo, useRef, useState } from 'react'
import { SampleButton, WhatHappened, Prepared } from '../../components/demo-kit.jsx'
import { FEED, DAYS, COMPANIES } from './feed.js'
import { scoreHeadline, aggregate, byDay, byTicker, ALPHA } from './sentiment.js'
import { Gauge, TrendChart, ScoreBar } from './charts.jsx'
import './kit.css'
import './market.css'

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const fmt = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`
const SAMPLE_TYPED = { headline: 'Lumen Pharma shares plunge as lawsuit risk grows', ticker: 'LMNP' }

export default function MarketDemo() {
  const [count, setCount] = useState(0)
  const [custom, setCustom] = useState([])
  const [ticker, setTicker] = useState('all')
  const [sel, setSel] = useState(null)
  const [draft, setDraft] = useState({ headline: '', ticker: 'KSTB' })
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const all = useMemo(
    () => [...FEED.slice(0, count), ...custom].map((f) => ({ ...f, ...scoreHeadline(f.headline) })),
    [count, custom],
  )
  const items = ticker === 'all' ? all : all.filter((x) => x.ticker === ticker)
  const agg = aggregate(items)
  const series = byDay(items, DAYS)
  const tickers = byTicker(all)
  const selected = all.find((x) => x.id === sel) || null
  const live = draft.headline.trim() ? scoreHeadline(draft.headline) : null

  function loadFeed() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    if (reduced()) return setCount(FEED.length)
    setCount(0)
    FEED.forEach((_, i) => timers.current.push(setTimeout(() => setCount(i + 1), 90 * (i + 1))))
  }

  function add(e) {
    e?.preventDefault()
    const h = draft.headline.trim()
    if (!h) return
    const id = `u${Date.now()}`
    setCustom((c) => [...c, { id, day: DAYS.length - 1, ticker: draft.ticker, headline: h, summary: null, yours: true }])
    setSel(id)
    setDraft((d) => ({ ...d, headline: '' }))
  }

  function sampleTyped() {
    if (!count) setCount(FEED.length)
    setDraft(SAMPLE_TYPED)
  }

  return (
    <div className="dk ms">
      <p className="dk-note">All companies, tickers and headlines are fictional. Scores come from a <strong>lexicon scorer, a rule-based stand-in for the RoBERTa model</strong>, computed live; article summaries are prepared text.</p>
      <div className="dk-top">
        <span className="dk-top-label">Try it</span>
        <SampleButton onClick={loadFeed}>Load the sample feed</SampleButton>
        <SampleButton onClick={sampleTyped}>Type a sample headline</SampleButton>
      </div>

      <div className="dk-grid">
        <section className="dk-panel" aria-labelledby="ms-feed-h">
          <div className="dk-head"><h3 id="ms-feed-h">News feed</h3><span className="dk-small dk-muted">{items.length} shown</span></div>
          <form className="ms-add" onSubmit={add}>
            <label className="dk-sr" htmlFor="ms-h">Your headline</label>
            <input id="ms-h" className="dk-input" placeholder="Type a headline to score it…" value={draft.headline} onChange={(e) => setDraft((d) => ({ ...d, headline: e.target.value }))} />
            <label className="dk-sr" htmlFor="ms-t">Company</label>
            <select id="ms-t" className="dk-input ms-tsel" value={draft.ticker} onChange={(e) => setDraft((d) => ({ ...d, ticker: e.target.value }))}>
              {Object.keys(COMPANIES).map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <button type="submit" className="dk-btn" disabled={!draft.headline.trim()}>Add</button>
          </form>
          {live && (
            <p className="ms-live dk-small dk-in" role="status">Live score: <strong className="dk-mono">{fmt(live.compound)}</strong> <span className="dk-muted">({live.label})</span></p>
          )}
          {items.length === 0 ? (
            <div className="dk-empty">The feed is empty. Load the sample feed or add your own headline.</div>
          ) : (
            <ul className="ms-feed">
              {items.map((x) => (
                <li key={x.id} className="dk-in">
                  <button type="button" className={`ms-item${sel === x.id ? ' is-on' : ''}`} aria-pressed={sel === x.id} onClick={() => setSel(x.id)}>
                    <span className="ms-meta dk-mono">{DAYS[x.day]} · {x.ticker}{x.yours && ' · yours'}</span>
                    <span className="ms-hl">{x.headline}</span>
                    <span className={`ms-score is-${x.label}`}>{fmt(x.compound)}</span>
                    <ScoreBar value={x.compound} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div>
          <section className="dk-panel" aria-labelledby="ms-agg-h">
            <div className="dk-head">
              <h3 id="ms-agg-h">Aggregate {ticker === 'all' ? '(all companies)' : `(${COMPANIES[ticker]})`}</h3>
              <span className="dk-small dk-muted">computed live</span>
            </div>
            <div className="ms-aggrow">
              <Gauge value={agg.mean} label={agg.label} />
              <ul className="ms-counts">
                <li><span className="dk-tag is-good">{agg.positive}</span> positive</li>
                <li><span className="dk-tag is-warn">{agg.neutral}</span> neutral</li>
                <li><span className="dk-tag is-bad">{agg.negative}</span> negative</li>
              </ul>
            </div>
            <TrendChart series={series} />
            <div className="dk-row ms-tickers" role="group" aria-label="Filter by company">
              <button type="button" className="dk-chip" aria-pressed={ticker === 'all'} onClick={() => setTicker('all')}>All</button>
              {tickers.map((t) => (
                <button key={t.ticker} type="button" className="dk-chip" aria-pressed={ticker === t.ticker} onClick={() => setTicker(t.ticker)} title={COMPANIES[t.ticker]}>
                  {t.ticker} <span className={`ms-score is-${t.label}`}>{fmt(t.mean)}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="dk-panel" aria-labelledby="ms-ins-h" aria-live="polite">
            <div className="dk-head"><h3 id="ms-ins-h">Inspect</h3></div>
            {!selected ? (
              <div className="dk-empty">Click a headline to see how it was scored.</div>
            ) : (
              <div key={selected.id} className="dk-in dk-stack">
                <p className="ms-tokens">
                  {selected.tokens.map((t, i) => (
                    <span key={i} className={`ms-tok${t.weight > 0 ? ' is-pos' : t.weight < 0 ? ' is-neg' : ''}`} title={t.weight ? `weight ${fmt(t.weight)}` : undefined}>
                      {t.word}
                      {t.weight !== 0 && <sub className="dk-mono">{fmt(t.weight)}{t.negated ? ' ¬' : ''}{t.boosted ? ' ×' : ''}</sub>}
                    </span>
                  ))}
                </p>
                <p className="dk-small dk-mono">sum {fmt(selected.sum)} → compound = sum / √(sum² + {ALPHA}) = <strong>{fmt(selected.compound)}</strong> ({selected.label})</p>
                {selected.tokens.some((t) => t.negated) && <p className="dk-small dk-muted">¬ a negator in the previous three words flipped and damped this word.</p>}
                {selected.summary ? (
                  <div className="ms-summary"><Prepared>Prepared summary</Prepared><p>{selected.summary}</p></div>
                ) : (
                  <p className="dk-small dk-muted">Your own headline has no summary; summaries in the demo are prepared, not generated.</p>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      <WhatHappened
        items={[
          { title: 'Load feed.', body: `${FEED.length} fictional headlines arrive over ${DAYS.length} trading days. In the original, a scraper collected real articles and BART summarised them; here the summaries are prepared text.` },
          { title: 'Score.', body: 'Each word in the lexicon adds its weight; "not" or "no" just before a word flips it; "sharply" before a word scales it. The sum is squashed into a compound score between −1 and +1.' },
          { title: 'Aggregate.', body: `The gauge shows the mean compound for the selection (${fmt(agg.mean)} over ${agg.n} headlines); the chart shows the mean per day, and the chips rank companies from most negative.` },
          { title: 'Inspect.', body: selected ? `"${selected.headline}" scored ${fmt(selected.compound)}. The coloured words carried its weight.` : 'Click a headline to see the word weights behind its score.' },
        ]}
      />
    </div>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { SampleButton, WhatHappened, Prepared } from '../../components/demo-kit.jsx'
import { SAMPLE_DOCS, SAMPLE_CONVERSATION, EXTRA_QUESTIONS } from './docs.js'
import { chunkAll, buildIndex, search, resolveFollowUp, extractAnswer } from './rag.js'
import './kit.css'
import './rag.css'

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const RULES = {
  new: 'New question: used as is.',
  pronoun: 'Pronoun follow-up: the pronoun was replaced with the previous subject.',
  'what-about': '"What about X": the previous subject was swapped for X.',
  and: '"And ...": the extra condition was attached to the previous question.',
}

export default function RagDemo() {
  const [loaded, setLoaded] = useState(false)
  const [size, setSize] = useState(240)
  const [overlap, setOverlap] = useState(false)
  const [docFilter, setDocFilter] = useState('all')
  const [msgs, setMsgs] = useState([])
  const [input, setInput] = useState('')
  const [playing, setPlaying] = useState(false)
  const ctx = useRef(null)
  const timers = useRef([])
  const chatEnd = useRef(null)

  const chunks = useMemo(() => (loaded ? chunkAll(SAMPLE_DOCS, size, overlap ? 1 : 0) : []), [loaded, size, overlap])
  const index = useMemo(() => buildIndex(chunks), [chunks])
  const last = [...msgs].reverse().find((m) => m.role === 'bot')
  const hitScores = new Map((last?.hits || []).map((h) => [h.chunk.id, h.score]))

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    const log = chatEnd.current
    if (log) log.scrollTo?.({ top: log.scrollHeight, behavior: reduced() ? 'auto' : 'smooth' })
  }, [msgs])

  function ask(q) {
    const question = q.trim()
    if (!question || !loaded) return
    const r = resolveFollowUp(question, ctx.current)
    ctx.current = r
    const hits = search(index, r.standalone, 3)
    const ans = extractAnswer(index, r.standalone, hits)
    setMsgs((m) => [...m, { role: 'user', text: question }, { role: 'bot', question, ...r, hits, ans, id: m.length }])
    setInput('')
  }

  function load() {
    setLoaded(true)
  }

  function reset() {
    timers.current.forEach(clearTimeout)
    ctx.current = null
    setMsgs([])
    setPlaying(false)
  }

  function playSample() {
    reset()
    setLoaded(true)
    setPlaying(true)
    const gap = reduced() ? 0 : 900
    SAMPLE_CONVERSATION.forEach((q, i) => {
      timers.current.push(setTimeout(() => askRef.current(q), gap * i + 50))
    })
    timers.current.push(setTimeout(() => setPlaying(false), gap * SAMPLE_CONVERSATION.length + 100))
  }
  const askRef = useRef(ask)
  askRef.current = ask

  const shown = chunks.filter((c) => docFilter === 'all' || c.docId === docFilter)

  return (
    <div className="dk rc">
      <p className="dk-note">
        Re-created on public/fictional data; the original ran on internal data. The four documents below describe a made-up
        company. <Prepared>Extractive answers, no LLM; the original used StableLM Zephyr 3B on a laptop</Prepared>
      </p>
      <div className="dk-top">
        <span className="dk-top-label">Try it</span>
        <SampleButton onClick={load} disabled={loaded}>Load sample documents</SampleButton>
        <SampleButton onClick={playSample} disabled={playing}>Play a sample conversation</SampleButton>
        {msgs.length > 0 && <button type="button" className="dk-chip" onClick={reset}>Clear chat</button>}
      </div>

      <div className="dk-grid">
        <section className="dk-panel" aria-labelledby="rc-docs-h">
          <div className="dk-head">
            <h3 id="rc-docs-h">Documents and chunks</h3>
            {loaded && <span className="dk-small dk-muted" aria-live="polite">{shown.length} chunks shown (computed live)</span>}
          </div>
          {!loaded ? (
            <div className="dk-empty">
              <p>No documents indexed yet.</p>
              <button type="button" className="dk-btn" onClick={load}>Load the four sample documents</button>
            </div>
          ) : (
            <>
              <div className="rc-controls">
                <label className="dk-field">
                  <span>Chunk size: <strong className="dk-mono">{size}</strong> characters</span>
                  <input type="range" min="120" max="600" step="20" value={size} onChange={(e) => setSize(+e.target.value)} />
                </label>
                <button type="button" className="dk-chip" aria-pressed={overlap} onClick={() => setOverlap((o) => !o)}>
                  Overlap one sentence
                </button>
              </div>
              <div className="dk-row rc-doctabs" role="group" aria-label="Filter chunks by document">
                {[{ id: 'all', title: 'All' }, ...SAMPLE_DOCS].map((d) => (
                  <button key={d.id} type="button" className="dk-chip" aria-pressed={docFilter === d.id} onClick={() => setDocFilter(d.id)}>
                    {d.title}
                  </button>
                ))}
              </div>
              <ol className="rc-chunks">
                {shown.map((c) => {
                  const s = hitScores.get(c.id)
                  return (
                    <li key={`${c.id}-${size}-${overlap}`} className={`rc-chunk dk-in${s !== undefined && s > 0 ? ' is-hit' : ''}`}>
                      <div className="rc-chunk-meta dk-mono">
                        <span>{c.id}</span>
                        <span>{c.text.length} chars</span>
                        {s !== undefined && s > 0 && <span className="dk-tag">BM25 {s.toFixed(2)}</span>}
                      </div>
                      <p>{c.text}</p>
                    </li>
                  )
                })}
              </ol>
            </>
          )}
        </section>

        <section className="dk-panel rc-chat" aria-labelledby="rc-chat-h">
          <div className="dk-head">
            <h3 id="rc-chat-h">Chat</h3>
            <span className="dk-small dk-muted">Memory: {ctx.current ? `subject "${ctx.current.subject}"` : 'empty'}</span>
          </div>
          <div className="rc-log" aria-live="polite" ref={chatEnd}>
            {msgs.length === 0 && <div className="dk-empty">{loaded ? 'Ask a question, or pick one below.' : 'Load the documents to start chatting.'}</div>}
            {msgs.map((m, i) => (m.role === 'user' ? <p key={i} className="rc-user dk-in">{m.text}</p> : <BotMsg key={i} m={m} />))}
          </div>
          <form className="rc-ask" onSubmit={(e) => { e.preventDefault(); ask(input) }}>
            <label htmlFor="rc-q" className="dk-sr">Your question</label>
            <input id="rc-q" className="dk-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={loaded ? 'Ask about leave, travel, IT...' : 'Load documents first'} disabled={!loaded} />
            <button type="submit" className="dk-btn" disabled={!loaded || !input.trim()}>Ask</button>
          </form>
          <div className="dk-row rc-suggest">
            {[...SAMPLE_CONVERSATION, ...EXTRA_QUESTIONS].map((q) => (
              <button key={q} type="button" className="dk-chip" disabled={!loaded} onClick={() => ask(q)}>{q}</button>
            ))}
          </div>
        </section>
      </div>

      <WhatHappened
        items={[
          { title: 'Load and chunk.', body: 'Each document is split into whole sentences, packed into chunks up to the size you set. Move the slider to see the chunks change.' },
          { title: 'Rewrite the follow-up.', body: last ? `${RULES[last.rule]} Searched for: "${last.standalone}".` : 'Follow-up questions are rewritten into a standalone question using the subject remembered from the previous turn.' },
          { title: 'Retrieve with BM25.', body: last ? `The top chunks were ${last.hits.map((h) => `${h.chunk.id} (${h.score.toFixed(2)})`).join(', ')}; their scores are computed live in your browser.` : 'Every chunk is scored against the question with BM25, a keyword ranking formula; the best three are kept.' },
          { title: 'Answer from the sources.', body: last ? (last.ans.found ? 'The sentences that cover most of the question were quoted, with the chunk they came from.' : 'No sentence covered enough of the question, so the bot said it could not find it instead of guessing.') : 'The answer quotes the best supporting sentences. Nothing is generated, so nothing can be made up.' },
        ]}
      />
    </div>
  )
}

function BotMsg({ m }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rc-bot dk-in">
      {m.rule !== 'new' && (
        <p className="rc-rewrite dk-small"><span className="dk-tag">Rewritten</span> {m.standalone}</p>
      )}
      {m.ans.found ? (
        <ul className="rc-answer">
          {m.ans.sentences.map((s) => (
            <li key={s.chunkId + s.text}>{s.text} <cite className="dk-tag" title={s.docTitle}>{s.chunkId}</cite></li>
          ))}
        </ul>
      ) : (
        <p className="rc-answer rc-abstain">I could not find that in these documents.</p>
      )}
      <button type="button" className="rc-more dk-small" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {open ? 'Hide' : 'Show'} retrieved chunks
      </button>
      {open && (
        <ol className="rc-hits dk-in">
          {m.hits.map((h) => (
            <li key={h.chunk.id}>
              <div className="dk-row dk-mono"><span>{h.chunk.id}</span><span className="dk-muted">score {h.score.toFixed(2)}</span><span className="dk-muted">matched: {h.matched.join(', ') || 'none'}</span></div>
              <div className="dk-bar" aria-hidden="true"><span style={{ width: `${Math.min(100, (h.score / (m.hits[0].score || 1)) * 100)}%` }} /></div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

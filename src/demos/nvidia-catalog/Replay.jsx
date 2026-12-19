import { useState } from 'react'
import { Prepared } from '../../components/demo-kit.jsx'
import TRANSCRIPTS from './transcripts.json'
import { OTHER_TRANSCRIPTS } from './questions.js'

const byId = Object.fromEntries(TRANSCRIPTS.map((t) => [t.id, t]))

/** Recorded agent answers, shown verbatim. Nothing here is generated in the browser. */
export default function Replay({ ids, mode }) {
  const preferred = ids.find((id) => byId[id].mode === mode) || ids[0]
  const [other, setOther] = useState('')
  const [chosen, setChosen] = useState(null)
  const current = byId[chosen && (ids.includes(chosen) || OTHER_TRANSCRIPTS.includes(chosen)) ? chosen : other || preferred]
  return (
    <div className="nv-replay">
      <div className="nv-row">
        <Prepared kind="replay">Replay of a recorded run (Claude Desktop, 12 Dec 2026)</Prepared>
        <label className="nv-field nv-inline">More recorded answers
          <select value={other} onChange={(e) => { setOther(e.target.value); setChosen(e.target.value || null) }}>
            <option value="">For this question</option>
            {OTHER_TRANSCRIPTS.map((id) => <option key={id} value={id}>{byId[id].question}</option>)}
          </select>
        </label>
      </div>
      {!other && ids.length > 1 && (
        <div className="nv-tabs" role="group" aria-label="Recorded runs for this question">
          {ids.map((id) => (
            <button key={id} type="button" className="tab" aria-pressed={current?.id === id} onClick={() => setChosen(id)}>
              {byId[id].mode === 'sales' ? 'Sales server' : 'Customer server'}
            </button>
          ))}
        </div>
      )}
      {current ? (
        <figure className="nv-transcript">
          <figcaption><strong>Q:</strong> {current.question} <span className="nv-meta">({current.mode} server, {current.file})</span></figcaption>
          <pre>{current.answer}</pre>
        </figure>
      ) : (
        <p className="nv-empty">No recorded answer for this question. Pick one from "More recorded answers".</p>
      )}
    </div>
  )
}

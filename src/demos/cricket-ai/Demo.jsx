import { useEffect, useMemo, useRef, useState } from 'react'
import { SampleButton, WhatHappened, Prepared } from '../../components/demo-kit.jsx'
import { useReducedMotion } from '../../lib/motion.js'
import { MATCHES } from './matches.js'
import { stopsOf, chance, place, scoreAt, averageMiss } from './replay.js'
import './cricket.css'

const W = 600
const H = 220
const X0 = 42
const SPAN = W - X0 - 16
const X = (m, i) => X0 + place(m, i) * SPAN
const Y = (pct) => 12 + (1 - pct / 100) * (H - 44)
const TICK = 40 // ms per step while playing on
const STEPS = 40 // so every stretch takes about a second and a half

const START = { stop: 0, phase: 'guess', guesses: [], guess: 50 }

/** India's win chance up to the last reveal, with the visitor's locked guesses as rings. */
function Chart({ m, stops, guesses, lineTo, at }) {
  const points = Array.from({ length: lineTo + 1 }, (_, i) => `${X(m, i).toFixed(1)},${Y(m.P[i] / 10).toFixed(1)}`).join(' ')
  const shown = guesses.filter((_, k) => stops[k].at <= lineTo)
  const label = guesses.length
    ? `India's win chance. ${guesses.map((g, k) => `${stops[k].label}: you ${g}%, model ${chance(m, stops[k].at)}%`).join('. ')}.`
    : "India's win chance. The model's line is hidden until you lock your first guess."
  return (
    <svg className="ck-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {[0, 50, 100].map((p) => (
        <g key={p}>
          <line className="ck-grid" x1={X0} x2={W - 16} y1={Y(p)} y2={Y(p)} />
          <text className="ck-axis" x={X0 - 6} y={Y(p) + 4} textAnchor="end">{p}</text>
        </g>
      ))}
      <line className="ck-grid" x1={X0 + SPAN / 2} x2={X0 + SPAN / 2} y1={Y(100)} y2={Y(0)} />
      <text className="ck-axis" x={X0 + SPAN / 4} y={H - 8} textAnchor="middle">First innings</text>
      <text className="ck-axis" x={X0 + (SPAN * 3) / 4} y={H - 8} textAnchor="middle">Chase</text>
      {at > lineTo && <rect className="ck-hidden" x={X(m, Math.max(lineTo, 0))} y={Y(100)} width={X(m, at) - X(m, Math.max(lineTo, 0))} height={Y(0) - Y(100)} />}
      <line className="ck-now" x1={X(m, at)} x2={X(m, at)} y1={Y(100)} y2={Y(0)} />
      {lineTo > 0 && <polyline className="ck-line" points={points} />}
      {shown.map((g, k) => (
        <g key={k}>
          <line className="ck-stem" x1={X(m, stops[k].at)} x2={X(m, stops[k].at)} y1={Y(g)} y2={Y(m.P[stops[k].at] / 10)} />
          <circle className="ck-you" cx={X(m, stops[k].at)} cy={Y(g)} r="7" />
        </g>
      ))}
    </svg>
  )
}

export default function Demo() {
  const reduced = useReducedMotion()
  const [m, setMatch] = useState(MATCHES[0])
  const stops = useMemo(() => stopsOf(m), [m])
  const last = m.P.length - 1
  const [game, setGame] = useState(START)
  const [at, setAt] = useState(stops[0].at) // the ball the score shows
  const [lineTo, setLineTo] = useState(-1) // the last ball whose win chance has been revealed
  const { stop, phase, guesses, guess } = game
  const lastPress = useRef(-Infinity)

  useEffect(() => {
    if (phase !== 'playing' && phase !== 'ending') return undefined
    const goal = phase === 'ending' ? last : stops[stop + 1].at
    const arrive = () => {
      setAt(goal)
      if (phase === 'ending') setLineTo(last)
      setGame((g) => (phase === 'ending' ? { ...g, phase: 'done' } : { ...g, phase: 'guess', stop: g.stop + 1, guess: 50 }))
    }
    if (reduced) {
      arrive()
      return undefined
    }
    const from = stops[stop].at
    let n = 0
    const timer = setInterval(() => {
      n += 1
      if (n >= STEPS) return arrive()
      const i = Math.round(from + ((goal - from) * n) / STEPS)
      setAt(i)
      if (phase === 'ending') setLineTo(i)
      return undefined
    }, TICK)
    return () => clearInterval(timer)
  }, [phase, stop, stops, last, reduced])

  function pick(next) {
    setMatch(next)
    setGame(START)
    setAt(stopsOf(next)[0].at)
    setLineTo(-1)
  }

  /** One button does every step, so keyboard focus never gets lost. Presses closer than
   *  half a second (a double click, a held key) count once, so the model's number is never skipped. */
  function act(e) {
    const quick = e.timeStamp - lastPress.current < 500
    lastPress.current = e.timeStamp
    if (quick) return
    if (phase === 'guess') {
      setLineTo(stops[stop].at)
      setGame({ ...game, phase: 'shown', guesses: [...guesses, guess] })
    } else if (phase === 'shown') setGame({ ...game, phase: stop === stops.length - 1 ? 'ending' : 'playing' })
    else if (phase === 'done') pick(MATCHES[(MATCHES.indexOf(m) + 1) % MATCHES.length])
  }

  const moving = phase === 'playing' || phase === 'ending'
  const done = phase === 'done'
  const s = scoreAt(m, at)
  const model = stops.slice(0, guesses.length).map((x) => chance(m, x.at))
  const mine = done ? averageMiss(guesses, m.won) : 0
  const its = done ? averageMiss(model, m.won) : 0
  const button = { guess: 'Lock my guess', shown: stop === stops.length - 1 ? 'See the result' : 'Play on', playing: 'Playing on', ending: 'Playing on', done: 'Next match' }[phase]
  const out = !moving && !done && stop === 0 ? m.outs[at] : null
  const said = done
    ? `${m.result}. Your average miss was ${mine} points, the model's ${its}.`
    : phase === 'shown'
      ? `You said ${guesses[stop]}%, the model said ${model[stop]}%.`
      : phase === 'guess'
        ? `${stops[stop].label}. ${s.team} ${s.score}. ${s.note}. What is India's win chance?`
        : ''

  return (
    <div className="ck">
      <div className="ck-grid2">
        <section className="ck-panel" aria-labelledby="ck-h">
          <div className="ck-head">
            <h2 className="ck-h" id="ck-h">{m.label}, T20I</h2>
            <Prepared>Replay of the model&apos;s saved output</Prepared>
          </div>
          <p className="ck-score">
            <strong>{s.team} {s.score}</strong> <span>after {s.overs} overs. {s.note}.</span>
          </p>
          <Chart m={m} stops={stops} guesses={guesses} lineTo={lineTo} at={at} />
          <p className="ck-key"><span className="ck-key-line" aria-hidden="true" /> Model <span className="ck-key-ring" aria-hidden="true" /> You <span className="ck-key-gap" aria-hidden="true" /> Hidden until you lock</p>
        </section>

        <section className="ck-panel ck-play" aria-label="Your guess">
          {done ? (
            <div className="ck-result m-row-enter">
              <strong>{m.result}</strong>
              <span>{m.date}, {m.venue}</span>
              <dl>
                <div><dt>Your average miss</dt><dd>{mine} points</dd></div>
                <div><dt>The model&apos;s</dt><dd>{its} points</dd></div>
              </dl>
              <p>{mine === its ? 'About level this time.' : mine < its ? 'You were closer this time.' : 'The model was closer this time.'} One match proves nothing. That is why the model is scored on thousands.</p>
            </div>
          ) : (
            <>
              <p className="ck-stop"><strong>{moving ? 'Playing on' : stops[stop].label}</strong> <span>Stop {stop + 1} of {stops.length}{out ? `, ${out} out` : ''}</span></p>
              <label className="ck-slider">
                <span>India&apos;s win chance: <output>{phase === 'shown' ? guesses[stop] : guess}%</output></span>
                <input type="range" min="1" max="99" value={phase === 'shown' ? guesses[stop] : guess} disabled={phase !== 'guess'}
                  onChange={(e) => setGame({ ...game, guess: Number(e.target.value) })} aria-valuetext={`${guess} percent`} />
              </label>
              <p className="ck-told">{phase === 'shown' ? <>You <b>{guesses[stop]}%</b>, model <b className="m-pop">{model[stop]}%</b></> : 'Lock your number to see the model’s.'}</p>
            </>
          )}
          <button type="button" className="btn btn-primary ck-act" onClick={act} aria-disabled={moving || undefined}>{button}</button>
          <p className="sr-only" role="status">{said}</p>
        </section>
      </div>

      <div className="ck-bar" role="group" aria-label="Matches">
        {MATCHES.map((x) => (
          <SampleButton key={x.id} onClick={() => pick(x)} aria-pressed={x === m}>{x.label}</SampleButton>
        ))}
      </div>
      <p className="ck-note">
        Three real matches, picked because they were close. They are not a fair sample of how good the model is. Date and result stay hidden until the end.
        Ball-by-ball data: <a href="https://cricsheet.org" target="_blank" rel="noreferrer">Cricsheet</a> (Open Data Commons Attribution License).
      </p>
      <WhatHappened
        items={[
          { title: 'The match stops at four fixed points.', body: 'First wicket, innings break, and 10 and 15 overs into the chase. They are set by rule, so the stop itself gives no hint.' },
          { title: 'You go first.', body: 'The model’s number stays off the page until you lock yours, so it cannot pull your guess.' },
          { title: 'The model had not seen this match.', body: 'It was trained only on earlier years. It knows the score, the balls left, how strong the teams are and who is playing.' },
          { title: 'Both of you get the same score.', body: 'Average miss is the distance from what happened: 100 if India won, 0 if not.' },
        ]}
      />
    </div>
  )
}

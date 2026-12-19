import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { SampleButton, WhatHappened, Prepared } from '../../components/demo-kit.jsx'
import { useReducedMotion } from '../../lib/motion.js'
import { TASKS } from './tasks.js'
import { appReducer, initialApp, paymentDigest } from './app.js'
import { verify } from './verifier.js'
import MockApp from './MockApp.jsx'
import { PlanPanel, ApprovalCard, VerifierPanel } from './panels.jsx'
import './opsagent.css'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
// Which ERP view each element lives on, so the replay recovers if the visitor switched tabs.
const VIEW_OF = { doc: 'mail', vendor: 'bill', invoiceNo: 'bill', date: 'bill', amount: 'bill', 'btn-save': 'bill', account: 'pay', 'btn-submit': 'pay' }

export default function Demo() {
  const reduced = useReducedMotion()
  const [task, setTask] = useState(null)
  const [app, dispatch] = useReducer(appReducer, undefined, initialApp)
  const [idx, setIdx] = useState(-1)
  const [phase, setPhase] = useState('idle') // idle | running | awaiting | done
  const [cursor, setCursor] = useState({ x: 24, y: 24, show: false, click: 0 })
  const refs = useRef({})
  const frame = useRef(null)
  const runId = useRef(0)
  const appRef = useRef(app)
  appRef.current = app

  const reg = useCallback((id) => (el) => { refs.current[id] = el }, [])
  useEffect(() => () => { runId.current += 1 }, [])

  const moveTo = async (id, my) => {
    await sleep(reduced ? 0 : 60) // let a view switch render first
    const el = refs.current[id]
    const box = frame.current?.querySelector('.op-app')?.getBoundingClientRect() // cursor's positioned parent
    if (el && box) {
      const r = el.getBoundingClientRect()
      setCursor((c) => ({ ...c, show: true, x: r.left - box.left + Math.min(r.width / 2, 60), y: r.top - box.top + r.height / 2 }))
    }
    if (!reduced) await sleep(650)
    return runId.current === my
  }

  async function play(task, from) {
    const my = ++runId.current
    setPhase('running')
    for (let i = from; i < task.steps.length; i++) {
      const st = task.steps[i]
      setIdx(i)
      const view = VIEW_OF[st.target]
      if (view && appRef.current.view !== view) dispatch({ type: 'view', view })
      if (st.target && !(await moveTo(st.target, my))) return
      if (st.do === 'click' && st.target.startsWith('tab-')) dispatch({ type: 'view', view: st.target.slice(4) })
      if (st.do === 'click') setCursor((c) => ({ ...c, click: c.click + 1 }))
      if (st.do === 'type') {
        const step = reduced ? st.value.length : 1
        for (let k = step; k <= st.value.length; k += step) {
          dispatch({ type: 'set', field: st.target, value: st.value.slice(0, k) })
          if (!reduced) await sleep(28)
          if (runId.current !== my) return
        }
      }
      if (st.target === 'btn-save') dispatch({ type: 'save' })
      if (st.do === 'approval') {
        dispatch({ type: 'request-approval' })
        setPhase('awaiting')
        return
      }
      if (st.do === 'click' && st.target === 'btn-submit') dispatch({ type: 'submit' })
      if (st.do === 'done') {
        setCursor((c) => ({ ...c, show: false }))
        setPhase('done')
        return
      }
      if (!reduced) await sleep(300)
      if (runId.current !== my) return
    }
  }

  function start(t) {
    runId.current += 1
    dispatch({ type: 'reset' })
    setTask(t)
    setIdx(-1)
    setCursor({ x: 24, y: 24, show: false, click: 0 })
    setPhase('running')
    setTimeout(() => play(t, 0), reduced ? 0 : 500)
  }

  function decide(decision) {
    const a = appRef.current
    dispatch({ type: 'decide', decision, digest: a.approval.digest, by: 'reviewer' })
    if (decision === 'approved' && a.approval.digest !== paymentDigest(a.form)) return // refused; card shows why
    const approvalIdx = task.steps.findIndex((s) => s.do === 'approval')
    if (decision === 'approved') play(task, approvalIdx + 1)
    else { setIdx(task.steps.length - 1); setCursor((c) => ({ ...c, show: false })); setPhase('done') }
  }

  function tamper() {
    const a = appRef.current
    const v = Number(a.form.amount) || 0
    dispatch({ type: 'set', field: 'amount', value: (v + 3600).toFixed(2), by: 'visitor' })
  }

  const result = task && phase === 'done' ? verify(app, task) : null
  const target = phase === 'running' && task?.steps[idx]?.target

  return (
    <div className="op">
      <p className="op-note">Ledgerly, the vendors and invoices are fictional. The agent's plan and actions are a <strong>replay of a scripted run</strong>; the approval gate and verifier are live code.</p>
      <div className="op-bar" role="group" aria-label="Tasks">
        {TASKS.map((t) => <SampleButton key={t.id} onClick={() => start(t)} aria-pressed={task?.id === t.id}>{t.label}</SampleButton>)}
        {task && <button type="button" className="btn btn-sm" onClick={tamper} disabled={!app.form.amount}>Tamper: change the amount</button>}
      </div>
      {!task ? (
        <div className="op-empty">
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="var(--pa-blue)" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 8h18M8 13l2 2 4-4" /></svg>
          <strong>Pick a task to watch the agent work</strong>
          <span>The run pauses before Submit payment and waits for you. Tamper with a field at any time; the verifier will notice.</span>
        </div>
      ) : (
        <div className="op-grid">
          <div ref={frame} className="op-frame">
            <MockApp task={task} app={app} dispatch={dispatch} reg={reg} active={target}>
              <svg className={`op-cursor ${cursor.show ? '' : 'is-hidden'}`} key={`c${cursor.click}`} style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}
                width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 2l16 10-7 1.5L9.5 21z" fill="var(--pa-blue)" stroke="#fff" strokeWidth="1.5" />
              </svg>
            </MockApp>
          </div>
          <div className="op-side" aria-live="polite">
            <PlanPanel task={task} idx={idx} phase={phase} />
            {app.approval && <ApprovalCard app={app} onDecide={decide} onRerequest={() => dispatch({ type: 'request-approval' })} />}
            <VerifierPanel result={result} phase={phase} />
            {app.log.length > 0 && (
              <section className="op-panel" aria-label="Event log">
                <h2 className="op-h">Event log</h2>
                <ol className="op-log">{app.log.map((l, i) => <li key={i}><b>{l.by}</b> {l.msg}</li>)}</ol>
              </section>
            )}
          </div>
        </div>
      )}
      <WhatHappened items={[
        { title: 'Pick task.', body: 'A fresh copy of the mock ERP loads with two earlier bills. Every change to it goes through one reducer, whether the agent or you make it.' },
        { title: 'Plan.', body: <>The plan and each action come from a prepared script (<Prepared kind="replay">Replay of a scripted run</Prepared>). The cursor moves to the real element on the page and types into it.</> },
        { title: 'Act with approval.', body: 'Before Submit payment the run stops. The approval is bound to a digest of vendor, invoice, amount and account; if any of them change, approving is refused, and the Submit button itself is blocked in code without a matching approval.' },
        { title: 'Verify.', body: 'A verifier with no LLM re-reads the final ERP state and compares it with the invoice and the vendor master. It never trusts the agent\'s "done". Change a field afterwards and it re-checks live.' },
      ]} />
    </div>
  )
}

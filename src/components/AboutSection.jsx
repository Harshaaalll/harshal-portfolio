import { useId, useState } from 'react'
import { links } from '../lib/links.js'
import { useReveal } from '../lib/motion.js'
import Mark from './Mark.jsx'
import ScrollLit from './anim/ScrollLit.jsx'
import Sticker from './anim/Sticker.jsx'
import Signature from './anim/Signature.jsx'
import './AboutSection.css'

export default function AboutSection() {
  const ref = useReveal()
  const [length, setLength] = useState('short')
  const bioId = useId()
  return (
    <section id="about" className="section" aria-labelledby="about-h">
      <div ref={ref} className="container about">
        <div className="about-intro">
          {/* The hero already says who and what; this column keeps the signature and says where and how. */}
          <h2 id="about-h">About</h2>
          <Signature className="about-sign" />
          <p className="about-lead">
            Based in Bangalore. Say hello
            <Sticker kind="wave" tilt={-4} /> at the <Mark>email below</Mark>.
          </p>
        </div>
        <div className="about-body">
          <div className="theme-toggle about-length" role="group" aria-label="About text length">
            {['short', 'long'].map((v) => (
              <button key={v} type="button" aria-pressed={length === v} aria-controls={bioId} onClick={() => setLength(v)}>
                {v === 'short' ? 'Short' : 'Long'}
              </button>
            ))}
          </div>
          <div id={bioId} className="about-bio">
            {length === 'short' ? <ShortBio /> : <LongBio />}
          </div>
          <div className="about-links">
            <a className="btn btn-primary" href={links.resume} target="_blank" rel="noopener noreferrer">
              View résumé <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a className="btn" href={links.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <dl className="contact-list">
            <div>
              <dt>Email</dt>
              <dd><a href={`mailto:${links.email}`}>{links.email}</a></dd>
            </div>
            <div>
              <dt>GitHub</dt>
              <dd><a href={links.github} target="_blank" rel="noopener noreferrer">
                github.com/Harshaaalll<span className="sr-only"> (opens in a new tab)</span>
              </a></dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}

/** The original About text, unchanged. Each paragraph lights word by word as it scrolls (ScrollLit). */
export function ShortBio() {
  return (
    <>
      <ScrollLit>
        I am an AI Engineer at OTO Capital. I build voice and LLM agents, and the checks that keep them{' '}
        <Mark>inside policy</Mark>.
      </ScrollLit>
      <ScrollLit>
        Before that I interned at Standard Chartered, where I built an NLP pipeline that helps auditors find the
        clauses that matter in long loan agreements.
      </ScrollLit>
      <ScrollLit>
        I studied Electrical and Electronics Engineering, with a minor in Computing &amp; Intelligence, at BITS Pilani Hyderabad, class of 2026. I like work where
        the hard part is the process, not the model.
      </ScrollLit>
    </>
  )
}

/*
 * Long version. Every claim comes from the resume fact bank (Harshal_Resume_Prompt.md v1.1) or projects.js.
 * Fact-bank ids used:
 *   WE-01, OT-01, OT-02 (OTO Capital, Gemini Live voice agent, Pipecat, FastAPI, PostgreSQL, 5 lenders, 10 languages)
 *   OT-04 (Python gate on every tool call), OT-05 (each live-call defect pinned by a regression check)
 *   OT-06, OT-11 (seeded call simulator, A/B tests), OT-07 (telemetry per call), OT-13 (RBI audit of collector calls)
 *   WE-02, SC-01, SC-03, SC-06 (Standard Chartered GBS, Dataiku NLP pipeline for LMA loan agreements, DistilBERT, SBERT)
 *   WE-03, DG-01, DG-02 (DG Liger Consulting, RAG chatbot over client PDFs, model quantized to run without a GPU)
 *   PJ-01 RegRAG, PJ-02 Sanwaad, PJ-03 Voice Agent Audit (what each project is)
 *   EDUCATION (BITS Pilani Hyderabad, B.E. Electrical & Electronics Engineering, minor in Computing & Intelligence)
 * The only numbers are 5 and 10 (OT-02; "10 languages" is also in projects.js) and 2026 (already in the short text).
 */
export function LongBio() {
  return (
    <>
      <ScrollLit>
        I am an AI Engineer at OTO Capital in Bangalore. I build a real-time voice agent for loan-collection calls,
        on Gemini Live with Pipecat, FastAPI and PostgreSQL. It is live for 5 lenders in 10 languages.
      </ScrollLit>
      <ScrollLit>
        Most of my work sits around the model, not inside it. A plain Python gate approves or refuses every tool call
        the model wants to make, before it runs. Every defect we find in a live call is fixed and then pinned by a
        regression check, so it cannot quietly come back. Changes go through a seeded call simulator and A/B tests,
        and every call logs telemetry we can read later. I also audited human collector calls against RBI rules, so
        the agent never learns a practice that is not allowed.
      </ScrollLit>
      <ScrollLit>
        Before OTO, I was a Data Science Intern at Standard Chartered Global Business Services. I built an NLP pipeline
        on Dataiku that finds the clauses that matter in long LMA loan agreements: a fine-tuned DistilBERT catches
        rare clauses, and SBERT search shows reviewers the closest matches first. Earlier, as a Machine Learning
        Engineer Intern at DG Liger Consulting, I built a RAG chatbot over client PDFs and shrank the model so it
        runs on a laptop without a GPU.
      </ScrollLit>
      <ScrollLit>
        On my own time I work on the same problems from other sides. RegRAG answers questions on RBI rules with page
        citations and says &quot;not found&quot; when the sources do not back an answer. Sanwaad is a LangGraph
        multi-agent flow for complaints, where a person approves every action that moves money. Voice Agent Audit is
        an evaluation kit for a Hinglish payment-reminder voice agent. Each has a working demo on this site.
      </ScrollLit>
      <ScrollLit>
        I studied Electrical and Electronics Engineering, with a minor in Computing &amp; Intelligence, at BITS Pilani
        Hyderabad, class of 2026. I like work where the hard part is the process, not the model.
      </ScrollLit>
    </>
  )
}

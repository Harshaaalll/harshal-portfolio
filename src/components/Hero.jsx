import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import TerminalCard from './TerminalCard.jsx'
import Mark from './Mark.jsx'
import Avatar from './reel/Avatar.jsx'
import DeskHero from './three/DeskHero.jsx'
import { links } from '../lib/links.js'
import { usePointerParallax } from '../lib/motion/index.js'
import './anim/parallax.css'

// Each hero line fades and rises in after the one before (CSS `.hero-line`, delay = --i).
// Order: name and role 0, background 1, h1 lines 2 and 3, sub 4, proof 5, actions 6, avatar 7.
// One rich moment: the single Mark on "follow the policy". Everything else is quiet text.
// The avatar card is a subtle parallax host (anim/parallax.css): the figure is the far layer, the
// profile card a little nearer. The hand-drawn name now lives in About.
const line = (i) => ({ '--i': i })
const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>

/**
 * "Copy email" as one short button, so the action row fits on one line. It is a mailto link:
 * with clipboard access the click copies the address instead; without it, the mail app opens.
 */
function CopyEmailButton() {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const t = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(t)
  }, [copied])

  const onClick = (e) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return
    e.preventDefault()
    navigator.clipboard.writeText(links.email).then(
      () => setCopied(true),
      () => {
        window.location.href = `mailto:${links.email}`
      },
    )
  }

  return (
    <a className="btn hero-email" href={`mailto:${links.email}`} title={links.email} onClick={onClick}>
      {copied ? 'Email copied' : 'Copy email'}
      <span className="sr-only">: {links.email}</span>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'Copied' : ''}
      </span>
    </a>
  )
}

export default function Hero() {
  const cardRef = useRef(null)
  usePointerParallax(cardRef)
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="container hero-inner">
        <div className="hero-text">
          <p className="hero-role hero-line" style={line(0)}>
            <Avatar variant="badge" />
            <span>
              <span className="hero-name">Harshal Bhambhani</span>, <span className="hero-title">AI Engineer at OTO Capital</span>
            </span>
          </p>
          <p className="hero-background hero-line" style={line(1)}>
            Previously at Standard Chartered GBS. BITS Pilani Hyderabad, class of 2026.
          </p>
          <h1 id="hero-h">
            <span className="hero-line" style={line(2)}>Messy, regulated processes.</span>
            <span className="hero-h-accent hero-line" style={line(3)}>
              Agents that <Mark delay={850}>follow the policy</Mark>.
            </span>
          </h1>
          <p className="hero-sub hero-line" style={line(4)}>
            I read the rulebook first, then build agents that work inside it, and test them until I trust them.
          </p>
          <p className="hero-proof hero-line" style={line(5)}>
            <Link to="/projects/negotiation-gate/system-design">
              A collections voice agent live for 5 lenders in 10 languages; 49 live-call defects, each pinned by a
              regression check.
            </Link>
          </p>
          <div className="hero-actions hero-line" style={line(6)}>
            <a className="btn btn-primary" href="#start">
              Start here
            </a>
            <a className="btn" href={links.resume} target="_blank" rel="noopener noreferrer">
              Résumé (PDF)<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <CopyEmailButton />
            <span className="hero-social">
              <a href={links.github} target="_blank" rel="noopener noreferrer">
                GitHub{NEW_TAB}
              </a>
              <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn{NEW_TAB}
              </a>
            </span>
          </div>
        </div>
        <div ref={cardRef} className="hero-card hero-line a-parallax" style={line(7)}>
          {/* Capable desktops get the 3D desk (three/DeskHero.jsx) over this card; everyone else sees the card. */}
          <DeskHero>
            <div className="a-depth">
              <Avatar>
                <div className="a-depth a-depth-near">
                  <TerminalCard />
                </div>
              </Avatar>
            </div>
          </DeskHero>
        </div>
      </div>
    </section>
  )
}

import TerminalCard from './TerminalCard.jsx'
import Mark from './Mark.jsx'
import { links } from '../lib/links.js'

// Each hero line fades and rises in after the one before (CSS `.hero-line`, delay = --i).
// Marks wait for their line to land before they draw.
const line = (i) => ({ '--i': i })

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="container hero-inner">
        <div className="hero-text">
          <span className="eyebrow hero-line" style={line(0)}>AI Engineer · Voice &amp; LLM agents</span>
          <h1 id="hero-h">
            <span className="hero-line" style={line(1)}>Messy, regulated processes.</span>
            <span className="hero-h-accent hero-line" style={line(2)}>
              Agents that <Mark delay={850}>follow the policy</Mark>.
            </span>
          </h1>
          <p className="hero-sub hero-line" style={line(3)}>
            I read the rulebook first, then build agents that work inside it, and{' '}
            <Mark delay={950}>test them until I trust them</Mark>.
          </p>
          <div className="hero-actions hero-line" style={line(4)}>
            <a className="btn btn-primary" href="#projects">
              Explore projects <span aria-hidden="true">↓</span>
            </a>
            <a className="btn" href={links.github} target="_blank" rel="noopener noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
            <a className="btn" href={links.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <div className="hero-line hero-card" style={line(5)}>
          <TerminalCard />
        </div>
      </div>
    </section>
  )
}

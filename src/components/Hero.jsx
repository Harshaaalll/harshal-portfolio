import TerminalCard from './TerminalCard.jsx'
import { links } from '../lib/links.js'

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="container hero-inner">
        <div className="hero-text">
          <span className="eyebrow">AI Engineer · Voice &amp; LLM agents</span>
          <h1 id="hero-h">
            <span>Messy, regulated processes.</span>
            <span className="hero-h-accent">Agents that follow the policy.</span>
          </h1>
          <p className="hero-sub">
            I read the rulebook first, then build agents that work inside it, and test them until I trust them.
          </p>
          <div className="hero-actions">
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
        <TerminalCard />
      </div>
    </section>
  )
}

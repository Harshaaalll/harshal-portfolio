import TerminalCard from './TerminalCard.jsx'
import Mark from './Mark.jsx'
import Avatar from './reel/Avatar.jsx'
import CopyEmail from './reel/CopyEmail.jsx'
import { links } from '../lib/links.js'

// Each hero line fades and rises in after the one before (CSS `.hero-line`, delay = --i).
// Order: role 0, h1 lines 1 and 2, sub 3, actions 4, avatar 5. Marks wait for their line to land.
const line = (i) => ({ '--i': i })

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="container hero-inner">
        <div className="hero-text">
          <p className="hero-role hero-line" style={line(0)}>
            <Avatar variant="badge" />
            <span>AI engineer building voice and LLM agents for regulated finance</span>
          </p>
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
            <a className="btn btn-primary" href="#start">
              Start here
            </a>
            <a className="btn" href={links.resume} target="_blank" rel="noopener noreferrer">
              Résumé (PDF)<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <CopyEmail />
          </div>
        </div>
        <div className="hero-card hero-line" style={line(5)}>
          <Avatar>
            <TerminalCard />
          </Avatar>
        </div>
      </div>
    </section>
  )
}

import { useRef } from 'react'
import TerminalCard from './TerminalCard.jsx'
import Mark from './Mark.jsx'
import Avatar from './reel/Avatar.jsx'
import CopyEmail from './reel/CopyEmail.jsx'
import Signature from './anim/Signature.jsx'
import Sticker from './anim/Sticker.jsx'
import DeskHero from './three/DeskHero.jsx'
import { links } from '../lib/links.js'
import { usePointerParallax } from '../lib/motion/index.js'
import './anim/parallax.css'

// Each hero line fades and rises in after the one before (CSS `.hero-line`, delay = --i).
// Order: role 0, h1 lines 1 and 2, sub 3, actions 4, avatar 5. Marks and stickers wait for their line.
// The avatar card is a subtle parallax host (anim/parallax.css): the figure is the far layer, the
// profile card a little nearer; the hand-drawn name under it stays still and draws in once.
const line = (i) => ({ '--i': i })

export default function Hero() {
  const cardRef = useRef(null)
  usePointerParallax(cardRef)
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
            I read the rulebook
            <Sticker kind="rulebook" delay={1100} /> first, then build agents that work inside it, and{' '}
            <Mark delay={950}>test them until I trust them</Mark>
            <Sticker kind="check" delay={1500} tilt={5} />.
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
        <div ref={cardRef} className="hero-card hero-line a-parallax" style={line(5)}>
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
          <Signature />
        </div>
      </div>
    </section>
  )
}

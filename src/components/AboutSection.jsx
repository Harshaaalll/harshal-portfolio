import { links } from '../lib/links.js'
import { useReveal } from '../lib/motion.js'

export default function AboutSection() {
  const ref = useReveal()
  return (
    <section id="about" className="section" aria-labelledby="about-h">
      <div ref={ref} className="container about">
        <div>
          <span className="eyebrow">About the engineer</span>
          <h2 id="about-h">Harshal Bhambhani</h2>
          <p className="about-lead">I build voice and LLM agents for finance, where every answer has to respect a rule.</p>
        </div>
        <div className="about-body">
          <p>
            I am an AI Engineer at OTO Capital. I build voice and LLM agents, and the checks that keep them inside
            policy.
          </p>
          <p>
            Before that I interned at Standard Chartered, where I built an NLP pipeline that helps auditors find the
            clauses that matter in long loan agreements.
          </p>
          <p>
            I studied Electrical and Electronics Engineering, with a minor in Computing &amp; Intelligence, at BITS Pilani Hyderabad, class of 2026. I like work where
            the hard part is the process, not the model.
          </p>
          <div className="about-links">
            <a className="btn btn-primary" href={links.resume} target="_blank" rel="noopener noreferrer">
              View résumé <span aria-hidden="true">↗</span>
            </a>
            <a className="btn" href={links.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn <span aria-hidden="true">↗</span>
            </a>
          </div>
          <dl className="contact-list">
            <div>
              <dt>Email</dt>
              <dd><a href={`mailto:${links.email}`}>{links.email}</a></dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd><a href={links.phoneHref}>{links.phone}</a></dd>
            </div>
            <div>
              <dt>GitHub</dt>
              <dd><a href={links.github} target="_blank" rel="noopener noreferrer">github.com/Harshaaalll</a></dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}

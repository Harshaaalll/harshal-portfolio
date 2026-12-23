// Greeting shown above the hero on /hi/:company links. A note from Harshal, nothing more:
// no logos, no claim that the company endorsed or contacted him.
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { companyName, companySlug } from '../../lib/company.js'
import { links } from '../../lib/links.js'
import './CompanyNote.css'

const HIDDEN_PREFIX = 'hb-company-note-hidden:'

function readHidden(key) {
  try {
    return window.sessionStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

/** Adds <meta name="robots" content="noindex"> while mounted, so greeting links are not indexed. */
function useNoIndex(active) {
  useEffect(() => {
    if (!active || typeof document === 'undefined') return undefined
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    meta.setAttribute('data-company-note', '')
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [active])
}

export function CompanyNoteView({ name, onDismiss }) {
  return (
    <aside className="company-note" aria-labelledby="company-note-h">
      <div className="container">
        <div className="company-note-paper">
          <p id="company-note-h" className="company-note-text">
            {name ? `Hi ${name} team, thanks` : 'Thanks'} for stopping by. The four projects under{' '}
            <a href="#start">Start here</a> are the fastest way in, and the{' '}
            <a href={links.resume} target="_blank" rel="noopener noreferrer">
              résumé<span className="sr-only"> (opens in a new tab)</span>
            </a>{' '}
            is one click away.
          </p>
          {onDismiss && (
            <button type="button" className="company-note-close" onClick={onDismiss}>
              Dismiss<span className="sr-only"> greeting</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}

export default function CompanyNote() {
  const { company } = useParams()
  // Known companies are greeted by name; any other slug gets the same note with no name,
  // so a mistyped or odd slug never appears on screen.
  const name = companyName(company)
  const key = HIDDEN_PREFIX + (companySlug(company) || 'generic')
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    setHidden(readHidden(key))
  }, [key])
  useNoIndex(Boolean(company))
  if (!company || hidden) return null
  const dismiss = () => {
    setHidden(true)
    try {
      window.sessionStorage.setItem(key, '1')
    } catch {
      /* storage blocked: hide for this view only */
    }
    document.getElementById('main')?.focus({ preventScroll: true })
  }
  return <CompanyNoteView name={name} onDismiss={dismiss} />
}

import { useEffect, useState } from 'react'
import { links } from '../../lib/links.js'
import './copy-email.css'

/**
 * Email as a mailto link plus a Copy button. The mailto link is always the fallback:
 * if the clipboard is unavailable or refuses, nothing is announced and nothing breaks.
 * `compact` drops the pill frame (used in the footer, where links are quiet text).
 */
export default function CopyEmail({ compact = false }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const t = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(t)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email)
      setCopied(true)
    } catch {
      // No clipboard access: the mailto link stays the way to reach him.
    }
  }

  return (
    <span className={compact ? 'copy-email copy-email-compact' : 'copy-email'}>
      <a className="copy-email-link" href={`mailto:${links.email}`}>
        {links.email}
      </a>
      <button type="button" className="copy-email-btn" onClick={copy} aria-label="Copy email address">
        {copied ? 'Copied' : 'Copy'}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'Copied' : ''}
      </span>
    </span>
  )
}

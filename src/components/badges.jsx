import { modeLabels } from '../lib/links.js'

const STATUS_LABEL = { live: 'Live', building: 'Building', upcoming: 'Upcoming' }

export function StatusPill({ status }) {
  return (
    <span className={`pill pill-${status}`}>
      {status === 'live' && <span className="dot" aria-hidden="true" />}
      {STATUS_LABEL[status] || status}
    </span>
  )
}

/** Truthful demo-mode badge (SPEC §2.3). */
export function ModeBadge({ mode }) {
  if (!mode || !modeLabels[mode]) return null
  return (
    <span className={`mode-badge mode-${mode}`} title="How this demo runs">
      <span className="mode-dot" aria-hidden="true" />
      {modeLabels[mode]}
    </span>
  )
}

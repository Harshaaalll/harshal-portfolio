import { useEffect, useState } from 'react'
import { openPalette, shortcutLabel } from '../lib/palette.js'
import './CommandPalette.css'

/** Small nav button that opens the command palette; shows ⌘K on Apple devices, Ctrl K elsewhere. */
export default function SearchButton() {
  const [label, setLabel] = useState('Ctrl K')
  useEffect(() => {
    const nav = typeof navigator === 'undefined' ? null : navigator
    setLabel(shortcutLabel(nav?.userAgentData?.platform || nav?.platform || ''))
  }, [])
  return (
    <button
      type="button"
      className="nav-search"
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+K Meta+K"
      onClick={openPalette}
    >
      <svg className="nav-search-icon" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false">
        <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <line x1="16" y1="16" x2="21" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {/* Phones show "Jump to" instead: the palette is their menu (sections first). Only the visible word names the button. */}
      <span className="nav-search-text">Search</span>
      <span className="nav-search-phone">Jump to</span> <kbd aria-hidden="true">{label}</kbd>
    </button>
  )
}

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
      Search <kbd aria-hidden="true">{label}</kbd>
    </button>
  )
}

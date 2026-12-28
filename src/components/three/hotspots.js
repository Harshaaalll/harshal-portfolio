// What each object on the 3D desk does when clicked. Labels only use names already on the site.
// `slide` means "the project the projector is showing right now".

export const HOTSPOTS = [
  { id: 'laptop', label: 'Laptop: start here', action: { type: 'scroll', target: 'start' } },
  { id: 'wall', label: 'Projector: run the demo on the wall', action: { type: 'demo', slug: 'slide' } },
  { id: 'books', label: 'Rulebooks: CiteClause demo', action: { type: 'demo', slug: 'regrag' } },
  { id: 'headset', label: 'Headset: Voice Agent Audit demo', action: { type: 'demo', slug: 'voice-agent-audit' } },
  { id: 'lamp', label: 'Lamp: switch the lights', action: { type: 'theme' } },
]

export const hotspotById = Object.fromEntries(HOTSPOTS.map((h) => [h.id, h]))

/** Label for a hotspot, with the projector's current project filled in. Used for the keyboard buttons. */
export function hotspotLabel(id, slideTitle) {
  if (id === 'wall' && slideTitle) return `Projector: run the ${slideTitle} demo`
  return hotspotById[id]?.label ?? ''
}

/**
 * Pointer tooltip. The slide on the wall carries only a title and a number, so the "click to run" hint
 * that used to be printed on it lives here.
 */
export function hotspotHint(id, slideTitle) {
  if (id === 'wall') return slideTitle ? `Click to run the ${slideTitle} demo` : 'Click to run the demo'
  return hotspotLabel(id, slideTitle)
}

/** Resolve a hotspot to a concrete action, e.g. { type: 'demo', slug: 'sanwaad' }. */
export function resolveAction(id, slideSlug) {
  const a = hotspotById[id]?.action
  if (!a) return null
  if (a.type === 'demo' && a.slug === 'slide') return slideSlug ? { type: 'demo', slug: slideSlug } : null
  return a
}

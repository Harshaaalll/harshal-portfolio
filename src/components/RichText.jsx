/** Plain text with one kind of markup: **bold** becomes <strong>. Nothing else is parsed (no HTML strings). */
export default function RichText({ text }) {
  if (typeof text !== 'string') return null
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((p, i) =>
    p.startsWith('**') && p.endsWith('**') && p.length > 4 ? <strong key={i}>{p.slice(2, -2)}</strong> : p,
  )
}

/** Same text with the markers removed, for aria-labels and tests. */
export const plain = (text) => (typeof text === 'string' ? text.replace(/\*\*([^*]+)\*\*/g, '$1') : '')

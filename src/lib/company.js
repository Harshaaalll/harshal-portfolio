// /hi/:company greeting links: turns the URL segment into a safe display name, or null.
const SHORT_CAPS = /^[A-Z0-9&.]{2,4}$/

/**
 * "rapidflare" → "Rapidflare", "open-ai" → "Open Ai", "IBM" → "IBM".
 * Keeps only letters, digits, spaces, "&", "." and "-"; 1 to 40 characters after cleaning, else null.
 * The result is rendered as React text, never as HTML.
 */
export function companyName(raw) {
  if (typeof raw !== 'string') return null
  let s
  try {
    s = decodeURIComponent(raw)
  } catch {
    return null
  }
  s = s
    .replace(/[-_]+/g, ' ')
    .replace(/[^A-Za-z0-9 &.-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (s.length < 1 || s.length > 40) return null
  return s
    .split(' ')
    .map((w) => (SHORT_CAPS.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join(' ')
}

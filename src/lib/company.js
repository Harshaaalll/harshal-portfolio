// /hi/:company greeting links: maps the URL segment to a known company name, or null.
import { COMPANIES } from '../data/companies.js'

/** Lowercase, decode and strip a slug down to a-z and 0-9: "Open-AI" → "openai". */
export function companySlug(raw) {
  if (typeof raw !== 'string') return null
  let s
  try {
    s = decodeURIComponent(raw)
  } catch {
    return null
  }
  s = s.toLowerCase().replace(/[^a-z0-9]/g, '')
  return s.length >= 1 && s.length <= 40 ? s : null
}

/**
 * "rapidflare" → "Rapidflare", "open-ai" → "OpenAI" (only through the allowlist in
 * src/data/companies.js). Unknown, empty or malformed slugs return null.
 * The result is rendered as React text, never as HTML.
 */
export function companyName(raw) {
  const slug = companySlug(raw)
  if (!slug || !Object.hasOwn(COMPANIES, slug)) return null
  return COMPANIES[slug]
}

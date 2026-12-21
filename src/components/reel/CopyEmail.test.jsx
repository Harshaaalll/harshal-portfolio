import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import CopyEmail from './CopyEmail.jsx'
import { links } from '../../lib/links.js'

// Built from parts so this file never contains the work domain itself (designRules guard).
const WORK_MAIL = new RegExp(['oto', 'capital'].join(''), 'i')

const src = readFileSync(new URL('./CopyEmail.jsx', import.meta.url), 'utf8')
const css = readFileSync(new URL('./copy-email.css', import.meta.url), 'utf8')

describe('CopyEmail', () => {
  const html = renderToStaticMarkup(h(CopyEmail))
  it('renders a mailto link with the public email', () => {
    expect(links.email).toBe('bhambhaniharshal@gmail.com')
    expect(html).toContain(`href="mailto:${links.email}"`)
    expect(html).toContain(`>${links.email}</a>`)
    expect(html).not.toMatch(WORK_MAIL)
  })
  it('has a named Copy button and a polite status that starts empty', () => {
    expect(html).toMatch(/<button type="button" class="copy-email-btn" aria-label="Copy email address">Copy<\/button>/)
    expect(html).toMatch(/role="status" aria-live="polite"><\/span>/)
  })
  it('copies through the clipboard in try/catch and clears the status after 2 s', () => {
    expect(src).toMatch(/navigator\.clipboard\.writeText\(links\.email\)/)
    expect(src).toMatch(/try \{[\s\S]*writeText[\s\S]*\} catch/)
    expect(src).toMatch(/setTimeout\(\(\) => setCopied\(false\), 2000\)/)
  })
  it('compact variant drops the pill frame', () => {
    expect(renderToStaticMarkup(h(CopyEmail, { compact: true }))).toContain('class="copy-email copy-email-compact"')
  })
  it('uses tokens only', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(css).not.toMatch(/infinite/)
  })
})

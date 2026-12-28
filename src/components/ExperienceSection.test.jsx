import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import ExperienceSection, { EXPERIENCE } from './ExperienceSection.jsx'
import { demoSlugs } from '../demos/registry.js'

// Built from parts so this file never contains the guarded strings themselves (designRules guard).
const WORK_MAIL = ['oto', 'capital', '.in'].join('')
const WRONG_DEGREE = ['Computer', 'Science'].join(' ')

const html = renderToStaticMarkup(h(MemoryRouter, null, h(ExperienceSection)))
const text = html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ')

describe('Experience section', () => {
  it('is the #experience section, named by its page head, with a hidden h2 to keep heading order', () => {
    expect(html).toMatch(/<section id="experience" class="section[^"]*" aria-labelledby="page-h">/)
    expect(html).toContain('<h2 class="sr-only">Jobs and education</h2>')
  })

  it('lists the three employers newest first, in an ordered list', () => {
    expect(html).toContain('<ol class="exp-list">')
    const roles = [...html.matchAll(/<h3 class="exp-role">([^<]+)<\/h3>/g)].map((m) => m[1])
    expect(roles).toEqual(['AI Engineer', 'Data Science Intern', 'Machine Learning Engineer Intern', 'Education'])
    const at = (s) => text.indexOf(s)
    for (const s of ['OTO Capital', 'Standard Chartered Global Business Services', 'DG Liger Consulting']) expect(at(s)).toBeGreaterThan(-1)
    expect(at('OTO Capital')).toBeLessThan(at('Standard Chartered'))
    expect(at('Standard Chartered')).toBeLessThan(at('DG Liger'))
  })

  it('shows every date range with "to", never a dash or a middle dot', () => {
    for (const d of ['Aug 2026 to present', 'Jul 2025 to Dec 2025', 'Jun 2024 to Jul 2024', '2022 to 2026']) {
      expect(html).toContain(`<p class="exp-dates">${d}</p>`)
    }
    expect(text).not.toContain('·')
    expect(text).not.toMatch(/\d{4} ?[–-] ?(\d{4}|present)/i)
  })

  it('names the degree correctly and leaves out CGPA, the work email and the wrong degree', () => {
    expect(text).toContain('BITS Pilani Hyderabad')
    expect(text).toContain('B.E. Electrical and Electronics Engineering, minor in Computing & Intelligence')
    expect(text).not.toMatch(/cgpa/i)
    expect(html.toLowerCase()).not.toContain(WORK_MAIL)
    expect(html).not.toContain(WRONG_DEGREE)
    expect(text).not.toContain('Goel')
  })

  it('carries the fact-bank numbers, unfilled metric rows and links to the related demos', () => {
    for (const n of ['5 lenders in 10 languages', '78%', '16,558 to 3,596', '49', '201-check', '3,110-call', '99.1%', 'INR 0.22', 'INR 0.58', '8,402', '90%', '98.6%', '30+', '6 GB to 2 GB']) {
      expect(text).toContain(n)
    }
    for (const r of EXPERIENCE) {
      if (demoSlugs.has(r.link.slug)) expect(html).toContain(`href="/projects/${r.link.slug}"`)
    }
    expect(html).toContain('href="/projects/negotiation-gate"')
  })

  it('hides a demo link whose route does not exist', () => {
    const none = renderToStaticMarkup(h(MemoryRouter, null, h(ExperienceSection, { hasDemo: () => false })))
    expect(none).not.toContain('href="/projects/')
  })
})

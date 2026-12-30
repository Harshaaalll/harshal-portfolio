import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import ExperienceSection, { EXPERIENCE } from './ExperienceSection.jsx'
import { demoSlugs } from '../demos/registry.js'
import { workCovers } from '../covers/work/index.js'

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
    for (const n of ['5 lenders in 10 languages', '78%', '16,558 to 3,596', '49', '201-check', '3,110-call', '99.1%', 'INR 0.22', 'INR 0.58', '8,402', '90%', '98.6%', '30+', '6 GB to 2 GB', '95%+', '90%+ of it', '20x', 'under a second', '845', '16 review rounds', '500+', '140 caches where 23 were needed', '26 calls audited: 17 practices flagged, 9 locked out']) {
      expect(text).toContain(n)
    }
    for (const r of EXPERIENCE) {
      if (demoSlugs.has(r.link.slug)) expect(html).toContain(`href="/projects/${r.link.slug}"`)
    }
    expect(html).toContain('href="/projects/negotiation-gate"')
  })

  it('shows each job as work blocks (six, three and two), each with a decorative picture, a title, a line and one number', () => {
    const all = EXPERIENCE.flatMap((r) => r.work)
    expect(EXPERIENCE.map((r) => r.work.length)).toEqual([6, 3, 2])
    expect(all.map((w) => w.id)).toEqual(Object.keys(workCovers))
    const blocks = html.split('<li class="work">').slice(1)
    expect(blocks).toHaveLength(11)
    all.forEach((w, i) => {
      expect(blocks[i]).toContain(`<h4 class="work-title">${w.title}</h4>`)
      expect(blocks[i]).toContain(`<strong>${w.value}</strong>`)
      expect(blocks[i]).toMatch(/<div class="project-cover work-cover"><div[^>]*><svg class="cv-work-/)
    })
    // The numbers live in the blocks here, so the short list kept for Home is not repeated.
    expect(html).not.toMatch(/aria-label="[^"]+ results"/)
    for (const r of EXPERIENCE) expect(html).toContain(`aria-label="${r.company}: pieces of work"`)
  })

  it('swaps in a short intro where the Home summary would only repeat the blocks', () => {
    const dg = EXPERIENCE.find((r) => r.id === 'dg')
    expect(text).toContain(dg.intro[0])
    for (const s of dg.summary) expect(text).not.toContain(s)
  })

  it('keeps the work blocks inside what Harshal may claim', () => {
    const words = EXPERIENCE.flatMap((r) => r.work ?? []).map((w) => `${w.title} ${w.line} ${w.label}`).join(' ')
    // No lender or colleague names. This list of the only proper nouns allowed keeps the names themselves out of the repo.
    const sentences = EXPERIENCE.flatMap((r) => r.work ?? []).flatMap((w) => [w.title, ...w.line.split(/(?<=\.) /), w.label])
    const named = sentences.flatMap((s) => s.split(' ').slice(1)).map((word) => word.replace(/[.,:]$/, '')).filter((word) => /^[A-Z]/.test(word))
    expect(named.filter((word) => !['Python', 'RBI', 'INR', 'October', 'DistilBERT', 'PDFs', 'LangChain', 'FAISS', 'StableLM', 'Zephyr', 'GPU', 'GB'].includes(word))).toEqual([])
    // Nothing about money recovered, and no claim to the whole agent.
    expect(words).not.toMatch(/recover|built the|whole agent|one check per/i)
  })

  it('hides a demo link whose route does not exist', () => {
    const none = renderToStaticMarkup(h(MemoryRouter, null, h(ExperienceSection, { hasDemo: () => false })))
    expect(none).not.toContain('href="/projects/')
  })
})

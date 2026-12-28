import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import TryHere from './TryHere.jsx'
import TryCards, { CARDS, pair } from './TryCards.jsx'
import { projectBySlug } from '../../data/projects.js'

const html = (el) => renderToStaticMarkup(<MemoryRouter>{el}</MemoryRouter>)

describe('try my work here', () => {
  it('shows nothing until the browser says it is a phone', () => {
    expect(html(<TryHere />)).toBe('')
  })

  it.each(CARDS.map((c, i) => [c.slug, i]))('%s has a working card that links to its demo', (slug, i) => {
    const out = html(<TryCards start={i} />)
    expect(out).toContain(`href="/projects/${slug}"`)
    expect(out).toContain(`<h3>${projectBySlug[slug].title}</h3>`)
    expect(out).toMatch(/<input|class="btn|aria-label="Which score"/)
    // Each card says what is made up or replayed.
    expect(out).toMatch(/Fictional|Made-up|Replay|written by AI/)
  })

  it('reads its numbers from the project data', () => {
    expect(pair('1,440 of 1,440')).toEqual([1440, 1440])
    for (const k of projectBySlug.regrag.kpis.slice(0, 3)) expect(pair(k.value)).toHaveLength(2)
    expect(pair(projectBySlug['voice-agent-audit'].metrics[0].value)[0]).toBeGreaterThan(0)
  })
})

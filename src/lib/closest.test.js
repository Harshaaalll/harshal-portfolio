import { describe, it, expect } from 'vitest'
import { editDistance, closest, projectSlugFromPath } from './closest.js'

describe('closest', () => {
  it('measures edit distance', () => {
    expect(editDistance('regrag', 'regrag')).toBe(0)
    expect(editDistance('regrg', 'regrag')).toBe(1)
    expect(editDistance('kitten', 'sitting')).toBe(3)
  })
  it('finds a slug within two edits, case-insensitively, else null', () => {
    const slugs = ['regrag', 'sanwaad', 'negotiation-gate']
    expect(closest('RegRg', slugs)).toBe('regrag')
    expect(closest('negotiaton-gate', slugs)).toBe('negotiation-gate')
    expect(closest('something-else', slugs)).toBe(null)
    expect(closest('', slugs)).toBe(null)
  })
  it('reads the slug from a project path', () => {
    expect(projectSlugFromPath('/projects/regrg')).toBe('regrg')
    expect(projectSlugFromPath('/projects/regrg/system-design')).toBe('regrg')
    expect(projectSlugFromPath('/colophon')).toBe(null)
  })
})

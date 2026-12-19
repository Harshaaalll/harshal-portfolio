import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
import mod from './index.jsx'

describe('nvidia-catalog demo module', () => {
  it('exports the contract and renders without throwing', () => {
    expect(mod.meta.slug).toBe('nvidia-catalog')
    expect(mod.meta.steps.length).toBeGreaterThanOrEqual(3)
    expect(mod.design.swimlanes.nodes.every((n) => mod.design.swimlanes.lanes.includes(n.lane))).toBe(true)
    const html = renderToString(createElement(mod.Demo))
    expect(html).toContain('public repo')
  })
})

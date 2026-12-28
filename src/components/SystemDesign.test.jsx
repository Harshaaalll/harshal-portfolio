import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import SystemDesign from './SystemDesign.jsx'
import FlowChart from './diagrams/FlowChart.jsx'
import RichText, { plain } from './RichText.jsx'
import vaa from '../demos/voice-agent-audit/index.jsx'
import { projectBySlug } from '../data/projects.js'

const render = (el, props) => renderToStaticMarkup(createElement(el, props))

const flow = {
  title: 'A → B',
  caption: 'Two stages.',
  stages: [
    { steps: [{ id: 'a', title: 'Alpha', lines: ['first line'] }, { id: 'b', title: 'Beta', core: true, note: 'a result' }] },
    { label: 'Stage 2', parallel: true, steps: [{ id: 'c', title: 'Gamma' }, { id: 'd', title: 'Delta' }] },
  ],
  links: [{ from: 'd', to: 'a', label: 'when the check fails' }],
  footnote: 'All made up for this test.',
}

describe('FlowChart', () => {
  const html = render(FlowChart, { flow })
  it('is a labelled figure of ordered lists, not a drawing', () => {
    expect(html).toMatch(/^<figure class="flow" aria-labelledby="[^"]+" aria-describedby="[^"]+"/)
    expect(html).not.toContain('<svg')
    expect(html.match(/<ol/g).length).toBe(3)
  })
  it('keeps every word, writes out non-adjacent arrows, and marks parallel stages', () => {
    for (const t of ['A → B', 'Two stages.', 'Alpha', 'first line', 'Beta', 'a result', 'Stage 2', 'Gamma', 'Delta', 'All made up for this test.'])
      expect(html).toContain(t.replace('→', '→'))
    expect(html).toContain('<strong>Delta</strong> to <strong>Alpha</strong>: when the check fails')
    expect(html).toContain('steps run in parallel')
    expect(html).toContain('flow-step is-core')
    expect(html).toContain('Highlighted boxes are the core path.')
  })
  it('renders nothing without stages', () => {
    expect(render(FlowChart, { flow: { title: 'x', stages: [] } })).toBe('')
  })
})

describe('RichText', () => {
  it('turns **bold** into strong and nothing else', () => {
    expect(renderToStaticMarkup(createElement('p', null, createElement(RichText, { text: 'a **b** <i>c</i>' })))).toBe(
      '<p>a <strong>b</strong> &lt;i&gt;c&lt;/i&gt;</p>',
    )
    expect(plain('a **b** c')).toBe('a b c')
  })
})

describe('SystemDesign', () => {
  it('caps its grid columns, so a wide diagram cannot push the page off a phone screen', () => {
    const css = readFileSync('src/styles/demo.css', 'utf8').replace(/\r/g, '')
    for (const c of ['system-design', 'sd-section']) {
      expect(css).toMatch(new RegExp(`\\n\\.${c} \\{ display: grid; grid-template-columns: minmax\\(0, 1fr\\);`))
    }
  })

  it('renders the full voice-agent-audit port in the spec order', () => {
    const html = render(SystemDesign, { design: vaa.design, project: projectBySlug['voice-agent-audit'] })
    const order = ['At a glance', 'How it works', 'Architecture', 'Decisions and results', 'How this demo differs'].map((h) =>
      html.indexOf(`>${h}</h2>`),
    )
    expect(order.every((i) => i > 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    expect(html).toContain('<dl class="kpi-grid">')
    // Outcome tiles only: the test-count tile (175) was dropped; the count stays in the design text.
    expect(html).toContain('data-source="README"')
    expect(html).toContain('<dd>None yet</dd>')
    expect(html).not.toContain('<dd>175</dd>')
    expect(html).toContain('The problem')
    // Withdrawn by the README until they are re-run.
    expect(html).not.toMatch(/43\.5%|119\/120|0\.53/)
    expect(html).toContain('Step by step')
    expect(html).toContain('Show as text')
    expect(html).toContain('>Status<')
    expect(html).toContain('Key insight')
    expect(html).toContain('nav class="sd-toc" aria-label="On this page"')
  })

  it('still renders a design in the older shape (backward compatible)', () => {
    const old = { ...vaa.design }
    for (const k of ['tldr', 'flow', 'workflow', 'info', 'insights']) delete old[k]
    const html = render(SystemDesign, { design: old })
    expect(html).not.toContain('At a glance')
    expect(html).not.toContain('How it works')
    expect(html).toContain('>Architecture</h2>')
    expect(html).toContain('role="tablist"')
    expect(html).toContain('<title')
  })

  it('shows the My part box only when a design has one', () => {
    expect(render(SystemDesign, { design: vaa.design })).not.toContain('my-part')
    const html = render(SystemDesign, { design: { ...vaa.design, myPart: ['Wrote it', 'Tested it'] } })
    expect(html).toContain('<h3>My part</h3><ul><li>Wrote it</li><li>Tested it</li></ul>')
    expect(html.indexOf('My part')).toBeGreaterThan(html.indexOf('The impact'))
    expect(html.indexOf('My part')).toBeLessThan(html.indexOf('>How it works</h2>'))
  })

  it('falls back to card metrics when a project has no kpis', () => {
    const p = { ...projectBySlug['voice-agent-audit'], kpis: undefined }
    const html = render(SystemDesign, { design: vaa.design, project: p })
    expect(html.match(/class="kpi"/g).length).toBe(p.metrics.length)
  })
})

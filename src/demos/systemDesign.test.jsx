// System design contract, number honesty and "no content lost" checks (docs/SYSTEM_DESIGN_SPEC.md §5, §7).
import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { projects, projectBySlug } from '../data/projects.js'
import { oldPortfolio } from '../data/oldPortfolio.js'
import { readmeNumbers, projectNotes, withdrawnNumbers } from '../data/readmeNumbers.js'
import { numberTokens, allStrings, normalise } from '../lib/numbers.js'
import { plain } from '../components/RichText.jsx'
import SystemDesign from '../components/SystemDesign.jsx'

const demoMods = import.meta.glob('./*/index.jsx', { eager: true })
const designOnly = import.meta.glob('../designs/*.js', { eager: true })
const designs = [
  ...Object.entries(demoMods).map(([p, m]) => [p.split('/')[1], (m.default ?? m).design, 'demo']),
  ...Object.entries(designOnly).map(([p, m]) => [p.split('/').pop().replace(/\.js$/, ''), m.default ?? m.design, 'design-only']),
]

const SOURCE = /^(?:[A-Z]{2,}-\d+|(?:NV-)?README|PROJECT-NOTES|OLD-PORTFOLIO)$/
const valueTokens = (list = []) => list.flatMap((m) => numberTokens(String(m.value)))

// Projects whose own README replaced the old write-up entirely: none of the old text or numbers carries over.
const REWRITTEN = new Set(['regrag', 'voice-agent-audit'])

/** Old write-up numbers that still stand: not withdrawn, and not from a rewritten project. */
const oldNumbers = (slug) =>
  REWRITTEN.has(slug) ? [] : (oldPortfolio[slug]?.numbers ?? []).filter((n) => !withdrawnNumbers[slug]?.includes(n))

/** Numbers this project may print: its card metrics, its KPIs, its README, and what still stands of its old write-up. */
function approvedNumbers(slug) {
  const p = projectBySlug[slug] ?? {}
  return new Set([...valueTokens(p.metrics), ...valueTokens(p.kpis), ...(readmeNumbers[slug] ?? projectNotes[slug] ?? []), ...oldNumbers(slug)])
}

const isStr = (s) => typeof s === 'string' && s.trim().length > 0

// Old write-up items and numbers deliberately dropped from a port, each with its reason.
// Anything not listed here must still survive (see 'keeps every item and number' below).
const RETIRED = {
  sanwaad: { items: ['Recall@5', 'Tests'], numbers: withdrawnNumbers.sanwaad }, // replaced by the README's newer, larger search test
  'negotiation-gate': {
    items: ['Live-call defects fixed', 'Languages, 5 clients'], // relabelled: defects pinned by checks; live for 5 lenders
    numbers: ['2,732'], // a gate line count reads as padding, not a result
  },
  opsagent: {
    items: ['LLMs in verifier'], // not a result; the design text still says the verifier has no LLM
    numbers: ['0'],
  },
}

describe('honesty checker catches invented numbers', () => {
  it('rejects a number that no approved source holds, and an untagged KPI', () => {
    const ok = approvedNumbers('voice-agent-audit')
    expect(ok.has('13')).toBe(true) // README
    expect(approvedNumbers('sanwaad').has('13/13')).toBe(true) // OLD-PORTFOLIO
    for (const n of ['119/120', '43.5%', '0.53', '175']) expect(ok.has(n), `${n} is withdrawn`).toBe(false)
    expect(approvedNumbers('regrag').has('0.92')).toBe(false)
    expect(numberTokens('cut cost by 37% across 812 calls').filter((t) => !ok.has(t))).toEqual(['37%', '812'])
    expect(String(undefined)).not.toMatch(SOURCE)
    expect('MADE-UP').not.toMatch(SOURCE)
    expect('OLD-PORTFOLIO').toMatch(SOURCE)
    expect('PJ-03').toMatch(SOURCE)
  })
})

describe('project numbers carry a source tag', () => {
  for (const p of projects) {
    it(`${p.slug}: every metric and KPI is tagged and approved`, () => {
      const old = new Set(oldNumbers(p.slug))
      const readme = new Set(readmeNumbers[p.slug] ?? projectNotes[p.slug] ?? [])
      for (const m of [...(p.metrics ?? []), ...(p.kpis ?? [])].filter((x) => x.id === 'README' || x.id === 'PROJECT-NOTES')) {
        for (const t of numberTokens(`${m.value} ${m.label}`)) expect(readme.has(t), `${t} is not in readmeNumbers.js`).toBe(true)
      }
      const metricVals = new Set(valueTokens(p.metrics))
      for (const m of p.metrics ?? []) expect(m.id, `${p.slug} metric "${m.label}" has no source id`).toMatch(SOURCE)
      expect((p.kpis ?? []).length, 'at most 4 KPIs').toBeLessThanOrEqual(4)
      for (const k of p.kpis ?? []) {
        expect(k.id, `${p.slug} KPI "${k.label}" has no source id`).toMatch(SOURCE)
        expect(isStr(k.value) && isStr(k.label)).toBe(true)
        for (const t of numberTokens(k.value)) {
          if (k.id === 'OLD-PORTFOLIO') expect(old.has(t), `${t} is not in the old ${p.slug} write-up`).toBe(true)
          else if (k.id !== 'README' && k.id !== 'PROJECT-NOTES') expect(metricVals.has(t) || old.has(t), `${t} (${k.id}) is not a fact-bank metric`).toBe(true)
        }
      }
    })
  }
})

describe('system design objects', () => {
  it('finds design objects', () => {
    expect(designs.length).toBeGreaterThan(0)
  })

  for (const [slug, design, kind] of designs) {
    describe(`${slug} (${kind})`, () => {
      const strings = allStrings(design)

      it('belongs to a project and has a headline', () => {
        expect(projectBySlug[slug], `${slug} missing from projects.js`).toBeTruthy()
        expect(isStr(design.headline)).toBe(true)
        if (kind === 'design-only') expect(design.flow, 'design-only modules need a flow').toBeTruthy()
      })

      it('optional new fields have the right shape', () => {
        const d = design
        if (d.tldr) for (const k of ['problem', 'approach', 'impact']) expect(isStr(d.tldr[k]), `tldr.${k}`).toBe(true)
        if (d.myPart) expect(d.myPart.length > 0 && d.myPart.every(isStr), 'myPart').toBe(true)
        if (d.flow) {
          expect(isStr(d.flow.title), 'flow.title').toBe(true)
          expect(d.flow.stages.length).toBeGreaterThan(0)
          const ids = d.flow.stages.flatMap((s) => s.steps.map((st) => st.id))
          expect(new Set(ids).size, 'duplicate flow step ids').toBe(ids.length)
          for (const s of d.flow.stages) {
            expect(s.steps.length, 'empty stage').toBeGreaterThan(0)
            for (const st of s.steps) {
              expect(isStr(st.title), `flow step ${st.id} title`).toBe(true)
              for (const l of st.lines ?? []) expect(isStr(l)).toBe(true)
            }
          }
          for (const l of d.flow.links ?? []) {
            expect(ids, `link from ${l.from}`).toContain(l.from)
            expect(ids, `link to ${l.to}`).toContain(l.to)
          }
        }
        for (const w of d.workflow ?? []) {
          expect(isStr(w.title) && isStr(w.body)).toBe(true)
          if (w.tech) expect(w.tech.every(isStr)).toBe(true)
        }
        for (const b of d.info ?? []) {
          expect(isStr(b.title)).toBe(true)
          expect(b.items.length).toBeGreaterThan(0)
          for (const it of b.items) expect(isStr(it.text)).toBe(true)
        }
        for (const ins of d.insights ?? []) expect(isStr(ins.text)).toBe(true)
        for (const dc of d.decisions ?? []) expect(isStr(dc.title) && isStr(dc.body)).toBe(true)
      })

      it('prints only approved numbers', () => {
        const ok = approvedNumbers(slug)
        const bad = strings.flatMap((s) => numberTokens(plain(s)).filter((t) => !ok.has(t)).map((t) => `${t} in "${s}"`))
        expect(bad, 'numbers not in projects.js metrics/kpis or the old portfolio write-up').toEqual([])
      })

      it('uses no banned wording or hard-coded colours', () => {
        for (const s of strings) {
          expect(s).not.toMatch(/computer science|cgpa/i)
          expect(s, 'colours come from CSS tokens').not.toMatch(/#[0-9a-f]{3,8}\b/i)
          expect(s, 'Urdu ASR is a 14% word error rate, not a reduction').not.toMatch(
            /(reduc|cut|lower|drop)\w*[^.]{0,40}(word error rate|\bWER\b)|(word error rate|\bWER\b)[^.]{0,25}(reduc|cut|drop)/i,
          )
        }
      })

      if (design.flow && !REWRITTEN.has(slug) && !projectNotes[slug]) {
        it('keeps every item and number from the old portfolio write-up', () => {
          const old = oldPortfolio[slug]
          expect(old, `no old write-up for ${slug}`).toBeTruthy()
          const p = projectBySlug[slug]
          const hay = normalise(allStrings([design, p.kpis, p.metrics]).map(plain).join(' \n '))
          const retired = RETIRED[slug] ?? { items: [], numbers: [] }
          for (const [group, items] of Object.entries(old.keep)) {
            for (const item of items) {
              if (retired.items.includes(item)) continue
              const n = normalise(item)
              if (n) expect(hay.includes(n), `${group}: "${item}" is missing`).toBe(true)
            }
          }
          const have = new Set(allStrings([design, p.kpis, p.metrics]).flatMap((s) => numberTokens(plain(s))))
          const lost = old.numbers.filter((n) => !have.has(n) && !retired.numbers.includes(n))
          expect(lost, 'old numbers not carried over').toEqual([])
        })
      }

      it('renders with no hard-coded fills and an accessible name on every diagram', () => {
        const html = renderToStaticMarkup(createElement(SystemDesign, { design, project: projectBySlug[slug] }))
        expect(html).not.toMatch(/fill="#/)
        for (const svg of html.match(/<svg[^>]*role="img"[^>]*>[\s\S]*?<\/svg>/g) ?? []) {
          expect(svg).toMatch(/<title[^>]*>[^<]+<\/title>/)
          expect(svg).toMatch(/<desc[^>]*>[^<]+<\/desc>/)
        }
      })
    })
  }
})

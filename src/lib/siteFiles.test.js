import { describe, expect, it } from 'vitest'
import { projects } from '../data/projects.js'
import { SITE, canonicalFor } from './pages.js'
import { siteFiles, sitemapUrls } from './siteFiles.js'

describe('files for search engines and AI', () => {
  it('lists each page once, at its canonical address', () => {
    expect(new Set(sitemapUrls).size).toBe(sitemapUrls.length)
    for (const url of sitemapUrls) expect(canonicalFor(url.slice(SITE.length))).toBe(url)
  })

  it('covers every project with a demo, and leaves out the ones without', () => {
    for (const p of projects) {
      const shown = p.status !== 'upcoming'
      expect(sitemapUrls.includes(`${SITE}/projects/${p.slug}`), p.slug).toBe(shown)
      expect(siteFiles['llms.txt'].includes(`${SITE}/projects/${p.slug})`), p.slug).toBe(shown)
    }
  })

  it('writes a sitemap without raw & or < in the addresses', () => {
    const locs = [...siteFiles['sitemap.xml'].matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
    expect(locs).toEqual(sitemapUrls)
    for (const l of locs) expect(l).not.toMatch(/[&<>\s]/)
  })

  it('points robots.txt at the sitemap and leaves no blanks in llms.txt', () => {
    expect(siteFiles['robots.txt']).toContain(`Sitemap: ${SITE}/sitemap.xml`)
    expect(siteFiles['llms.txt']).not.toMatch(/undefined|null|\[object/)
  })
})

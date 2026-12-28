import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import Hero from '../Hero.jsx'
import { links } from '../../lib/links.js'

// Built from parts so this file never contains the guarded strings themselves (designRules guard).
const WORK_MAIL = new RegExp(['oto', 'capital', '\\.in'].join(''), 'i')
const WRONG_DEGREE = ['Computer', 'Science'].join(' ')

// The hero's 3D desk opens demos through the router, as it does on the site.
const html = renderToStaticMarkup(h(MemoryRouter, null, h(Hero)))
const src = readFileSync(new URL('../Hero.jsx', import.meta.url), 'utf8')
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()

describe('Hero identity', () => {
  it('has no eyebrow and no middle dot', () => {
    expect(html).not.toContain('eyebrow')
    expect(text(html)).not.toContain('·')
    expect(src).not.toContain('·')
  })
  it('opens with the full name and current employer at --i 0, the name set apart', () => {
    const role = html.match(/<p class="hero-role hero-line" style="--i:0">([\s\S]*?)<\/p>/)
    expect(role).not.toBeNull()
    expect(role[1]).toContain('<span class="hero-name">Harshal Bhambhani</span>')
    expect(text(role[1]).replace(' ,', ',')).toBe('Harshal Bhambhani, AI Engineer at OTO Capital')
    expect(html).toContain('Harshal Bhambhani')
    expect(html).toContain('OTO Capital')
  })
  it('adds one short muted background line (the degree detail lives in Experience and About)', () => {
    const bg = html.match(/<p class="hero-background hero-line" style="--i:1">([\s\S]*?)<\/p>/)
    expect(bg).not.toBeNull()
    expect(text(bg[1])).toBe('Previously at Standard Chartered GBS. BITS Pilani Hyderabad, class of 2026.')
  })
  it('never names the wrong degree, the work email or CGPA', () => {
    expect(html).not.toContain(WRONG_DEGREE)
    expect(html).not.toMatch(WORK_MAIL)
    expect(html).not.toMatch(/cgpa/i)
  })
  it('keeps hero-line order sequential', () => {
    const order = [...html.matchAll(/hero-line[^"]*" style="--i:(\d)/g)].map((m) => Number(m[1]))
    expect(order).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
  })
  it('first action is Start here, a filled link to #start with no arrow', () => {
    const actions = html.match(/<div class="hero-actions[^>]*>([\s\S]*)<\/div>\s*<\/div>\s*<div class="hero-card/)[1]
    const first = actions.match(/<a [^>]*>[\s\S]*?<\/a>/)[0]
    expect(first).toMatch(/class="btn btn-primary" href="#start"/)
    expect(text(first)).toBe('Start here')
    expect(actions.match(/btn-primary/g).length).toBe(1)
  })
  it('has the résumé link with new-tab text, and a short Copy email action that falls back to mailto', () => {
    expect(html).toMatch(new RegExp(`href="${links.resume}" target="_blank" rel="noopener noreferrer">Résumé \\(PDF\\)<span class="sr-only"> \\(opens in a new tab\\)</span>`))
    const email = html.match(/<a class="btn hero-email"[^>]*>([\s\S]*?)<\/a>/)
    expect(email[0]).toContain(`href="mailto:${links.email}"`)
    expect(text(email[1])).toBe(`Copy email : ${links.email}`)
  })
  it('ends the actions with quiet GitHub and LinkedIn text links that open in a new tab', () => {
    const social = html.match(/<span class="hero-social">([\s\S]*?)<\/span><\/div>/)[1]
    for (const [href, label] of [[links.github, 'GitHub'], [links.linkedin, 'LinkedIn']]) {
      expect(social).toContain(`<a href="${href}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only"> (opens in a new tab)</span></a>`)
    }
  })
  it('wraps the profile card in the avatar, plus a badge for phones', () => {
    expect(html).toContain('class="avatar"')
    expect(html).toContain('class="avatar-badge"')
    expect(html).toMatch(/class="avatar-lid"><div class="a-depth a-depth-near"><figure class="terminal"/)
  })
})

describe('Hero emphasis and proof', () => {
  it('has exactly one highlighter mark, on "follow the policy"', () => {
    expect(html.match(/<mark class="hl"/g)).toHaveLength(1)
    expect(html).toMatch(/<mark class="hl" style="--hl-delay:850ms">follow the policy<\/mark>/)
  })
  it('keeps the sub sentence as plain text with no stickers', () => {
    const sub = html.match(/<p class="hero-sub[^>]*>([\s\S]*?)<\/p>/)[1]
    expect(text(sub)).toBe('I read the rulebook first, then build agents that work inside it, and test them until I trust them.')
    expect(html).not.toContain('a-sticker')
  })
  it('links one proof line to the Negotiation Gate system design', () => {
    const proof = html.match(/<p class="hero-proof hero-line" style="--i:4">([\s\S]*?)<\/p>/)[1]
    expect(proof).toMatch(/^<a href="\/projects\/negotiation-gate\/system-design"[^>]*>/)
    expect(text(proof)).toBe('A collections voice agent live for 5 lenders in 10 languages; 49 live-call defects, each pinned by a regression check.')
  })
  it('puts the proof line straight after the headline, before the sub sentence', () => {
    expect(html.indexOf('hero-proof')).toBeGreaterThan(html.indexOf('</h1>'))
    expect(html.indexOf('hero-proof')).toBeLessThan(html.indexOf('hero-sub'))
  })
  it('makes the avatar card a parallax host with a far and a near layer', () => {
    // The 2D card sits inside the 3D desk stage (three/DeskHero.jsx), which keeps it as the fallback.
    expect(html).toMatch(/class="hero-card hero-line a-parallax" style="--i:7"><div class="desk-stage" data-mode="flat"><div class="desk-poster" aria-hidden="true">.*?<\/div><div class="desk-flat"><div class="a-depth"><div class="avatar">/)
    expect(src).toContain('usePointerParallax(cardRef)')
  })
  it('leaves the hand-drawn signature to About', () => {
    expect(html).not.toContain('a-sign')
    expect(src).not.toContain('Signature')
  })
})

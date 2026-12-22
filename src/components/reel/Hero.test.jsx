import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import Hero from '../Hero.jsx'
import { links } from '../../lib/links.js'

// Built from parts so this file never contains the work domain itself (designRules guard).
const WORK_MAIL = new RegExp(['oto', 'capital'].join(''), 'i')

// The hero's 3D desk opens demos through the router, as it does on the site.
const html = renderToStaticMarkup(h(MemoryRouter, null, h(Hero)))
const src = readFileSync(new URL('../Hero.jsx', import.meta.url), 'utf8')
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()

describe('Hero shortcut to proof', () => {
  it('has no eyebrow and no middle dot', () => {
    expect(html).not.toContain('eyebrow')
    expect(text(html)).not.toContain('·')
    expect(src).not.toContain('·')
  })
  it('opens with a plain role line at --i 0', () => {
    expect(html).toMatch(/<p class="hero-role hero-line" style="--i:0">[\s\S]*AI engineer building voice and LLM agents for regulated finance/)
  })
  it('keeps hero-line order 0..5', () => {
    const order = [...html.matchAll(/hero-line[^"]*" style="--i:(\d)/g)].map((m) => Number(m[1]))
    expect(order).toEqual([0, 1, 2, 3, 4, 5])
  })
  it('first action is Start here, a filled link to #start with no arrow', () => {
    const actions = html.match(/<div class="hero-actions[^>]*>([\s\S]*)<\/div>\s*<\/div>\s*<div class="hero-card/)[1]
    const first = actions.match(/<a [^>]*>[\s\S]*?<\/a>/)[0]
    expect(first).toMatch(/class="btn btn-primary" href="#start"/)
    expect(text(first)).toBe('Start here')
    expect(actions.match(/btn-primary/g).length).toBe(1)
  })
  it('has the résumé link with new-tab text, and the email', () => {
    expect(html).toMatch(new RegExp(`href="${links.resume}" target="_blank" rel="noopener noreferrer">Résumé \\(PDF\\)<span class="sr-only"> \\(opens in a new tab\\)</span>`))
    expect(html).toContain(`mailto:${links.email}`)
    expect(html).not.toMatch(WORK_MAIL)
  })
  it('no longer links GitHub or LinkedIn from the hero', () => {
    expect(html).not.toContain(links.github)
    expect(html).not.toContain(links.linkedin)
  })
  it('wraps the profile card in the avatar, plus a badge for phones', () => {
    expect(html).toContain('class="avatar"')
    expect(html).toContain('class="avatar-badge"')
    expect(html).toMatch(/class="avatar-lid"><div class="a-depth a-depth-near"><figure class="terminal"/)
  })
})

describe('Hero animations (round 2)', () => {
  it('keeps the sub sentence as plain text with two decorative stickers beside rulebook and the test phrase', () => {
    const sub = html.match(/<p class="hero-sub[^>]*>([\s\S]*?)<\/p>/)[1]
    expect(text(sub).replace(/ \./, '.')).toBe('I read the rulebook first, then build agents that work inside it, and test them until I trust them.')
    const stickers = [...sub.matchAll(/<span class="a-sticker a-sticker-(\w+)"[^>]*aria-hidden="true"/g)].map((m) => m[1])
    expect(stickers).toEqual(['rulebook', 'check'])
    expect(sub).toMatch(/rulebook<span class="a-sticker/)
  })
  it('makes the avatar card a parallax host with a far and a near layer', () => {
    // The 2D card sits inside the 3D desk stage (three/DeskHero.jsx), which keeps it as the fallback.
    expect(html).toMatch(/class="hero-card hero-line a-parallax" style="--i:5"><div class="desk-stage" data-mode="flat"><div class="desk-flat"><div class="a-depth"><div class="avatar">/)
    expect(src).toContain('usePointerParallax(cardRef)')
  })
  it('draws the name under the card, below the h1 in the DOM, with a text alternative', () => {
    const sign = html.match(/<p class="a-sign">([\s\S]*?)<\/p>/)
    expect(sign).not.toBeNull()
    expect(sign[1]).toMatch(/<span class="sr-only">Harshal<\/span><svg class="a-sign-svg"[^>]*aria-hidden="true"/)
    expect(html.indexOf('a-sign')).toBeGreaterThan(html.indexOf('</h1>'))
    expect(html.indexOf('a-sign')).toBeGreaterThan(html.indexOf('class="avatar"'))
  })
})

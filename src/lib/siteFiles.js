// robots.txt, sitemap.xml and llms.txt, written at build time (vite.config.js) from the same lists the
// pages use, so a new project shows up in search and AI answers without anyone editing a file.
import { featured } from '../data/featured.js'
import { projects } from '../data/projects.js'
import { links } from './links.js'
import { SITE, pages } from './pages.js'

// A project that has no demo yet stays out: its page only says "in progress".
const ready = projects.filter((p) => p.status !== 'upcoming')
const top = featured.map((f) => ready.find((p) => p.slug === f.slug)).filter(Boolean)
const rest = ready.filter((p) => !top.includes(p))

/** Every page a search engine should list, as full addresses. */
export const sitemapUrls = [
  `${SITE}/`,
  ...pages.map((p) => `${SITE}${p.to}`),
  ...ready.flatMap((p) => [`${SITE}/projects/${p.slug}`, `${SITE}/projects/${p.slug}/system-design`]),
]

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`

const item = (p) =>
  [
    `- [${p.title}](${SITE}/projects/${p.slug}): ${p.summary}`,
    `[System design](${SITE}/projects/${p.slug}/system-design).`,
    p.liveApp && `[Live app](${p.liveApp}).`,
    p.repo && `[Code](${p.repo}).`,
  ]
    .filter(Boolean)
    .join(' ')

const llms = `# Harshal Bhambhani

> AI engineer. Voice and LLM agents for regulated finance, each project with a demo and its system design.

Contact: ${links.email}

## About

- [Experience and skills](${SITE}/experience)
- [About](${SITE}/about)
- [Résumé (PDF)](${SITE}/resume.pdf)
- [GitHub](${links.github})
- [LinkedIn](${links.linkedin})

## Main projects

${top.map(item).join('\n')}

## More projects

${rest.map(item).join('\n')}
`

export const siteFiles = { 'robots.txt': robots, 'sitemap.xml': sitemap, 'llms.txt': llms }

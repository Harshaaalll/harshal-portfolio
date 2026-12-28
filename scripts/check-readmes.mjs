// Do the numbers on the site still match the projects' GitHub READMEs?  node scripts/check-readmes.mjs
// Lists every number in src/data/readmeNumbers.js that the live README no longer contains. Exits 1 if any.
import { readmeNumbers } from '../src/data/readmeNumbers.js'
import { projectBySlug } from '../src/data/projects.js'

let stale = 0
for (const [slug, numbers] of Object.entries(readmeNumbers)) {
  const { title, repo } = projectBySlug[slug]
  const res = await fetch(`${repo.replace('github.com', 'raw.githubusercontent.com')}/HEAD/README.md`)
  if (!res.ok) throw new Error(`${title}: README answered ${res.status}`)
  const text = await res.text()
  const gone = numbers.filter((n) => !new RegExp(`(?<![\\d.,])${n.replace(/\./g, '\\.')}(?![\\d]|[.,]\\d)`).test(text))
  if (gone.length) stale++
  console.log(`${title}: ${gone.length ? `not in the README any more: ${gone.join(', ')}` : `all ${numbers.length} numbers found`}`)
}
process.exit(stale ? 1 : 0)

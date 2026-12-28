// Do the numbers on the site still match the projects' GitHub READMEs?  node scripts/check-readmes.mjs
// Lists every number in src/data/readmeNumbers.js that the live README no longer contains. Exits 1 if any.
// It also lists each project's commits since the site was last updated (readmeSynced); those do not fail the check.
import { readmeNumbers, readmeSynced } from '../src/data/readmeNumbers.js'
import { projectBySlug } from '../src/data/projects.js'

let stale = 0
for (const [slug, numbers] of Object.entries(readmeNumbers)) {
  const { title, repo } = projectBySlug[slug]
  const res = await fetch(`${repo.replace('github.com', 'raw.githubusercontent.com')}/HEAD/README.md`)
  if (!res.ok) throw new Error(`${title}: README answered ${res.status}`)
  // Sanwaad keeps its detailed tables in GUIDE.md.
  const guide = await fetch(`${repo.replace('github.com', 'raw.githubusercontent.com')}/HEAD/GUIDE.md`)
  const text = (await res.text()) + (guide.ok ? await guide.text() : '')
  const gone = numbers.filter((n) => !new RegExp(`(?<![\\d.,])${n.replace(/\./g, '\\.')}(?![\\d]|[.,]\\d)`).test(text))
  if (gone.length) stale++
  console.log(`${title}: ${gone.length ? `not in the README any more: ${gone.join(', ')}` : `all ${numbers.length} numbers found`}`)

  const cmp = await fetch(`${repo.replace('github.com', 'api.github.com/repos')}/compare/${readmeSynced[slug]}...HEAD`)
  if (!cmp.ok) {
    console.log(`  could not list new commits (GitHub answered ${cmp.status})`)
    continue
  }
  const { commits } = await cmp.json()
  for (const c of commits) console.log(`  new since last sync: ${c.sha.slice(0, 7)} ${c.commit.message.split('\n')[0]}`)
}
process.exit(stale ? 1 : 0)

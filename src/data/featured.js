// Start here: the flagship projects, in order, and which of each project's existing metrics to show.
// Numbers are never retyped here: `metrics` holds indices into that project's `metrics` in projects.js,
// and featuredProjects() resolves the values at runtime.
import { projectBySlug } from './projects.js'

// Production work first: Negotiation Gate re-creates the agent that is live at OTO Capital.
export const featured = [
  { slug: 'negotiation-gate', metrics: [1, 3, 2] },
  { slug: 'sanwaad', metrics: [1, 2] },
  { slug: 'voice-agent-audit', metrics: [1, 0] },
  { slug: 'regrag', metrics: [0, 1] },
]

/** [{ slug, project, metrics: [{ id, value, label }] }] for every featured slug that exists in projects.js. */
export function featuredProjects(list = featured, bySlug = projectBySlug) {
  return list
    .map(({ slug, metrics }) => {
      const project = bySlug[slug]
      if (!project) return null
      const picked = metrics.map((i) => project.metrics?.[i]).filter(Boolean)
      return { slug, project, metrics: picked }
    })
    .filter(Boolean)
}

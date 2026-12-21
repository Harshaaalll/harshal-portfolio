/**
 * Demo registry (SPEC §5). Shipping a demo = adding a folder `src/demos/<slug>/index.jsx`.
 * Nothing in this file needs editing when a demo is added.
 *
 * CONTRACT: `src/demos/<slug>/index.jsx` default-exports `{ meta, Demo, design }`.
 *
 * @typedef {Object} DemoStep
 * @property {string} title  Short imperative, e.g. "Import".
 * @property {string} body   One or two plain sentences.
 *
 * @typedef {Object} DemoMeta
 * @property {string} slug         Must equal the folder name and a slug in src/data/projects.js.
 * @property {DemoStep[]} steps    3 to 4 steps, shown as the numbered stepper above the demo.
 *
 * @typedef {Object} DesignNode
 * @property {string} id
 * @property {string} lane   One of swimlanes.lanes.
 * @property {string} title
 * @property {string} [sub]  Small second line.
 *
 * @typedef {Object} Design   Data for the System design page (SPEC §6).
 * @property {string} headline
 * @property {string} intro
 * @property {{ lanes: string[], nodes: DesignNode[], edges: {from: string, to: string, label?: string}[] }} swimlanes
 *           Nodes render top to bottom in array order within their lane column.
 * @property {{ from: string, to: string, label: string }[]} sequence   `from`/`to` are participant names;
 *           participants appear left to right in order of first mention.
 * @property {{ entity: string, fields: string[] }[]} dataModel
 * @property {{ title: string, body: string }[]} decisions
 * @property {string} [demoDiffers]  "How this demo differs": what runs in the browser vs the original.
 * Also optional: tldr, flow, workflow, info, insights. Full schema and rules: docs/SYSTEM_DESIGN_SPEC.md §3.
 *
 * `Demo` is a React component rendered inside the shared DemoLayout (which already shows the title,
 * mode badge, links and stepper). It receives `{ project, meta }` as props. It must include at least
 * one SampleButton, a live interactive core, a result view, and a WhatHappened panel. Use
 * `<Prepared />` next to any output that is not computed live. Shared pieces:
 * `import { SampleButton, WhatHappened, Prepared } from '../../components/demo-kit.jsx'`.
 */

const modules = import.meta.glob('./*/index.jsx')

const slugFromPath = (path) => path.split('/')[1]

/** Slugs that have a demo folder. */
export const demoSlugs = new Set(Object.keys(modules).map(slugFromPath))

const loaders = Object.fromEntries(Object.entries(modules).map(([path, load]) => [slugFromPath(path), load]))

const cache = new Map()

/** Resolves to `{ meta, Demo, design }`, or null if the slug has no demo folder. */
export function loadDemo(slug) {
  const load = loaders[slug]
  if (!load) return Promise.resolve(null)
  if (!cache.has(slug)) {
    cache.set(
      slug,
      load().then((m) => m.default ?? m).catch((err) => {
        cache.delete(slug)
        throw err
      }),
    )
  }
  return cache.get(slug)
}

/** Card status: live once a demo folder exists, otherwise the data's status. */
export function statusOf(project) {
  if (project.status === 'upcoming') return demoSlugs.has(project.slug) ? 'live' : 'upcoming'
  return demoSlugs.has(project.slug) ? 'live' : project.status
}

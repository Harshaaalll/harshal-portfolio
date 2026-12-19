// Visual QA sheet: every cover in a grid with its slug. Not routed.
import { covers } from './index.js'
import { projects } from '../data/projects.js'

export default function CoverGallery() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24, padding: 24 }}>
      {projects.map(({ slug }) => {
        const C = covers[slug]
        return (
          <figure key={slug} style={{ margin: 0 }}>
            <div style={{ borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 2px rgb(0 0 0 / .04), 0 8px 24px rgb(0 0 0 / .06)' }}>
              {C ? <C /> : <p style={{ padding: 24 }}>Missing cover</p>}
            </div>
            <figcaption style={{ fontFamily: 'ui-monospace, Consolas, monospace', fontSize: 13, marginTop: 8 }}>{slug}</figcaption>
          </figure>
        )
      })}
    </div>
  )
}

export { CoverGallery }

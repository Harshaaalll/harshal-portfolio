import { accentVar } from '../lib/links.js'

/** Used when a project has no designed cover yet: accent panel, big title, slow-moving grid. */
export default function CoverFallback({ project }) {
  return (
    <div className="cover-fallback" style={{ '--c': accentVar(project.accent) }} aria-hidden="true">
      <svg className="cover-fallback-grid" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={`g-${project.slug}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect className="grid-rect" x="-24" y="-24" width="448" height="348" fill={`url(#g-${project.slug})`} />
      </svg>
      <span className="cover-fallback-cat">{project.category}</span>
      <span className="cover-fallback-title">{project.title}</span>
    </div>
  )
}

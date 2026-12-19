import { useEffect, useRef, useState } from 'react'
import { PAGE, TYPE_LABEL } from './page.js'

const TYPE_COLOR = { heading: '#2f6fbf', meta: '#6d5bd0', paragraph: '#0e8a76', 'table-header': '#c9862b', 'table-cell': '#c9862b', signature: '#c2546f', footer: '#6d5bd0' }

/** Renders blocks at fixed page positions. `fits[id]` holds the live wrap result for each block. */
export function PageView({ blocks, fits, order, showBoxes, showOrder, revealed, selected, onSelect, lang }) {
  const ref = useRef(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / PAGE.w))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const pct = (v, total) => `${(v / total) * 100}%`
  const centers = order.map((b) => [b.x + b.w / 2, b.y + b.h / 2])

  return (
    <div className="atf-page" ref={ref} lang={lang}>
      {blocks.map((b, i) => {
        const f = fits[b.id]
        if (!f) return null
        const status = f.overflow ? 'over' : f.shrunk ? 'shrunk' : 'ok'
        return (
          <button
            key={b.id}
            type="button"
            className={`atf-block atf-${b.type} is-${status}${showBoxes && revealed ? ' show-box' : ''}${selected === b.id ? ' is-selected' : ''}`}
            style={{
              left: pct(b.x, PAGE.w), top: pct(b.y, PAGE.h), width: pct(b.w, PAGE.w), height: pct(b.h, PAGE.h),
              '--c': TYPE_COLOR[b.type], '--d': `${i * 35}ms`,
              fontSize: `${f.size * scale}px`, fontWeight: b.weight, lineHeight: `${f.size * f.lh * scale}px`, padding: `${4 * scale}px`,
            }}
            onClick={() => onSelect(b.id)}
            aria-label={`${TYPE_LABEL[b.type]}${f.overflow ? ', text overflows its box' : ''}. Select to edit.`}
          >
            {f.lines.map((l, j) => <span key={j} className="atf-line">{l}</span>)}
            {showBoxes && revealed && f.overflow && <span className="atf-warn" aria-hidden="true">!</span>}
          </button>
        )
      })}
      <SignLine blocks={blocks} scale={scale} />
      {showOrder && revealed && (
        <svg className="atf-order" viewBox={`0 0 ${PAGE.w} ${PAGE.h}`} preserveAspectRatio="none" aria-hidden="true">
          <polyline points={centers.map((c) => c.join(',')).join(' ')} />
          {centers.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r="9" />
              <text textAnchor="middle" dy="3.5">{i + 1}</text>
            </g>
          ))}
        </svg>
      )}
    </div>
  )
}

/** A drawn signature line inside the signature box: decoration, not text. */
function SignLine({ blocks, scale }) {
  const s = blocks.find((b) => b.type === 'signature')
  if (!s) return null
  return <span className="atf-sigline" aria-hidden="true" style={{ left: `${(s.x / PAGE.w) * 100}%`, top: `${((s.y - 8) / PAGE.h) * 100}%`, width: `${(s.w / PAGE.w) * 100}%`, height: `${scale}px` }} />
}

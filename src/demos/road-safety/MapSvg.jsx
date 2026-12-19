import { PLACES, MAP, project } from './gazetteer.js'

const ANCHORS = new Set(['Charminar', 'Secunderabad', 'Gachibowli', 'Shamshabad', 'Kompally', 'Uppal', 'Miyapur'])
const P = (lat, lon) => project(lat, lon).map((v) => v.toFixed(1)).join(' ')
const MUSI = `M ${P(17.392, 78.31)} Q ${P(17.37, 78.37)} ${P(17.376, 78.42)} T ${P(17.368, 78.48)} T ${P(17.372, 78.53)} T ${P(17.39, 78.59)}`

/**
 * Schematic map of Hyderabad drawn by hand: not to scale, no tiles, no external requests.
 * pins: [{ key, id, place, level, label }]. Several pins at one place fan out in a small circle.
 */
export default function MapSvg({ pins, selected, onSelect, showPins }) {
  const [cx, cy] = project(17.405, 78.455)
  const [lx, ly] = project(17.424, 78.474)
  const [mx, my] = project(17.358, 78.33)
  const byPlace = {}
  const placed = pins.map((p) => {
    const k = p.place.name
    const i = (byPlace[k] = (byPlace[k] ?? -1) + 1)
    const [x, y] = project(p.place.lat, p.place.lon)
    const a = i * 2.1
    return { ...p, x: x + (i ? Math.cos(a) * 9 : 0), y: y + (i ? Math.sin(a) * 9 : 0) }
  })
  const pinned = new Set(pins.map((p) => p.place.name))
  return (
    <svg className="rs-map" viewBox={`0 0 ${MAP.w} ${MAP.h}`} role="group" aria-label="Schematic map of Hyderabad with accident pins">
      <rect x="1" y="1" width={MAP.w - 2} height={MAP.h - 2} rx="12" className="rs-land" />
      <g aria-hidden="true">
        <ellipse cx={cx} cy={cy} rx="150" ry="132" className="rs-orr" />
        <text x={cx + 106} y={cy - 104} className="rs-note">Outer Ring Road</text>
        <path d={MUSI} className="rs-river" />
        <text x={mx} y={my} className="rs-note">Musi river</text>
        <ellipse cx={lx} cy={ly} rx="9" ry="13" className="rs-lake" />
        <text x={lx + 12} y={ly + 4} className="rs-note">Hussain Sagar</text>
        {PLACES.map((p) => {
          const [x, y] = project(p.lat, p.lon)
          return (
            <g key={p.name}>
              <circle cx={x} cy={y} r="2.6" className="rs-dot" />
              {(ANCHORS.has(p.name) || (showPins && pinned.has(p.name))) && (
                <text x={x + 8} y={y + 3.5} className={`rs-label${pinned.has(p.name) && showPins ? ' is-pinned' : ''}`}>{p.name}</text>
              )}
            </g>
          )
        })}
        <g transform={`translate(${MAP.w - 30} 34)`}>
          <path d="M 0 -14 L 6 4 L 0 0 L -6 4 Z" className="rs-north" />
          <text y="16" textAnchor="middle" className="rs-note">N</text>
        </g>
        <text x="14" y={MAP.h - 10} className="rs-note">Schematic, not to scale · approximate positions</text>
      </g>
      {showPins && placed.map((p, i) => (
        <g
          key={p.key}
          className={`rs-pin rs-${p.level.toLowerCase()}${selected === p.id ? ' is-on' : ''}`}
          transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
          tabIndex={0}
          role="button"
          aria-label={`${p.level} incident at ${p.place.name}: ${p.label}`}
          aria-pressed={selected === p.id}
          onClick={() => onSelect(p.id)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(p.id) } }}
        >
          {selected === p.id && <circle r="13" className="rs-ring" />}
          <g className="rs-drop" style={{ animationDelay: `${i * 70}ms` }}>
            <path d="M 0 0 C -2 -5 -7 -8 -7 -13 A 7 7 0 1 1 7 -13 C 7 -8 2 -5 0 0 Z" />
            <circle cy="-13" r="2.6" className="rs-pin-eye" />
          </g>
        </g>
      ))}
    </svg>
  )
}

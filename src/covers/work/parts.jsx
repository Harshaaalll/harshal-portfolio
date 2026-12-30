// Small shared pieces for the work pictures.
import { mat } from '../Frame.jsx'

/** A table seen from the front: the wall stops at y and the table top runs down from there, with a lit edge and faint grain. */
export function Desk({ id, y, dark = false }) {
  const g = `cv-${id}-desk`
  const [top, bottom, edge, grain] = dark ? ['#27313a', '#12181c', '#4a5862', '#000'] : ['#dccdb0', '#c2ad88', '#f6ecd8', '#6b5330']
  const h = 400 - y
  return (
    <>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect x="0" y={y - 14} width="640" height="14" fill="#000" opacity={dark ? 0.18 : 0.05} />
      <rect x="0" y={y} width="640" height={h} fill={`url(#${g})`} />
      <rect x="0" y={y} width="640" height="2" fill={edge} opacity=".7" />
      <g fill="none" stroke={grain} strokeOpacity={dark ? 0.25 : 0.13} strokeWidth="1">
        {[0.22, 0.48, 0.74].map((f, i) => (
          <path key={f} d={`M0 ${y + h * f} C 160 ${y + h * f + (i % 2 ? -5 : 5)}, 420 ${y + h * f + (i % 2 ? 6 : -4)}, 640 ${y + h * f + 2}`} />
        ))}
      </g>
    </>
  )
}

/** A slotted screw head. */
export const Screw = ({ id, x, y, r = 5, turn = 30 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cy="1" r={r + 1} fill="#000" opacity=".3" />
    <circle r={r} fill={mat(id, 'knob')} />
    <path d={`M${-r * 0.7} 0 H${r * 0.7}`} stroke="#000" strokeOpacity=".55" strokeWidth={r * 0.32} transform={`rotate(${turn})`} />
  </g>
)

/** Brass, lit from the left. Put it in a picture's <defs> and use mat(id, 'brass'). */
export const Brass = ({ id }) => (
  <linearGradient id={`cv-${id}-brass`}>
    <stop offset="0" stopColor="#7f5a14" />
    <stop offset=".35" stopColor="#f7d98a" />
    <stop offset=".6" stopColor="#c9962b" />
    <stop offset="1" stopColor="#6b4a10" />
  </linearGradient>
)

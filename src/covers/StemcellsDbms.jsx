import { Cover, ACCENT_LIGHT, CREAM, NIGHT_2 } from './Frame.jsx'

const A = ACCENT_LIGHT.blue
const RH = 22
// [x, y, width, rows, linkedRow]
const T = [
  [44, 74, 150, 6, 2],
  [252, 60, 160, 5, 3],
  [456, 122, 156, 8, 1],
]
const rowY = (t, r) => T[t][1] + 30 + r * RH + RH / 2
const css = `
.cv-stemcells-dbms .scan{animation:sd-s 5s steps(6) infinite}
@keyframes sd-s{to{transform:translateY(${6 * RH}px)}}
.cv-stemcells-dbms .lnk{stroke-dasharray:6 6;animation:sd-l 1s linear infinite}
@keyframes sd-l{to{stroke-dashoffset:-24}}
.cv-stemcells-dbms .hot{animation:sd-h 2.4s ease-in-out infinite}
@keyframes sd-h{50%{opacity:.35}}
`

function Table({ x, y, w, rows, hot, i }) {
  return (
    <g>
      <rect x={x + 5} y={y + 6} width={w} height={30 + rows * RH} rx="8" fill="#000" opacity=".35" />
      <rect x={x} y={y} width={w} height={30 + rows * RH} rx="8" fill={NIGHT_2} stroke={CREAM} strokeOpacity=".2" />
      <path d={`M${x} ${y + 30} H${x + w}`} stroke={CREAM} strokeOpacity=".25" />
      <circle cx={x + 16} cy={y + 15} r="5" fill="none" stroke={A} strokeWidth="2" />
      <path d={`M${x + 21} ${y + 15} h8 v4`} stroke={A} strokeWidth="2" fill="none" />
      <rect x={x + 36} y={y + 11} width={[60, 70, 54][i]} height="8" rx="2" fill={CREAM} opacity=".85" />
      {Array.from({ length: rows }, (_, r) => {
        const ry = y + 30 + r * RH
        return (
          <g key={r}>
            {r === hot && <rect className="hot" x={x + 2} y={ry + 1} width={w - 4} height={RH - 2} rx="3" fill={A} opacity=".3" />}
            {r > 0 && <path d={`M${x + 8} ${ry} H${x + w - 8}`} stroke={CREAM} strokeOpacity=".08" />}
            <rect x={x + 12} y={ry + 9} width="18" height="4" rx="2" fill={r === hot ? A : CREAM} opacity=".6" />
            <rect x={x + 40} y={ry + 9} width={(w - 60) * [0.8, 0.6, 0.9, 0.5, 0.7][r % 5]} height="4" rx="2" fill={CREAM} opacity={r === hot ? 0.9 : 0.35} />
          </g>
        )
      })}
    </g>
  )
}

export default function StemcellsDbmsCover() {
  const [a, b, c] = T
  return (
    <Cover id="stemcells-dbms" accent="blue" dark title={['StemCells', 'DBMS']} sub="Linked records" size={66} css={css}>
      <g transform="translate(560 66)" fill="none" stroke={A} strokeWidth="2.4">
        <ellipse rx="22" ry="7" />
        <path d="M-22 0 v26 a22 7 0 0 0 44 0 v-26 M-22 13 a22 7 0 0 0 44 0" />
      </g>
      {T.map(([x, y, w, rows, hot], i) => (
        <Table key={x} x={x} y={y} w={w} rows={rows} hot={hot} i={i} />
      ))}
      <g fill="none" stroke={A} strokeWidth="2.4">
        <path className="lnk" d={`M${a[0] + a[2]} ${rowY(0, a[4])} C 226 ${rowY(0, a[4])}, 226 ${rowY(1, b[4])}, ${b[0]} ${rowY(1, b[4])}`} />
        <path className="lnk" d={`M${b[0] + b[2]} ${rowY(1, b[4])} C 434 ${rowY(1, b[4])}, 434 ${rowY(2, c[4])}, ${c[0]} ${rowY(2, c[4])}`} />
      </g>
      <g fill={A}>
        {[[a[0] + a[2], rowY(0, a[4])], [b[0], rowY(1, b[4])], [b[0] + b[2], rowY(1, b[4])], [c[0], rowY(2, c[4])]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" />
        ))}
      </g>
      <rect className="scan" x={a[0] + 2} y={a[1] + 31} width={a[2] - 4} height={RH - 2} rx="3" fill="none" stroke={CREAM} strokeOpacity=".6" strokeWidth="1.5" />
    </Cover>
  )
}

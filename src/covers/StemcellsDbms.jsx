import { Cover, Shadow, mat, ACCENT_LIGHT, CREAM } from './Frame.jsx'

const ID = 'stemcells-dbms'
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
      <Shadow id={ID} x={x + w / 2 + 4} y={y + 36 + rows * RH} rx={w * 0.62} ry={13} />
      <rect x={x - 5} y={y - 5} width={w + 10} height={40 + rows * RH} rx="11" fill={mat(ID, 'bezel')} />
      <rect x={x - 4} y={y - 4} width={w + 8} height={38 + rows * RH} rx="10" fill="none" stroke="#fff" strokeOpacity=".15" />
      <rect x={x} y={y} width={w} height={30 + rows * RH} rx="6" fill={mat(ID, 'glass')} />
      <path d={`M${x} ${y + 30} v-24 a6 6 0 0 1 6 -6 h${w - 12} a6 6 0 0 1 6 6 v24 z`} fill={mat(ID, 'metal')} opacity=".55" />
      {/* a small brass key */}
      <circle cx={x + 16} cy={y + 15} r="5" fill="none" stroke="#e2b25a" strokeWidth="3" />
      <path d={`M${x + 21} ${y + 15} h10 v4 M${x + 27} ${y + 15} v3`} stroke="#e2b25a" strokeWidth="2.4" fill="none" />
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
    <Cover id={ID} accent="blue" dark title={['StemCells', 'DBMS']} sub="Linked records" size={66} css={css}>
      {/* the database: a steel drum with status lights */}
      <g transform="translate(556 50)">
        <ellipse cx="4" cy="54" rx="44" ry="11" fill={mat(ID, 'shadow')} />
        <path d="M-32 0 v48 a32 10 0 0 0 64 0 v-48 z" fill={mat(ID, 'metal')} />
        {[16, 32].map((y) => <path key={y} d={`M-32 ${y} a32 10 0 0 0 64 0`} fill="none" stroke="#0c1013" strokeWidth="2.6" />)}
        {[16, 32].map((y) => <path key={y} d={`M-32 ${y + 2} a32 10 0 0 0 64 0`} fill="none" stroke="#fff" strokeOpacity=".25" />)}
        <ellipse rx="32" ry="10" fill={mat(ID, 'steel')} />
        <ellipse rx="24" ry="6.5" fill="#8a949b" opacity=".6" />
        {[18, 34, 50].map((y) => <circle key={y} cx="14" cy={y} r="2.4" fill="#7fe0c0" />)}
      </g>
      {T.map(([x, y, w, rows, hot], i) => (
        <Table key={x} x={x} y={y} w={w} rows={rows} hot={hot} i={i} />
      ))}
      <g fill="none" stroke="#0a0e11" strokeWidth="9" strokeLinecap="round">
        <path d={`M${a[0] + a[2]} ${rowY(0, a[4])} C 226 ${rowY(0, a[4])}, 226 ${rowY(1, b[4])}, ${b[0]} ${rowY(1, b[4])}`} />
        <path d={`M${b[0] + b[2]} ${rowY(1, b[4])} C 434 ${rowY(1, b[4])}, 434 ${rowY(2, c[4])}, ${c[0]} ${rowY(2, c[4])}`} />
      </g>
      <g fill="none" stroke={A} strokeWidth="3.4">
        <path className="lnk" d={`M${a[0] + a[2]} ${rowY(0, a[4])} C 226 ${rowY(0, a[4])}, 226 ${rowY(1, b[4])}, ${b[0]} ${rowY(1, b[4])}`} />
        <path className="lnk" d={`M${b[0] + b[2]} ${rowY(1, b[4])} C 434 ${rowY(1, b[4])}, 434 ${rowY(2, c[4])}, ${c[0]} ${rowY(2, c[4])}`} />
      </g>
      <g fill={mat(ID, 'knob')}>
        {[[a[0] + a[2], rowY(0, a[4])], [b[0], rowY(1, b[4])], [b[0] + b[2], rowY(1, b[4])], [c[0], rowY(2, c[4])]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="7" />
        ))}
      </g>
      <rect className="scan" x={a[0] + 2} y={a[1] + 31} width={a[2] - 4} height={RH - 2} rx="3" fill="none" stroke={CREAM} strokeOpacity=".6" strokeWidth="1.5" />
    </Cover>
  )
}

import { Cover, Paper, mat, ACCENT, INK } from './Frame.jsx'

// Datasheet pages on the left feed a catalog grid on the right; cells fill in one by one,
// each with a small source pin, and one cell gets a flag.
const ID = 'nvidia-catalog'
const A = ACCENT.teal
const COLS = [356, 418, 480, 542]
const ROWS = [84, 116, 148, 180]
const CELLS = ROWS.flatMap((y, r) => COLS.map((x, c) => ({ x, y, n: r * 4 + c })))
const cell = (n) => {
  const p = 4 + n * 4
  return `@keyframes nc-${n}{0%,${p}%{opacity:0}${p + 4}%,92%{opacity:1}100%{opacity:0}}.cv-nvidia-catalog .k${n}{animation:nc-${n} 8s ease-out infinite}`
}
const css = `
${CELLS.map((c) => cell(c.n)).join('\n')}
.cv-nvidia-catalog .scan{animation:nc-scan 8s linear infinite}
@keyframes nc-scan{0%{transform:translateY(0)}70%{transform:translateY(110px)}100%{transform:translateY(0)}}
.cv-nvidia-catalog .flag{animation:nc-flag 8s ease-out infinite}
@keyframes nc-flag{0%,68%{opacity:0;transform:scale(.4)}74%,92%{opacity:1;transform:scale(1)}100%{opacity:0}}
.cv-nvidia-catalog .flow{stroke-dasharray:4 6;animation:nc-flow 1.6s linear infinite}
@keyframes nc-flow{to{stroke-dashoffset:-20}}
`

export default function NvidiaCatalogCover() {
  return (
    <Cover id={ID} accent="teal" title={['Marketplace', 'Catalog']} sub="Every cell sourced" size={78} css={css}>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${46 + i * 22} ${52 + i * 12})`}>
          <Paper id={ID} x={0} y={0} w={150} h={150} />
          <rect x="14" y="16" width="90" height="9" rx="3" fill={INK} opacity=".7" />
          {[40, 54, 68].map((y) => (
            <rect key={y} x="14" y={y} width="118" height="5" rx="2.5" fill={INK} opacity=".22" />
          ))}
          {[86, 102, 118].map((y) => (
            <g key={y}>
              <rect x="14" y={y} width="50" height="10" fill="#cbbfa8" />
              <rect x="70" y={y} width="62" height="10" fill="#cbbfa8" opacity=".55" />
            </g>
          ))}
        </g>
      ))}
      <g className="scan">
        <rect x="88" y="94" width="154" height="16" rx="8" fill={A} opacity=".16" />
        <rect x="90" y="100" width="150" height="3" rx="1.5" fill={A} opacity=".8" />
      </g>
      <path className="flow" d="M250 150 C 290 150, 300 130, 336 130" stroke={A} strokeWidth="2.5" fill="none" />
      {/* the catalog, on a tablet */}
      <ellipse cx="474" cy="228" rx="160" ry="16" fill={mat(ID, 'shadow')} />
      <rect x="324" y="52" width="292" height="174" rx="15" fill={mat(ID, 'bezel')} />
      <rect x="325" y="53" width="290" height="172" rx="14" fill="none" stroke="#fff" strokeOpacity=".3" />
      <rect x="336" y="64" width="268" height="150" rx="4" fill={mat(ID, 'paper')} />
      <path d="M336 80 v-12 a4 4 0 0 1 4 -4 h260 a4 4 0 0 1 4 4 v12 z" fill={mat(ID, 'acc')} />
      {COLS.map((x) => (
        <path key={x} d={`M${x - 4} 80 V214`} stroke={INK} strokeOpacity=".1" />
      ))}
      {CELLS.map(({ x, y, n }) => (
        <g key={n} className={`k${n}`}>
          <rect x={x + 4} y={y + 4} width="40" height="8" rx="3" fill={INK} opacity=".55" />
          <circle cx={x + 50} cy={y + 8} r="4" fill={mat(ID, 'accBall')} />
        </g>
      ))}
      <g transform="translate(556 142)">
        <g className="a flag">
          <ellipse cx="4" cy="26" rx="14" ry="4" fill={mat(ID, 'shadow')} />
          <path d="M0 -3 V26" stroke="#6b757c" strokeWidth="3" strokeLinecap="round" />
          <path d="M-.6 -3 V26" stroke="#fff" strokeOpacity=".6" />
          <path d="M1 -2 C 8 -6, 14 2, 22 -2 L18 6 L22 13 C 14 17, 8 9, 1 13 Z" fill="#c23f4f" />
          <path d="M1 -2 C 8 -6, 14 2, 22 -2 L20 2 C 14 6, 8 -2, 1 2 Z" fill="#fff" opacity=".3" />
        </g>
      </g>
    </Cover>
  )
}

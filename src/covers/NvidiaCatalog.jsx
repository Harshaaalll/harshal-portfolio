import { Cover, ACCENT, INK, PAPER_2 } from './Frame.jsx'

// Datasheet pages on the left feed a catalog grid on the right; cells fill in one by one,
// each with a small source pin, and one cell gets a flag.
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
    <Cover id="nvidia-catalog" accent="teal" title={['Marketplace', 'Catalog']} sub="Every cell sourced" size={78} css={css}>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${46 + i * 22} ${44 + i * 14})`}>
          <rect width="150" height="150" rx="6" fill="#fffaf0" stroke={INK} strokeOpacity=".25" />
          <rect x="14" y="16" width="90" height="9" rx="3" fill={INK} opacity=".7" />
          {[40, 54, 68].map((y) => (
            <rect key={y} x="14" y={y} width="118" height="5" rx="2.5" fill={INK} opacity=".22" />
          ))}
          {[86, 102, 118].map((y) => (
            <g key={y}>
              <rect x="14" y={y} width="50" height="10" fill={PAPER_2} />
              <rect x="70" y={y} width="62" height="10" fill={PAPER_2} opacity=".6" />
            </g>
          ))}
        </g>
      ))}
      <rect className="scan" x="90" y="100" width="150" height="3" fill={A} opacity=".55" />
      <path className="flow" d="M250 150 C 290 150, 300 130, 336 130" stroke={A} strokeWidth="2.5" fill="none" />
      <rect x="336" y="64" width="268" height="150" rx="8" fill="#fffaf0" stroke={INK} strokeOpacity=".3" />
      <rect x="336" y="64" width="268" height="16" rx="8" fill={A} opacity=".85" />
      {COLS.map((x) => (
        <path key={x} d={`M${x - 4} 80 V214`} stroke={INK} strokeOpacity=".1" />
      ))}
      {CELLS.map(({ x, y, n }) => (
        <g key={n} className={`k${n}`}>
          <rect x={x + 4} y={y + 4} width="40" height="8" rx="3" fill={INK} opacity=".55" />
          <circle cx={x + 50} cy={y + 8} r="3.2" fill={A} />
        </g>
      ))}
      <g transform="translate(556 142)">
        <g className="a flag">
          <path d="M0 0 V22" stroke="#b23b3b" strokeWidth="2.5" />
          <path d="M0 0 H16 L12 6 L16 12 H0 Z" fill="#c2546f" />
        </g>
      </g>
    </Cover>
  )
}

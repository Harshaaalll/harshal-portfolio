import { Cover, Lines, ACCENT, INK, PAPER_2 } from './Frame.jsx'

const A = ACCENT.blue
const PARAS = [70, 128, 186, 244, 302]
const HIT = [1, 3, 4]
const css = `
.cv-lma-clause .hl{transform-origin:left center;animation:lma-hl 6s ease-out infinite}
@keyframes lma-hl{0%,8%{transform:scaleX(0)}20%,92%{transform:scaleX(1)}100%{transform:scaleX(0)}}
.cv-lma-clause .flag{animation:lma-f 6s ease-out infinite}
@keyframes lma-f{0%,14%{transform:translateX(-18px);opacity:0}24%,92%{transform:translateX(0);opacity:1}100%{opacity:0}}
.cv-lma-clause .lens{animation:lma-l 6s ease-in-out infinite}
@keyframes lma-l{0%,100%{transform:translate(0,0)}50%{transform:translate(6px,-4px)}}
`

export default function LmaClauseCover() {
  return (
    <Cover id="lma-clause" accent="blue" title={['LMA Clause', 'Finder']} sub="Clauses worth review" size={66} css={css}>
      <g transform="rotate(-4 470 220)">
        <rect x="384" y="40" width="190" height="360" rx="3" fill={PAPER_2} stroke={INK} strokeOpacity=".2" />
      </g>
      <g transform="rotate(2 500 220)">
        <rect x="420" y="34" width="190" height="372" rx="3" fill="#fdfbf6" stroke={INK} strokeOpacity=".25" />
        {PARAS.map((y, i) => {
          const k = HIT.indexOf(i)
          return (
            <g key={y}>
              {k >= 0 && (
                <>
                  <rect className="a hl" x="432" y={y - 4} width="166" height="52" rx="3" fill={A} opacity=".18" style={{ animationDelay: `${k * 0.7}s` }} />
                  <g className="flag" style={{ animationDelay: `${k * 0.7}s` }}>
                    <path d={`M610 ${y + 2} h18 l-6 8 l6 8 h-18 z`} fill={A} />
                  </g>
                </>
              )}
              <rect x="436" y={y} width={44 + (i % 2) * 20} height="7" rx="2" fill={INK} opacity=".75" />
              <Lines x={436} y={y + 15} w={152} n={3} gap={10} h={4} fill={INK} opacity={k >= 0 ? 0.6 : 0.28} start={i} />
            </g>
          )
        })}
      </g>
      <g className="lens">
        <path d="M318 196 L380 246" stroke={INK} strokeWidth="14" strokeLinecap="round" />
        <circle cx="262" cy="148" r="80" fill="#fdfbf6" stroke={INK} strokeWidth="7" />
        <clipPath id="cv-lma-clause-lens">
          <circle cx="262" cy="148" r="76" />
        </clipPath>
        <g clipPath="url(#cv-lma-clause-lens)">
          <rect className="a hl" x="176" y="112" width="180" height="70" fill={A} opacity=".22" />
          <rect x="196" y="98" width="86" height="12" rx="3" fill={INK} opacity=".8" />
          <Lines x={196} y={124} w={140} n={4} gap={16} h={7} fill={INK} opacity=".6" />
          <rect x="186" y="118" width="5" height="60" fill={A} />
        </g>
        <path d="M212 92 a70 70 0 0 1 40 -14" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".8" />
      </g>
    </Cover>
  )
}

import { Cover, Lines, Paper, mat, ACCENT, INK } from './Frame.jsx'

const ID = 'lma-clause'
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
    <Cover id={ID} accent="blue" title={['LMA Clause', 'Finder']} sub="Clauses worth review" size={66} css={css}>
      <defs>
        <radialGradient id="cv-lma-clause-lens-shade"><stop offset=".62" stopColor="#6f9ccb" stopOpacity="0" /><stop offset="1" stopColor="#2f5f95" stopOpacity=".42" /></radialGradient>
      </defs>
      <g transform="rotate(-4 470 220)">
        <Paper id={ID} x={384} y={40} w={190} h={372} />
      </g>
      <g transform="rotate(2 500 220)">
        <Paper id={ID} x={420} y={34} w={190} h={388} />
        {PARAS.map((y, i) => {
          const k = HIT.indexOf(i)
          return (
            <g key={y}>
              {k >= 0 && (
                <>
                  <rect className="a hl" x="432" y={y - 4} width="166" height="52" rx="3" fill={A} opacity=".18" style={{ animationDelay: `${k * 0.7}s` }} />
                  <g className="flag" style={{ animationDelay: `${k * 0.7}s` }}>
                    <path d={`M607 ${y + 5} h22 l-6 8 l6 8 h-22 z`} fill="#000" opacity=".2" />
                    <path d={`M606 ${y + 2} h22 l-6 8 l6 8 h-22 z`} fill={mat(ID, 'acc')} />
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
        <ellipse cx="282" cy="172" rx="100" ry="92" fill={mat(ID, 'shadow')} />
        <g transform="translate(320 200) rotate(40)">
          <rect x="-6" y="-7" width="26" height="14" fill={mat(ID, 'steel')} />
          <rect x="16" y="-11" width="86" height="22" rx="10" fill={mat(ID, 'dark')} />
          <rect x="22" y="-8" width="74" height="5" rx="2.5" fill="#fff" opacity=".35" />
        </g>
        <circle cx="262" cy="148" r="84" fill={mat(ID, 'steel')} />
        <circle cx="262" cy="148" r="77.5" fill="#3b444a" />
        <circle cx="262" cy="148" r="76" fill="#fffef9" />
        <clipPath id="cv-lma-clause-lens">
          <circle cx="262" cy="148" r="76" />
        </clipPath>
        <g clipPath="url(#cv-lma-clause-lens)">
          <rect className="a hl" x="176" y="112" width="180" height="70" fill={A} opacity=".22" />
          <rect x="196" y="98" width="86" height="12" rx="3" fill={INK} opacity=".8" />
          <Lines x={196} y={124} w={140} n={4} gap={16} h={7} fill={INK} opacity=".6" />
          <rect x="186" y="118" width="5" height="60" fill={A} />
        </g>
        <circle cx="262" cy="148" r="76" fill={mat(ID, 'lens-shade')} />
        <path d="M203 118 a66 66 0 0 1 46 -34 a90 90 0 0 0 -46 34z" fill="#fff" opacity=".9" />
      </g>
    </Cover>
  )
}

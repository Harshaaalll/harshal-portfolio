import { Cover, Screen, Shadow, mat, ACCENT_LIGHT } from '../Frame.jsx'

// Five phones on a shelf, one borrower type on each. They ring in turn: a call that needs no real phone.
// Base state is the finished picture: five phones at rest.
const ID = 'work-sim'
const TONES = [ACCENT_LIGHT.blue, ACCENT_LIGHT.amber, ACCENT_LIGHT.rose, ACCENT_LIGHT.teal, ACCENT_LIGHT.violet]
const Y = 132
const W = 78
const H = 148

const css = `
.cv-work-sim .ph{animation:ws-hop 6s ease-in-out infinite both}
@keyframes ws-hop{0%{transform:translateY(0)}4%{transform:translateY(-16px)}8%{transform:translateY(0)}12%{transform:translateY(-9px)}16%,100%{transform:translateY(0)}}
.cv-work-sim .ring{opacity:0;animation:ws-ring 6s ease-out infinite both}
@keyframes ws-ring{0%{opacity:0}3%,15%{opacity:1}20%,100%{opacity:0}}
`

export default function SimPhones() {
  return (
    <Cover id={ID} accent="blue" css={css}>
      <Shadow id={ID} x={320} y={312} rx={300} ry={13} />
      <rect x="28" y={Y + H + 8} width="584" height="14" rx="3" fill={mat(ID, 'stone')} />
      <rect x="28" y={Y + H + 8} width="584" height="3" rx="1.5" fill="#fff" opacity=".55" />
      {TONES.map((fill, i) => {
        const x = 50 + i * 118
        const delay = { animationDelay: `${i * 1.2}s` }
        return (
          <g key={fill}>
            <g className="ring" style={delay} fill="none" stroke={mat(ID, 'acc')} strokeWidth="6" strokeLinecap="round">
              <path d={`M${x + 17} ${Y - 24} a31 31 0 0 1 44 0`} />
              <path d={`M${x + 3} ${Y - 40} a51 51 0 0 1 72 0`} />
            </g>
            <g className="ph" style={delay}>
              <Screen id={ID} x={x} y={Y} w={W} h={H} edge={6}>
                <circle cx={x + W / 2} cy={Y + 54} r="18" fill={fill} />
                <path d={`M${x + 10} ${Y + 124} a29 30 0 0 1 58 0 z`} fill={fill} />
                <rect x={x + 27} y={Y + 9} width="24" height="5" rx="2.5" fill="#000" opacity=".6" />
              </Screen>
            </g>
          </g>
        )
      })}
    </Cover>
  )
}

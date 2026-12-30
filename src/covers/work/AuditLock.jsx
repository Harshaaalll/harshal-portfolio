import { Cover, Shadow, mat, tone, INK } from '../Frame.jsx'
import { Brass, Desk, Screw } from './parts.jsx'

// A clipboard checklist leans on the wall. Three practices are marked in red, a red tag for each drops into the
// steel box beside it, and the padlock on the box snaps shut.
// Base state is the finished picture: rows marked, box locked.
const ID = 'work-audit'
const c = `cv-${ID}`
const A = tone('amber', false)
const RED = '#c0483c'
const OK = '#0e8a76'
// [width of the line of writing, marked?]
const ROWS = [[128, 0], [104, 1], [136, 1], [92, 0], [118, 1]]
const rowY = (i) => 146 + i * 37
const MARKED = ROWS.map(([, on], i) => (on ? i : -1)).filter((i) => i >= 0)
const SLOT = 488 // the slot in the top of the box
// The clipboard leans 3 degrees. This gives where a point on its paper really is in the picture.
const TILT = (-3 * Math.PI) / 180
const lean = (x, y) => [190 + (x - 190) * Math.cos(TILT) - (y - 344) * Math.sin(TILT), 344 + (x - 190) * Math.sin(TILT) + (y - 344) * Math.cos(TILT)]

const css = `
${MARKED.map((row, k) => {
  const at = 6 + k * 14
  // The tag starts tucked under the paper's right edge on its row, pokes out, then flies to the box.
  const [x, y] = lean(292, rowY(row) + 9).map(Math.round)
  return `.${c} .hl${k}{transform-box:fill-box;transform-origin:left center;animation:wa-hl${k} 10s ease-out infinite}
@keyframes wa-hl${k}{0%,${at}%{transform:scaleX(0)}${at + 4}%,93%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
.${c} .x${k}{stroke-dasharray:1;stroke-dashoffset:0;animation:wa-x${k} 10s ease-out infinite}
@keyframes wa-x${k}{0%,${at + 2}%{stroke-dashoffset:1}${at + 6}%,93%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
.${c} .t${k}{opacity:0;animation:wa-t${k} 10s ease-in-out infinite}
@keyframes wa-t${k}{0%,${at + 5}%{opacity:0;transform:translate(${x - 10}px,${y}px) rotate(-3deg) scale(.4)}${at + 7}%,${at + 9}%{opacity:1;transform:translate(${x}px,${y}px) rotate(-3deg) scale(1)}${at + 14}%{opacity:1;transform:translate(410px,${y - 96}px) rotate(30deg) scale(1)}${at + 18}%{opacity:1;transform:translate(${SLOT}px,136px) rotate(90deg) scale(.9)}${at + 20}%{opacity:1;transform:translate(${SLOT}px,184px) rotate(90deg) scale(.9)}${at + 20.4}%,100%{opacity:0;transform:translate(${SLOT}px,184px) rotate(90deg) scale(.9)}}`
}).join('\n')}
.${c} .body{animation:wa-body 10s ease-in infinite}
@keyframes wa-body{0%,57%{transform:translateY(15px)}61%{transform:translateY(-2px)}63%,93%{transform:translateY(0)}100%{transform:translateY(15px)}}
.${c} .lock{transform-origin:488px 232px;animation:wa-lock 10s ease-in-out infinite}
@keyframes wa-lock{0%,61%{transform:rotate(0)}64%{transform:rotate(3.5deg)}68%{transform:rotate(-2.5deg)}72%{transform:rotate(1.5deg)}76%,100%{transform:rotate(0)}}
`

function Clipboard() {
  return (
    <g transform="rotate(-3 190 344)">
      <rect x="76" y="58" width="240" height="290" rx="10" fill="#000" opacity=".22" />
      <rect x="70" y="52" width="240" height="290" rx="10" fill={mat(ID, 'wood')} />
      <rect x="70.5" y="52.5" width="239" height="289" rx="9.5" fill="none" stroke="#fff" strokeOpacity=".3" />
      <g fill="none" stroke="#5b3a1a" strokeOpacity=".25">
        <path d="M78 120 C 76 200, 82 260, 78 334" />
        <path d="M303 70 C 306 160, 300 250, 304 330" />
      </g>
      {/* two sheets, the top one curling at a corner */}
      <rect x="88" y="88" width="212" height="246" rx="2" fill="#b3a78f" />
      <path d="M84 84 H296 V310 L276 330 H84 Z" fill={mat(ID, 'paper')} stroke="#a99d84" strokeWidth=".8" />
      <path d="M296 310 L276 330 L279 313 Z" fill="#d6cbb4" stroke="#a99d84" strokeWidth=".6" />
      {/* heading */}
      <rect x="100" y="102" width="92" height="8" rx="4" fill={INK} opacity=".5" />
      <rect x="100" y="116" width="58" height="5" rx="2.5" fill={INK} opacity=".25" />
      <path d="M96 132 H284" stroke={INK} strokeOpacity=".2" />
      {ROWS.map(([w, on], i) => {
        const y = rowY(i)
        const k = MARKED.indexOf(i)
        return (
          <g key={i}>
            {on ? <rect className={`hl${k}`} x="94" y={y - 6} width="196" height="31" rx="5" fill={A} fillOpacity=".32" /> : null}
            <rect x="102" y={y} width="19" height="19" rx="3.5" fill="#fffefa" stroke={INK} strokeOpacity=".55" strokeWidth="1.8" />
            <rect x="134" y={y + 2} width={w} height="6" rx="3" fill={INK} opacity=".4" />
            <rect x="134" y={y + 12} width={w * 0.62} height="4.5" rx="2.2" fill={INK} opacity=".22" />
            {on ? (
              <path className={`x${k}`} pathLength="1" d={`M106 ${y + 4} l11 11 M117 ${y + 4} l-11 11`} fill="none" stroke={RED} strokeWidth="3.4" strokeLinecap="round" />
            ) : (
              <path d={`M105.5 ${y + 10} l4.5 5.5 l8.5 -11`} fill="none" stroke={OK} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </g>
        )
      })}
      {/* the clip: spring, plate, two rivets and a hole to hang it by */}
      <rect x="140" y="42" width="100" height="38" rx="7" fill={mat(ID, 'steel')} />
      <rect x="140" y="72" width="100" height="8" rx="4" fill="#000" opacity=".28" />
      <rect x="150" y="34" width="80" height="15" rx="7.5" fill={mat(ID, 'metal')} />
      <rect x="150" y="35" width="80" height="2.5" rx="1.2" fill="#fff" opacity=".4" />
      <circle cx="190" cy="60" r="6" fill="#3d2a14" />
      <Screw id={ID} x={156} y={62} r={3.6} turn={90} />
      <Screw id={ID} x={224} y={62} r={3.6} turn={90} />
    </g>
  )
}

// The top of the box with its slot. Drawn before the tags, so a tag going in passes behind the front of the lid.
function BoxTop() {
  return (
    <g>
      <Shadow id={ID} x={492} y={352} rx={132} ry={10} />
      <path d="M384 152 H592 L602 166 H374 Z" fill="#aebcc7" />
      <path d="M384 152 H592" stroke="#fff" strokeOpacity=".6" />
      <path d="M454 157 H522 L525 162 H451 Z" fill="#0c1013" />
    </g>
  )
}

function Box() {
  return (
    <g>
      {/* a carrying handle on each side */}
      {[[380, -1], [596, 1]].map(([x, way]) => (
        <path key={x} d={`M${x} 250 h${way * 9} a5 5 0 0 1 ${way * 5} 5 v34 a5 5 0 0 1 ${way * -5} 5 h${way * -9}`} fill="none" stroke={mat(ID, 'steel')} strokeWidth="5" />
      ))}
      {/* body and lid */}
      <rect x="380" y="198" width="216" height="150" rx="6" fill={`url(#${c}-box)`} />
      <rect x="380" y="338" width="216" height="10" rx="5" fill="#000" opacity=".28" />
      <rect x="390" y="212" width="196" height="124" rx="4" fill="none" stroke="#000" strokeOpacity=".2" strokeWidth="1.5" />
      <rect x="391" y="213" width="196" height="124" rx="4" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="1.2" />
      <rect x="374" y="164" width="228" height="40" rx="6" fill={`url(#${c}-lid)`} />
      <rect x="374.5" y="164.5" width="227" height="39" rx="5.5" fill="none" stroke="#fff" strokeOpacity=".4" />
      <rect x="374" y="198" width="228" height="6" rx="3" fill="#000" opacity=".3" />
      {[[390, 210], [586, 210], [390, 336], [586, 336]].map(([x, y], i) => <Screw key={i} id={ID} x={x} y={y} r={3.4} turn={i * 50} />)}
      {/* label holder, left blank */}
      <rect x="400" y="226" width="58" height="26" rx="3" fill={mat(ID, 'steel')} />
      <rect x="404" y="230" width="50" height="18" rx="1.5" fill={mat(ID, 'paper')} />
      {/* hasp from the lid, and the staple it closes over */}
      <rect x="475" y="192" width="26" height="50" rx="5" fill={mat(ID, 'steel')} stroke="#000" strokeOpacity=".3" />
      <Screw id={ID} x={488} y={201} r={3} turn={15} />
      <rect x="481" y="222" width="14" height="14" rx="4" fill="#0c1013" />
      <rect x="483" y="224" width="10" height="10" rx="3" fill="none" stroke={mat(ID, 'steel')} strokeWidth="2.6" />
    </g>
  )
}

function Padlock() {
  return (
    <g transform="translate(488 232) scale(.8) translate(-488 -232)">
    <g className="lock">
      {/* the left leg is the long one: it stays in the body when the lock is open */}
      <path d="M470 290 V246 a18 18 0 0 1 36 0 V264" fill="none" stroke="#000" strokeOpacity=".3" strokeWidth="9" transform="translate(2 3)" />
      <path d="M470 290 V246 a18 18 0 0 1 36 0 V264" fill="none" stroke={mat(ID, 'steel')} strokeWidth="9" />
      <path d="M467 258 v-12 a21 21 0 0 1 14 -19" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="2" strokeLinecap="round" />
      <g className="body">
        <rect x="450" y="262" width="80" height="70" rx="11" fill="#000" opacity=".3" transform="translate(3 4)" />
        <rect x="448" y="258" width="80" height="70" rx="11" fill={mat(ID, 'brass')} />
        <rect x="448" y="258" width="80" height="70" rx="11" fill={mat(ID, 'acc')} opacity=".45" />
        <rect x="453" y="263" width="70" height="20" rx="8" fill={mat(ID, 'gloss')} opacity=".55" />
        <path d="M454 296 H522 M454 304 H522 M454 312 H522" stroke="#5c3d0c" strokeOpacity=".22" />
        <rect x="448" y="314" width="80" height="14" rx="7" fill="#000" opacity=".2" />
        <circle cx="488" cy="298" r="12.5" fill={mat(ID, 'steel')} stroke="#000" strokeOpacity=".35" />
        <circle cx="488" cy="295" r="4.2" fill="#15110b" />
        <path d="M485.6 296 h4.8 l1.8 9.5 h-8.4 z" fill="#15110b" />
      </g>
    </g>
    </g>
  )
}

// A red pencil left on the desk.
function Pencil() {
  return (
    <g transform="rotate(-5 170 372)">
      <ellipse cx="176" cy="380" rx="92" ry="4" fill="#000" opacity=".2" />
      <path d="M92 372 l22 -6 v12 z" fill="#e9cfa2" />
      <path d="M92 372 l7 -1.9 v3.8 z" fill={RED} />
      <rect x="114" y="366" width="118" height="12" fill={RED} />
      <rect x="114" y="366" width="118" height="3.5" fill="#fff" opacity=".3" />
      <rect x="114" y="374.5" width="118" height="3.5" fill="#000" opacity=".2" />
      <rect x="232" y="366" width="14" height="12" fill={mat(ID, 'steel')} />
      <path d="M236 366 v12 M241 366 v12" stroke="#000" strokeOpacity=".3" />
      <rect x="246" y="366.5" width="12" height="11" rx="3" fill="#e79aa6" />
    </g>
  )
}

export default function AuditLock() {
  return (
    <Cover id={ID} accent="amber" css={css}>
      <defs>
        <linearGradient id={`${c}-box`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6f8190" />
          <stop offset="1" stopColor="#36424d" />
        </linearGradient>
        <linearGradient id={`${c}-lid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#93a4b1" />
          <stop offset="1" stopColor="#55646f" />
        </linearGradient>
        <Brass id={ID} />
      </defs>
      <Desk id={ID} y={300} />
      <Shadow id={ID} x={196} y={348} rx={150} ry={9} />
      <Clipboard />
      <Pencil />
      <BoxTop />
      {/* the red tags on their way to the box */}
      {MARKED.map((row, k) => (
        <g key={row} className={`t${k}`}>
          <rect x="-13" y="-7" width="26" height="14" rx="2" fill="#000" opacity=".25" transform="translate(1.5 2)" />
          <rect x="-13" y="-7" width="26" height="14" rx="2" fill={RED} />
          <rect x="-13" y="-7" width="26" height="4" rx="2" fill="#fff" opacity=".25" />
          <path d="M-6 0 l12 0" stroke="#fff" strokeOpacity=".8" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      ))}
      <Box />
      <Padlock />
    </Cover>
  )
}

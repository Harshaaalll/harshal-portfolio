import './sign.css'

// Hand-drawn name: an original single-line sketch of "Harshal", drawn in once with stroke-dashoffset
// and then settled. Each stroke is its own path (pathLength 1), drawn in pen order: --at is when it
// starts and --d how long it takes, both in multiples of --dur-long. The name is real text for
// screen readers (sr-only); the drawing is aria-hidden. Without motion it is simply fully drawn.
const STROKES = [
  { d: 'M14 18C13 32 12 48 11 64', at: 0, dur: 0.5 },
  { d: 'M36 16C35 30 34 47 33 64', at: 0.5, dur: 0.5 },
  {
    d:
      'M5 44C17 41 31 39 45 40C52 40 57 42 60 46C56 42 48 44 48 53C48 62 58 62 61 50C60 56 61 62 66 61' +
      'C68 55 69 49 70 45C73 49 76 46 81 45C85 45 89 43 93 44C86 47 86 51 91 53C97 56 95 62 88 62' +
      'C95 63 99 60 102 56C108 44 112 27 108 20C104 14 99 24 101 40C101 48 101 55 101 62' +
      'C103 52 108 45 113 46C118 47 117 56 118 61C121 61 124 58 127 54C129 49 132 45 137 46' +
      'C132 42 124 44 124 54C124 62 134 62 137 50C136 56 137 62 142 61C150 50 156 30 152 20' +
      'C148 13 143 24 145 40C146 50 147 60 154 62C162 64 172 60 184 55',
    at: 1,
    dur: 2.4,
  },
  { d: 'M12 72C60 67 122 71 186 66', at: 3.4, dur: 0.8, under: true },
]

export default function Signature({ className = '' }) {
  return (
    <p className={`a-sign ${className}`.trim()}>
      <span className="sr-only">Harshal</span>
      <svg className="a-sign-svg" viewBox="0 8 192 72" aria-hidden="true" focusable="false">
        {STROKES.map((s) => (
          <path
            key={s.d.slice(0, 12)}
            className={s.under ? 'a-sign-stroke a-sign-under' : 'a-sign-stroke'}
            d={s.d}
            pathLength="1"
            style={{ '--at': s.at, '--d': s.dur }}
          />
        ))}
      </svg>
    </p>
  )
}

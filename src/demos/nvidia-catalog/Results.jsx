import { FIELD } from './catalog.js'

const OPS = { eq: '=', lte: '≤', gte: '≥', lt: '<', gt: '>' }

/** The source chip shown next to every value: page and how it was read, file and rule on hover. */
export function Src({ s }) {
  if (!s?.page) return null
  const title = `${s.file}, p.${s.page} (${s.type})${s.rule ? `. Rule: ${s.rule}` : ''}`
  return <span className={`nv-src t-${s.type}`} title={title} aria-label={`Source: ${title}`}>p.{s.page} · {s.type}</span>
}

const fmt = (f, v) => `${v}${FIELD[f]?.unit ? ` ${FIELD[f].unit}` : ''}`
const label = (f) => FIELD[f]?.label || f

function Check({ c }) {
  const cls = c.sortField ? 'sort' : c.pass ? 'ok' : 'bad'
  return (
    <li className={`nv-chk ${cls}`}>
      <span aria-hidden="true">{c.sortField ? '↕' : c.pass ? '✓' : '×'}</span>
      <span>
        {label(c.field)}: <strong>{fmt(c.field, c.value)}</strong> <Src s={c} />
        {c.needed && <span className="nv-needed"> needed {c.needed.replace(/^(\w+)/, (m) => OPS[m] || m)}</span>}
        {c.superMode && (
          <span className="nv-super"> Super mode: {fmt(c.superMode.field, c.superMode.value)} <Src s={c.superMode} />
            {c.superMode.flag ? <em> {c.superMode.flag}</em> : c.superMode.meets ? ' (also meets it)' : ' (shown, not tested)'}</span>
        )}
      </span>
    </li>
  )
}

function Card({ e, kind, delay }) {
  const v = e.p.v
  return (
    <li className={`nv-card k-${kind}`} style={{ animationDelay: `${delay}ms` }}>
      <div className="nv-card-head">
        <strong>{e.p.name}</strong>
        <span className="nv-meta">{v.manufacturer} · {v.product_type || 'type not stated'}</span>
        {e.eol && <span className="nv-eol">EOL</span>}
        {e.matchType === 'conditional match' && <span className="nv-cond">conditional match</span>}
      </div>
      <ul className="nv-chks">{e.checks.map((c) => <Check key={c.field} c={c} />)}</ul>
      {e.conditionNote && <p className="nv-note">{e.conditionNote}</p>}
      {e.condition && <p className="nv-note">Printed condition: {e.condition.value} <Src s={e.condition} /></p>}
      {e.unknown.map((u) => (
        <div key={u.field} className="nv-unknown">
          <strong>{label(u.field)}:</strong>{' '}
          {u.status === 'not_stated' ? 'not stated in the datasheet. A gap, never a "No".' : 'not in the spec table. The vendor summary line mentions:'}
          {u.mentions.map((m) => <q key={m}>{m}</q>)}
          {u.related && <span className="nv-related"> {label(u.related.field)}: {fmt(u.related.field, u.related.value)} <Src s={u.related} />. {u.related.note}</span>}
        </div>
      ))}
      {e.notes.map((n) => <p key={n.msg} className="nv-flag"><span>{n.type.replace(/_/g, ' ')}</span>{n.msg}</p>)}
    </li>
  )
}

export default function Results({ r, reduced }) {
  const d = (i) => (reduced ? 0 : i * 60)
  return (
    <div className="nv-results">
      {r.ranking && (
        <div className={`nv-rank ${r.ranking.comparable ? '' : 'is-off'}`}>
          {r.ranking.comparable
            ? <><strong>Ranked by {label(r.ranking.field)}, highest first.</strong> {r.ranking.caveats.join(' ')}</>
            : <><strong>Not ranked.</strong> {r.ranking.reason}</>}
          {r.ranking.basis.length > 0 && (
            <ul>{r.ranking.basis.map((b) => <li key={b.name}>{b.name}: {b.text}{b.from && <> (from {b.from}) <Src s={b.src} /></>}</li>)}</ul>
          )}
        </div>
      )}
      <section aria-label="Matches">
        <h3 className="nv-group ok">Match <span>{r.matches.length}{r.matchesMore ? ` (+${r.matchesMore} more)` : ''}</span></h3>
        {r.matches.length ? <ol className="nv-cards">{r.matches.map((e, i) => <Card key={e.p.id} e={e} kind="match" delay={d(i)} />)}</ol>
          : <p className="nv-empty">No product meets every requirement.</p>}
      </section>
      <section aria-label="Partial matches">
        <h3 className="nv-group part">Partial, not a recommendation <span>{r.partials.length}{r.partialsMore ? ` (+${r.partialsMore} more)` : ''}</span></h3>
        {r.partials.length ? <ol className="nv-cards">{r.partials.map((e, i) => <Card key={e.p.id} e={e} kind="partial" delay={d(i)} />)}</ol>
          : <p className="nv-empty">None.</p>}
      </section>
      <section aria-label="Excluded">
        <h3 className="nv-group bad">Excluded <span>{r.excluded.length}{r.excludedMore ? ` (+${r.excludedMore} more)` : ''}</span></h3>
        {r.excluded.length ? <ol className="nv-cards">{r.excluded.map((e, i) => <Card key={e.p.id} e={{ ...e, checks: e.failed, unknown: [], notes: [] }} kind="excluded" delay={d(i)} />)}</ol>
          : <p className="nv-empty">None.</p>}
      </section>
      {r.eolHidden !== null && (
        <p className="nv-eol-count" role="status">{r.eolHidden} end-of-life {r.eolHidden === 1 ? 'product' : 'products'} not shown (customer mode).</p>
      )}
    </div>
  )
}

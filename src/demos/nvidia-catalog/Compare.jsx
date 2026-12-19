import { useMemo } from 'react'
import { PRODUCTS, FIELD, isEol } from './catalog.js'
import { compare } from './search.js'
import { Src } from './Results.jsx'

export default function Compare({ picked, setPicked, mode }) {
  const options = PRODUCTS.filter((p) => mode === 'sales' || !isEol(p))
  const c = useMemo(() => compare(picked.filter(Boolean), mode), [picked, mode])
  const setAt = (i, name) => setPicked(picked.map((x, j) => (j === i ? name : x)))
  return (
    <div className="nv-compare">
      <div className="nv-pickers">
        {[0, 1, 2].map((i) => (
          <label key={i} className="nv-field">Product {i + 1}{i === 2 && ' (optional)'}
            <select value={picked[i] || ''} onChange={(e) => setAt(i, e.target.value)}>
              <option value="">{i === 2 ? 'None' : 'Choose'}</option>
              {options.map((p) => <option key={p.id} value={p.name}>{p.name}{isEol(p) ? ' (EOL)' : ''}</option>)}
            </select>
          </label>
        ))}
      </div>
      {c.products.length < 2 ? (
        <p className="nv-empty">Choose two or three products to compare them side by side.</p>
      ) : (
        <div className="nv-table-wrap">
          <table className="nv-table">
            <thead><tr><th scope="col">Spec</th>{c.products.map((p) => <th key={p.id} scope="col">{p.name}{isEol(p) && <span className="nv-eol">EOL</span>}</th>)}<th scope="col">Same?</th></tr></thead>
            <tbody>
              {c.rows.map((r) => (
                <tr key={r.field} className={`s-${r.same.replace(' ', '-')}`}>
                  <th scope="row">{FIELD[r.field]?.label || r.field}</th>
                  {r.cells.map((cell, i) => (
                    <td key={i}>{cell.value == null ? <span className="nv-ns">not stated</span> : <>{cell.value}{FIELD[r.field]?.unit ? ` ${FIELD[r.field].unit}` : ''} <Src s={cell} /></>}</td>
                  ))}
                  <td>{r.same}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="nv-note">A field stated on only one side is "not compared": a blank is a gap in the datasheet, not a difference.</p>
          {c.notes.flat().map((n) => <p key={n.msg} className="nv-flag"><span>{n.type.replace(/_/g, ' ')}</span>{n.msg}</p>)}
        </div>
      )}
    </div>
  )
}

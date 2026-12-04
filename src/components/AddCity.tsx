import { useMemo, useState } from 'react'
import { countryName, searchCities, type City } from '../data/cities'
import { clockText, formatOffset, getParts } from '../lib/time'
import Sheet from './Sheet'

interface Props {
  ms: number
  hour12: boolean
  existing: Set<string>
  refTz: string
  onAdd: (c: City) => void
  onClose: () => void
}

export default function AddCity({ ms, hour12, existing, refTz, onAdd, onClose }: Props) {
  const [q, setQ] = useState('')
  const results = useMemo(() => searchCities(q), [q])
  const refOff = getParts(refTz, ms).offsetMin
  return (
    <Sheet title="Add city or zone" onClose={onClose}>
      <input
        className="search"
        autoFocus
        type="search"
        placeholder="Search city, country or zone (e.g. CET)"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />
      <ul className="results">
        {results.map((c) => {
          const p = getParts(c.tz, ms)
          const added = existing.has(c.id)
          return (
            <li key={c.id}>
              <button disabled={added} onClick={() => onAdd(c)}>
                <span className="r-name">
                  {c.name}
                  <small>{c.zone ? c.tz.replace(/_/g, ' ') : countryName(c.cc)}</small>
                </span>
                <span className="r-time">
                  {clockText(p, hour12)}
                  <small>{added ? 'added' : formatOffset(p.offsetMin - refOff) || 'same'}</small>
                </span>
              </button>
            </li>
          )
        })}
        {!results.length && <li className="empty">No matches</li>}
      </ul>
    </Sheet>
  )
}

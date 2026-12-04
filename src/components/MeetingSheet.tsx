import { useState } from 'react'
import type { City } from '../data/cities'
import { buildIcs, googleCalendarUrl, shareText, summaryLines } from '../lib/ics'
import { clockText, formatDate, getParts, type WorkHours } from '../lib/time'
import Overlap from './Overlap'
import Sheet from './Sheet'

const DURATIONS = [15, 30, 45, 60, 90, 120]

interface Props {
  /** Current moment; the meeting starts at this time rounded to 5 minutes. */
  ms: number
  /** Show the working-hours overlap bars (phones, where the page has no room for them). */
  showOverlap?: boolean
  work: WorkHours
  onChange: (minutes: number) => void
  onGrab?: () => void
  cities: City[]
  refCity: City
  hour12: boolean
  onClose: () => void
}

export default function MeetingSheet({ ms, showOverlap, work, onChange, onGrab, cities, refCity, hour12, onClose }: Props) {
  const startMs = Math.round(ms / 300000) * 300000
  const [title, setTitle] = useState('Meeting')
  const [dur, setDur] = useState(30)
  const [note, setNote] = useState('')
  const flash = (m: string) => {
    setNote(m)
    setTimeout(() => setNote(''), 2200)
  }
  const text = shareText(title || 'Meeting', cities, startMs, hour12)
  const p = getParts(refCity.tz, startMs)

  const download = () => {
    const blob = new Blob([buildIcs(title || 'Meeting', startMs, dur, cities, hour12)], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = (title || 'meeting').replace(/[^\w-]+/g, '_') + '.ics'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
    flash('Calendar file saved')
  }
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: title || 'Meeting', text })
      else {
        await navigator.clipboard.writeText(text)
        flash('Copied to clipboard')
      }
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return
      copy()
    }
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      flash('Copied to clipboard')
    } catch {
      flash('Copy not available')
    }
  }

  const footer = (
    <>
      <div className="actions">
        <button className="btn primary" onClick={download}>Add to calendar (.ics)</button>
        <a
          className="btn"
          target="_blank"
          rel="noreferrer"
          href={googleCalendarUrl(title || 'Meeting', startMs, dur, text)}
        >
          Google
        </a>
        <button className="btn" onClick={share}>Share</button>
        <button className="btn" onClick={copy}>Copy</button>
      </div>
      <p className="note" aria-live="polite">{note}</p>
    </>
  )

  return (
    <Sheet title="Plan a meeting" onClose={onClose} footer={footer}>
      <div className="mtg-when">
        <span className="mtg-time">{clockText(p, hour12)}</span>
        <span className="mtg-date">
          {formatDate(p)} · {refCity.name}
        </span>
      </div>
      {showOverlap && (
        <Overlap ms={ms} cities={cities} refCity={refCity} hour12={hour12} work={work} onChange={onChange} onGrab={onGrab} />
      )}
      <label className="field">
        <span>Title</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Meeting" />
      </label>
      <div className="field">
        <span>Duration</span>
        <div className="chips">
          {DURATIONS.map((d) => (
            <button key={d} className={'chip' + (d === dur ? ' on' : '')} onClick={() => setDur(d)}>
              {d < 60 ? `${d}m` : `${d / 60}h`}
            </button>
          ))}
        </div>
      </div>
      <ul className="mtg-list">
        {summaryLines(cities, startMs, hour12).map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </Sheet>
  )
}

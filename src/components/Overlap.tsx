import { useMemo, useRef } from 'react'
import type { City } from '../data/cities'
import { clockText, dayPhase, dayWindow, formatMinutes, getParts, type WorkHours } from '../lib/time'

const SLOT = 15 // minutes

type Phase = 'work' | 'edge' | 'night'
interface Run { from: number; to: number; phase: Phase }
interface Range { from: number; to: number }

function runsOf(phases: Phase[]): Run[] {
  const runs: Run[] = []
  phases.forEach((p, i) => {
    const last = runs[runs.length - 1]
    if (last && last.phase === p) last.to = i + 1
    else runs.push({ from: i, to: i + 1, phase: p })
  })
  return runs
}

function rangesOf(flags: boolean[]): Range[] {
  const out: Range[] = []
  flags.forEach((f, i) => {
    if (!f) return
    const last = out[out.length - 1]
    if (last && last.to === i) last.to = i + 1
    else out.push({ from: i, to: i + 1 })
  })
  return out
}

interface Props {
  ms: number
  cities: City[]
  refCity: City
  hour12: boolean
  work: WorkHours
  onChange: (minutes: number) => void
  onGrab?: () => void
}

export default function Overlap({ ms, cities, refCity, hour12, work, onChange, onGrab }: Props) {
  // The bars cover the reference city's calendar day (92, 96 or 100 slots), so they hold still while you scrub inside it.
  const { start, slots } = dayWindow(refCity.tz, ms)
  const dayMs = slots * SLOT * 60000

  const model = useMemo(() => {
    const rows = cities.map((c) => {
      const phases: Phase[] = []
      const midnights: number[] = []
      for (let i = 0; i < slots; i++) {
        const p = getParts(c.tz, start + i * SLOT * 60000)
        phases.push(dayPhase(p, work))
        if (i > 0 && p.hour === 0 && p.minute === 0) midnights.push(i)
      }
      return { city: c, phases, runs: runsOf(phases), midnights }
    })
    const allWork = Array.from({ length: slots }, (_, i) => rows.every((r) => r.phases[i] === 'work'))
    const allAwake = Array.from({ length: slots }, (_, i) => rows.every((r) => r.phases[i] !== 'night'))
    // an axis label every three local hours of the reference city
    const ticks: { i: number; h: number }[] = []
    for (let i = 0; i < slots; i++) {
      const p = getParts(refCity.tz, start + i * SLOT * 60000)
      if (p.minute === 0 && p.hour % 3 === 0) ticks.push({ i, h: p.hour })
    }
    return { rows, ticks, work: rangesOf(allWork), awake: rangesOf(allAwake) }
  }, [start, slots, cities, refCity.tz, work])

  const slotText = (i: number) => clockText(getParts(refCity.tz, start + i * SLOT * 60000), hour12)
  const longest = (rs: Range[]) => rs.reduce<Range | null>((b, r) => (!b || r.to - r.from > b.to - b.from ? r : b), null)
  const best = longest(model.work)
  const fallback = best ? null : longest(model.awake)
  const target = best ?? fallback

  const bars = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const setFromX = (clientX: number) => {
    const r = bars.current!.getBoundingClientRect()
    const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width))
    onChange(Math.round((start + f * dayMs) / 300000) * 5)
  }

  const frac = Math.min(1, Math.max(0, (ms - start) / dayMs))
  const pct = (i: number) => (i / slots) * 100
  const tickLabel = (h: number) => (hour12 ? (h === 0 ? '12a' : h === 12 ? '12p' : h < 12 ? h + 'a' : h - 12 + 'p') : String(h).padStart(2, '0'))

  let summary: string
  if (best) summary = `Everyone is in working hours ${slotText(best.from)} – ${slotText(best.to)}`
  else if (fallback) summary = `No shared working hours. Everyone is awake ${slotText(fallback.from)} – ${slotText(fallback.to)}`
  else summary = 'No time today when everyone is awake'

  return (
    <section className="overlap" aria-label="Working-hours overlap">
      <div className="ov-head">
        <span className="ov-sum">
          <i className={'ov-dot' + (best ? ' ok' : fallback ? ' meh' : '')} aria-hidden="true" />
          {summary}
        </span>
        {target && (
          <button className="ov-jump" onClick={() => {
              onGrab?.()
              onChange(start / 60000 + target.from * SLOT)
            }}>
            Jump
          </button>
        )}
      </div>

      <div className="ov-grid">
        <div className="ov-labels">
          <span className="ov-axis-spacer" />
          {model.rows.map(({ city }) => (
            <span key={city.id} className={'ov-name' + (city.id === refCity.id ? ' ref' : '')}>{city.name}</span>
          ))}
        </div>
        <div
          className="ov-bars"
          ref={bars}
          onPointerDown={(e) => {
            dragging.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            onGrab?.()
            setFromX(e.clientX)
          }}
          onPointerMove={(e) => dragging.current && setFromX(e.clientX)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
          role="slider"
          aria-label="Meeting time across the day"
          aria-valuetext={slotText(Math.min(slots - 1, Math.floor(frac * slots)))}
          tabIndex={0}
          onKeyDown={(e) => {
            const d = e.key === 'ArrowRight' ? 15 : e.key === 'ArrowLeft' ? -15 : 0
            if (!d) return
            e.preventDefault()
            onGrab?.()
            onChange(Math.round(ms / 60000 / 15) * 15 + d)
          }}
        >
          <div className="ov-axis">
            {model.ticks.map(({ i, h }) => (
              <span key={i} style={{ left: pct(i) + '%' }}>{tickLabel(h)}</span>
            ))}
          </div>
          <div className="ov-body">
            {model.work.map((r) => (
              <i key={r.from} className="ov-band" style={{ left: pct(r.from) + '%', width: pct(r.to - r.from) + '%' }} />
            ))}
            {model.rows.map(({ city, runs, midnights }) => (
              <div key={city.id} className="ov-row">
                {runs.map((r) => (
                  <i key={r.from} className={'ov-seg ' + r.phase} style={{ left: pct(r.from) + '%', width: pct(r.to - r.from) + '%' }} />
                ))}
                {midnights.map((m) => (
                  <i key={m} className="ov-mid" style={{ left: pct(m) + '%' }} />
                ))}
              </div>
            ))}
            <i className="ov-now" style={{ left: frac * 100 + '%' }} />
          </div>
        </div>
      </div>
      <p className="ov-key">
        <span><i className="ov-seg work" /> {formatMinutes(work.start, hour12)}–{formatMinutes(work.end, hour12)}</span>
        <span><i className="ov-seg edge" /> early / late</span>
        <span><i className="ov-seg night" /> night</span>
        <span className="ov-key-note">Drag across the bars to set the time</span>
      </p>
    </section>
  )
}

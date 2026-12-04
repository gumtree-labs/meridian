import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import AddCity from './components/AddCity'
import { IconArrow, IconCalendar, IconDown, IconEdit, IconGear, IconGlobe, IconMinus, IconPlus, IconUp } from './components/icons'
import DatePick from './components/DatePick'
import Overlap from './components/Overlap'
import MeetingSheet from './components/MeetingSheet'
import SettingsSheet from './components/SettingsSheet'
import Wheel from './components/Wheel'
import WorldMap from './components/WorldMap'
import { defaultCities, localCity, type City } from './data/cities'
import { DEFAULT_WORK, clockText, dayNumber, dayPhase, detectHour12, formatClock, formatOffset, getParts, zonedToMs } from './lib/time'
import { useSettings } from './state'
import { applyScheme, useIsDark } from './theme'

function useMedia(q: string) {
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}

type Sheet = null | 'add' | 'meeting' | 'settings'

export default function App() {
  const [settings, setSettings] = useSettings()
  const [selected, setSelected] = useState<number | null>(null) // null = follow the clock
  const [now, setNow] = useState(() => Date.now())
  const [sheet, setSheet] = useState<Sheet>(null)
  const [editing, setEditing] = useState(false)
  const wide = useMedia('(min-width: 760px) and (min-aspect-ratio: 1/1)')
  const live = selected === null
  // Latest values for callbacks that must not change identity (the wheel and map hold on to them).
  const nowRef = useRef(now)
  const selRef = useRef(selected)
  useEffect(() => {
    nowRef.current = now
    selRef.current = selected
  })

  // While following the clock, refresh once a minute (on the minute) and when the tab comes back.
  useEffect(() => {
    if (!live) return
    let timer = 0
    const tick = () => {
      setNow(Date.now())
      timer = window.setTimeout(tick, 60000 - (Date.now() % 60000) + 20)
    }
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      clearTimeout(timer)
      tick()
    }
    tick()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [live])

  // Theme (auto, light, dark) and colour scheme. Applied before paint so a saved choice never flashes.
  const dark = useIsDark(settings.theme)
  useLayoutEffect(() => {
    const root = document.documentElement
    if (settings.theme === 'auto') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', settings.theme)
    applyScheme(root, settings.scheme, dark)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim())
  }, [settings.theme, settings.scheme, dark])

  const autoHour12 = useMemo(() => detectHour12(), [])
  const hour12 = settings.hourFormat === 'auto' ? autoHour12 : settings.hourFormat === '12'
  const ms = selected ?? now
  const { cities, refId } = settings
  const work = useMemo(() => ({ start: settings.workStart ?? DEFAULT_WORK.start, end: settings.workEnd ?? DEFAULT_WORK.end }), [settings.workStart, settings.workEnd])
  const refCity = cities.find((c) => c.id === refId) ?? cities[0]
  const refParts = getParts(refCity.tz, ms)
  const here = useMemo(() => localCity().tz, [])

  const patch = useCallback((p: Partial<typeof settings>) => setSettings((s) => ({ ...s, ...p })), [setSettings])

  const setMinutes = useCallback((min: number) => setSelected(min * 60000), [])
  const shift = useCallback((min: number) => setSelected((selRef.current ?? nowRef.current) + min * 60000), [])
  const grab = useCallback(() => {
    if (selRef.current === null) setSelected(nowRef.current)
  }, [])

  const removeCity = (id: string) =>
    setSettings((s) => {
      if (s.cities.length <= 1) return s
      const next = s.cities.filter((c) => c.id !== id)
      return { ...s, cities: next, refId: s.refId === id ? next[0].id : s.refId }
    })
  const moveCity = (id: string, dir: -1 | 1) =>
    setSettings((s) => {
      const i = s.cities.findIndex((c) => c.id === id)
      const j = i + dir
      if (i < 0 || j < 0 || j >= s.cities.length) return s
      const next = [...s.cities]
      ;[next[i], next[j]] = [next[j], next[i]]
      return { ...s, cities: next }
    })
  const addCity = (c: City) => {
    setSettings((s) => (s.cities.some((x) => x.id === c.id) ? s : { ...s, cities: [...s.cities, c] }))
    setSheet(null)
  }
  const resetCities = () => {
    const d = defaultCities()
    patch({ cities: d, refId: d[0].id })
    setSheet(null)
  }

  const refDay = dayNumber(refParts)

  return (
    <div className="app">
      <header className="header">
        <h1>
          <span className="mark" aria-hidden="true" />
          meridian
        </h1>
        <button
          className={'now' + (live ? ' live' : '')}
          onClick={() => setSelected(null)}
          disabled={live}
          aria-label={live ? 'Showing current time' : 'Return to current time'}
        >
          <i aria-hidden="true" />
          {live ? 'Live' : 'Now'}
        </button>
      </header>

      <div className="map-pane">
        <div className={'map-panel' + (settings.mapOpen ? ' open' : '')} aria-hidden={!wide && !settings.mapOpen}>
          <WorldMap ms={ms} cities={cities} refId={refCity.id} onSelect={(id) => patch({ refId: id })} onShift={shift} onGrab={grab} full={wide} />
        </div>
        {wide && <Overlap ms={ms} cities={cities} refCity={refCity} hour12={hour12} work={work} onChange={setMinutes} onGrab={grab} />}
      </div>

      <main className="stage">
        <div className="list">
          {cities.map((c, i) => {
            const p = getParts(c.tz, ms)
            const clock = formatClock(p, hour12)
            const isRef = c.id === refCity.id
            const off = isRef ? '' : formatOffset(p.offsetMin - refParts.offsetMin)
            const dd = dayNumber(p) - refDay
            return (
              <div
                key={c.id}
                className={'row phase-' + dayPhase(p, work) + (isRef ? ' ref' : '')}
                onClick={() => !editing && patch({ refId: c.id })}
                // While editing, the row holds its own buttons, so it must not be a button itself.
                {...(editing
                  ? {}
                  : {
                      role: 'button',
                      tabIndex: 0,
                      'aria-pressed': isRef,
                      onKeyDown: (e: React.KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && patch({ refId: c.id }),
                    })}
              >
                <div className="row-main">
                  <div className="row-label">
                    <span className="name">{c.name}</span>
                    {c.tz === here && !c.zone && (
                      <span className="here"><IconArrow /></span>
                    )}
                    {off && <span className="off">{off}</span>}
                  </div>
                  <div className="row-time">
                    <span className="num" aria-label={`${clock.h}:${clock.m} ${clock.suffix}`}>
                      {clock.h}
                      <span className="colon">:</span>
                      {clock.m}
                    </span>
                    {clock.suffix && <sup>{clock.suffix}</sup>}
                    <span className="row-date">
                      <DatePick parts={p} onPick={(y, m, d) => setSelected(zonedToMs(c.tz, y, m, d, p.hour, p.minute))} />
                      {dd !== 0 && <em>{dd > 0 ? '+day' : '−day'}</em>}
                    </span>
                  </div>
                </div>
                {editing && (
                  <div className="row-edit" onClick={(e) => e.stopPropagation()}>
                    <button className="icon-btn" aria-label={`Move ${c.name} up`} disabled={i === 0} onClick={() => moveCity(c.id, -1)}><IconUp /></button>
                    <button className="icon-btn" aria-label={`Move ${c.name} down`} disabled={i === cities.length - 1} onClick={() => moveCity(c.id, 1)}><IconDown /></button>
                    <button className="icon-btn danger" aria-label={`Remove ${c.name}`} disabled={cities.length <= 1} onClick={() => removeCity(c.id)}><IconMinus /></button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <Wheel
          value={ms / 60000}
          gridOffsetMin={refParts.offsetMin}
          hour12={hour12}
          onChange={setMinutes}
          onGrab={grab}
          valueText={`${clockText(refParts, hour12)}, ${refCity.name}`}
        />
      </main>

      <nav className="bar" aria-label="Actions">
        <button className={'map-toggle' + (settings.mapOpen ? ' on' : '')} onClick={() => patch({ mapOpen: !settings.mapOpen })}>
          <IconGlobe />
          <span>Map</span>
        </button>
        <button onClick={() => setSheet('add')}>
          <IconPlus />
          <span>Add</span>
        </button>
        <button onClick={() => setSheet('meeting')}>
          <IconCalendar />
          <span>Meeting</span>
        </button>
        <button className={editing ? 'on' : ''} onClick={() => setEditing((e) => !e)}>
          <IconEdit />
          <span>{editing ? 'Done' : 'Edit'}</span>
        </button>
        <button onClick={() => setSheet('settings')}>
          <IconGear />
          <span>Settings</span>
        </button>
      </nav>

      {sheet === 'add' && (
        <AddCity
          ms={ms}
          hour12={hour12}
          existing={new Set(cities.map((c) => c.id))}
          refTz={refCity.tz}
          onAdd={addCity}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'meeting' && (
        <MeetingSheet ms={ms} work={work} showOverlap={!wide} onChange={setMinutes} onGrab={grab} cities={cities} refCity={refCity} hour12={hour12} onClose={() => setSheet(null)} />
      )}
      {sheet === 'settings' && (
        <SettingsSheet settings={settings} dark={dark} hour12={hour12} onChange={patch} onReset={resetCities} onClose={() => setSheet(null)} />
      )}
    </div>
  )
}

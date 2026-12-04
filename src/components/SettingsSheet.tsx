import { DEFAULT_WORK, formatMinutes } from '../lib/time'
import { SCHEMES } from '../theme'
import type { HourFormat, Settings, Theme } from '../state'
import Sheet from './Sheet'

function Seg<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="radiogroup">
      {options.map(([v, label]) => (
        <button key={v} role="radio" aria-checked={v === value} className={v === value ? 'on' : ''} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  )
}

const STEP = 30
const range = (from: number, to: number) => Array.from({ length: (to - from) / STEP + 1 }, (_, i) => from + i * STEP)

interface Props {
  /** Whether times are shown on a 12-hour clock. */
  hour12: boolean
  /** Whether the dark palette is showing, so the swatches preview the right one. */
  dark: boolean
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
  onReset: () => void
  onClose: () => void
}

export default function SettingsSheet({ settings, hour12, dark, onChange, onReset, onClose }: Props) {
  const { workStart, workEnd } = settings
  // Keep the working day at least half an hour long and inside a single calendar day.
  const setStart = (v: number) => onChange({ workStart: v, workEnd: workEnd <= v ? Math.min(1440, v + 60) : workEnd })
  const setEnd = (v: number) => onChange({ workEnd: v, workStart: workStart >= v ? Math.max(0, v - 60) : workStart })
  const isDefault = workStart === DEFAULT_WORK.start && workEnd === DEFAULT_WORK.end
  return (
    <Sheet title="Settings" onClose={onClose}>
      <div className="field">
        <span>Appearance</span>
        <Seg<Theme>
          value={settings.theme}
          options={[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]}
          onChange={(theme) => onChange({ theme })}
        />
      </div>
      <div className="field">
        <span>Colour scheme</span>
        <div className="schemes" role="radiogroup" aria-label="Colour scheme">
          {SCHEMES.map((sc) => {
            const c = dark ? sc.dark : sc.light
            const on = sc.id === settings.scheme
            return (
              <button key={sc.id} role="radio" aria-checked={on} className={'scheme' + (on ? ' on' : '')} onClick={() => onChange({ scheme: sc.id })}>
                <span className="swatch" style={{ background: c.bg, color: c.fg, borderColor: c.fg + '33' }} aria-hidden="true">
                  <b>12:30</b>
                  <i style={{ background: c.accent }} />
                </span>
                <span className="scheme-name">{sc.name}</span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="field">
        <span>Time format</span>
        <Seg<HourFormat>
          value={settings.hourFormat}
          options={[['auto', 'Auto'], ['12', '12-hour'], ['24', '24-hour']]}
          onChange={(hourFormat) => onChange({ hourFormat })}
        />
      </div>
      <div className="field">
        <span>Working day</span>
        <div className="work-pick">
          <label>
            <span className="sr-only">Starts</span>
            <select id="work-start" value={workStart} onChange={(e) => setStart(+e.target.value)}>
              {range(0, 1440 - STEP).map((m) => (
                <option key={m} value={m}>{formatMinutes(m, hour12)}</option>
              ))}
            </select>
          </label>
          <span aria-hidden="true">to</span>
          <label>
            <span className="sr-only">Ends</span>
            <select id="work-end" value={workEnd} onChange={(e) => setEnd(+e.target.value)}>
              {range(STEP, 1440).map((m) => (
                <option key={m} value={m}>{formatMinutes(m, hour12)}</option>
              ))}
            </select>
          </label>
          <button className="btn" disabled={isDefault} onClick={() => onChange({ workStart: DEFAULT_WORK.start, workEnd: DEFAULT_WORK.end })}>
            Reset hours
          </button>
        </div>
        <p className="hint">Used for the dark bars in the overlap view and for dimming cities at night. The two hours before and four hours after count as early or late.</p>
      </div>
      <div className="field">
        <span>Cities</span>
        <button className="btn" onClick={onReset}>Reset to defaults</button>
      </div>
      <p className="note left">
        Works offline. Daylight-saving changes come from your device's time-zone database. Drag the wheel,
        scroll, or use the arrow keys to move time; drag the map sideways to chase the sun.
      </p>
    </Sheet>
  )
}

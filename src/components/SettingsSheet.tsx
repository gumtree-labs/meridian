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

interface Props {
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
  onReset: () => void
  onClose: () => void
}

export default function SettingsSheet({ settings, onChange, onReset, onClose }: Props) {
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
        <span>Time format</span>
        <Seg<HourFormat>
          value={settings.hourFormat}
          options={[['auto', 'Auto'], ['12', '12-hour'], ['24', '24-hour']]}
          onChange={(hourFormat) => onChange({ hourFormat })}
        />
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

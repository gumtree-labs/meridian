import { formatDate, isoDate, type Parts } from '../lib/time'

interface Props {
  parts: Parts
  onPick: (year: number, month: number, day: number) => void
}

/** The date beside a clock. Tapping it opens the device's date picker. */
export default function DatePick({ parts, onPick }: Props) {
  const text = formatDate(parts)
  return (
    // The row behind this is itself clickable; picking a date must not change the reference city.
    <label className="date-pick" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <span>{text}</span>
      <input
        type="date"
        value={isoDate(parts)}
        aria-label={`Choose a date. Currently ${text}`}
        onClick={(e) => {
          // Desktop Chrome only opens the calendar from its small icon; open it for the whole area.
          try {
            e.currentTarget.showPicker?.()
          } catch {
            /* already open, or not allowed here */
          }
        }}
        onChange={(e) => {
          const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(e.target.value)
          if (m) onPick(+m[1], +m[2], +m[3])
        }}
      />
    </label>
  )
}

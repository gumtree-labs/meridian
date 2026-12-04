export interface Parts {
  year: number
  month: number // 1-12
  day: number
  hour: number
  minute: number
  weekday: number // 0 = Sunday
  offsetMin: number // minutes ahead of UTC
}

const cache = new Map<string, Intl.DateTimeFormat>()
function dtf(tz: string) {
  let f = cache.get(tz)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    })
    cache.set(tz, f)
  }
  return f
}

export function getParts(tz: string, ms: number): Parts {
  const o: Record<string, number> = {}
  for (const p of dtf(tz).formatToParts(ms)) {
    if (p.type !== 'literal') o[p.type] = parseInt(p.value, 10)
  }
  const hour = o.hour % 24
  const asUTC = Date.UTC(o.year, o.month - 1, o.day, hour, o.minute, o.second)
  const offsetMin = Math.round((asUTC - Math.floor(ms / 1000) * 1000) / 60000)
  const weekday = new Date(Date.UTC(o.year, o.month - 1, o.day)).getUTCDay()
  return { year: o.year, month: o.month, day: o.day, hour, minute: o.minute, weekday, offsetMin }
}

// Dates and am/pm follow the device's language unless a locale is passed (tests do).
const dateFmt = new Map<string, Intl.DateTimeFormat>()
const periodCache = new Map<string, [string, string]>()

export const dayNumber = (p: Parts) => Date.UTC(p.year, p.month - 1, p.day) / 864e5
export function formatDate(p: Parts, locale?: string): string {
  const key = locale ?? ''
  let f = dateFmt.get(key)
  if (!f) {
    f = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' })
    dateFmt.set(key, f)
  }
  return f.format(Date.UTC(p.year, p.month - 1, p.day))
}

/** Local words for morning and afternoon, lower-cased to suit the thin numerals ("am", "pm", "上午"). */
function dayPeriods(locale?: string): [string, string] {
  const key = locale ?? ''
  let r = periodCache.get(key)
  if (!r) {
    const f = new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true, timeZone: 'UTC' })
    const word = (h: number, fallback: string) =>
      f.formatToParts(Date.UTC(2000, 0, 1, h)).find((x) => x.type === 'dayPeriod')?.value.toLowerCase() ?? fallback
    r = [word(1, 'am'), word(13, 'pm')]
    periodCache.set(key, r)
  }
  return r
}

export interface Clock {
  h: string
  m: string
  suffix: string
}

export function formatClock(p: Parts, hour12: boolean, locale?: string): Clock {
  const m = String(p.minute).padStart(2, '0')
  if (hour12) {
    return { h: String(p.hour % 12 || 12), m, suffix: dayPeriods(locale)[p.hour < 12 ? 0 : 1] }
  }
  return { h: String(p.hour).padStart(2, '0'), m, suffix: '' }
}

export const clockText = (p: Parts, hour12: boolean) => {
  const c = formatClock(p, hour12)
  return `${c.h}:${c.m}${c.suffix ? ' ' + c.suffix : ''}`
}

/** "+5h", "+10.5h", "-1h"; empty for no difference. */
export function formatOffset(diffMin: number): string {
  if (diffMin === 0) return ''
  const h = Math.abs(diffMin) / 60
  const txt = Number.isInteger(h) ? String(h) : h.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
  return `${diffMin > 0 ? '+' : '−'}${txt}h`
}

/** Rough suitability for a call: 'work' 9–18, 'edge' 7–9 / 18–22, else 'night'. */
export function dayPhase(p: Parts): 'work' | 'edge' | 'night' {
  const t = p.hour + p.minute / 60
  if (t >= 9 && t < 18) return 'work'
  if (t >= 7 && t < 22) return 'edge'
  return 'night'
}

export function detectHour12(): boolean {
  try {
    return !!new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12
  } catch {
    return false
  }
}

export function utcOffsetLabel(offsetMin: number) {
  const sign = offsetMin < 0 ? '−' : '+'
  const a = Math.abs(offsetMin)
  const h = Math.floor(a / 60)
  const m = a % 60
  return `UTC${sign}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`
}

/** The moment (ms since the epoch) at which `tz`'s wall clock reads the given date and time. */
export function zonedToMs(tz: string, year: number, month: number, day: number, hour: number, minute: number): number {
  const wall = Date.UTC(year, month - 1, day, hour, minute)
  // Two passes settle the offset when the target is on the other side of a daylight-saving change.
  const first = wall - getParts(tz, wall).offsetMin * 60000
  return wall - getParts(tz, first).offsetMin * 60000
}

/** yyyy-mm-dd, the format of <input type="date">. */
export const isoDate = (p: Parts) => `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`

/**
 * The calendar day containing `ms` in `tz`: when it starts and how many 15-minute slots it holds.
 * Usually 96, but 92 or 100 on the days daylight saving starts or ends.
 */
export function dayWindow(tz: string, ms: number): { start: number; slots: number } {
  const p = getParts(tz, ms)
  const start = zonedToMs(tz, p.year, p.month, p.day, 0, 0)
  const end = zonedToMs(tz, p.year, p.month, p.day + 1, 0, 0)
  return { start, slots: Math.round((end - start) / 900000) }
}

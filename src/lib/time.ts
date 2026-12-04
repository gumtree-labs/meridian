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

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const dayNumber = (p: Parts) => Date.UTC(p.year, p.month - 1, p.day) / 864e5
export const formatDate = (p: Parts) => `${DAYS[p.weekday]}, ${MONTHS[p.month - 1]} ${p.day}`

export interface Clock {
  h: string
  m: string
  suffix: '' | 'am' | 'pm'
}

export function formatClock(p: Parts, hour12: boolean): Clock {
  const m = String(p.minute).padStart(2, '0')
  if (hour12) {
    return { h: String(p.hour % 12 || 12), m, suffix: p.hour < 12 ? 'am' : 'pm' }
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

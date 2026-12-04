import type { City } from '../data/cities'
import { clockText, formatDate, getParts } from './time'

const pad = (n: number) => String(n).padStart(2, '0')
const stamp = (ms: number) => {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`
}
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')

function fold(line: string) {
  const out: string[] = []
  let rest = line
  while (rest.length > 74) {
    out.push(rest.slice(0, 74))
    rest = ' ' + rest.slice(74)
  }
  out.push(rest)
  return out.join('\r\n')
}

export function summaryLines(cities: City[], ms: number, hour12: boolean) {
  return cities.map((c) => {
    const p = getParts(c.tz, ms)
    return `${c.name}: ${clockText(p, hour12)}, ${formatDate(p)}`
  })
}

export function buildIcs(title: string, startMs: number, durationMin: number, cities: City[], hour12: boolean) {
  const desc = 'Meeting time across zones:\n' + summaryLines(cities, startMs, hour12).join('\n')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Meridian//Time Zone Converter//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${startMs}-${Math.random().toString(36).slice(2, 10)}@meridian.app`,
    `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(startMs)}`,
    `DTEND:${stamp(startMs + durationMin * 60000)}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(desc)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}

export function googleCalendarUrl(title: string, startMs: number, durationMin: number, details: string) {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${stamp(startMs)}/${stamp(startMs + durationMin * 60000)}`,
    details,
  })
  return `https://calendar.google.com/calendar/render?${q}`
}

export function shareText(title: string, cities: City[], ms: number, hour12: boolean) {
  return `${title}\n${summaryLines(cities, ms, hour12).join('\n')}`
}

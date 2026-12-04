import { describe, expect, it } from 'vitest'
import type { City } from '../../data/cities'
import { buildIcs, googleCalendarUrl } from '../ics'

const london: City = { id: 'london-gb', name: 'London', cc: 'GB', tz: 'Europe/London', lat: 51.5, lon: -0.1 }
const start = Date.UTC(2026, 11, 4, 15, 0)

describe('buildIcs', () => {
  const ics = buildIcs('Plan; review, now', start, 45, [london], false)
  it('writes UTC start and end times', () => {
    expect(ics).toContain('DTSTART:20261204T150000Z')
    expect(ics).toContain('DTEND:20261204T154500Z')
  })
  it('escapes semicolons and commas, as the format requires', () => {
    expect(ics).toContain(String.raw`SUMMARY:Plan\; review\, now`)
  })
  it('uses CRLF line endings and folds long lines to 75 characters', () => {
    expect(ics.endsWith('\r\n')).toBe(true)
    const long = buildIcs('x'.repeat(200), start, 30, [london], false)
    for (const line of long.split('\r\n')) expect(line.length).toBeLessThanOrEqual(75)
  })
  it('lists each city in the description', () => {
    expect(ics).toContain('London: 15:00')
  })
})

describe('googleCalendarUrl', () => {
  it('encodes the time range', () => {
    const url = new URL(googleCalendarUrl('Sync', start, 30, 'notes'))
    expect(url.searchParams.get('dates')).toBe('20261204T150000Z/20261204T153000Z')
  })
})

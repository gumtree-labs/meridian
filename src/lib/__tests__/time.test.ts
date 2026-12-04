import { describe, expect, it } from 'vitest'
import { clockText, dayNumber, dayPhase, formatClock, formatOffset, getParts, isoDate, zonedToMs } from '../time'

const at = (iso: string) => Date.parse(iso)

describe('getParts', () => {
  it('reads wall-clock time and offset for a zone', () => {
    const p = getParts('Asia/Kolkata', at('2026-12-04T00:00:00Z'))
    expect([p.hour, p.minute, p.offsetMin]).toEqual([5, 30, 330])
  })
  it('follows daylight saving', () => {
    expect(getParts('America/New_York', at('2026-01-15T12:00:00Z')).offsetMin).toBe(-300)
    expect(getParts('America/New_York', at('2026-07-15T12:00:00Z')).offsetMin).toBe(-240)
  })
  it('rolls the date across the day line', () => {
    const syd = getParts('Australia/Sydney', at('2026-12-03T20:00:00Z'))
    const ny = getParts('America/New_York', at('2026-12-03T20:00:00Z'))
    expect(dayNumber(syd) - dayNumber(ny)).toBe(1)
  })
  it('never reports hour 24', () => {
    expect(getParts('Europe/London', at('2026-12-04T00:00:00Z')).hour).toBe(0)
  })
})

describe('formatting', () => {
  const p = getParts('UTC', at('2026-12-04T15:05:00Z'))
  it('formats 12 and 24 hour clocks', () => {
    expect(formatClock(p, true)).toEqual({ h: '3', m: '05', suffix: 'pm' })
    expect(clockText(p, false)).toBe('15:05')
    expect(formatClock(getParts('UTC', at('2026-12-04T00:30:00Z')), true).h).toBe('12')
  })
  it('formats offsets', () => {
    expect(formatOffset(0)).toBe('')
    expect(formatOffset(300)).toBe('+5h')
    expect(formatOffset(-630)).toBe('−10.5h')
    expect(formatOffset(345)).toBe('+5.75h')
  })
  it('classifies working hours', () => {
    expect(dayPhase({ ...p, hour: 10, minute: 0 })).toBe('work')
    expect(dayPhase({ ...p, hour: 8, minute: 0 })).toBe('edge')
    expect(dayPhase({ ...p, hour: 23, minute: 0 })).toBe('night')
  })
})

describe('zonedToMs', () => {
  it('turns a wall-clock date and time back into a moment', () => {
    const ms = zonedToMs('Asia/Kolkata', 2027, 3, 10, 9, 30)
    expect(new Date(ms).toISOString()).toBe('2027-03-10T04:00:00.000Z')
  })
  it('round-trips through getParts, including either side of a daylight-saving change', () => {
    for (const [y, m, d] of [[2027, 3, 13], [2027, 3, 14], [2027, 3, 15], [2027, 11, 6], [2027, 11, 7]]) {
      const p = getParts('America/New_York', zonedToMs('America/New_York', y, m, d, 9, 15))
      expect([p.year, p.month, p.day, p.hour, p.minute]).toEqual([y, m, d, 9, 15])
    }
  })
  it('uses the offset in force on the chosen day', () => {
    // New York is UTC-5 in January and UTC-4 in July.
    expect(new Date(zonedToMs('America/New_York', 2027, 1, 15, 12, 0)).getUTCHours()).toBe(17)
    expect(new Date(zonedToMs('America/New_York', 2027, 7, 15, 12, 0)).getUTCHours()).toBe(16)
  })
  it('formats dates for the date input', () => {
    expect(isoDate(getParts('UTC', Date.UTC(2027, 0, 5, 12)))).toBe('2027-01-05')
  })
})

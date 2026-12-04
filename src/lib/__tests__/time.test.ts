import { describe, expect, it } from 'vitest'
import { clockText, dayNumber, dayPhase, formatClock, formatDate, formatOffset, getParts, isoDate, zonedToMs, dayWindow, formatMinutes } from '../time'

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

describe('locale', () => {
  const p = getParts('UTC', Date.UTC(2027, 0, 5, 15, 5))
  it('formats dates in the requested language', () => {
    expect(formatDate(p, 'en-US')).toBe('Tue, Jan 5')
    expect(formatDate(p, 'de-DE')).toBe('Di., 5. Jan.')
    expect(formatDate(p, 'fr-FR')).toMatch(/mar\.?\s+5\s+janv/)
  })
  it('uses the locale\'s own morning and afternoon words', () => {
    expect(formatClock(p, true, 'en-US').suffix).toBe('pm')
    expect(formatClock(getParts('UTC', Date.UTC(2027, 0, 5, 3)), true, 'en-US').suffix).toBe('am')
    expect(formatClock(p, true, 'ja-JP').suffix).toBe('午後')
  })
})

describe('dayWindow', () => {
  const slots = (tz: string, iso: string) => dayWindow(tz, Date.parse(iso)).slots
  it('is 96 slots on an ordinary day', () => {
    expect(slots('America/New_York', '2027-06-10T16:00:00Z')).toBe(96)
  })
  it('is 92 slots when clocks go forward and 100 when they go back', () => {
    expect(slots('America/New_York', '2027-03-14T16:00:00Z')).toBe(92)
    expect(slots('America/New_York', '2027-11-07T16:00:00Z')).toBe(100)
  })
  it('starts at local midnight even after the change', () => {
    const w = dayWindow('America/New_York', Date.parse('2027-03-14T20:00:00Z'))
    const p = getParts('America/New_York', w.start)
    expect([p.day, p.hour, p.minute]).toEqual([14, 0, 0])
  })
})

describe('working hours', () => {
  const at = (h: number, m = 0) => getParts('UTC', Date.UTC(2027, 0, 5, h, m))
  it('defaults to 9 to 6 with early and late shoulders', () => {
    expect(dayPhase(at(9))).toBe('work')
    expect(dayPhase(at(17, 59))).toBe('work')
    expect(dayPhase(at(18))).toBe('edge')
    expect(dayPhase(at(7))).toBe('edge')
    expect(dayPhase(at(6, 59))).toBe('night')
    expect(dayPhase(at(22))).toBe('night')
  })
  it('follows a custom working day', () => {
    const w = { start: 7 * 60 + 30, end: 15 * 60 }
    expect(dayPhase(at(7, 29), w)).toBe('edge')
    expect(dayPhase(at(7, 30), w)).toBe('work')
    expect(dayPhase(at(15), w)).toBe('edge')
    expect(dayPhase(at(19), w)).toBe('night')
    expect(dayPhase(at(5, 30), w)).toBe('edge')
    expect(dayPhase(at(5, 29), w)).toBe('night')
  })
  it('handles a day that ends at midnight', () => {
    expect(dayPhase(at(23, 30), { start: 12 * 60, end: 1440 })).toBe('work')
  })
  it('formats times of day for the labels', () => {
    expect(formatMinutes(540, true, 'en-US')).toBe('9am')
    expect(formatMinutes(17 * 60 + 30, true, 'en-US')).toBe('5:30pm')
    expect(formatMinutes(0, true, 'en-US')).toBe('12am')
    expect(formatMinutes(1440, true, 'en-US')).toBe('12am')
    expect(formatMinutes(540, false)).toBe('09:00')
  })
})

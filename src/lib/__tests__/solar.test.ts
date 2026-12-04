import { describe, expect, it } from 'vitest'
import { isDaylight, nightPath, sunPosition } from '../solar'

describe('sunPosition', () => {
  it('puts the sun over the tropic at the June solstice, near Greenwich at noon UTC', () => {
    const s = sunPosition(Date.UTC(2026, 5, 21, 12, 0))
    expect(s.lat).toBeCloseTo(23.4, 0)
    expect(Math.abs(s.lon)).toBeLessThan(3)
  })
  it('is near the equator at the equinox', () => {
    expect(Math.abs(sunPosition(Date.UTC(2026, 2, 20, 14, 0)).lat)).toBeLessThan(1)
  })
})

describe('isDaylight', () => {
  it('matches common sense', () => {
    const noonUtc = Date.UTC(2026, 5, 21, 12, 0)
    expect(isDaylight(51.5, 0, noonUtc)).toBe(true) // London at noon
    expect(isDaylight(-33.9, 151.2, noonUtc)).toBe(false) // Sydney at 10pm
  })
})

describe('nightPath', () => {
  it('is a closed path inside the map box', () => {
    const d = nightPath(Date.UTC(2026, 11, 4, 12))
    expect(d.startsWith('M')).toBe(true)
    expect(d.endsWith('Z')).toBe(true)
    expect(d).not.toContain('NaN')
  })
})

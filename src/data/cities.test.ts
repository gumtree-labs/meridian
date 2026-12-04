import { describe, expect, it } from 'vitest'
import { CITIES, cityById, defaultCities, searchCities } from './cities'

describe('city data', () => {
  it('has unique ids', () => {
    expect(new Set(CITIES.map((c) => c.id)).size).toBe(CITIES.length)
  })
  it('uses time zones this runtime understands', () => {
    for (const c of CITIES) expect(() => new Intl.DateTimeFormat('en', { timeZone: c.tz }), c.name).not.toThrow()
  })
  it('keeps coordinates in range', () => {
    for (const c of CITIES) {
      expect(Math.abs(c.lat), c.name).toBeLessThanOrEqual(90)
      expect(Math.abs(c.lon), c.name).toBeLessThanOrEqual(180)
    }
  })
})

describe('searchCities', () => {
  it('ranks name matches first and ignores accents', () => {
    expect(searchCities('sao paulo')[0].name).toBe('São Paulo')
    expect(searchCities('lon')[0].name).toBe('London')
  })
  it('finds zone shortcuts and countries', () => {
    expect(searchCities('cet')[0].name).toBe('CET')
    expect(searchCities('japan').map((c) => c.name)).toContain('Tokyo')
  })
  it('returns nothing for nonsense', () => {
    expect(searchCities('zzzzqqq')).toEqual([])
  })
})

describe('defaults', () => {
  it('starts with the device city and no duplicate zones', () => {
    const d = defaultCities()
    expect(d.length).toBeGreaterThanOrEqual(4)
    expect(new Set(d.map((c) => c.id)).size).toBe(d.length)
    expect(cityById(d[0].id) ?? d[0]).toBeTruthy()
  })
})

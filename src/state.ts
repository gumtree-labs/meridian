import { useEffect, useState } from 'react'
import { defaultCities, type City } from './data/cities'

export type Theme = 'auto' | 'light' | 'dark'
export type HourFormat = 'auto' | '12' | '24'

export interface Settings {
  cities: City[]
  refId: string
  theme: Theme
  hourFormat: HourFormat
  mapOpen: boolean
}

const KEY = 'meridian.v1'

function initial(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as Settings
      if (Array.isArray(s.cities) && s.cities.length) return s
    }
  } catch {
    /* ignore */
  }
  const cities = defaultCities()
  return { cities, refId: cities[0].id, theme: 'auto', hourFormat: 'auto', mapOpen: false }
}

export function useSettings() {
  const [s, setS] = useState<Settings>(initial)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch {
      /* ignore */
    }
  }, [s])
  return [s, setS] as const
}

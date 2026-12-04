import { useEffect, useState } from 'react'
import { defaultCities, type City } from './data/cities'
import { DEFAULT_WORK } from './lib/time'

export type Theme = 'auto' | 'light' | 'dark'
export type HourFormat = 'auto' | '12' | '24'

export interface Settings {
  cities: City[]
  refId: string
  theme: Theme
  hourFormat: HourFormat
  mapOpen: boolean
  /** Colour scheme id; see theme.ts. */
  scheme: string
  /** Working day, minutes from midnight. */
  workStart: number
  workEnd: number
}

const KEY = 'meridian.v1'

function initial(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as Partial<Settings>
      // Settings saved by earlier versions lack newer fields; fill those from the defaults.
      if (Array.isArray(s.cities) && s.cities.length) return { ...fresh(s.cities), ...s } as Settings
    }
  } catch {
    /* ignore */
  }
  return fresh(defaultCities())
}

function fresh(cities: City[]): Settings {
  return {
    cities,
    refId: cities[0].id,
    theme: 'auto',
    hourFormat: 'auto',
    mapOpen: false,
    scheme: 'classic',
    workStart: DEFAULT_WORK.start,
    workEnd: DEFAULT_WORK.end,
  }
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

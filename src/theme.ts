import { useEffect, useState } from 'react'
import type { Theme } from './state'

/** A colour scheme is three colours per mode; every other token is derived from them. */
export interface Palette {
  bg: string
  fg: string
  accent: string
}
export interface Scheme {
  id: string
  name: string
  light: Palette
  dark: Palette
}

// "classic" keeps the hand-tuned values in index.css; the rest are generated from their three colours.
export const SCHEMES: Scheme[] = [
  { id: 'classic', name: 'Classic', light: { bg: '#efeee9', fg: '#1b1b1a', accent: '#e4502b' }, dark: { bg: '#141413', fg: '#ecebe6', accent: '#ff6a3d' } },
  { id: 'ocean', name: 'Ocean', light: { bg: '#eaf0f3', fg: '#10222b', accent: '#0b6f96' }, dark: { bg: '#0c1a21', fg: '#e3eef3', accent: '#43b8e0' } },
  { id: 'forest', name: 'Forest', light: { bg: '#ecefe7', fg: '#1a261c', accent: '#2b7448' }, dark: { bg: '#111812', fg: '#e5ece4', accent: '#63c487' } },
  { id: 'rose', name: 'Rose', light: { bg: '#f5ecec', fg: '#2a1b20', accent: '#b8305c' }, dark: { bg: '#1a1216', fg: '#f3e8ec', accent: '#f26d99' } },
  { id: 'violet', name: 'Violet', light: { bg: '#efedf5', fg: '#1e1a2d', accent: '#6540c8' }, dark: { bg: '#14111f', fg: '#ebe8f5', accent: '#a58bf5' } },
  { id: 'mono', name: 'Mono', light: { bg: '#f4f4f4', fg: '#111111', accent: '#111111' }, dark: { bg: '#0e0e0e', fg: '#f2f2f2', accent: '#f2f2f2' } },
]
export const DEFAULT_SCHEME = 'classic'
export const schemeById = (id: string) => SCHEMES.find((s) => s.id === id) ?? SCHEMES[0]

// ---- colour maths -------------------------------------------------------------------------

type RGB = [number, number, number]
const parse = (hex: string): RGB => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const toHex = ([r, g, b]: RGB) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
/** `t` of the way from a to b. */
export const mix = (a: string, b: string, t: number) => {
  const [x, y] = [parse(a), parse(b)]
  return toHex([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * t) as RGB)
}
const lum = (hex: string) => {
  const [r, g, b] = parse(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (hi + 0.05) / (lo + 0.05)
}

/** Text colour that reads best on top of `bg`. */
export const onColour = (bg: string) => (contrast('#ffffff', bg) >= contrast('#111111', bg) ? '#ffffff' : '#111111')

/** The CSS variables for a scheme in light or dark mode. */
export function tokens(scheme: Scheme, dark: boolean): Record<string, string> {
  const { bg, fg, accent } = dark ? scheme.dark : scheme.light
  const k = dark
    ? { panel: 0.07, hair: 0.13, sub: 0.52, tick: 0.33, wheel: 0.075, land: 0.12 }
    : { panel: 0.05, hair: 0.12, sub: 0.52, tick: 0.34, wheel: 0.055, land: 0.09 }
  const [r, g, b] = parse(fg)
  return {
    '--bg': bg,
    '--fg': fg,
    '--panel': mix(bg, fg, k.panel),
    '--hair': mix(bg, fg, k.hair),
    '--sub': mix(bg, fg, k.sub),
    '--tick': mix(bg, fg, k.tick),
    '--tick-strong': mix(bg, fg, dark ? 0.9 : 1),
    '--wheel': mix(bg, fg, k.wheel),
    '--land': mix(bg, fg, k.land),
    '--sea': bg,
    '--night': dark ? 'rgba(0, 0, 0, 0.5)' : `rgba(${r}, ${g}, ${b}, 0.3)`,
    '--accent': accent,
    '--on-accent': onColour(accent),
  }
}

const ALL = Object.keys(tokens(SCHEMES[1], false))

/** Apply a scheme to the page. Classic is the stylesheet's own defaults, so it clears the overrides. */
export function applyScheme(root: HTMLElement, id: string, dark: boolean) {
  const scheme = schemeById(id)
  if (scheme.id === DEFAULT_SCHEME) {
    for (const name of ALL) root.style.removeProperty(name)
    root.removeAttribute('data-scheme')
    return
  }
  for (const [name, value] of Object.entries(tokens(scheme, dark))) root.style.setProperty(name, value)
  root.setAttribute('data-scheme', scheme.id)
}

/** Whether the page is currently showing its dark palette. */
export function useIsDark(theme: Theme) {
  const query = '(prefers-color-scheme: dark)'
  const [system, setSystem] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setSystem(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return theme === 'dark' || (theme === 'auto' && system)
}

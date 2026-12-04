import { describe, expect, it } from 'vitest'
import { SCHEMES, contrast, mix, onColour, tokens } from '../theme'

describe('colour maths', () => {
  it('mixes and measures contrast', () => {
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080')
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 0)
    expect(onColour('#111111')).toBe('#ffffff')
    expect(onColour('#f2f2f2')).toBe('#111111')
  })
})

// Every scheme must stay readable in both modes.
describe.each(SCHEMES.flatMap((s) => [[s.name, s, false] as const, [s.name, s, true] as const]))('%s', (_name, scheme, dark) => {
  const t = tokens(scheme, dark)
  const label = dark ? 'dark' : 'light'
  it(`${label}: text on the background is strongly legible`, () => {
    expect(contrast(t['--fg'], t['--bg'])).toBeGreaterThanOrEqual(10)
  })
  it(`${label}: city names in the accent colour are legible`, () => {
    // Classic's orange is the original look and sits at 3.3:1 on its light background; all newer schemes meet 4.5:1.
    const min = scheme.id === 'classic' ? 3 : 4.5
    expect(contrast(t['--accent'], t['--bg'])).toBeGreaterThanOrEqual(min)
  })
  it(`${label}: secondary text is legible`, () => {
    expect(contrast(t['--sub'], t['--bg'])).toBeGreaterThanOrEqual(3.2)
  })
  it(`${label}: text on accent buttons is legible`, () => {
    expect(contrast(t['--on-accent'], t['--accent'])).toBeGreaterThanOrEqual(4.5)
  })
  it(`${label}: land, panel and wheel stay distinct from the background`, () => {
    for (const k of ['--land', '--panel', '--wheel']) expect(t[k]).not.toBe(t['--bg'])
  })
})

import { useMemo, useRef } from 'react'
import { geoEquirectangular, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import land from 'world-atlas/land-110m.json'
import type { City } from '../data/cities'
import { isDaylight, nightPath, sunPosition } from '../lib/solar'

// viewBox: x = lon + 180, y = 90 - lat; cropped to lat 82 … -58
const VB = { x: 0, y: 12, w: 360, h: 130 } // lat 78 … −52
const VB_FULL = { x: 0, y: 0, w: 360, h: 180 }

const landD = (() => {
  const t = land as unknown as Parameters<typeof feature>[0] & { objects: { land: Parameters<typeof feature>[1] } }
  const geo = feature(t, t.objects.land)
  const proj = geoEquirectangular().scale(360 / (2 * Math.PI)).translate([180, 90])
  return geoPath(proj)(geo) ?? ''
})()

interface Props {
  ms: number
  cities: City[]
  refId: string
  onSelect: (id: string) => void
  onShift: (minutes: number) => void
  onGrab?: () => void
  /** Show the whole globe (wide layouts) instead of the cropped strip. */
  full?: boolean
}

/** Greedy label placement: nudge or flip a label when it would overlap one already placed. */
function placeLabels(cities: City[], refId: string) {
  const out = new Map<string, { flip: boolean; dy: number }>()
  const placed: { x0: number; x1: number; y0: number; y1: number }[] = []
  const order = [...cities].sort((a, b) => (a.id === refId ? -1 : b.id === refId ? 1 : 0))
  for (const c of order) {
    const x = c.lon + 180
    const y = 90 - c.lat
    const w = c.name.length * 6.3 + 8
    let best: { flip: boolean; dy: number } | null = null
    const tries: [boolean, number][] = [[x > 290, 0], [!(x > 290), 0], [x > 290, 12], [x > 290, -12], [!(x > 290), 12], [!(x > 290), -12], [x > 290, 24]]
    for (const [flip, dy] of tries) {
      const box = { x0: flip ? x - 6 - w : x + 6, x1: flip ? x - 6 : x + 6 + w, y0: y + dy - 9, y1: y + dy + 4 }
      if (!placed.some((p) => box.x0 < p.x1 && box.x1 > p.x0 && box.y0 < p.y1 && box.y1 > p.y0)) {
        best = { flip, dy }
        placed.push(box)
        break
      }
    }
    out.set(c.id, best ?? { flip: x > 290, dy: 0 })
  }
  return out
}

export default function WorldMap({ ms, cities, refId, onSelect, onShift, onGrab, full }: Props) {
  const vb = full ? VB_FULL : VB
  const night = useMemo(() => nightPath(Math.round(ms / 30000) * 30000), [ms])
  const sun = sunPosition(ms)
  const svg = useRef<SVGSVGElement>(null)
  const labels = useMemo(() => placeLabels(cities, refId), [cities, refId])
  const drag = useRef<{ x: number; moved: boolean } | null>(null)

  const onDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, moved: false }
    svg.current?.setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const w = svg.current!.getBoundingClientRect().width
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) < 3) return
    if (!d.moved) onGrab?.()
    d.moved = true
    d.x = e.clientX
    // The sun travels west at 15°/h = 4 min per degree; dragging the map east turns back time.
    onShift(-(dx / w) * 360 * 4)
  }
  const onUp = () => {
    drag.current = null
  }

  return (
    <svg
      ref={svg}
      className="map"
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      preserveAspectRatio="xMidYMid meet"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      role="img"
      aria-label="World map showing day and night"
    >
      <rect className="map-sea" x="0" y="0" width="360" height="180" />
      {/* graticule every 15° (one time zone) */}
      {Array.from({ length: 23 }, (_, i) => (
        <line key={i} className="map-grid" x1={(i + 1) * 15} y1="0" x2={(i + 1) * 15} y2="180" />
      ))}
      <path className="map-land" d={landD} />
      <path className="map-night" d={night} />
      <circle className="map-sun" cx={sun.lon + 180} cy={90 - sun.lat} r="3.2" />
      {cities.map((c) => {
        const x = c.lon + 180
        const y = 90 - c.lat
        const day = isDaylight(c.lat, c.lon, ms)
        const isRef = c.id === refId
        const { flip, dy } = labels.get(c.id) ?? { flip: x > 290, dy: 0 }
        return (
          <g
            key={c.id}
            className={'pin' + (isRef ? ' ref' : '') + (day ? ' day' : ' night')}
            onClick={(e) => {
              e.stopPropagation()
              onSelect(c.id)
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <circle className="pin-hit" cx={x} cy={y} r="9" />
            <circle className="pin-dot" cx={x} cy={y} r={isRef ? 3.6 : 2.8} />
            <text x={flip ? x - 6 : x + 6} y={y + 4 + dy} textAnchor={flip ? 'end' : 'start'}>
              {c.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

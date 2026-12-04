import { useEffect, useLayoutEffect, useRef } from 'react'

interface Props {
  /** Selected moment, in minutes since the epoch. */
  value: number
  /** Local-time offset of the reference city, so hour ticks line up with its clock. */
  gridOffsetMin: number
  hour12: boolean
  onChange: (minutes: number) => void
  /** Spoken form of the current time, for screen readers. */
  valueText?: string
  onGrab?: () => void
}

const PPM = 2.4 // arc-length pixels per minute at the centre of the dial
const STEP = 5 // snap resolution, minutes

export default function Wheel({ value, gridOffsetMin, hour12, onChange, onGrab, valueText }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const val = useRef(value)
  const live = useRef({ dragging: false, animating: false })
  const cb = useRef({ onChange, onGrab, gridOffsetMin, hour12 })
  useLayoutEffect(() => {
    cb.current = { onChange, onGrab, gridOffsetMin, hour12 }
  })
  const draw = useRef<() => void>(() => {})

  const halt = useRef<() => void>(() => {})
  const emitted = useRef<number[]>([]) // values this wheel reported recently, to tell its own echoes from outside changes

  // The time changed from outside (Now button, map drag): stop any coasting and adopt it.
  // A value the wheel itself just reported is an echo, not a change.
  useEffect(() => {
    const echo = emitted.current.some((e) => Math.abs(e - value) < 1e-3)
    if ((live.current.dragging || live.current.animating) && echo) return
    halt.current()
    emitted.current = []
    val.current = value
    draw.current()
  }, [value, gridOffsetMin, hour12])

  useEffect(() => {
    const el = wrap.current!
    const cv = canvas.current!
    const ctx = cv.getContext('2d')!
    let W = 0
    let H = 0
    let dpr = 1
    let raf = 0
    let lastTick = Math.round(val.current / STEP)
    let lastBuzz = 0

    // Theme colours come from CSS variables; read them once and again only when the theme changes.
    let colors: Record<'tick' | 'tickStrong' | 'accent' | 'body' | 'hair', string> | null = null
    const css = (name: string) => getComputedStyle(el).getPropertyValue(name).trim() || '#888'
    const readColors = () =>
      (colors ??= { tick: css('--tick'), tickStrong: css('--tick-strong'), accent: css('--accent'), body: css('--wheel'), hair: css('--hair') })

    const render = () => {
      if (!W || !H) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const cy = H / 2
      // A big disc whose hub sits off-screen to the right; only its left rim shows.
      const rimX = 10
      const depth = W - rimX - 10 // how far the rim bows in at the top and bottom edges
      const R = (H * H) / 4 / (2 * depth) + depth / 2
      const cx = rimX + R
      const { tick, tickStrong, accent, body, hair } = readColors()

      ctx.save()
      ctx.shadowColor = 'rgba(0,0,0,0.22)'
      ctx.shadowBlur = 16
      ctx.shadowOffsetX = -4
      ctx.fillStyle = body
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      // rim highlight and the inner edge of the scale band
      ctx.lineWidth = 1.5
      ctx.strokeStyle = hair
      ctx.beginPath()
      ctx.arc(cx, cy, R - 0.75, 0, Math.PI * 2)
      ctx.stroke()
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, R - 50, 0, Math.PI * 2)
      ctx.stroke()

      const v = val.current
      const off = cb.current.gridOffsetMin
      const span = Math.min(1.45, Math.asin(Math.min(1, H / 2 / R)) + 0.12)
      const reach = (span * R) / PPM
      const k0 = Math.floor((v - reach) / STEP)
      const k1 = Math.ceil((v + reach) / STEP)
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'left'
      ctx.font = '500 10px "Inter Variable", system-ui, sans-serif'
      for (let k = k0; k <= k1; k++) {
        const t = k * STEP
        const phi = ((t - v) * PPM) / R // angle round the rim, 0 at the reading mark
        const sx = Math.cos(phi)
        const sy = Math.sin(phi)
        const x = cx - R * sx
        const y = cy + R * sy
        if (y < -4 || y > H + 4) continue
        const local = t + off
        const hour = local % 60 === 0
        const quarter = local % 15 === 0
        const len = hour ? 24 : quarter ? 16 : 9
        ctx.strokeStyle = hour ? tickStrong : tick
        ctx.lineWidth = hour ? 1.8 : 1
        ctx.beginPath()
        ctx.moveTo(x + 1, y)
        ctx.lineTo(x + sx * len, y - sy * len)
        ctx.stroke()
        if (hour && Math.abs(y - cy) > 11) {
          const hr = (((Math.floor(local / 60) % 24) + 24) % 24) | 0
          ctx.fillStyle = tickStrong
          ctx.fillText(cb.current.hour12 ? String(hr % 12 || 12) : String(hr), x + sx * (len + 8), y - sy * (len + 8))
        }
      }
      // reading mark, fixed at the middle of the rim
      ctx.strokeStyle = accent
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(3, cy)
      ctx.lineTo(rimX + 58, cy)
      ctx.stroke()
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.moveTo(1, cy)
      ctx.lineTo(8, cy - 5)
      ctx.lineTo(8, cy + 5)
      ctx.closePath()
      ctx.fill()
    }
    draw.current = render

    const resize = () => {
      const r = el.getBoundingClientRect()
      dpr = window.devicePixelRatio || 1
      W = r.width
      H = r.height
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      render()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    resize()

    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const restyle = () => {
      colors = null
      render()
    }
    const themeObs = new MutationObserver(restyle)
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-scheme', 'style'] })
    mq.addEventListener('change', restyle)

    const emit = (v: number) => {
      val.current = v
      emitted.current.push(v)
      if (emitted.current.length > 12) emitted.current.shift()
      const k = Math.round(v / STEP)
      if (k !== lastTick) {
        lastTick = k
        const now = performance.now()
        if (now - lastBuzz > 30) {
          lastBuzz = now
          navigator.vibrate?.(4)
        }
      }
      cb.current.onChange(v)
      render()
    }

    // --- animation: momentum, then a soft snap to the nearest step -------------
    let vel = 0 // minutes per ms
    let last = 0
    let snapTarget: number | null = null
    const stop = () => {
      cancelAnimationFrame(raf)
      live.current.animating = false
    }
    halt.current = () => {
      stop()
      live.current.dragging = false
    }
    const frame = (now: number) => {
      const dt = Math.min(48, now - last)
      last = now
      if (snapTarget === null) {
        emit(val.current + vel * dt)
        vel *= Math.exp(-dt / 380)
        if (Math.abs(vel) < 0.0025) {
          snapTarget = Math.round(val.current / STEP) * STEP
        }
      } else {
        const diff = snapTarget - val.current
        if (Math.abs(diff) < 0.05) {
          emit(snapTarget)
          live.current.animating = false
          return
        }
        emit(val.current + diff * (1 - Math.exp(-dt / 70)))
      }
      raf = requestAnimationFrame(frame)
    }
    const startMomentum = (v0: number) => {
      stop()
      vel = v0
      snapTarget = Math.abs(v0) < 0.0025 ? Math.round(val.current / STEP) * STEP : null
      live.current.animating = true
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    // --- pointer ---------------------------------------------------------------
    let lastY = 0
    let lastT = 0
    let v = 0
    const down = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      stop()
      live.current.dragging = true
      cb.current.onGrab?.()
      el.setPointerCapture(e.pointerId)
      lastY = e.clientY
      lastT = performance.now()
      v = 0
    }
    const move = (e: PointerEvent) => {
      if (!live.current.dragging) return
      const now = performance.now()
      const dy = e.clientY - lastY
      const dMin = -dy / PPM
      const dt = Math.max(1, now - lastT)
      v = 0.8 * v + 0.2 * (dMin / dt)
      lastY = e.clientY
      lastT = now
      emit(val.current + dMin)
    }
    const up = () => {
      if (!live.current.dragging) return
      live.current.dragging = false
      const idle = performance.now() - lastT
      startMomentum(idle > 80 ? 0 : v)
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)

    // --- mouse wheel / trackpad ------------------------------------------------
    let wheelTimer = 0
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      stop()
      cb.current.onGrab?.()
      live.current.dragging = true
      const unit = e.deltaMode === 1 ? 16 : 1
      emit(val.current + (e.deltaY * unit) / PPM)
      clearTimeout(wheelTimer)
      wheelTimer = window.setTimeout(() => {
        live.current.dragging = false
        startMomentum(0)
      }, 110)
    }
    el.addEventListener('wheel', wheel, { passive: false })

    // --- keyboard --------------------------------------------------------------
    const key = (e: KeyboardEvent) => {
      const big = e.shiftKey ? 60 : STEP
      let d = 0
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') d = big
      else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') d = -big
      else if (e.key === 'PageUp') d = 60
      else if (e.key === 'PageDown') d = -60
      else return
      e.preventDefault()
      stop()
      cb.current.onGrab?.()
      const target = Math.round(val.current / STEP) * STEP + d
      live.current.dragging = false
      snapTarget = target
      live.current.animating = true
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
    el.addEventListener('keydown', key)

    return () => {
      stop()
      ro.disconnect()
      themeObs.disconnect()
      mq.removeEventListener('change', restyle)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('keydown', key)
      clearTimeout(wheelTimer)
    }
  }, [])

  return (
    <div
      ref={wrap}
      className="wheel"
      tabIndex={0}
      role="slider"
      aria-label="Time"
      aria-orientation="vertical"
      aria-valuenow={Math.round(value)}
      aria-valuetext={valueText}
    >
      <canvas ref={canvas} />
    </div>
  )
}

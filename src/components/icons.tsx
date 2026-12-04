const p = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}
export const IconGlobe = () => (
  <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" /></svg>
)
export const IconPlus = () => (
  <svg {...p}><path d="M12 5v14M5 12h14" /></svg>
)
export const IconCalendar = () => (
  <svg {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>
)
export const IconEdit = () => (
  <svg {...p}><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></svg>
)
export const IconGear = () => (
  <svg {...p}><circle cx="12" cy="12" r="3" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" /></svg>
)
export const IconArrow = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-label="Current location"><path d="M21 3 3 10.5l7 2.5 2.5 8z" /></svg>
)
export const IconClose = () => (
  <svg {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>
)
export const IconUp = () => (
  <svg {...p} width={18} height={18}><path d="m6 14 6-6 6 6" /></svg>
)
export const IconDown = () => (
  <svg {...p} width={18} height={18}><path d="m6 10 6 6 6-6" /></svg>
)
export const IconMinus = () => (
  <svg {...p} width={18} height={18}><path d="M6 12h12" /></svg>
)

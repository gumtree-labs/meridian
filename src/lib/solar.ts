const RAD = Math.PI / 180

/** Sub-solar point: latitude (declination) and longitude, in degrees. */
export function sunPosition(ms: number) {
  const d = (ms - 946728000000) / 864e5 // days since J2000.0
  const L = 280.46 + 0.9856474 * d
  const g = (357.528 + 0.9856003 * d) * RAD
  const lambda = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD
  const eps = (23.439 - 4e-7 * d) * RAD
  const decl = Math.asin(Math.sin(eps) * Math.sin(lambda))
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda))
  const gmst = (280.46061837 + 360.98564736629 * d) * RAD
  let lon = (ra - gmst) / RAD
  lon = ((((lon + 180) % 360) + 360) % 360) - 180
  return { lat: decl / RAD, lon }
}

/** Is the sun above the horizon at this place and moment? */
export function isDaylight(lat: number, lon: number, ms: number) {
  const s = sunPosition(ms)
  const H = (lon - s.lon) * RAD
  const sinAlt =
    Math.sin(lat * RAD) * Math.sin(s.lat * RAD) +
    Math.cos(lat * RAD) * Math.cos(s.lat * RAD) * Math.cos(H)
  return sinAlt > 0
}

/** SVG path (viewBox x = lon+180, y = 90-lat) covering the night side of the globe. */
export function nightPath(ms: number): string {
  const s = sunPosition(ms)
  let decl = s.lat
  if (Math.abs(decl) < 0.05) decl = decl < 0 ? -0.05 : 0.05
  const t = Math.tan(decl * RAD)
  const pts: string[] = []
  for (let lon = -180; lon <= 180; lon += 2) {
    const H = (lon - s.lon) * RAD
    const lat = Math.atan(-Math.cos(H) / t) / RAD
    pts.push(`${(lon + 180).toFixed(1)},${(90 - lat).toFixed(2)}`)
  }
  const edge = decl > 0 ? 180 : 0 // night lies poleward of the terminator, away from the sun
  return `M${pts.join('L')}L360,${edge}L0,${edge}Z`
}

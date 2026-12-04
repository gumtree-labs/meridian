// Bundled offline city list. Format: Name|CC|IANA zone|lat|lon
const RAW = `
New York|US|America/New_York|40.71|-74.01
Los Angeles|US|America/Los_Angeles|34.05|-118.24
Chicago|US|America/Chicago|41.88|-87.63
Denver|US|America/Denver|39.74|-104.99
Phoenix|US|America/Phoenix|33.45|-112.07
San Francisco|US|America/Los_Angeles|37.77|-122.42
Seattle|US|America/Los_Angeles|47.61|-122.33
Miami|US|America/New_York|25.76|-80.19
Boston|US|America/New_York|42.36|-71.06
Washington DC|US|America/New_York|38.91|-77.04
Atlanta|US|America/New_York|33.75|-84.39
Dallas|US|America/Chicago|32.78|-96.8
Houston|US|America/Chicago|29.76|-95.37
Austin|US|America/Chicago|30.27|-97.74
Las Vegas|US|America/Los_Angeles|36.17|-115.14
San Diego|US|America/Los_Angeles|32.72|-117.16
Anchorage|US|America/Anchorage|61.22|-149.9
Honolulu|US|Pacific/Honolulu|21.31|-157.86
Toronto|CA|America/Toronto|43.65|-79.38
Montréal|CA|America/Toronto|45.5|-73.57
Vancouver|CA|America/Vancouver|49.28|-123.12
Calgary|CA|America/Edmonton|51.05|-114.07
Edmonton|CA|America/Edmonton|53.55|-113.49
Winnipeg|CA|America/Winnipeg|49.9|-97.14
Halifax|CA|America/Halifax|44.65|-63.57
St. John's|CA|America/St_Johns|47.56|-52.71
Mexico City|MX|America/Mexico_City|19.43|-99.13
Guadalajara|MX|America/Mexico_City|20.66|-103.35
Havana|CU|America/Havana|23.11|-82.37
Panama City|PA|America/Panama|8.98|-79.52
San José|CR|America/Costa_Rica|9.93|-84.08
Guatemala City|GT|America/Guatemala|14.63|-90.51
Kingston|JM|America/Jamaica|17.97|-76.79
San Juan|PR|America/Puerto_Rico|18.47|-66.1
Santo Domingo|DO|America/Santo_Domingo|18.49|-69.93
Nassau|BS|America/Nassau|25.05|-77.36
Bermuda|BM|Atlantic/Bermuda|32.3|-64.78
Nuuk|GL|America/Nuuk|64.18|-51.72
São Paulo|BR|America/Sao_Paulo|-23.55|-46.63
Rio de Janeiro|BR|America/Sao_Paulo|-22.91|-43.17
Brasília|BR|America/Sao_Paulo|-15.79|-47.88
Manaus|BR|America/Manaus|-3.12|-60.02
Buenos Aires|AR|America/Argentina/Buenos_Aires|-34.6|-58.38
Santiago|CL|America/Santiago|-33.45|-70.67
Lima|PE|America/Lima|-12.05|-77.04
Bogotá|CO|America/Bogota|4.71|-74.07
Caracas|VE|America/Caracas|10.48|-66.9
Quito|EC|America/Guayaquil|-0.18|-78.47
La Paz|BO|America/La_Paz|-16.5|-68.15
Montevideo|UY|America/Montevideo|-34.9|-56.16
Asunción|PY|America/Asuncion|-25.26|-57.58
London|GB|Europe/London|51.51|-0.13
Edinburgh|GB|Europe/London|55.95|-3.19
Dublin|IE|Europe/Dublin|53.35|-6.26
Lisbon|PT|Europe/Lisbon|38.72|-9.14
Azores|PT|Atlantic/Azores|37.74|-25.67
Madrid|ES|Europe/Madrid|40.42|-3.7
Barcelona|ES|Europe/Madrid|41.39|2.17
Paris|FR|Europe/Paris|48.86|2.35
Brussels|BE|Europe/Brussels|50.85|4.35
Amsterdam|NL|Europe/Amsterdam|52.37|4.9
Luxembourg|LU|Europe/Luxembourg|49.61|6.13
Berlin|DE|Europe/Berlin|52.52|13.4
Frankfurt|DE|Europe/Berlin|50.11|8.68
Munich|DE|Europe/Berlin|48.14|11.58
Hamburg|DE|Europe/Berlin|53.55|9.99
Zurich|CH|Europe/Zurich|47.38|8.54
Geneva|CH|Europe/Zurich|46.2|6.14
Vienna|AT|Europe/Vienna|48.21|16.37
Rome|IT|Europe/Rome|41.9|12.5
Milan|IT|Europe/Rome|45.46|9.19
Valletta|MT|Europe/Malta|35.9|14.51
Prague|CZ|Europe/Prague|50.08|14.44
Warsaw|PL|Europe/Warsaw|52.23|21.01
Budapest|HU|Europe/Budapest|47.5|19.04
Copenhagen|DK|Europe/Copenhagen|55.68|12.57
Stockholm|SE|Europe/Stockholm|59.33|18.07
Oslo|NO|Europe/Oslo|59.91|10.75
Helsinki|FI|Europe/Helsinki|60.17|24.94
Reykjavík|IS|Atlantic/Reykjavik|64.15|-21.94
Athens|GR|Europe/Athens|37.98|23.73
Istanbul|TR|Europe/Istanbul|41.01|28.98
Bucharest|RO|Europe/Bucharest|44.43|26.1
Sofia|BG|Europe/Sofia|42.7|23.32
Belgrade|RS|Europe/Belgrade|44.79|20.45
Zagreb|HR|Europe/Zagreb|45.81|15.98
Tallinn|EE|Europe/Tallinn|59.44|24.75
Riga|LV|Europe/Riga|56.95|24.11
Vilnius|LT|Europe/Vilnius|54.69|25.28
Minsk|BY|Europe/Minsk|53.9|27.57
Kyiv|UA|Europe/Kyiv|50.45|30.52
Moscow|RU|Europe/Moscow|55.76|37.62
St. Petersburg|RU|Europe/Moscow|59.93|30.34
Yekaterinburg|RU|Asia/Yekaterinburg|56.84|60.6
Novosibirsk|RU|Asia/Novosibirsk|55.03|82.92
Vladivostok|RU|Asia/Vladivostok|43.12|131.89
Cairo|EG|Africa/Cairo|30.04|31.24
Lagos|NG|Africa/Lagos|6.52|3.38
Nairobi|KE|Africa/Nairobi|-1.29|36.82
Johannesburg|ZA|Africa/Johannesburg|-26.2|28.05
Cape Town|ZA|Africa/Johannesburg|-33.92|18.42
Casablanca|MA|Africa/Casablanca|33.57|-7.59
Algiers|DZ|Africa/Algiers|36.75|3.06
Tunis|TN|Africa/Tunis|36.81|10.18
Tripoli|LY|Africa/Tripoli|32.89|13.19
Accra|GH|Africa/Accra|5.6|-0.19
Abidjan|CI|Africa/Abidjan|5.36|-4.01
Dakar|SN|Africa/Dakar|14.72|-17.47
Praia|CV|Atlantic/Cape_Verde|14.93|-23.51
Addis Ababa|ET|Africa/Addis_Ababa|9.03|38.74
Dar es Salaam|TZ|Africa/Dar_es_Salaam|-6.79|39.21
Kampala|UG|Africa/Kampala|0.35|32.58
Kigali|RW|Africa/Kigali|-1.95|30.06
Kinshasa|CD|Africa/Kinshasa|-4.44|15.27
Luanda|AO|Africa/Luanda|-8.84|13.23
Khartoum|SD|Africa/Khartoum|15.5|32.56
Harare|ZW|Africa/Harare|-17.83|31.05
Lusaka|ZM|Africa/Lusaka|-15.39|28.32
Maputo|MZ|Africa/Maputo|-25.97|32.57
Windhoek|NA|Africa/Windhoek|-22.56|17.08
Dubai|AE|Asia/Dubai|25.2|55.27
Abu Dhabi|AE|Asia/Dubai|24.45|54.38
Riyadh|SA|Asia/Riyadh|24.71|46.68
Jeddah|SA|Asia/Riyadh|21.54|39.17
Doha|QA|Asia/Qatar|25.29|51.53
Kuwait City|KW|Asia/Kuwait|29.38|47.99
Manama|BH|Asia/Bahrain|26.23|50.59
Muscat|OM|Asia/Muscat|23.59|58.41
Tel Aviv|IL|Asia/Jerusalem|32.09|34.78
Jerusalem|IL|Asia/Jerusalem|31.77|35.21
Amman|JO|Asia/Amman|31.95|35.93
Beirut|LB|Asia/Beirut|33.89|35.5
Baghdad|IQ|Asia/Baghdad|33.31|44.37
Tehran|IR|Asia/Tehran|35.69|51.39
Baku|AZ|Asia/Baku|40.41|49.87
Tbilisi|GE|Asia/Tbilisi|41.72|44.79
Yerevan|AM|Asia/Yerevan|40.18|44.51
Tashkent|UZ|Asia/Tashkent|41.3|69.24
Almaty|KZ|Asia/Almaty|43.24|76.89
Kabul|AF|Asia/Kabul|34.53|69.17
Karachi|PK|Asia/Karachi|24.86|67.01
Lahore|PK|Asia/Karachi|31.55|74.34
Islamabad|PK|Asia/Karachi|33.68|73.05
Mumbai|IN|Asia/Kolkata|19.08|72.88
Delhi|IN|Asia/Kolkata|28.61|77.21
Bengaluru|IN|Asia/Kolkata|12.97|77.59
Chennai|IN|Asia/Kolkata|13.08|80.27
Kolkata|IN|Asia/Kolkata|22.57|88.36
Hyderabad|IN|Asia/Kolkata|17.39|78.49
Pune|IN|Asia/Kolkata|18.52|73.86
Ahmedabad|IN|Asia/Kolkata|23.02|72.57
Kathmandu|NP|Asia/Kathmandu|27.72|85.32
Colombo|LK|Asia/Colombo|6.93|79.86
Dhaka|BD|Asia/Dhaka|23.81|90.41
Yangon|MM|Asia/Yangon|16.87|96.2
Bangkok|TH|Asia/Bangkok|13.76|100.5
Hanoi|VN|Asia/Bangkok|21.03|105.85
Ho Chi Minh City|VN|Asia/Ho_Chi_Minh|10.82|106.63
Phnom Penh|KH|Asia/Phnom_Penh|11.56|104.92
Vientiane|LA|Asia/Vientiane|17.97|102.6
Jakarta|ID|Asia/Jakarta|-6.21|106.85
Denpasar|ID|Asia/Makassar|-8.65|115.22
Singapore|SG|Asia/Singapore|1.35|103.82
Kuala Lumpur|MY|Asia/Kuala_Lumpur|3.14|101.69
Bandar Seri Begawan|BN|Asia/Brunei|4.89|114.94
Manila|PH|Asia/Manila|14.6|120.98
Hong Kong|HK|Asia/Hong_Kong|22.32|114.17
Shenzhen|CN|Asia/Shanghai|22.54|114.06
Guangzhou|CN|Asia/Shanghai|23.13|113.26
Shanghai|CN|Asia/Shanghai|31.23|121.47
Beijing|CN|Asia/Shanghai|39.9|116.41
Taipei|TW|Asia/Taipei|25.03|121.57
Seoul|KR|Asia/Seoul|37.57|126.98
Tokyo|JP|Asia/Tokyo|35.68|139.69
Osaka|JP|Asia/Tokyo|34.69|135.5
Ulaanbaatar|MN|Asia/Ulaanbaatar|47.89|106.91
Sydney|AU|Australia/Sydney|-33.87|151.21
Canberra|AU|Australia/Sydney|-35.28|149.13
Melbourne|AU|Australia/Melbourne|-37.81|144.96
Brisbane|AU|Australia/Brisbane|-27.47|153.03
Perth|AU|Australia/Perth|-31.95|115.86
Adelaide|AU|Australia/Adelaide|-34.93|138.6
Darwin|AU|Australia/Darwin|-12.46|130.84
Hobart|AU|Australia/Hobart|-42.88|147.33
Auckland|NZ|Pacific/Auckland|-36.85|174.76
Wellington|NZ|Pacific/Auckland|-41.29|174.78
Suva|FJ|Pacific/Fiji|-18.14|178.44
Port Moresby|PG|Pacific/Port_Moresby|-9.44|147.18
Nouméa|NC|Pacific/Noumea|-22.28|166.46
Apia|WS|Pacific/Apia|-13.83|-171.76
Nukuʻalofa|TO|Pacific/Tongatapu|-21.14|-175.2
Papeete|PF|Pacific/Tahiti|-17.54|-149.57
Hagåtña|GU|Pacific/Guam|13.44|144.79
`

// Time-zone shortcuts (like "CET" or "IST") – name | IANA zone | lat | lon | search keywords
const ZONES: [string, string, number, number, string][] = [
  ['UTC', 'Etc/UTC', 51.48, 0, 'universal coordinated'],
  ['GMT', 'Etc/GMT', 51.48, 0, 'greenwich mean'],
  ['WET', 'Europe/Lisbon', 38.72, -9.14, 'western european'],
  ['CET', 'Europe/Paris', 48.86, 2.35, 'central european'],
  ['EET', 'Europe/Athens', 37.98, 23.73, 'eastern european'],
  ['MSK', 'Europe/Moscow', 55.76, 37.62, 'moscow standard'],
  ['IST', 'Asia/Kolkata', 22.57, 78.96, 'india standard'],
  ['SGT', 'Asia/Singapore', 1.35, 103.82, 'singapore'],
  ['HKT', 'Asia/Hong_Kong', 22.32, 114.17, 'hong kong'],
  ['CST (China)', 'Asia/Shanghai', 31.23, 114, 'china standard'],
  ['JST', 'Asia/Tokyo', 35.68, 139.69, 'japan standard'],
  ['KST', 'Asia/Seoul', 37.57, 126.98, 'korea standard'],
  ['AET', 'Australia/Sydney', -33.87, 151.21, 'aest aedt australian eastern'],
  ['NZT', 'Pacific/Auckland', -36.85, 174.76, 'nzst nzdt new zealand'],
  ['ET', 'America/New_York', 40.71, -74.01, 'est edt eastern time'],
  ['CT', 'America/Chicago', 41.88, -87.63, 'cst cdt central time'],
  ['MT', 'America/Denver', 39.74, -104.99, 'mst mdt mountain time'],
  ['PT', 'America/Los_Angeles', 34.05, -118.24, 'pst pdt pacific time'],
  ['AKT', 'America/Anchorage', 61.22, -149.9, 'akst akdt alaska'],
  ['HST', 'Pacific/Honolulu', 21.31, -157.86, 'hawaii'],
  ['BRT', 'America/Sao_Paulo', -15.79, -47.88, 'brasilia'],
]

export interface City {
  id: string
  name: string
  cc: string
  tz: string
  lat: number
  lon: number
  zone?: boolean
  keywords?: string
}

const slug = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const CITIES: City[] = [
  ...RAW.trim()
    .split('\n')
    .map((line) => {
      const [name, cc, tz, lat, lon] = line.split('|')
      return { id: slug(name) + '-' + slug(cc), name, cc, tz, lat: +lat, lon: +lon }
    }),
  ...ZONES.map(([name, tz, lat, lon, keywords]) => ({
    id: 'zone-' + slug(name),
    name,
    cc: '',
    tz,
    lat,
    lon,
    zone: true,
    keywords,
  })),
]

let regionNames: Intl.DisplayNames | null = null
export function countryName(cc: string): string {
  if (!cc) return ''
  try {
    regionNames ??= new Intl.DisplayNames(['en'], { type: 'region' })
    return regionNames.of(cc) ?? cc
  } catch {
    return cc
  }
}

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

export function searchCities(query: string, limit = 60): City[] {
  const q = fold(query.trim())
  if (!q) return CITIES.filter((c) => !c.zone).slice(0, limit)
  const scored: [number, City][] = []
  for (const c of CITIES) {
    const name = fold(c.name)
    const country = fold(countryName(c.cc))
    const hay = `${name} ${country} ${c.cc.toLowerCase()} ${c.tz.toLowerCase().replace(/_/g, ' ')} ${c.keywords ?? ''}`
    if (!hay.includes(q)) continue
    let s = 5
    if (name === q) s = 0
    else if (name.startsWith(q)) s = 1
    else if (name.split(' ').some((w) => w.startsWith(q))) s = 2
    else if (name.includes(q)) s = 3
    else if (country.startsWith(q) || c.cc.toLowerCase() === q) s = 4
    scored.push([s, c])
  }
  return scored
    .sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name))
    .slice(0, limit)
    .map((x) => x[1])
}

const TZ_ALIASES: Record<string, string> = {
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Rangoon': 'Asia/Yangon',
  'Asia/Dacca': 'Asia/Dhaka',
  'Europe/Kiev': 'Europe/Kyiv',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'Atlantic/Faeroe': 'Atlantic/Faroe',
  'Pacific/Samoa': 'Pacific/Apia',
}

/** Best city for the device's time zone, falling back to a synthetic entry. */
export function localCity(): City {
  let tz = 'UTC'
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    /* ignore */
  }
  tz = TZ_ALIASES[tz] ?? tz
  const tail = tz.split('/').pop()!.replace(/_/g, ' ').toLowerCase()
  const same = CITIES.filter((c) => !c.zone && c.tz === tz)
  const hit = same.find((c) => slug(c.name) === slug(tail)) ?? same[0]
  if (hit) return hit
  const name = tz.split('/').pop()!.replace(/_/g, ' ')
  return { id: 'local-' + slug(tz), name, cc: '', tz, lat: 20, lon: 0 }
}

const byId = new Map(CITIES.map((c) => [c.id, c]))
export const cityById = (id: string) => byId.get(id)

export function defaultCities(): City[] {
  const here = localCity()
  const picks = ['new-york-us', 'london-gb', 'zone-cet', 'sydney-au', 'zone-ist']
    .map((id) => cityById(id)!)
    .filter((c) => c.tz !== here.tz)
  return [here, ...picks.slice(0, 4)]
}

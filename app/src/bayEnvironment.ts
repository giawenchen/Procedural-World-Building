/** An illustrative coastal light model, not a weather or ecosystem forecast.
 * Time is local SOLAR time. X points west; Z points south. */
export type BayWeather = 'clear' | 'mist' | 'after-rain' | 'snow'
export type BaySeason = 'spring' | 'summer' | 'autumn' | 'winter'
export type BayEnvironmentInput = {
  month: number; hour: number; latitude: number; weather: BayWeather; wind: number
}
export const defaultBayEnvironment: BayEnvironmentInput = {
  month: 6, hour: 15, latitude: 48, weather: 'clear', wind: .4,
}
const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n))
const ramp = (a: number, b: number, n: number) => { const t = clamp((n-a)/(b-a)); return t*t*(3-2*t) }
export function deriveBayEnvironment(input: BayEnvironmentInput) {
  const month = Math.round(clamp(input.month, 1, 12)), hour = clamp(input.hour, 0, 24)
  const latitude = clamp(input.latitude, -89, 89) * Math.PI / 180
  const day = [15,46,74,105,135,166,196,227,258,288,319,349][month-1]
  const declination = 23.44 * Math.PI / 180 * Math.sin(2*Math.PI*(day-81)/365)
  const angle = (hour-12)*Math.PI/12
  const y = Math.sin(latitude)*Math.sin(declination)+Math.cos(latitude)*Math.cos(declination)*Math.cos(angle)
  const sunDirection: [number, number, number] = [Math.cos(declination)*Math.sin(angle), y,
    Math.sin(latitude)*Math.cos(declination)*Math.cos(angle)-Math.cos(latitude)*Math.sin(declination)]
  const elevation = Math.asin(clamp(y,-1,1))*180/Math.PI
  const dayLength = 24/Math.PI * Math.acos(clamp(-Math.tan(latitude)*Math.tan(declination),-1,1))
  const daylight = ramp(-8, 8, elevation), direct = ramp(-1, 12, elevation)
  const warmth = (1-ramp(4,32,elevation))*daylight
  // Appearance seasons follow the hemisphere; the astronomical sun above is unchanged.
  const seasonalMonth = input.latitude < 0 ? (month+5)%12+1 : month
  const season: BaySeason = seasonalMonth >= 3 && seasonalMonth <= 5 ? 'spring' :
    seasonalMonth >= 6 && seasonalMonth <= 8 ? 'summer' :
    seasonalMonth >= 9 && seasonalMonth <= 11 ? 'autumn' : 'winter'
  const snowfall = input.weather === 'snow' ? .72 : 0
  const cloud = input.weather === 'snow' ? .76 : input.weather === 'mist' ? .85 : input.weather === 'after-rain' ? .36 : .08
  const humidity = input.weather === 'snow' ? 91 : input.weather === 'mist' ? 98 : input.weather === 'after-rain' ? 86 : 64
  const seasonalTemperature = 11 + 6*Math.cos((seasonalMonth-8)*Math.PI/6) + 2*Math.sin((hour-9)*Math.PI/12)
  const temperature = snowfall > 0 ? Math.min(-1, seasonalTemperature-14) : seasonalTemperature
  const coldness = snowfall > 0 ? 1 : 1-ramp(4,13,temperature)
  // A clear coastal winter only dusts high ground. An explicit snow study gives
  // convincing cover without turning every winter afternoon into a blizzard.
  const snowCover = snowfall > 0 ? .9 : season === 'winter' ? .18*coldness : 0
  // Magnus approximation; near saturation + light wind increases the artistic mist proxy.
  const gamma = Math.log(humidity/100)+17.625*temperature/(243.04+temperature)
  const dewPoint = 243.04*gamma/(17.625-gamma)
  const wind = clamp(input.wind,0,1.5)
  const mist = input.weather === 'mist' ? (1-ramp(.3,3,temperature-dewPoint))*(1-.38*clamp(wind)) : 0
  // Wetness has a separate cause. Humid air alone does not wet every rock.
  const wetness = input.weather === 'after-rain' ? .85 : 0
  const drySeason = ramp(.1,.9,Math.cos((seasonalMonth-8)*Math.PI/6))
  return { month, hour, sunDirection, elevation, dayLength, daylight, direct, warmth, cloud,
    weather: input.weather, season, coldness, snowCover, snowfall,
    humidity, temperature, dewPoint, wind, mist, wetness, drySeason,
    sunIntensity: direct*(3.2-.9*cloud),
    diffuseIntensity: .27+daylight*(.77+.25*cloud),
    lightAtSurface: direct*(1-.75*cloud),
    fogNear: input.weather === 'mist' ? 10-6*mist : snowfall > 0 ? 16 : 26,
    fogFar: input.weather === 'mist' ? 54-26*mist : snowfall > 0 ? 60 : 90,
  }
}
export type BayEnvironment = ReturnType<typeof deriveBayEnvironment>
export function baySolarTime(hour: number) {
  const minutes = Math.round(hour*60)
  return `${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`
}

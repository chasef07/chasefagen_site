export type Coordinates = readonly [longitude: number, latitude: number]

export type Region =
  'home' | 'middle-east' | 'africa' | 'asia' | 'latin-america' | 'europe'

export const regions: Record<Region, string> = {
  home: 'Home',
  'middle-east': 'Middle East & Caucasus',
  africa: 'Africa',
  asia: 'Asia',
  'latin-america': 'Latin America',
  europe: 'Europe',
}

/** Coordinates put a country's flag on the globe, near where the entries were written. */
const countries = {
  Belgium: { code: 'BE', region: 'europe', coordinates: [3.7174, 51.0543] },
  'Bosnia and Herzegovina': {
    code: 'BA',
    region: 'europe',
    coordinates: [17.8078, 43.3438],
  },
  Cambodia: { code: 'KH', region: 'asia', coordinates: [104.991, 12.5657] },
  China: { code: 'CN', region: 'asia', coordinates: [104.0668, 30.5728] },
  'Costa Rica': {
    code: 'CR',
    region: 'latin-america',
    coordinates: [-83.7534, 9.7489],
  },
  'El Salvador': {
    code: 'SV',
    region: 'latin-america',
    coordinates: [-89.3833, 13.4933],
  },
  France: { code: 'FR', region: 'europe', coordinates: [2.3522, 48.8566] },
  Georgia: {
    code: 'GE',
    region: 'middle-east',
    coordinates: [43.3569, 42.3154],
  },
  Guatemala: {
    code: 'GT',
    region: 'latin-america',
    coordinates: [-90.5069, 14.6349],
  },
  Indonesia: { code: 'ID', region: 'asia', coordinates: [115.1889, -8.4095] },
  Israel: {
    code: 'IL',
    region: 'middle-east',
    coordinates: [35.2137, 31.7683],
  },
  Italy: { code: 'IT', region: 'europe', coordinates: [9.19, 45.4642] },
  Japan: { code: 'JP', region: 'asia', coordinates: [141.3469, 43.0642] },
  Kenya: { code: 'KE', region: 'africa', coordinates: [36.8219, -1.2921] },
  Laos: { code: 'LA', region: 'asia', coordinates: [102.4955, 19.8563] },
  Montenegro: { code: 'ME', region: 'europe', coordinates: [18.7712, 42.4247] },
  Nepal: { code: 'NP', region: 'asia', coordinates: [85.324, 27.7172] },
  Netherlands: { code: 'NL', region: 'europe', coordinates: [4.4777, 51.9244] },
  Panama: {
    code: 'PA',
    region: 'latin-america',
    coordinates: [-79.5199, 8.9824],
  },
  Philippines: { code: 'PH', region: 'asia', coordinates: [121.774, 12.8797] },
  Portugal: { code: 'PT', region: 'europe', coordinates: [-9.4156, 38.9627] },
  Rwanda: { code: 'RW', region: 'africa', coordinates: [29.8739, -1.9403] },
  Serbia: { code: 'RS', region: 'europe', coordinates: [20.4489, 44.7866] },
  Singapore: { code: 'SG', region: 'asia', coordinates: [103.8198, 1.3521] },
  Switzerland: { code: 'CH', region: 'europe', coordinates: [7.8632, 46.6863] },
  Tanzania: { code: 'TZ', region: 'africa', coordinates: [34.8888, -6.369] },
  Thailand: { code: 'TH', region: 'asia', coordinates: [100.9925, 15.87] },
  UAE: { code: 'AE', region: 'middle-east', coordinates: [55.2708, 25.2048] },
  USA: { code: 'US', region: 'home', coordinates: [-82.8001, 27.9659] },
  Vietnam: { code: 'VN', region: 'asia', coordinates: [108.2772, 14.0583] },
} as const satisfies Record<
  string,
  { code: string; region: Region; coordinates: Coordinates }
>

export type CountryName = keyof typeof countries
export const countryNames = Object.keys(countries) as CountryName[]
export type CountryCode = (typeof countries)[CountryName]['code']
export type Country = {
  name: CountryName
  code: CountryCode
  region: Region
  coordinates: Coordinates
}

export function getCountry(name: CountryName): Country
export function getCountry(name?: string): Country | undefined
export function getCountry(name?: string): Country | undefined {
  if (!name || !(name in countries)) return undefined
  const canonical = name as CountryName
  return { name: canonical, ...countries[canonical] }
}

export function getCountryCode(name?: string): CountryCode | undefined {
  return getCountry(name)?.code
}

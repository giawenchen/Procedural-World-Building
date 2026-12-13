export type BirthdayInstitution = {
  id: string
  name: string
  city: string
  lat: number
  lon: number
  animals: {
    name: string
    month?: number
    day?: number
    year?: number
    dateKind: 'born' | 'celebrated' | 'estimated' | 'unconfirmed'
    species: string
    source: string
    note?: string
  }[]
}

export const sekiu = {
  name: 'Sekiu',
  birthDate: 'January 14, 2012',
  source: 'https://www.seattleaquarium.org/stories/get-know-sekiu-sea-otter-caretaker-qa/',
  photoUrl: '/birthday/sekiu.jpg',
  photoCredit: 'Seattle Aquarium; individual photographer not identified in the source article.',
  favorite: 'Dungeness crab',
}

// Reviewed November 17, 2026. Coordinates are approximate institution locations,
// never animal tracking positions. Associations do not promise an animal is on exhibit.
// Months are 1–12. Missing date fields are intentionally unknown: never default to Jan 1.
// For celebrated dates, month/day describe the celebration, not a confirmed birth day.
const seattleRiverOtterSource = 'https://www.seattleaquarium.org/press-release/seattle-aquarium-welcomes-new-north-american-river-otter-zweigle/'
const montereyOtterSource = 'https://www.montereybayaquarium.org/visit/exhibits/sea-otters/meet-our-otters'
const pandaSource = 'https://nationalzoo.si.edu/dcpandas'

export const birthdayInstitutions: BirthdayInstitution[] = [
  {
    id: 'seattle-aquarium',
    name: 'Seattle Aquarium',
    city: 'Seattle, Washington, USA',
    lat: 47.6074,
    lon: -122.343,
    animals: [
      { name: 'Sekiu', month: 1, day: 14, year: 2012, dateKind: 'born', species: 'Northern sea otter', source: sekiu.source, note: 'Born at Seattle Aquarium. Favorite food: Dungeness crab.' },
      { name: 'Zweigle', month: 1, day: 28, dateKind: 'born', species: 'North American river otter', source: seattleRiverOtterSource, note: 'Shares a January 28 birthday with Molalla; birth year is not explicitly stated in this source.' },
      { name: 'Molalla', month: 1, day: 28, dateKind: 'born', species: 'North American river otter', source: seattleRiverOtterSource, note: 'Shares a January 28 birthday with Zweigle; birth year is not explicitly stated in this source.' },
    ],
  },
  {
    id: 'oregon-coast-aquarium',
    name: 'Oregon Coast Aquarium',
    city: 'Newport, Oregon, USA',
    lat: 44.6103,
    lon: -124.0498,
    animals: [
      { name: 'Schuster', month: 8, day: 28, year: 2011, dateKind: 'celebrated', species: 'Southern sea otter', source: 'https://aquarium.org/hbd-schu/', note: 'August 28 is the published celebration date. The 2023 article celebrates age 12, supporting birth year 2011; his exact birth date is uncertain because he was rescued as a pup.' },
    ],
  },
  {
    id: 'monterey-bay-aquarium',
    name: 'Monterey Bay Aquarium',
    city: 'Monterey, California, USA',
    lat: 36.6181,
    lon: -121.9018,
    // These are the current official roster's named otters; Rosa is not a living entry.
    animals: ['Willow', 'Suri', 'Opal', 'Ivy', 'Selka'].map((name) => ({
      name,
      dateKind: 'unconfirmed' as const,
      species: 'Southern sea otter',
      source: montereyOtterSource,
      note: 'Listed on the official otter roster. Birthday is unconfirmed here; rescue and arrival dates are not birth dates.',
    })),
  },
  {
    id: 'georgia-aquarium',
    name: 'Georgia Aquarium',
    city: 'Atlanta, Georgia, USA',
    lat: 33.7634,
    lon: -84.3951,
    animals: [
      { name: 'Shila', month: 5, day: 17, year: 2020, dateKind: 'born', species: 'Beluga whale', source: 'https://www.georgiaaquarium.org/resource-center/stories/celebrating-two-decades-of-babies-at-georgia-aquarium/' },
    ],
  },
  {
    id: 'nc-aquarium-fort-fisher',
    name: 'North Carolina Aquarium at Fort Fisher',
    city: 'Kure Beach, North Carolina, USA',
    lat: 33.9637,
    lon: -77.9263,
    animals: [
      { name: 'Ray', month: 3, day: 7, year: 2019, dateKind: 'born', species: 'Asian small-clawed otter', source: 'https://www.ncaquariums.com/newsroom-fort-fisher/posts/aquarium-to-celebrate-otter-ray-on-his-golden-birthday', note: 'Birth year follows from the official announcement that Ray turns seven on March 7, 2026.' },
    ],
  },
  {
    id: 'sea-life-melbourne',
    name: 'SEA LIFE Melbourne Aquarium',
    city: 'Melbourne, Victoria, Australia',
    lat: -37.8207,
    lon: 144.9583,
    animals: [
      { name: 'Pesto', month: 1, year: 2024, dateKind: 'born', species: 'King penguin', source: 'https://www.visitsealife.com/melbourne/whats-inside/animals/king-and-gentoo-penguins/visit-pesto/', note: 'Hatched in January 2024. Day intentionally omitted: SEA LIFE says January 31, while its parent company reported January 30: https://backstage.merlinentertainments.biz/2024/meet-pesto-the-newest-royal-resident-of-sea-life-melbourne-aquarium/' },
    ],
  },
  {
    id: 'smithsonian-national-zoo',
    name: "Smithsonian's National Zoo",
    city: 'Washington, District of Columbia, USA',
    lat: 38.9296,
    lon: -77.0498,
    animals: [
      { name: 'Bao Li', month: 8, day: 4, year: 2021, dateKind: 'born', species: 'Giant panda', source: pandaSource },
      { name: 'Qing Bao', month: 9, day: 12, year: 2021, dateKind: 'born', species: 'Giant panda', source: pandaSource },
    ],
  },
  {
    id: 'cincinnati-zoo',
    name: 'Cincinnati Zoo & Botanical Garden',
    city: 'Cincinnati, Ohio, USA',
    lat: 39.143,
    lon: -84.508,
    animals: [
      { name: 'Fritz', month: 8, day: 3, year: 2022, dateKind: 'born', species: 'Hippopotamus', source: 'https://cincinnatizoo.org/fritz-explores-outside/' },
    ],
  },
  {
    id: 'toronto-zoo',
    name: 'Toronto Zoo',
    city: 'Toronto, Ontario, Canada',
    lat: 43.8177,
    lon: -79.1859,
    animals: [
      { name: 'Juno', month: 11, day: 11, year: 2015, dateKind: 'born', species: 'Polar bear', source: 'https://www.torontozoo.com/press/%21newsite-Releases.asp?pg=20160225', note: 'Toronto Zoo is the institution associated with this birth announcement; this marker does not establish current exhibit availability.' },
    ],
  },
  {
    id: 'new-zealand-doc',
    name: 'New Zealand Department of Conservation — National Office',
    city: 'Wellington, New Zealand',
    lat: -41.2903,
    lon: 174.7758,
    animals: [
      { name: 'Sirocco', month: 3, day: 23, year: 1997, dateKind: 'born', species: 'Kakapo', source: 'https://www.doc.govt.nz/Sirocco', note: 'Hatch date. Marker represents DOC headquarters at 18–32 Manners Street, Wellington, not Sirocco’s location or a public animal exhibit. Office source: https://www.govt.nz/organisations/department-of-conservation/' },
    ],
  },
  {
    id: 'sheldrick-wildlife-trust',
    name: 'Sheldrick Wildlife Trust — Nairobi Nursery',
    city: 'Nairobi, Kenya',
    lat: -1.378,
    lon: 36.774,
    animals: [
      { name: 'Shujaa', month: 11, day: 19, year: 2021, dateKind: 'estimated', species: 'African savanna elephant', source: 'https://www.sheldrickwildlifetrust.org/orphans/shujaa', note: 'The Trust explicitly labels this date of birth an estimate. Marker represents its public Nairobi institution, not Shujaa’s whereabouts or rescue site. Institution source: https://www.sheldrickwildlifetrust.org/visiting' },
    ],
  },
  {
    id: 'aquarium-of-the-pacific',
    name: 'Aquarium of the Pacific',
    city: 'Long Beach, California, USA',
    lat: 33.7622,
    lon: -118.1968,
    animals: [
      { name: 'Sea otters — birthdays unconfirmed', dateKind: 'unconfirmed', species: 'Southern sea otter', source: 'https://www.aquariumofpacific.org/news/story/the_aquarium_of_the_pacific_welcomes_two_new_sea_otters', note: 'Institution-level otter entry, not a named individual. No birth date is asserted.' },
    ],
  },
  {
    id: 'shedd-aquarium',
    name: 'Shedd Aquarium',
    city: 'Chicago, Illinois, USA',
    lat: 41.8676,
    lon: -87.614,
    animals: [
      { name: 'Sea otters — birthdays unconfirmed', dateKind: 'unconfirmed', species: 'Sea otter', source: 'https://www.sheddaquarium.org/animals/sea-otter', note: 'Institution-level otter entry, not a named individual. No birth date is asserted.' },
    ],
  },
]

// Focused regional collection; the original research records remain intact.
export const northAmericanInstitutions = birthdayInstitutions.filter(p=>p.lon>=-169&&p.lon<=-52&&p.lat>=8&&p.lat<=76)

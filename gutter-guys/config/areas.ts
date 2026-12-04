/**
 * Service area: the one list that drives the service-area pages, structured
 * data (areaServed), the "Where we work" picker, the sitemap and llms.txt.
 *
 * To stop serving a county, delete its entry. Its county and city pages,
 * schema entries and sitemap URLs disappear on the next build.
 *
 * Local page copy for each county and city lives in src/content/areas/.
 * A test fails the build if a county or city here has no copy there.
 */

export type AreaCity = {
  /** URL slug, unique across all cities. */
  slug: string;
  name: string;
  /** Slugs of nearby listed cities, used for "nearby" links. */
  nearby: string[];
};

export type AreaCounty = {
  /** URL slug, e.g. "alameda-county" -> /service-areas/alameda-county */
  slug: string;
  /** Display name, e.g. "Alameda County". */
  name: string;
  /** Name used in the county's structured data entry. */
  schemaName: string;
  tier: "core" | "nearby";
  /** True when the county is also a single city (San Francisco). */
  cityCounty?: boolean;
  cities: AreaCity[];
};

export const counties: AreaCounty[] = [
  // Core: the nine Bay Area counties
  {
    slug: "alameda-county",
    name: "Alameda County",
    schemaName: "Alameda County, CA",
    tier: "core",
    cities: [
      { slug: "oakland", name: "Oakland", nearby: ["richmond", "hayward", "walnut-creek"] },
      { slug: "fremont", name: "Fremont", nearby: ["newark", "union-city", "milpitas"] },
      { slug: "hayward", name: "Hayward", nearby: ["castro-valley", "union-city", "san-leandro"] },
      { slug: "newark", name: "Newark", nearby: ["fremont", "union-city", "hayward"] },
      { slug: "union-city", name: "Union City", nearby: ["fremont", "hayward", "newark"] },
      { slug: "san-leandro", name: "San Leandro", nearby: ["oakland", "castro-valley", "hayward"] },
      { slug: "castro-valley", name: "Castro Valley", nearby: ["hayward", "san-leandro", "dublin"] },
      { slug: "pleasanton", name: "Pleasanton", nearby: ["dublin", "livermore", "san-ramon"] },
      { slug: "dublin", name: "Dublin", nearby: ["pleasanton", "san-ramon", "castro-valley"] },
      { slug: "livermore", name: "Livermore", nearby: ["pleasanton", "dublin"] },
    ],
  },
  {
    slug: "contra-costa-county",
    name: "Contra Costa County",
    schemaName: "Contra Costa County, CA",
    tier: "core",
    cities: [
      { slug: "walnut-creek", name: "Walnut Creek", nearby: ["danville", "concord", "oakland"] },
      { slug: "concord", name: "Concord", nearby: ["walnut-creek", "vallejo"] },
      { slug: "richmond", name: "Richmond", nearby: ["oakland", "san-rafael", "vallejo"] },
      { slug: "san-ramon", name: "San Ramon", nearby: ["danville", "dublin", "walnut-creek"] },
      { slug: "danville", name: "Danville", nearby: ["san-ramon", "walnut-creek", "pleasanton"] },
    ],
  },
  {
    slug: "marin-county",
    name: "Marin County",
    schemaName: "Marin County, CA",
    tier: "core",
    cities: [
      { slug: "san-rafael", name: "San Rafael", nearby: ["novato", "mill-valley", "richmond"] },
      { slug: "novato", name: "Novato", nearby: ["san-rafael", "petaluma"] },
      { slug: "mill-valley", name: "Mill Valley", nearby: ["san-rafael", "novato"] },
    ],
  },
  {
    slug: "napa-county",
    name: "Napa County",
    schemaName: "Napa County, CA",
    tier: "core",
    cities: [],
  },
  {
    slug: "san-francisco",
    name: "San Francisco",
    schemaName: "San Francisco County, CA",
    tier: "core",
    cityCounty: true,
    cities: [],
  },
  {
    slug: "san-mateo-county",
    name: "San Mateo County",
    schemaName: "San Mateo County, CA",
    tier: "core",
    cities: [
      { slug: "daly-city", name: "Daly City", nearby: ["san-mateo", "redwood-city"] },
      { slug: "san-mateo", name: "San Mateo", nearby: ["redwood-city", "daly-city"] },
      { slug: "redwood-city", name: "Redwood City", nearby: ["san-mateo", "palo-alto"] },
    ],
  },
  {
    slug: "santa-clara-county",
    name: "Santa Clara County",
    schemaName: "Santa Clara County, CA",
    tier: "core",
    cities: [
      { slug: "san-jose", name: "San Jose", nearby: ["santa-clara", "milpitas", "los-gatos"] },
      { slug: "sunnyvale", name: "Sunnyvale", nearby: ["mountain-view", "cupertino", "santa-clara"] },
      { slug: "palo-alto", name: "Palo Alto", nearby: ["mountain-view", "los-altos", "redwood-city"] },
      { slug: "milpitas", name: "Milpitas", nearby: ["fremont", "san-jose", "santa-clara"] },
      { slug: "santa-clara", name: "Santa Clara", nearby: ["san-jose", "sunnyvale", "milpitas"] },
      { slug: "mountain-view", name: "Mountain View", nearby: ["sunnyvale", "palo-alto", "los-altos"] },
      { slug: "cupertino", name: "Cupertino", nearby: ["sunnyvale", "saratoga", "san-jose"] },
      { slug: "los-altos", name: "Los Altos", nearby: ["mountain-view", "palo-alto", "cupertino"] },
      { slug: "saratoga", name: "Saratoga", nearby: ["cupertino", "los-gatos", "san-jose"] },
      { slug: "los-gatos", name: "Los Gatos", nearby: ["saratoga", "san-jose"] },
    ],
  },
  {
    slug: "solano-county",
    name: "Solano County",
    schemaName: "Solano County, CA",
    tier: "core",
    cities: [
      { slug: "vallejo", name: "Vallejo", nearby: ["fairfield", "richmond", "concord"] },
      { slug: "fairfield", name: "Fairfield", nearby: ["vacaville", "vallejo"] },
      { slug: "vacaville", name: "Vacaville", nearby: ["fairfield", "davis"] },
    ],
  },
  {
    slug: "sonoma-county",
    name: "Sonoma County",
    schemaName: "Sonoma County, CA",
    tier: "core",
    cities: [
      { slug: "santa-rosa", name: "Santa Rosa", nearby: ["petaluma", "novato"] },
      { slug: "petaluma", name: "Petaluma", nearby: ["santa-rosa", "novato"] },
    ],
  },

  // Nearby counties
  {
    slug: "santa-cruz-county",
    name: "Santa Cruz County",
    schemaName: "Santa Cruz County, CA",
    tier: "nearby",
    cities: [],
  },
  {
    slug: "san-joaquin-county",
    name: "San Joaquin County",
    schemaName: "San Joaquin County, CA",
    tier: "nearby",
    cities: [
      { slug: "stockton", name: "Stockton", nearby: ["tracy", "modesto"] },
      { slug: "tracy", name: "Tracy", nearby: ["stockton", "modesto"] },
    ],
  },
  {
    slug: "sacramento-county",
    name: "Sacramento County",
    schemaName: "Sacramento County, CA",
    tier: "nearby",
    cities: [],
  },
  {
    slug: "yolo-county",
    name: "Yolo County",
    schemaName: "Yolo County, CA",
    tier: "nearby",
    cities: [
      { slug: "davis", name: "Davis", nearby: ["woodland", "vacaville"] },
      { slug: "woodland", name: "Woodland", nearby: ["davis"] },
    ],
  },
  {
    slug: "san-benito-county",
    name: "San Benito County",
    schemaName: "San Benito County, CA",
    tier: "nearby",
    cities: [{ slug: "hollister", name: "Hollister", nearby: ["san-jose"] }],
  },
  {
    slug: "stanislaus-county",
    name: "Stanislaus County",
    schemaName: "Stanislaus County, CA",
    tier: "nearby",
    cities: [{ slug: "modesto", name: "Modesto", nearby: ["stockton", "tracy"] }],
  },
  {
    slug: "lake-county",
    name: "Lake County",
    schemaName: "Lake County, CA",
    tier: "nearby",
    cities: [],
  },
  {
    slug: "monterey-county",
    name: "Monterey County",
    schemaName: "Monterey County, CA",
    tier: "nearby",
    cities: [],
  },
];

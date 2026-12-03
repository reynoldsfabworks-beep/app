/**
 * Local copy for each county page. Keyed by the county slug in
 * config/areas.ts. Every county needs an entry (a test checks this).
 *
 * Write what is true about the place: weather, trees, homes, common gutter
 * problems. Never copy a sentence from one county to another.
 */
import { business } from "@config/business";

const name = business.name;

export type CountyContent = {
  /** 40-60 word direct answer that opens the page. */
  answer: string;
  /** Meta description without the phone number (the phone is appended). Keep it under 135 characters. */
  description: string;
  /** "When is storm season in X?" */
  storms: string[];
  /** "Which trees fill gutters in X?" */
  treesIntro: string;
  trees: string[];
  /** "What kinds of homes are in X?" */
  homes: string[];
  /** "What gutter problems are common in X?" */
  issues: string[];
  /** "When should you schedule gutter cleaning in X?" */
  timing: string;
};

export const countyContent: Record<string, CountyContent> = {
  "alameda-county": {
    answer: `${name} cleans gutters across Alameda County, including Oakland, Hayward, Fremont and Newark. Most of the county's rain arrives between November and March, often in a few big storms, so the best time to book is after the fall leaf drop and before the heaviest winter rain.`,
    description: `Gutter cleaning in Alameda County: Oakland, Fremont, Hayward and Newark. Local storm, tree and home notes from ${name}.`,
    storms: [
      "Alameda County gets most of its rain between November and March, often from a handful of large Pacific storms rather than steady drizzle. A single atmospheric river can drop several inches in a couple of days, and that is when a clogged gutter overflows.",
      "Rainfall is not even across the county. The Oakland and Berkeley hills catch more rain than the flatlands along the bay, while the Tri-Valley around Livermore and Pleasanton is drier and swings between hot summers and cold winter nights.",
    ],
    treesIntro:
      "The trees that fill gutters here change as you move from the bay up into the hills:",
    trees: [
      "Coast live oaks, which shed old leaves in spring as well as in fall",
      "Monterey pines and eucalyptus in the Oakland and Hayward hills, dropping needles, bark strips and seed capsules",
      "Sweetgum, Chinese pistache and London plane street trees in flatland neighborhoods, bare by midwinter",
      "Redwoods planted in yards and along creeks, which shed sprays of needles, most heavily in fall",
    ],
    homes: [
      "Alameda County has a wide mix of housing. Oakland and Berkeley have early-1900s Craftsman bungalows, brown-shingle houses and Victorians, often with detailed rooflines and older gutters. Hayward, Fremont and Newark are mostly single-story and two-story tract homes built from the 1950s onward, with long, simple gutter runs.",
      "Hillside homes in the Oakland and Hayward hills are often taller on the downhill side, so the gutters on one face of the house can sit two or three stories above the ground.",
    ],
    issues: [
      "Pine needles and eucalyptus leaves matting together over downspout openings",
      "Overflow at inside roof corners, where water from two roof slopes meets one gutter",
      "Moss and roof grit building up on shaded, north-facing roofs in the hills",
      "Older gutters on early-1900s homes that sag or pull away from the fascia board",
    ],
    timing:
      "For most Alameda County homes, one cleaning in late fall handles the season. If you live under pines, eucalyptus or oaks in the hills, plan on a second cleaning in late winter or spring.",
  },

  "contra-costa-county": {
    answer: `${name} cleans gutters in Contra Costa County, including Walnut Creek, Concord and Richmond. Storms here come mainly from November through March, and inland neighborhoods get a heavy drop of oak and shade-tree leaves in late fall, so late November or December is the time to book.`,
    description:
      "Gutter cleaning in Contra Costa County: Walnut Creek, Concord and Richmond. Oak leaves, storms and local homes, explained.",
    storms: [
      "West County cities like Richmond sit on the bay and get winter rain along with steady wind off the water. Central County, including Walnut Creek and Concord, sits behind the Berkeley Hills, so it gets somewhat less rain but hotter summers and colder winter nights.",
      "Big winter storms still reach the whole county. The slopes of Mount Diablo and the hills around Lafayette and Orinda tend to catch more rain than the valley floors, and runoff from those hillsides moves fast.",
    ],
    treesIntro:
      "Central County is oak country, and many neighborhoods were built around the trees that were already there:",
    trees: [
      "Valley oaks and coast live oaks, which drop leaves, acorns and spring catkins",
      "California sycamores along Walnut Creek, Pine Creek and other creeks, with big leaves that block downspouts fast",
      "Modesto ash, Chinese pistache and crape myrtle in yards and along streets",
      "Eucalyptus and pines in parts of Richmond and the West County hills",
    ],
    homes: [
      "Walnut Creek and Concord grew quickly after World War II, and many neighborhoods are single-story ranch homes with low-pitched roofs. Newer two-story homes sit at the edges of the valleys and up in the foothills.",
      "Richmond has some of the county's oldest housing, from early-1900s homes in Point Richmond to the small houses built during the wartime shipyard boom.",
    ],
    issues: [
      "Oak leaves and acorns packing into gutters by December",
      "Sycamore leaves blocking downspout openings on homes near creeks",
      "Dry leaves left in gutters into fire season in foothill neighborhoods",
      "Wind-blown debris on bay-facing homes in Richmond",
    ],
    timing:
      "Schedule a cleaning once the oaks and sycamores have dropped most of their leaves, usually late November or December. Homes under heavy oak cover often need a second cleaning in spring, when coast live oaks shed again.",
  },

  "marin-county": {
    answer: `${name} cleans gutters in Marin County, including San Rafael, Novato and Mill Valley. Marin is one of the wettest parts of the Bay Area, especially near Mount Tamalpais, and many homes sit under redwoods, oaks and bay laurels, so gutters fill faster here than in most places.`,
    description:
      "Gutter cleaning in Marin County: San Rafael, Novato and Mill Valley. Why wet winters and redwoods mean more frequent cleanings.",
    storms: [
      "Marin catches Pacific storms early and hard. The slopes of Mount Tamalpais wring extra rain out of passing systems, and towns such as Mill Valley, Larkspur and Kentfield record some of the highest rainfall totals in the Bay Area.",
      "Northern Marin, around Novato, is warmer and drier than the southern towns, but winter storms still bring long stretches of heavy rain from December through February.",
    ],
    treesIntro:
      "Marin's tree cover is dense, and much of it hangs directly over roofs:",
    trees: [
      "Coast redwoods in canyons and on shaded hillsides, shedding needle sprays and small cones",
      "California bay laurel, coast live oak and madrone mixed into hillside lots",
      "Douglas fir on the higher slopes",
      "Eucalyptus and Monterey pine in older neighborhoods and windbreaks",
    ],
    homes: [
      "Many Marin homes are built into hillsides on narrow, winding streets, with decks and several roof levels. Older cottages and shingle homes in Mill Valley sit close to the trees, while San Rafael's Terra Linda neighborhood is known for mid-century Eichler homes with low-slope roofs.",
      "Novato's neighborhoods are mostly newer, with ranch homes and two-story houses built from the 1960s onward.",
    ],
    issues: [
      "Redwood needles that compact into a wet mat and start growing moss",
      "Roofs and gutters that stay damp for days under heavy shade",
      "Hard-to-reach gutters on hillside homes with steep drop-offs",
      "Dry leaves in gutters during fire season, which fire officials ask homeowners to clear",
    ],
    timing:
      "Many Marin homeowners book a cleaning in fall before the first storm and another in late winter. Homes under redwoods or bay laurels may need gutters checked after every major storm.",
  },

  "napa-county": {
    answer: `${name} cleans gutters in Napa County, from the city of Napa and American Canyon up through the Napa Valley. Winter storms here usually run from November to March, and the valley's oaks, sycamores and ornamental trees drop most of their leaves just before the rain.`,
    description:
      "Gutter cleaning in Napa County, from the city of Napa up the valley. Storm timing, local trees and older homes, explained.",
    storms: [
      "Napa County's rain comes almost entirely in the cool season. The southern end of the valley near the city of Napa gets cooler bay air and less rain than the north end, where Calistoga and the surrounding mountains see much higher totals in a wet winter.",
      "Storms often arrive with gusty winds that strip the last leaves from the trees in a single afternoon, which is exactly when gutters fill up.",
    ],
    treesIntro:
      "Most of what ends up in Napa County gutters comes from a few kinds of trees:",
    trees: [
      "Valley oaks and coast live oaks in older neighborhoods and on hillside lots",
      "Sycamores and Modesto ash planted as shade trees",
      "Douglas fir and redwoods in canyons of the Mayacamas Mountains",
      "Liquidambar and other ornamental street trees in the city of Napa",
    ],
    homes: [
      "The city of Napa has historic Victorian and Craftsman homes in its older neighborhoods near downtown, along with ranch homes from the 1950s through 1970s and newer subdivisions on the edges of town. Many older homes still have original or patched gutters.",
      "Up the valley, homes are more spread out on larger, tree-covered lots, and rural properties often include detached garages and outbuildings with gutters of their own.",
    ],
    issues: [
      "Oak and sycamore leaves filling gutters on older homes near downtown Napa",
      "Gutters on rural properties that go several seasons without a cleaning",
      "Dry debris sitting in gutters through fire season on hillside properties",
      "Older gutters that sag or leak at the seams",
    ],
    timing:
      "Book in late fall, after the valley's trees drop their leaves. Properties in the hills or under heavy tree cover benefit from a second cleaning in late spring, before fire season.",
  },

  "san-francisco": {
    answer: `${name} cleans gutters on homes in San Francisco. The city's rain falls mostly between November and March, and many homes have flat or low-slope roofs that drain through gutters, scuppers and downspouts, which clog with leaves, grit and moss in the damp western neighborhoods.`,
    description:
      "Gutter cleaning in San Francisco: flat roofs, scuppers, fog and street trees. What city homeowners should know before winter.",
    storms: [
      "San Francisco gets its rain in winter and its fog in summer. Most storms arrive between November and March, and a strong one can drive rain sideways into west-facing walls and gutters.",
      "The western and southern neighborhoods, including the Sunset, the Richmond District and the slopes around Twin Peaks, stay cooler and damper than the eastern side of the city, so roofs there dry out slowly between storms.",
    ],
    treesIntro:
      "What fills gutters in the city is a mix of tree debris and fine roof grit:",
    trees: [
      "Monterey cypress, Monterey pine and eucalyptus near parks and in the western neighborhoods",
      "London plane trees and other street trees that drop large leaves in fall",
      "New Zealand Christmas trees and Victorian box, two of the city's most common street trees",
      "Moss and fine shingle grit that wash off roofs and settle into gutters as sludge",
    ],
    homes: [
      "Most San Francisco homes are attached or closely spaced: Victorians and Edwardians in neighborhoods like the Mission, the Haight and the Western Addition, and rows of 1920s to 1940s stucco homes in the Sunset and the Richmond District. Many have flat or low-slope roofs behind a parapet that drain through scuppers and downspouts.",
      "Because homes are tall and close together, reaching gutters often means working from the roof or through narrow side access, and downspouts frequently run down the back of the building.",
    ],
    issues: [
      "Clogged scuppers and roof drains on flat roofs, which can leave water ponding on the roof",
      "Moss and wet debris on shaded, north-facing roof sections",
      "Leaves from street trees collecting in the front gutter",
      "Downspouts backing up where they connect to underground drain lines",
    ],
    timing:
      "One cleaning in fall works for many San Francisco homes. Homes near parks or big trees, and flat roofs that collect debris, are worth checking again after the first major storms.",
  },

  "san-mateo-county": {
    answer: `${name} cleans gutters in San Mateo County, including Daly City, San Mateo and Redwood City. The Peninsula gets most of its rain from November through March, with foggier, damper weather on the north end and the coast, and warmer, sunnier weather farther south.`,
    description:
      "Gutter cleaning in San Mateo County: Daly City, San Mateo and Redwood City. Fog, Peninsula storms and local homes, explained.",
    storms: [
      "Storms reach the Peninsula from the Pacific, and the ridge along Skyline Boulevard catches more rain than the bayside cities below it. Daly City and the coast stay damp and foggy for much of the year, while Redwood City is known for warmer, sunnier weather.",
      "The heaviest rain usually falls from December through February, and hillside neighborhoods in San Mateo and Redwood City see fast runoff when it does.",
    ],
    treesIntro: "Peninsula gutters collect debris from a long list of trees:",
    trees: [
      "Monterey cypress, Monterey pine and eucalyptus in the foggy north county",
      "Coast live oaks in the hills above San Mateo, Belmont and Redwood City",
      "Redwoods along the Skyline ridge and in shaded canyons",
      "Sycamores, liquidambar and other street trees in older bayside neighborhoods",
    ],
    homes: [
      "Daly City is known for rows of compact 1940s and 1950s homes built close together on the hills near the ocean, including the large Westlake neighborhood. Farther south, San Mateo has 1920s Spanish revival and Tudor-style homes in its older neighborhoods, alongside mid-century ranch homes.",
      "Redwood City mixes older homes near downtown with hillside houses toward Emerald Hills and newer homes and townhouses along the bay in Redwood Shores.",
    ],
    issues: [
      "Damp debris and moss in gutters on fog-belt homes",
      "Oak leaves and acorns in hillside neighborhoods",
      "Downspouts blocked by cypress and pine needles",
      "Gutters on tightly spaced homes that are hard to reach from the side",
    ],
    timing:
      "Book in late fall for most Peninsula homes. On the foggy north end, where debris stays wet and heavy, a second cleaning in spring helps keep moss from taking hold.",
  },

  "santa-clara-county": {
    answer: `${name} cleans gutters in Santa Clara County, including San Jose, Sunnyvale and Palo Alto. The valley floor is one of the drier parts of the Bay Area, but winter storms still arrive in bursts, and mature street trees drop heavy leaf loads in late fall.`,
    description:
      "Gutter cleaning in Santa Clara County: San Jose, Sunnyvale and Palo Alto. Street trees, Eichler roofs and valley storms.",
    storms: [
      "The Santa Clara Valley sits in the rain shadow of the Santa Cruz Mountains, so San Jose gets noticeably less rain than San Francisco or Marin. That can be misleading: when a strong storm does arrive, it often drops a lot of water in a short time.",
      "The foothills on both sides of the valley, from Los Gatos and Saratoga to the east foothills above San Jose, get more rain than the valley floor, and homes there tend to sit under more trees.",
    ],
    treesIntro:
      "Valley gutters fill mostly with debris from street and yard trees:",
    trees: [
      "Sweetgum, whose spiky seed balls roll into gutters and jam downspouts",
      "London planes and sycamores along older streets",
      "Coast live oaks and valley oaks in the foothills and older neighborhoods",
      "Fruit trees left over from the valley's orchard years, plus citrus and other yard trees",
    ],
    homes: [
      "Much of the valley was built out from the 1950s to the 1970s, so single-story ranch homes are common in San Jose and Sunnyvale. Palo Alto and Sunnyvale also have many Eichler homes, with low-slope roofs and wide overhangs.",
      "Older neighborhoods like Willow Glen in San Jose and Professorville in Palo Alto have early-1900s homes under big, mature trees, while newer two-story homes fill the edges of the valley.",
    ],
    issues: [
      "Sweetgum seed balls jamming downspout openings",
      "Leaves settling on low-slope roofs where water drains slowly",
      "Gutters overflowing in short, intense storms after a long dry spell",
      "Debris from tall street trees landing on two-story roofs",
    ],
    timing:
      "Most valley homes do well with one cleaning in December, after the street trees have dropped their leaves. Homes in the foothills or under oaks may need another in spring.",
  },

  "solano-county": {
    answer: `${name} cleans gutters in Solano County, including Vallejo, Fairfield and Vacaville. Solano's rain falls mostly from November through March, and the county's frequent wind carries leaves onto roofs even where no trees hang over the house, so gutters fill faster than you might expect.`,
    description:
      "Gutter cleaning in Solano County: Vallejo, Fairfield and Vacaville. How wind, shade trees and older homes affect your gutters.",
    storms: [
      "Vallejo sits at the edge of San Pablo Bay and gets the cool, breezy weather of the bay, while Fairfield and Vacaville are farther inland, with hot summers and chilly winter nights. Winter storms reach the whole county, usually as a handful of big systems.",
      "Wind is a constant in much of Solano County. The gap in the hills around the Carquinez Strait and Suisun Bay funnels air inland, and gusty days scatter leaves onto roofs well away from the trees they fell from.",
    ],
    treesIntro: "Solano County gutters mostly collect debris from these trees:",
    trees: [
      "Valley oaks and coast live oaks on hillsides and in older neighborhoods",
      "Chinese pistache, Modesto ash and crape myrtle in newer subdivisions",
      "Sycamores and cottonwoods along creeks",
      "Eucalyptus windbreaks near open land",
    ],
    homes: [
      "Vallejo has some of the oldest housing in the county, including Victorian homes in its historic neighborhoods near downtown and homes tied to the long history of the Mare Island Naval Shipyard.",
      "Fairfield and Vacaville grew mostly from the 1970s onward, and many neighborhoods are two-story tract homes with tile or composition roofs.",
    ],
    issues: [
      "Wind-blown leaves piling up in gutters on homes with no trees nearby",
      "Debris washing down tile roofs and collecting at gutter corners",
      "Older gutters and downspouts on historic Vallejo homes",
      "Fine dust and grit building into sludge over the dry months",
    ],
    timing:
      "Book after the trees drop their leaves in late fall. If your home faces the prevailing wind, check your gutters again after the first few winter storms.",
  },

  "sonoma-county": {
    answer: `${name} cleans gutters in Sonoma County, including Santa Rosa and Petaluma. Sonoma's winters can be very wet, especially toward the coast and along the Russian River, and the oaks, redwoods and firs around many homes drop needles and leaves that fill gutters quickly.`,
    description:
      "Gutter cleaning in Sonoma County: Santa Rosa and Petaluma. Wet winters, oaks and fire-season debris, explained.",
    storms: [
      "Sonoma County sits in the path of many of Northern California's big winter storms. The western part of the county, near the coast and along the lower Russian River, is far wetter than the inland valleys, and some spots there rank among the rainiest places in the state.",
      "Santa Rosa and Petaluma get moderate totals by comparison, but atmospheric rivers can stall over the county for days. Petaluma also sits in a gap in the coastal hills that pulls cool marine air and wind inland.",
    ],
    treesIntro:
      "Sonoma's mix of oak woodland and redwood forest reaches right into many neighborhoods:",
    trees: [
      "Valley oaks, coast live oaks and black oaks throughout the hills",
      "Coast redwoods and Douglas fir in western Sonoma and along creeks",
      "California bay laurel and madrone on wooded lots",
      "Ornamental street trees in Santa Rosa and Petaluma neighborhoods",
    ],
    homes: [
      "Santa Rosa has older homes near downtown, mid-century ranch homes across much of the city, and many newer houses, including neighborhoods rebuilt after the 2017 wildfires.",
      "Petaluma is known for its well-kept Victorian homes on the west side of town, while the east side is mostly ranch and two-story homes built from the 1960s onward.",
    ],
    issues: [
      "Oak leaves and redwood needles filling gutters on wooded lots",
      "Dry debris on roofs and in gutters during fire season, a known ember risk",
      "Moss on shaded roofs in the wetter western part of the county",
      "Downspouts overwhelmed during multi-day storms",
    ],
    timing:
      "Clean gutters in late fall before the first major storm, and again in late spring before fire season if you live near oaks or in the hills.",
  },

  "santa-cruz-county": {
    answer: `${name} serves Santa Cruz County, including homes along the coast and up in the Santa Cruz Mountains. The mountains get some of the heaviest rain in the region, and homes there often sit under redwoods and firs that drop needles through the whole wet season.`,
    description:
      "Gutter cleaning in Santa Cruz County, from the coast to the mountains. Redwood needles, heavy rain and steep lots, explained.",
    storms: [
      "Santa Cruz County's winter storms come straight off Monterey Bay. Coastal towns get moderate rain, but the Santa Cruz Mountains, around Ben Lomond, Boulder Creek and Felton, pull far more water out of each storm.",
      "Wet winters here can mean days of steady rain, and on steep mountain lots an overflowing gutter can quickly send water toward foundations and hillsides.",
    ],
    treesIntro:
      "In much of the county, the forest comes right up to the roofline:",
    trees: [
      "Coast redwoods, which dominate many mountain neighborhoods",
      "Douglas fir and tanoak on wooded hillsides",
      "Monterey pine and cypress near the coast",
      "Oaks and eucalyptus in the lower foothills",
    ],
    homes: [
      "Mountain homes and cabins sit on steep, wooded lots, often with decks, outbuildings and roofs shaded most of the day. Closer to the coast, Santa Cruz and Capitola have older cottages and Victorians as well as mid-century homes.",
    ],
    issues: [
      "Redwood needles and small cones refilling gutters within weeks of a cleaning",
      "Moss and algae on roofs that rarely see full sun",
      "Gutters on steep lots that are hard to reach safely",
      "Overflow during long, heavy mountain storms",
    ],
    timing:
      "Mountain homes under redwoods usually need at least two cleanings a year, in fall and late winter. Coastal homes with fewer trees can often get by with one in late fall.",
  },

  "san-joaquin-county": {
    answer: `${name} serves San Joaquin County, including Stockton and Tracy. The county gets less rain than the Bay Area, but winter storms still arrive between November and March, and large shade trees in established neighborhoods drop heavy loads of leaves in late fall.`,
    description:
      "Gutter cleaning in San Joaquin County: Stockton and Tracy. Big shade trees, tule fog and Altamont winds, explained.",
    storms: [
      "San Joaquin County sits in the Central Valley, where summers are hot and dry and most of the year's rain falls in winter. Totals are lower than in the Bay Area, so gutters can go a long time without being tested, then get overwhelmed in a single storm.",
      "Winter also brings tule fog, a dense ground fog that can sit over the valley for days and keep roofs damp. Near Tracy, strong winds through the Altamont Pass push leaves and dust onto roofs.",
    ],
    treesIntro: "Valley shade trees are big, and so is the debris they drop:",
    trees: [
      "Large valley oaks, some older than the neighborhoods around them",
      "Sycamores, elms and ash trees lining older Stockton streets",
      "Chinese pistache and crape myrtle in newer subdivisions",
      "Walnut and almond orchards near homes on the edge of town",
    ],
    homes: [
      "Stockton has older neighborhoods with 1920s to 1940s homes under mature trees, along with larger subdivisions on the north side built from the 1970s on. Tracy is mostly newer, with many two-story homes built in the 1990s and 2000s.",
    ],
    issues: [
      "Thick layers of leaves from large shade trees in older neighborhoods",
      "Dust and fine debris building up over the long dry season",
      "Wind-blown debris on homes near open land",
      "Second-story gutters in newer subdivisions that nobody has looked at in years",
    ],
    timing:
      "Book in December, after the valley's big shade trees finish dropping their leaves. One cleaning a year is enough for many homes; homes under large trees may need a second in spring.",
  },

  "sacramento-county": {
    answer: `${name} serves Sacramento County. Sacramento is known as the City of Trees, and its street canopy drops leaves heavily from late October into January, right as winter storms arrive. A cleaning after the leaves fall helps homes handle the wettest months.`,
    description:
      "Gutter cleaning in Sacramento County. Why the City of Trees needs a winter gutter cleaning, plus local homes and storms.",
    storms: [
      "Sacramento's rain falls mostly from November through March, with long dry summers in between. Storms moving down the valley can bring steady rain for days, and the region has a long history of winter flooding along its rivers.",
      "Cold, foggy stretches between storms mean wet leaves stay wet, and a gutter full of them gets heavy.",
    ],
    treesIntro:
      "The street trees that give Sacramento its shade also fill its gutters:",
    trees: [
      "London plane trees, elms and sycamores lining older streets",
      "Valley oaks, including large heritage trees",
      "Chinese pistache, red maple and other fall-color street trees",
      "Deodar cedars and pines in many older yards",
    ],
    homes: [
      "Older neighborhoods like Land Park, East Sacramento and Curtis Park have early-1900s bungalows, Tudors and Craftsman homes under very large trees. Suburbs across the county, from Elk Grove to Folsom and Citrus Heights, are mostly one- and two-story homes built from the 1960s to today.",
    ],
    issues: [
      "Large volumes of wet leaves from street trees",
      "Overflow during long valley storms",
      "Downspouts clogged by maple seeds and leaf fragments",
      "Gutters on older homes hidden under heavy branches",
    ],
    timing:
      "Plan your cleaning for December or early January, after most street trees are bare. Homes under very large trees often need one cleaning in late fall and another in midwinter.",
  },

  "yolo-county": {
    answer: `${name} serves Yolo County, including Davis and Woodland. Yolo gets most of its rain from November through March, and mature street trees in both cities drop leaves through late fall, so a December cleaning prepares gutters for the wettest weeks of winter.`,
    description:
      "Gutter cleaning in Yolo County: Davis and Woodland. Shade trees, north winds and flat lots, explained.",
    storms: [
      "Yolo County is flat, open farm country on the west side of the Sacramento Valley, with hot summers and cool, wet winters. Storms are less frequent than in the Bay Area, but winter systems can bring heavy rain and strong wind across the open fields.",
      "Dry north winds are common in the valley in fall and winter, and they can strip trees bare quickly and scatter leaves across roofs.",
    ],
    treesIntro:
      "Most Yolo County gutter debris comes from shade and orchard trees:",
    trees: [
      "Valley oaks and sycamores, including large old trees in Davis and Woodland",
      "Chinese pistache, Modesto ash, elms and other shade trees along residential streets",
      "Walnut orchards and valley oaks along the edges of Woodland and Davis",
      "Redwoods and pines planted in older yards",
    ],
    homes: [
      "Davis has many homes from the 1960s and 1970s, bike-friendly neighborhoods with greenbelts, and newer homes on its edges. Woodland has a historic core with Victorian and early-1900s homes, plus newer subdivisions around it.",
    ],
    issues: [
      "Leaves and seed pods from mature shade trees",
      "Wind-blown debris from open fields",
      "Gutters packed with dust and fine debris after the dry season",
      "Flat lots where overflowing gutters leave water pooling next to the foundation",
    ],
    timing:
      "One cleaning in December works for many Davis and Woodland homes. If your lot has big trees or faces open fields, add a spring cleaning.",
  },

  "san-benito-county": {
    answer: `${name} serves San Benito County, including Hollister. San Benito is drier than the Bay Area, with most rain falling from November through March, so gutters can sit full of dry debris for months and then overflow in the first real storm of the season.`,
    description:
      "Gutter cleaning in San Benito County and Hollister. Dry summers, first-storm overflow and local trees, explained.",
    storms: [
      "San Benito County is inland and hilly, sheltered from much of the coastal rain. Hollister gets fairly light rainfall and long dry spells are normal, but winter storms can still bring heavy downpours.",
      "Because rain is infrequent, many homeowners only notice a clogged gutter when it spills over during the first strong storm of the year.",
    ],
    treesIntro: "Gutters here mostly collect debris from these trees:",
    trees: [
      "Valley oaks and coast live oaks on hillsides and ranch properties",
      "Sycamores along creeks",
      "Fruit and nut trees on properties near orchards",
      "Ornamental trees in Hollister's newer neighborhoods",
    ],
    homes: [
      "San Benito County homes range from older houses in Hollister and San Juan Bautista to newer tracts and ranch homes on large rural lots.",
    ],
    issues: [
      "Dry leaves and debris sitting in gutters through the long dry season",
      "Overflow when the first heavy storm arrives",
      "Gutters on rural homes and outbuildings that rarely get checked",
    ],
    timing:
      "Schedule a visit between late October and the first real rain. Across San Benito County, one cleaning a year is usually enough unless large oaks hang over the roof.",
  },

  "stanislaus-county": {
    answer: `${name} serves Stanislaus County, including Modesto. The county gets fairly light winter rain, but Modesto's large street trees drop heavy leaf loads in late fall and winter fog keeps them wet, so gutters often clog right before the year's biggest storms.`,
    description:
      "Gutter cleaning in Stanislaus County and Modesto. Shade trees, tule fog and winter storms, explained.",
    storms: [
      "Stanislaus County is in the northern San Joaquin Valley, with hot, dry summers and mild, damp winters. Most of the year's rain falls from November through March, and dense tule fog is common in December and January.",
      "Rain totals are low compared with the Bay Area, but gutters that filled with leaves over the fall can still overflow in a single storm.",
    ],
    treesIntro:
      "Shade trees are a big part of life in the valley heat, and they shape what ends up in gutters:",
    trees: [
      "Modesto ash, a shade tree named for the city and once planted widely across California",
      "Valley oaks, sycamores and elms on older streets",
      "Chinese pistache and other fall-color trees in newer neighborhoods",
      "Almond and walnut orchards bordering many newer subdivisions",
    ],
    homes: [
      "Modesto's older neighborhoods, near downtown and the College Area, have homes from the 1920s to 1950s under big shade trees. North and east Modesto are mostly ranch homes and two-story houses built from the 1970s onward.",
    ],
    issues: [
      "Thick leaf layers from mature shade trees",
      "Seed clusters and small twigs blocking downspouts",
      "Fine dust that turns gutter debris into sludge",
      "Gutters that look fine from the street but are full along the back of the house",
    ],
    timing:
      "December is usually the right time in Modesto, once the shade trees are bare. Homes under large ash or sycamore trees may need a second cleaning in late winter.",
  },

  "lake-county": {
    answer: `${name} serves Lake County, around Clear Lake. The hills here get more rain than the Central Valley, homes are often surrounded by oaks and pines, and dry debris in gutters is a real concern during fire season, so cleanings in both fall and spring make sense.`,
    description:
      "Gutter cleaning in Lake County around Clear Lake. Pine needles, oak leaves and fire-season debris, explained.",
    storms: [
      "Lake County's rain falls mainly from November through March. The mountains around Clear Lake catch more rain than the lakeshore, and higher areas such as Cobb Mountain can see snow in a cold storm.",
      "Summers are hot and dry, and the county has lived through several large wildfires, so what sits in your gutters during the dry months matters as much as winter drainage.",
    ],
    treesIntro:
      "Rural lots here are often surrounded by trees that drop heavy debris:",
    trees: [
      "Blue oaks, black oaks and valley oaks on hillsides and rural lots",
      "Gray pines and ponderosa pines, which drop long needles and heavy cones",
      "Douglas fir at higher elevations",
      "Manzanita and other brush growing close to homes",
    ],
    homes: [
      "Homes range from lakeside cabins and older cottages to rural properties on acreage and newer homes, including some rebuilt after recent wildfires. Many properties have detached garages, shops or barns with their own gutters.",
    ],
    issues: [
      "Pine needles and oak leaves packed into gutters",
      "Dry debris on roofs and in gutters during fire season",
      "Gutters on outbuildings and rural homes that go years without a cleaning",
      "Heavy cones and needles blocking downspouts",
    ],
    timing:
      "Clean gutters in late fall before the storms and again in late spring before fire season. Fire officials recommend keeping roofs and gutters clear of dry leaves and needles.",
  },

  "monterey-county": {
    answer: `${name} serves Monterey County. Homes on the Monterey Peninsula sit among Monterey pines, cypress and oaks that drop needles all year, and the damp, foggy coastal weather keeps that debris wet, so gutters clog and grow moss faster than you might expect.`,
    description:
      "Gutter cleaning in Monterey County: the peninsula and the Salinas Valley. Pines, cypress, fog and salt air, explained.",
    storms: [
      "Monterey County's rain falls mostly from November through March. The peninsula and coast get moderate totals with frequent fog, the Big Sur mountains get much more, and the Salinas Valley is drier and often windy in the afternoons.",
      "Summer fog is not rain, but it keeps shaded coastal roofs damp for much of the year, which helps moss and algae take hold in gutters.",
    ],
    treesIntro: "Coastal trees here drop debris year round:",
    trees: [
      "Monterey pines, native to the peninsula, which drop long needles and cones",
      "Monterey cypress near the coast",
      "Coast live oaks inland and on the peninsula",
      "Eucalyptus windbreaks in the Salinas Valley",
    ],
    homes: [
      "The peninsula has a wide range of homes, from Victorians in Pacific Grove and small cottages in Carmel-by-the-Sea to hillside homes in Monterey and Pebble Beach. Salinas and other valley towns have mostly ranch and two-story homes on flatter lots.",
    ],
    issues: [
      "Pine needles and cones packed into gutters and downspouts",
      "Moss and algae in damp, shaded gutters",
      "Salt air wearing out older metal gutters near the coast",
      "Wind-blown debris on Salinas Valley homes",
    ],
    timing:
      "Peninsula homes under pines and cypress often need two cleanings a year, in fall and spring. Valley homes with few trees can usually manage with one in late fall.",
  },
};

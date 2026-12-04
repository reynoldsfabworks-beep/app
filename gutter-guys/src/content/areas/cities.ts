/**
 * Local copy for each city page. Keyed by the city slug in config/areas.ts.
 * Every listed city needs an entry (a test checks this), and no sentence may
 * be copied between cities.
 */
import { business } from "@config/business";

const name = business.name;

export type CityContent = {
  /** 40-60 word direct answer that opens the page. */
  answer: string;
  /** Meta description without the phone number. Keep it under 135 characters. */
  description: string;
  /** "What is different about gutters in X?" Two short paragraphs. */
  local: string[];
  /** "What gutter problems are common in X?" */
  issues: string[];
  /** One or two sentences on what drives price locally. */
  costNote: string;
  /** "When should you clean gutters in X?" */
  timing: string;
};

export const cityContent: Record<string, CityContent> = {
  oakland: {
    answer: `${name} cleans gutters in Oakland, from the flatland neighborhoods around Lake Merritt to the hills above Montclair. Oakland's older homes and tall hillside trees mean gutters fill with leaves, pine needles and eucalyptus bark, so late fall, before the heaviest winter storms, is the best time to book a cleaning.`,
    description:
      "Gutter cleaning in Oakland, from Rockridge and Fruitvale to the Montclair hills. Local trees, homes and storm timing.",
    local: [
      "Many Oakland homes were built in the early 1900s. Neighborhoods such as Rockridge, Temescal, Fruitvale and the streets around Grand Lake are full of Craftsman bungalows, brown-shingle houses and Victorians, often with dormers, detailed rooflines and gutters that have been patched over the decades.",
      "Up in the Oakland hills, around Montclair and along Skyline Boulevard, homes sit under Monterey pines, eucalyptus, redwoods and oaks. The hills also catch more rain than the flatlands, and many houses stand two or three stories tall on the downhill side.",
    ],
    issues: [
      "Eucalyptus bark and leaves matting over downspout openings in the hills",
      "Older, patched gutters on early-1900s homes that leak at the seams",
      "Tall downhill sides of hillside homes where gutters are hard to reach",
    ],
    costNote:
      "In Oakland, height and access matter most: a single-story bungalow in the flatlands is a quicker job than a three-story hillside home with a steep drop on one side.",
    timing:
      "Book in November or December, once the street trees and hill trees have dropped most of their leaves. Hillside homes under pines and eucalyptus often need a second cleaning in spring.",
  },

  fremont: {
    answer: `${name} cleans gutters in Fremont, from Niles and Centerville to Irvington, Mission San Jose and Warm Springs. Fremont's mature street trees drop most of their leaves in late fall, just before the main winter storm season, so a cleaning in late November or December works well for most Fremont homes.`,
    description:
      "Gutter cleaning in Fremont, from Niles to Warm Springs. Street trees, foothill homes and when to book, explained.",
    local: [
      "Fremont was formed in 1956 when five towns joined together: Centerville, Irvington, Mission San Jose, Niles and Warm Springs. Each district still has its own feel, from older homes near Niles and Centerville to the ranch homes and two-story houses that fill most of the city.",
      "Homes near the foothills below Mission Peak sit closer to oaks and get more wind and runoff. Flatter neighborhoods to the west are lined with sweetgum, Chinese pistache and other street trees that drop leaves and seed pods onto roofs.",
    ],
    issues: [
      "Sweetgum seed balls rolling into gutters and plugging downspouts",
      "Leaves piling up at the inside corners of two-story homes",
      "Runoff from the hills testing gutters on foothill homes",
    ],
    costNote:
      "Most Fremont homes are one or two stories with long, simple gutter runs, so the price mostly comes down to the size and height of the home.",
    timing:
      "Late November or December is the right window for most Fremont neighborhoods. Foothill homes under oaks may want a second visit in spring.",
  },

  hayward: {
    answer: `${name} cleans gutters in Hayward, from the flatland neighborhoods west of Mission Boulevard to the hills near Cal State East Bay. Hayward gets most of its rain between November and March, so the best time for a gutter cleaning is late fall, after the trees have dropped their leaves.`,
    description:
      "Gutter cleaning in Hayward, from the flatlands to the Hayward hills. Local homes, trees and storm timing, explained.",
    local: [
      "Much of Hayward west of Mission Boulevard was built in the years after World War II, with rows of single-story homes on flat lots. Those roofs are fairly easy to reach, but their long gutter runs collect leaves from nearby street and yard trees.",
      "East of Mission Boulevard, the Hayward hills rise toward Cal State East Bay. Homes there sit on slopes under oaks, pines and eucalyptus, catch more wind and rain, and often have taller downhill sides.",
    ],
    issues: [
      "Leaves from yard trees filling long gutter runs on flatland homes",
      "Pine needles and eucalyptus debris on homes in the hills",
      "Fast hillside runoff that overwhelms clogged downspouts",
    ],
    costNote:
      "In Hayward, a single-story flatland home is usually the simplest job. Hillside homes with steep yards or tall downhill sides take more time and equipment.",
    timing:
      "Book after the leaves fall in November or December. Homes in the hills under pines or eucalyptus may need another cleaning in late winter.",
  },

  newark: {
    answer: `${name} cleans gutters in Newark, from the older streets around Old Town to the newer homes near the bay. Newark gets most of its rain between November and March, and steady bay breezes scatter leaves onto roofs, so the best time to book a gutter cleaning is late fall.`,
    description:
      "Gutter cleaning in Newark, CA. How bay wind, mid-century homes and winter storms affect your gutters.",
    local: [
      "Newark is a small city almost entirely surrounded by Fremont, with the bay and its wetlands along the west side. Most of its homes are single-story and two-story houses built from the 1950s through the 1970s, with newer neighborhoods added closer to the bay.",
      "The city is flat and open to the bay, so afternoon wind is common. Leaves from street trees and neighbors' yards end up on roofs and in gutters even when no tree hangs over the house.",
    ],
    issues: [
      "Wind-blown leaves collecting in gutters on homes with few trees",
      "Debris settling at the corners of long, simple roof lines",
      "Downspouts clogging during the first big storm of the season",
    ],
    costNote:
      "Newark homes are mostly one and two stories on flat lots, so jobs are usually straightforward. Home size and the number of downspouts drive most of the price.",
    timing:
      "Late fall works for most Newark homes. If the wind leaves your gutters full again by midwinter, a quick check after the big storms helps.",
  },

  "walnut-creek": {
    answer: `${name} cleans gutters in Walnut Creek, from neighborhoods near downtown to the foothills around Shell Ridge and Mount Diablo. Walnut Creek is oak country, and valley oaks, live oaks and creekside sycamores drop leaves and acorns through late fall, so December is a good time to book a cleaning.`,
    description:
      "Gutter cleaning in Walnut Creek. Oaks, sycamores, Eichler roofs and the best time to book, explained.",
    local: [
      "Walnut Creek grew quickly after World War II, and many neighborhoods are single-story ranch homes with low-pitched roofs. The Rancho San Miguel neighborhood has a large group of Eichler homes, known for flat and low-slope roofs with wide overhangs.",
      "Many homes back onto open space like Shell Ridge or sit along Walnut Creek and Las Trampas Creek, under big oaks and sycamores. Summers are hot and dry, and leaves left in gutters into the next summer become dry fuel.",
    ],
    issues: [
      "Oak leaves and acorns packing into gutters",
      "Sycamore leaves blocking downspouts on homes near the creeks",
      "Debris sitting on low-slope Eichler roofs, where water drains slowly",
    ],
    costNote:
      "In Walnut Creek, the trees over the roof matter as much as the size of the home. A ranch home under big oaks can take longer than a larger home with open sky above it.",
    timing:
      "Book in December, once the oaks and sycamores are mostly bare. Homes under coast live oaks often need another cleaning in spring, when those trees shed their old leaves.",
  },

  concord: {
    answer: `${name} cleans gutters in Concord, from the neighborhoods around Todos Santos Plaza to the newer homes on the edges of the city. Concord has hot summers and mild, wet winters, and its big shade trees drop most of their leaves in late fall, right before the main storm season.`,
    description:
      "Gutter cleaning in Concord. Shade trees, hot summers and post-war homes, and when to book a cleaning.",
    local: [
      "Concord grew fast after World War II, and much of the city is single-story tract homes with long gutter runs. Older homes sit near downtown and Todos Santos Plaza, and newer two-story homes spread toward the foothills of Mount Diablo.",
      "Summers are hot, so many Concord yards have big shade trees such as Modesto ash, sycamores, pistache and oaks. They keep houses cool in August and fill gutters in November.",
    ],
    issues: [
      "Thick leaf drops from large shade trees",
      "Dry debris left in gutters through the hot summer",
      "Downspouts clogged by seeds and small twigs",
    ],
    costNote:
      "In Concord, the price mostly comes down to how many stories the home has and how much leaf debris is up there. Single-story ranch homes are the simplest jobs.",
    timing:
      "December is usually right in Concord. If big shade trees hang over your roof, consider a second cleaning in spring.",
  },

  richmond: {
    answer: `${name} cleans gutters in Richmond, from the older homes in Point Richmond to the neighborhoods in the hills. Richmond sits right on the bay, so winter storms often arrive with strong wind, and leaves and debris blow onto roofs from all around. Late fall is the best time to book.`,
    description:
      "Gutter cleaning in Richmond, CA, from Point Richmond to the hills. Bay wind, older homes and storm timing.",
    local: [
      "Richmond has some of the oldest housing in West Contra Costa County. Point Richmond has early-1900s homes on hilly streets, and many neighborhoods were built quickly during World War II, when the Kaiser shipyards brought tens of thousands of workers to the city.",
      "Homes in the Richmond hills and near the shoreline catch wind off the bay. Eucalyptus, pines and street trees are common, and the wind can carry their debris a long way before it lands in a gutter.",
    ],
    issues: [
      "Wind-driven leaves and eucalyptus debris",
      "Older gutters on early-1900s and wartime homes",
      "Salt air and wind wearing on gutters near the shoreline",
    ],
    costNote:
      "Richmond homes range from small single-story houses to hillside homes with steep access, and the price depends mostly on roof height, home size and how hard the gutters are to reach.",
    timing:
      "Book in late fall, before the first big storm. Wind-exposed homes benefit from a quick check after major winter storms.",
  },

  "san-rafael": {
    answer: `${name} cleans gutters in San Rafael, from Gerstle Park and the Dominican neighborhood to Terra Linda and Sun Valley. San Rafael gets heavy winter rain, and many homes sit under oaks, bay laurels and redwoods, so a cleaning before the first big storm keeps water moving off the roof.`,
    description:
      "Gutter cleaning in San Rafael, from Gerstle Park to Terra Linda. Heavy rain, Eichler roofs and wooded lots.",
    local: [
      "San Rafael has some of Marin's oldest neighborhoods. Gerstle Park and the Dominican area have homes from the late 1800s and early 1900s under large, mature trees, and many have complex rooflines with several separate gutter runs.",
      "To the north, Terra Linda is known for its mid-century Eichler homes with low-slope roofs. Sun Valley and other hillside neighborhoods sit on slopes under oak, bay laurel and redwood.",
    ],
    issues: [
      "Bay laurel and oak leaves filling gutters on wooded lots",
      "Water pooling on low-slope Eichler roofs when gutters clog",
      "Redwood needles matting into a wet layer in shaded gutters",
    ],
    costNote:
      "In San Rafael, tree cover and roof shape drive the price. A low-slope Eichler, a hillside home and an older multi-level house each call for a different approach.",
    timing:
      "Book before the first major storm, usually in November. Homes under heavy tree cover often need a second cleaning in late winter.",
  },

  novato: {
    answer: `${name} cleans gutters in Novato, the northernmost city in Marin County. Novato is warmer and drier than southern Marin, but winter storms still bring long stretches of heavy rain, and oak woodland surrounds many neighborhoods, so late fall is the best time for a gutter cleaning.`,
    description:
      "Gutter cleaning in Novato. Oak woodland, Hamilton homes and fire-season debris, and when to book.",
    local: [
      "Most Novato homes were built from the 1960s onward, with single-story ranch homes and two-story houses on curving streets. The Hamilton neighborhood was built on the former Hamilton Air Force Base and mixes restored base buildings with newer homes.",
      "Oak woodland runs right up to many Novato neighborhoods, especially on the west side of town. Oaks drop leaves in fall and again in spring, and dry leaves left in gutters into summer add fire risk.",
    ],
    issues: [
      "Oak leaves and acorns in gutters on homes near open space",
      "A second leaf drop in spring from coast live oaks",
      "Dry debris sitting in gutters during fire season",
    ],
    costNote:
      "Novato homes are mostly one or two stories with easy access, so the price depends mainly on home size, roof height and how much oak debris has built up.",
    timing:
      "Clean in late fall before the storms, and consider a second cleaning in late spring if oaks hang over your roof.",
  },

  "mill-valley": {
    answer: `${name} cleans gutters in Mill Valley, where homes sit in the canyons and on the slopes below Mount Tamalpais. Mill Valley is one of the wettest towns in the Bay Area, and redwoods shade many roofs, so gutters here often need cleaning twice a year instead of once.`,
    description:
      "Gutter cleaning in Mill Valley. Redwood needles, heavy rain and steep, multi-level homes, explained.",
    local: [
      "Mill Valley's neighborhoods climb from the flats near downtown into steep, wooded canyons. Many homes are tucked into hillsides with decks, stairs and several roof levels, which means more gutters, more corners and harder access.",
      "Coast redwoods, bay laurel, oaks and Douglas fir grow close to many homes. Shaded roofs stay damp long after a storm, and the needles and leaves that land on them break down into a wet mat that holds water and grows moss.",
    ],
    issues: [
      "Redwood needles and small cones packing into gutters",
      "Moss growing in gutters and on shaded roofs",
      "Multi-level roofs with hard-to-reach gutter runs",
    ],
    costNote:
      "In Mill Valley, access is usually the biggest factor in price. Steep lots, stairs and several roof levels take more time than the size of the house alone would suggest.",
    timing:
      "Plan on two cleanings a year for most Mill Valley homes under trees: one in fall before the storms, and one in late winter or early spring.",
  },

  "daly-city": {
    answer: `${name} cleans gutters in Daly City, including Westlake and the neighborhoods along the coast. Daly City is foggy and damp for much of the year, and winter storms come straight off the ocean, so gutters full of wet debris and moss are a common problem here.`,
    description:
      "Gutter cleaning in Daly City, including Westlake. Fog, coastal storms and close-built homes, explained.",
    local: [
      "Daly City is known for rows of compact homes built in the 1940s and 1950s, including the Westlake neighborhood developed by Henry Doelger. Homes stand close together, often with the garage on the ground floor, which leaves little side access for reaching the gutters.",
      "Cypress, pine and eucalyptus trees line parts of the city, and fog keeps roofs wet even on days without rain. Debris that would dry out and blow away in a sunnier city stays put here and turns into sludge.",
    ],
    issues: [
      "Wet, heavy debris and moss in gutters",
      "Narrow side access between closely built homes",
      "Cypress and pine needles blocking downspouts",
    ],
    costNote:
      "Daly City homes are compact, so gutter runs are short, but tight access between houses can add time. The price mostly depends on height and how the back of the house can be reached.",
    timing:
      "A fall cleaning before the winter storms is the main one. Because fog keeps debris wet, many Daly City homes benefit from a spring cleaning too.",
  },

  "san-mateo": {
    answer: `${name} cleans gutters in San Mateo, from Baywood and Aragon to San Mateo Park and the hills west of Alameda de las Pulgas. San Mateo's older neighborhoods sit under large, mature trees, and most of the city's rain falls between November and March, so late fall is the time to book.`,
    description:
      "Gutter cleaning in San Mateo, from Baywood to the hills. Mature trees, 1920s homes and storm timing.",
    local: [
      "San Mateo has many homes from the 1920s and 1930s, including Spanish revival and Tudor-style houses in neighborhoods like Baywood, Aragon and San Mateo Park. These homes often have detailed rooflines, several gutter runs and old trees close by.",
      "West of Alameda de las Pulgas, homes climb into the hills under oaks and pines. East of El Camino Real, neighborhoods are flatter, with mid-century ranch homes and street trees such as sycamores and liquidambar.",
    ],
    issues: [
      "Leaves from large, old trees in established neighborhoods",
      "Complex rooflines on 1920s and 1930s homes",
      "Oak leaves and acorns on hillside homes",
    ],
    costNote:
      "In San Mateo, the price depends on roof height, how many separate gutter runs the home has, and how much debris the nearby trees have dropped.",
    timing:
      "Book in late November or December, once the big street and yard trees are bare.",
  },

  "redwood-city": {
    answer: `${name} cleans gutters in Redwood City, from the older neighborhoods near downtown to Emerald Hills and Redwood Shores. Redwood City is known for sunny weather, but winter storms still bring most of the year's rain between November and March, so plan a gutter cleaning for late fall.`,
    description:
      "Gutter cleaning in Redwood City, from Mount Carmel to Emerald Hills and Redwood Shores. Local homes and trees.",
    local: [
      "Redwood City's old slogan, \"Climate Best by Government Test,\" points to its sunny weather, but the city's mature trees still drop plenty of leaves. Neighborhoods like Mount Carmel and Woodside Plaza have older and mid-century homes under big street and yard trees.",
      "Emerald Hills rises into the foothills, with homes under oaks and pines on steep, winding streets. Redwood Shores, built on bay fill starting in the 1960s, has newer homes and townhouses with fewer big trees but steady wind off the bay.",
    ],
    issues: [
      "Leaves from mature trees in older neighborhoods",
      "Oak and pine debris on steep Emerald Hills lots",
      "Wind-blown debris on bayside homes in Redwood Shores",
    ],
    costNote:
      "In Redwood City, a flat lot near downtown is usually simpler than a steep Emerald Hills lot. Height, access and tree cover drive most of the price.",
    timing:
      "Book in late fall. Homes in Emerald Hills under oaks and pines may need a second cleaning in spring.",
  },

  "san-jose": {
    answer: `${name} cleans gutters in San Jose, from Willow Glen and the Rose Garden to Almaden Valley, Evergreen and Berryessa. San Jose is drier than much of the Bay Area, but its storms can be short and intense, and mature street trees drop heavy leaf loads in late fall.`,
    description:
      "Gutter cleaning in San Jose, from Willow Glen to Evergreen. Sweetgum, street trees and valley storms, explained.",
    local: [
      "San Jose's older neighborhoods, like Willow Glen and the Rose Garden, have early-1900s bungalows and period homes under large sycamores, London planes and other street trees. Much of the rest of the city was built from the 1950s through the 1970s, with ranch homes on long, flat lots.",
      "In the foothills, around Almaden Valley, Evergreen and the hills near Alum Rock Park, homes sit closer to oaks and get more rain than the valley floor. Sweetgum trees grow all over the city, and their spiky seed balls are a frequent cause of clogged downspouts.",
    ],
    issues: [
      "Sweetgum seed balls jamming downspouts",
      "Heavy leaf fall from large street trees in older neighborhoods",
      "Short, heavy storms overflowing gutters after long dry spells",
    ],
    costNote:
      "In San Jose, most single-story ranch homes are simple jobs. Two-story homes, homes under big street trees and foothill homes take more time.",
    timing:
      "December is usually the right time in San Jose, after the street trees have dropped their leaves. Foothill homes under oaks may need a second cleaning in spring.",
  },

  sunnyvale: {
    answer: `${name} cleans gutters in Sunnyvale. Sunnyvale is flat, fairly dry and full of mid-century homes, and its street trees drop most of their leaves in late fall, right before the winter storms. A cleaning in December keeps gutters and downspouts clear for the wettest months of the year.`,
    description:
      "Gutter cleaning in Sunnyvale. Eichler roofs, street trees and the best month to book, explained.",
    local: [
      "Sunnyvale was mostly orchards until the 1950s, when the city grew quickly with single-story ranch homes and several Eichler tracts. Eichler homes have low-slope or flat roofs with wide overhangs, and water drains off them more slowly than off a steep roof.",
      "Because the city is flat and open, leaves from street trees blow across yards and land on roofs. Older neighborhoods near downtown sit under big, mature trees.",
    ],
    issues: [
      "Debris collecting on low-slope Eichler roofs",
      "Leaves from street trees blowing onto roofs",
      "Downspouts clogged by seed pods and small twigs",
    ],
    costNote:
      "Most Sunnyvale homes are single-story with easy access, so the price mostly depends on home size and how many downspouts need attention.",
    timing:
      "Book in December, after the leaves are down. One cleaning a year is enough for many Sunnyvale homes.",
  },

  "palo-alto": {
    answer: `${name} cleans gutters in Palo Alto, from Professorville and Old Palo Alto to the city's many Eichler neighborhoods. Palo Alto has a dense tree canopy that drops leaves, seeds and bark through late fall, so a cleaning before the main winter storms keeps water moving off the roof.`,
    description:
      "Gutter cleaning in Palo Alto. Eichler roofs, a dense tree canopy and older homes, and when to book.",
    local: [
      "Palo Alto has one of the largest collections of Eichler homes anywhere, with low-slope roofs, wide overhangs and long gutter runs. Leaves that settle on these roofs drain slowly, so clean gutters matter more than they would on a steep roof.",
      "Older neighborhoods such as Professorville and Old Palo Alto have early-1900s homes under huge oaks, sycamores and other street trees. The tree canopy is a big part of the city's character, and it also means a lot of leaves on roofs every fall.",
    ],
    issues: [
      "Leaves settling on low-slope Eichler roofs",
      "Heavy leaf fall from large oaks and street trees",
      "Downspouts tied into underground drain lines that back up",
    ],
    costNote:
      "In Palo Alto, tree cover and roof type drive the price. A low-slope Eichler under big trees or a two-story older home takes more care than a simple roof under open sky.",
    timing:
      "Book in late November or December. Homes under large oaks often need a second cleaning in spring.",
  },

  vallejo: {
    answer: `${name} cleans gutters in Vallejo, from the historic neighborhoods near downtown to Mare Island and the hills above the city. Vallejo sits where the Napa River meets San Pablo Bay, so winter storms often bring wind as well as rain, and late fall is the time to clean.`,
    description:
      "Gutter cleaning in Vallejo, from historic downtown homes to Mare Island. Bay wind and storm timing.",
    local: [
      "Vallejo is one of the oldest cities in Solano County, and its historic districts have Victorian and early-1900s homes with detailed rooflines. Mare Island, home of the former Mare Island Naval Shipyard, has historic houses alongside newer neighborhoods.",
      "Wind off San Pablo Bay and through the Carquinez Strait is a constant in Vallejo. It strips leaves from trees quickly in fall and scatters them across roofs well away from the trees they came from.",
    ],
    issues: [
      "Wind-blown leaves on homes without nearby trees",
      "Older gutters on historic homes",
      "Overflow at corners during windy, rainy storms",
    ],
    costNote:
      "In Vallejo, older homes with detailed rooflines and steep hillside lots take more time. Most other homes are straightforward, and the price depends on height and home size.",
    timing:
      "Book in late fall. Homes exposed to wind off the bay benefit from a quick check after the first few storms.",
  },

  fairfield: {
    answer: `${name} cleans gutters in Fairfield, from the older neighborhoods near downtown to Cordelia and the newer homes on the edges of town. Fairfield has hot, dry summers, windy afternoons and most of its rain between November and March, so book a gutter cleaning in late fall.`,
    description:
      "Gutter cleaning in Fairfield, CA, including Cordelia. Wind, tile roofs and two-story homes, explained.",
    local: [
      "Fairfield is the Solano County seat and home to Travis Air Force Base. Most neighborhoods were built from the 1970s onward, with two-story tract homes, tile or composition roofs and long gutter runs.",
      "Wind is common in Fairfield, especially on afternoons when cool air pushes inland from the bay. Chinese pistache, Modesto ash and crape myrtle are popular shade trees, and the wind carries their leaves onto nearby roofs.",
    ],
    issues: [
      "Wind-blown leaves on two-story homes",
      "Debris sliding down tile roofs into gutter corners",
      "Dust and fine debris building up over the dry season",
    ],
    costNote:
      "Many Fairfield homes are two stories, so height is a big part of the price. Tile roofs also need extra care, because tiles can crack underfoot.",
    timing:
      "Late fall is the main time to clean in Fairfield. If your home faces the wind, check the gutters again after the first big storms.",
  },

  vacaville: {
    answer: `${name} cleans gutters in Vacaville, from the older neighborhoods near downtown to the newer homes east and south of town. Vacaville has hot summers and cool, wet winters, and its shade trees drop most of their leaves just before storm season, so book a cleaning in late fall.`,
    description:
      "Gutter cleaning in Vacaville. Shade trees, oak-covered hills and two-story homes, and when to book.",
    local: [
      "Vacaville grew along Interstate 80, and many neighborhoods to the east and south were built from the 1980s on, with two-story homes and tile or composition roofs. Older homes near downtown sit under larger, older trees.",
      "Big summer heat means shade trees are everywhere in Vacaville, and the hills on the west side of town are covered in oaks. Those trees keep houses cool in July and fill gutters by December.",
    ],
    issues: [
      "Thick leaf drops from shade trees",
      "Oak leaves on homes near the western hills",
      "Gutters on two-story homes that rarely get checked",
    ],
    costNote:
      "In Vacaville, many homes are two stories with long gutter runs, so height and total length set most of the price.",
    timing: "Book in late November or December, once the shade trees are bare.",
  },

  "santa-rosa": {
    answer: `${name} cleans gutters in Santa Rosa, from the older homes near downtown and McDonald Avenue to Rincon Valley, Bennett Valley and Fountaingrove. Santa Rosa's winter storms can last for days, and dry debris left in gutters adds fire risk in summer, so clean in both fall and spring.`,
    description:
      "Gutter cleaning in Santa Rosa. Long winter storms, oak debris and fire-season gutter safety, explained.",
    local: [
      "Santa Rosa has older homes on tree-lined streets near downtown, including the historic McDonald Avenue area, and mid-century ranch homes across much of the city. Rincon Valley and Bennett Valley sit closer to oak-covered hills.",
      "The 2017 Tubbs Fire destroyed thousands of homes in Santa Rosa, including much of Coffey Park and Fountaingrove, and many have since been rebuilt. Fire officials recommend keeping roofs and gutters clear of dry leaves and needles, because embers can ignite them.",
    ],
    issues: [
      "Oak leaves filling gutters near the hills",
      "Dry debris in gutters during fire season",
      "Overflow during long, multi-day storms",
    ],
    costNote:
      "In Santa Rosa, the price depends mostly on roof height, home size and how much oak debris has built up. Homes near the hills usually have more to clear.",
    timing:
      "Clean in late fall before the storms, and again in late spring before fire season if trees hang over your roof.",
  },

  petaluma: {
    answer: `${name} cleans gutters in Petaluma, from the Victorian homes on the west side to the newer neighborhoods east of the river. Petaluma's wet winters and windy afternoons mean leaves end up in gutters all over town, so book a cleaning in late fall before the storms arrive.`,
    description:
      "Gutter cleaning in Petaluma. West-side Victorians, Petaluma Gap wind and winter storms, explained.",
    local: [
      "Petaluma's west side is known for its well-kept Victorian and early-1900s homes, many with tall, detailed rooflines and old trees nearby. These homes often have more gutter runs and corners than a newer house.",
      "East of the Petaluma River and Highway 101, most homes are ranch and two-story houses built from the 1960s on. The city sits in the Petaluma Gap, a low spot in the coastal hills that pulls cool, windy marine air inland.",
    ],
    issues: [
      "Tall rooflines and many corners on west-side Victorians",
      "Wind-blown leaves on east-side homes",
      "Oak debris on homes near the hills",
    ],
    costNote:
      "In Petaluma, tall west-side Victorians usually take longer than single-story homes on the east side. Roof height and the number of gutter runs drive most of the price.",
    timing:
      "Book in late fall. Homes under oaks or big street trees may need another cleaning in spring.",
  },

  stockton: {
    answer: `${name} cleans gutters in Stockton, from the Miracle Mile and the neighborhoods near University of the Pacific to the newer homes in north Stockton. Stockton gets less rain than the Bay Area, but its big shade trees drop heavy leaf loads in late fall, right before winter storms.`,
    description:
      "Gutter cleaning in Stockton, from the Miracle Mile to north Stockton. Shade trees, tule fog and storms.",
    local: [
      "Central Stockton, around the Miracle Mile and the University of the Pacific, has 1920s to 1940s homes under huge sycamores, elms and valley oaks. Those trees provide shade in summer and drop a lot of leaves in fall.",
      "North Stockton grew from the 1970s on, with larger subdivisions, two-story homes and neighborhoods built along the Delta's waterways. Winter tule fog can sit over the city for days, keeping roofs and gutters damp.",
    ],
    issues: [
      "Heavy leaf fall from large, old shade trees",
      "Damp debris during long stretches of tule fog",
      "Gutters on two-story homes that are rarely checked",
    ],
    costNote:
      "In Stockton, homes under big old trees usually have more debris to clear. Roof height and home size make up most of the rest of the price.",
    timing:
      "Wait until December, when the shade trees have dropped their leaves. Homes under very large trees may need another cleaning in late winter.",
  },

  tracy: {
    answer: `${name} cleans gutters in Tracy. Tracy is a commuter city with many newer two-story homes, hot summers and strong winds from the Altamont Pass, so leaves and dust end up in gutters even on homes without big trees. The best time to book a cleaning is late fall.`,
    description:
      "Gutter cleaning in Tracy. Altamont wind, two-story homes and dusty gutters, and when to book.",
    local: [
      "Much of Tracy was built in the 1990s and 2000s, with two-story homes, tile or composition roofs and long gutter runs. Older homes near downtown sit under bigger trees.",
      "Wind through the Altamont Pass is a regular part of life in Tracy. It carries leaves, dust and small debris across neighborhoods and drops them on roofs and in gutters.",
    ],
    issues: [
      "Wind-blown leaves and dust filling gutters",
      "Gutters on tall two-story homes",
      "Debris washing down tile roofs into gutter corners",
    ],
    costNote:
      "Most Tracy homes are two stories, so height is a big factor in the price, along with home size.",
    timing:
      "Clean in late fall. If the wind fills your gutters again quickly, a check after the first big storms helps.",
  },

  davis: {
    answer: `${name} cleans gutters in Davis. Davis is a university town known for its greenbelts, bike paths and big street trees, and those trees drop most of their leaves from November into December. A cleaning in December gets gutters ready for the wettest weeks of winter.`,
    description:
      "Gutter cleaning in Davis. Greenbelt trees, flat lots and the best time to book, explained.",
    local: [
      "Many Davis neighborhoods were built in the 1960s and 1970s, with single-story and two-story homes along greenbelts and shared paths. Older homes near downtown and the university sit under large, mature trees.",
      "Davis is flat and surrounded by farmland, so wind carries leaves and dust across town. Common street trees include valley oaks, sycamores, Chinese pistache and elms.",
    ],
    issues: [
      "Leaves from mature street and greenbelt trees",
      "Wind-blown debris from open fields",
      "Water pooling next to foundations on flat lots when gutters overflow",
    ],
    costNote:
      "Most Davis homes are one or two stories with easy access, so the price comes mostly from home size and how much debris the trees have dropped.",
    timing:
      "Book in December. Homes under big oaks or sycamores may need a second cleaning in spring.",
  },

  woodland: {
    answer: `${name} cleans gutters in Woodland, the Yolo County seat. Woodland's historic neighborhoods sit under large, old shade trees, and winter storms arrive between November and March, so a cleaning after the leaves fall keeps gutters clear for the wet season.`,
    description:
      "Gutter cleaning in Woodland, CA. Historic homes, big shade trees and field winds, explained.",
    local: [
      "Woodland's historic downtown is surrounded by neighborhoods of Victorian and early-1900s homes, many with tall rooflines and big, old trees.",
      "Newer neighborhoods spread out from the older core, and fields surround the city on most sides. Wind across the open land carries dust and leaves onto roofs.",
    ],
    issues: [
      "Leaves from large, old trees around historic homes",
      "Tall rooflines on Victorian homes",
      "Dust and field debris turning into sludge in gutters",
    ],
    costNote:
      "In Woodland, tall historic homes take more time than single-story homes in newer neighborhoods. Height and home size drive most of the price.",
    timing: "Book in December, after the shade trees drop their leaves.",
  },

  hollister: {
    answer: `${name} cleans gutters in Hollister. Hollister is dry for much of the year, so gutters can sit full of dry leaves and dust for months and then overflow in the first real storm. A cleaning in late fall, before that first storm, prevents most problems.`,
    description:
      "Gutter cleaning in Hollister. Dry summers, dusty gutters and first-storm overflow, explained.",
    local: [
      "Hollister has older homes near its downtown and many newer subdivisions built from the 1990s onward, along with rural homes on larger lots outside town.",
      "Dry, dusty summers mean gutters often collect fine dirt along with leaves. Oaks, sycamores and orchard trees near homes on the edge of town add more debris.",
    ],
    issues: [
      "Dust and dry leaves building up over the long dry season",
      "Overflow in the first big storm of the year",
      "Debris from oaks and orchard trees near rural homes",
    ],
    costNote:
      "Most Hollister homes are one or two stories with easy access, so the price mostly depends on home size and how long it has been since the last cleaning.",
    timing:
      "Book in late fall, before the first storm. One cleaning a year is enough for most Hollister homes.",
  },

  modesto: {
    answer: `${name} cleans gutters in Modesto, from the College Area and the older neighborhoods near downtown to north and east Modesto. Modesto's large street-tree canopy drops leaves heavily in late fall, and winter fog keeps them wet, so December is the best time to book a cleaning.`,
    description:
      "Gutter cleaning in Modesto, from the College Area to north Modesto. Shade trees, fog and timing.",
    local: [
      "The College Area and the neighborhoods near downtown have homes from the 1920s to the 1950s under big shade trees. North and east Modesto are mostly ranch and two-story homes built from the 1970s onward.",
      "The Modesto ash, a shade tree named after the city, was once planted all over California, and Modesto still has a large canopy of ash, sycamore, elm and oak. In summer that canopy keeps the city cooler; in fall it fills gutters.",
    ],
    issues: [
      "Heavy leaf fall from mature shade trees",
      "Ash seeds and small twigs clogging downspouts",
      "Wet debris during weeks of winter fog",
    ],
    costNote:
      "In Modesto, the size of the trees over the roof matters most: a home under old ash and sycamore trees has more to clear than one in a newer neighborhood.",
    timing:
      "Book in December, once the shade trees are bare. If a big ash or sycamore shades your roof, plan on a second visit in late winter.",
  },

  "union-city": {
    answer: `${name} cleans gutters in Union City, from Alvarado and Decoto to the hillside streets near Dry Creek. Union City sits between Hayward and Fremont, a short drive from our base in Newark, and its street trees drop most of their leaves in late fall, so November or December is the time to book.`,
    description:
      "Gutter cleaning in Union City, from Alvarado to Decoto. Street trees, hillside homes and when to book.",
    local: [
      "Union City was formed in 1959 when the towns of Alvarado and Decoto joined. Most of its homes are one- and two-story houses built from the 1960s through the 1980s, with newer townhomes near the BART station.",
      "The east side of the city climbs toward the hills by Dry Creek Pioneer Regional Park, where homes sit closer to oaks and get more runoff in a storm. The flatter west side is lined with street trees that shed onto roofs every fall.",
    ],
    issues: [
      "Leaves from street trees packing the gutters of single-story ranch homes",
      "Runoff from the hills overwhelming downspouts on the east side",
      "Debris on the flat roof sections of townhomes near the station",
    ],
    costNote:
      "Most Union City homes are one or two stories with simple roofs, so the size of the home sets most of the price.",
    timing:
      "Late November or early December suits most Union City homes. Homes near the hills under oaks often need another look in spring.",
  },

  "san-leandro": {
    answer: `${name} cleans gutters in San Leandro, from Estudillo Estates and Broadmoor to Washington Manor and the Bay-O-Vista hills. Many San Leandro homes date from the 1920s to the 1950s and sit under mature trees, so a cleaning in late fall, before the big December storms, protects older roofs and gutters.`,
    description:
      "Gutter cleaning in San Leandro, from Broadmoor to Bay-O-Vista. Older homes, mature trees and storm timing.",
    local: [
      "San Leandro grew from cherry orchards into a city of small, well-kept homes. Neighborhoods such as Estudillo Estates and Broadmoor have homes from the 1920s through the 1940s, while Washington Manor and the streets near the marina filled in after World War II.",
      "Above Interstate 580, the Bay-O-Vista neighborhood climbs into the hills, with split-level homes, steep driveways and oaks close to the roof. Those homes get more leaves and more wind than the flat neighborhoods near the bay.",
    ],
    issues: [
      "Old gutters on prewar homes that sag or leak at the joints",
      "Oak leaves and acorns filling gutters on hillside homes",
      "Split-level roofs where the upper gutter spills onto the lower roof",
    ],
    costNote:
      "In San Leandro, the age and height of the home matter most. A flat-lot bungalow is quicker to clean than a split-level home in the hills.",
    timing:
      "Book in November, once the street trees have dropped their leaves. Homes in the hills under oaks may need a second visit after the winter storms.",
  },

  "castro-valley": {
    answer: `${name} cleans gutters in Castro Valley, from the neighborhoods near Lake Chabot to the Palomares Hills and Five Canyons. Castro Valley's canyons are full of oaks and bay laurels that drop leaves through late fall, so the best time to book a gutter cleaning is just before the heavy winter rain.`,
    description:
      "Gutter cleaning in Castro Valley, from Lake Chabot to Five Canyons. Oak canyons, hillside homes and timing.",
    local: [
      "Castro Valley is an unincorporated community in Alameda County, set in a valley between the hills east of San Leandro and Hayward. Homes near the town center date from the 1940s to the 1960s, and the canyon neighborhoods were built later on the slopes around them.",
      "Neighborhoods like Five Canyons and the Palomares Hills sit among oak woodland, and the streets near Lake Chabot are shaded by tall trees. Many homes there have one tall side facing downhill.",
    ],
    issues: [
      "Oak and bay laurel leaves filling gutters on canyon homes",
      "Tall downhill sides that are hard to reach safely",
      "Mud and runoff from slopes washing into gutters and drains",
    ],
    costNote:
      "In Castro Valley, slope and tree cover drive the price. A home on a flat street near the town center is quicker than one in a wooded canyon.",
    timing:
      "Book in late November or December, once the oaks have finished dropping. Homes under heavy tree cover often need a spring cleaning as well.",
  },

  pleasanton: {
    answer: `${name} cleans gutters in Pleasanton, from downtown and Main Street to Ruby Hill, Castlewood and the homes below Pleasanton Ridge. The Tri-Valley has hot, dry summers and cooler winters than the bay, and its oaks and street trees drop leaves in late fall, so book before the first big storm.`,
    description:
      "Gutter cleaning in Pleasanton, from downtown to Ruby Hill. Tri-Valley weather, oaks and two-story homes.",
    local: [
      "Pleasanton's older homes are near downtown and Main Street, and most of the city was built from the 1970s through the 2000s. Two-story homes are common, along with larger estate homes in Ruby Hill and on the slopes toward Pleasanton Ridge.",
      "The Amador Valley is drier and windier than the bay shore. Valley oaks, sycamores and street trees drop leaves in late fall, and dry summer wind leaves dust and seed pods in gutters before the rain arrives.",
    ],
    issues: [
      "Leaves collecting where two-story roofs meet the lower roof",
      "Dust and seed pods turning to sludge with the first rain",
      "Oak leaves on homes near the ridge and the golf courses",
    ],
    costNote:
      "Most Pleasanton homes are two stories, so height adds to the price more often than debris does. Large estate homes take longer simply because of their size.",
    timing:
      "Book in November, before the first big storm. Homes under large oaks or sycamores may need a second cleaning in early spring.",
  },

  dublin: {
    answer: `${name} cleans gutters in Dublin, from the older neighborhoods west of Dougherty Road to Dublin Ranch and the newer homes on the east side. Dublin's newer two- and three-story homes have tall walls and roof valleys where leaves and dust collect, so a late fall cleaning keeps the winter rain flowing.`,
    description:
      "Gutter cleaning in Dublin, CA, from west Dublin to Dublin Ranch. Tall newer homes, wind and timing.",
    local: [
      "West Dublin has homes from the 1960s and 1970s on quiet streets with mature trees. East Dublin, including Dublin Ranch, grew quickly after 2000 with two- and three-story homes and townhomes built close together.",
      "Wind through the Tri-Valley carries leaves, dust and seed pods onto roofs, even on newer streets where the trees are still young. Narrow side yards between newer homes can make ladder access tight.",
    ],
    issues: [
      "Roof valleys on newer homes that funnel debris into one corner",
      "Three-story walls that need careful ladder work",
      "Tight side yards between closely built homes",
    ],
    costNote:
      "In Dublin, height and access matter most. A single-story home in west Dublin is quicker than a three-story home with narrow side yards.",
    timing:
      "Late fall is best for most Dublin homes. If wind fills your gutters again by midwinter, a quick second visit before spring helps.",
  },

  livermore: {
    answer: `${name} cleans gutters in Livermore, from downtown and the older neighborhoods near First Street to south Livermore near the vineyards. Livermore has hot summers, cool winters and strong wind from the Altamont Pass, which piles leaves and dust into gutters, so late fall is the time to book.`,
    description:
      "Gutter cleaning in Livermore, from downtown to wine country. Altamont wind, valley trees and storm timing.",
    local: [
      "Livermore has homes from the early 1900s near downtown, ranch homes from the 1950s and 1960s, and larger two-story homes built later on the south side near the wineries.",
      "Wind from the Altamont Pass is part of life in Livermore. It blows leaves from street trees and vineyards onto roofs and leaves a fine layer of dust that turns to mud in the gutters once the rain starts.",
    ],
    issues: [
      "Wind-blown leaves and dust settling in gutters all summer",
      "Mud from that dust clogging downspouts in the first storm",
      "Long gutter runs on ranch homes that sag over time",
    ],
    costNote:
      "Most Livermore homes are one or two stories on wide lots, so jobs are usually simple. Home size and the amount of built-up dust set most of the price.",
    timing:
      "Book in November, after the hot, dry months and before the first big storm. One cleaning a year works for most Livermore homes.",
  },

  "san-ramon": {
    answer: `${name} cleans gutters in San Ramon, from the older streets near Crow Canyon to Twin Creeks, Bollinger Canyon and the Dougherty Valley. Most San Ramon homes are two stories with roof valleys that catch leaves, and the oaks in the canyons drop through late fall, so book before the winter storms.`,
    description:
      "Gutter cleaning in San Ramon, from Twin Creeks to the Dougherty Valley. Canyon oaks and two-story homes.",
    local: [
      "San Ramon grew from a small farming town into a city of planned neighborhoods, most built from the 1970s through the 2000s. The Dougherty Valley on the east side is the newest, with homes and townhomes from the 2000s and later.",
      "The west side of the city sits below Las Trampas Ridge, and neighborhoods along Bollinger Canyon and Crow Canyon are close to oak woodland. Those homes see more leaves than the newer streets in the valley.",
    ],
    issues: [
      "Leaves in the roof valleys of two-story homes",
      "Oak debris on homes along the canyons and the ridge",
      "Seed pods and dust blowing in from the open hills by the Dougherty Valley",
    ],
    costNote:
      "Most San Ramon homes are two stories, so height is the main factor. Homes along the canyons with heavy oak cover can take longer.",
    timing:
      "Aim for the weeks after Thanksgiving, once the canyon oaks are bare. Homes near the canyons and the ridge often need a second cleaning in spring.",
  },

  danville: {
    answer: `${name} cleans gutters in Danville, from the downtown and Old Town streets to the neighborhoods below Mount Diablo and Las Trampas. Danville's large valley oaks drop leaves and acorns well into winter, so most Danville homes do best with a cleaning in December and a second check in spring.`,
    description:
      "Gutter cleaning in Danville, from Old Town to the foothills of Mount Diablo. Valley oaks, large lots and timing.",
    local: [
      "Danville is known for its oak-lined streets and large lots. Homes range from older ranch houses near downtown to large two-story homes on the slopes toward Mount Diablo and in the hills to the west.",
      "Danville protects many of its large oaks, and they grow wide over many roofs. They drop leaves, acorns and twigs over several months, so gutters on Danville homes fill steadily rather than all at once.",
    ],
    issues: [
      "Acorns and oak twigs wedged in downspouts",
      "Leaves that keep falling after the first cleaning",
      "Large homes with many roof lines and long gutter runs",
    ],
    costNote:
      "In Danville, the size of the home and the oaks above it decide the price. A large home under several old oaks takes longer than a ranch house with open sky.",
    timing:
      "Book in December, once the oaks have dropped most of their leaves. Plan on a second visit in March or April for homes under heavy oak cover.",
  },

  milpitas: {
    answer: `${name} cleans gutters in Milpitas, from the older neighborhoods near Calaveras Boulevard to the hillside homes on the east side and the newer townhomes near the transit center. Milpitas is close to our base in Newark, and its street trees shed in late fall, so book in November or December.`,
    description:
      "Gutter cleaning in Milpitas, from the east hills to the transit area. Street trees, townhomes and timing.",
    local: [
      "Most Milpitas homes are one- and two-story houses built from the 1960s through the 1990s. Since the BART station opened in 2020, many newer townhomes and condos have gone up near the Great Mall and the transit center.",
      "The east side of the city rises toward the hills by Ed R. Levin County Park, where homes get more wind and runoff. The rest of Milpitas is flat, with street trees that drop leaves onto roofs every fall.",
    ],
    issues: [
      "Street-tree leaves filling gutters on ranch homes",
      "Hill runoff pushing debris into downspouts on the east side",
      "Short gutter runs on townhomes that clog quickly",
    ],
    costNote:
      "Most Milpitas jobs are straightforward. Home size and stories set the price, and hillside homes with steep driveways can take a little longer.",
    timing:
      "Late fall suits most Milpitas homes. Homes near the hills under oaks may want another cleaning in spring.",
  },

  "santa-clara": {
    answer: `${name} cleans gutters in Santa Clara, from the Old Quad near Santa Clara University to the ranch-home neighborhoods across the city. Most Santa Clara homes are single-story houses from the 1950s and 1960s under mature street trees, so a late fall cleaning before the winter storms suits most of them.`,
    description:
      "Gutter cleaning in Santa Clara, from the Old Quad to the ranch-home neighborhoods. Trees, roofs and timing.",
    local: [
      "Santa Clara grew up around Mission Santa Clara, and the Old Quad neighborhood nearby has some of the oldest homes in the South Bay. Most of the city filled in after World War II with single-story ranch homes on flat lots.",
      "Mature street trees shade many of those neighborhoods, and some homes have low-slope roof sections where leaves sit instead of washing into the gutters.",
    ],
    issues: [
      "Leaves from mature street trees on single-story homes",
      "Debris resting on low-slope roof sections",
      "Older gutters on early homes in the Old Quad",
    ],
    costNote:
      "Most Santa Clara homes are single-story on flat lots, which keeps cleaning simple. Home size and the number of downspouts set most of the price.",
    timing:
      "Book in November or December. One cleaning a year is enough for most Santa Clara homes unless a big tree hangs over the roof.",
  },

  "mountain-view": {
    answer: `${name} cleans gutters in Mountain View, from Old Mountain View and the streets near Castro Street to Monta Loma, Cuesta Park and Waverly Park. Mountain View's mix of older homes, Eichlers and newer townhomes sits under mature trees, so a cleaning in late fall keeps the winter rain flowing.`,
    description:
      "Gutter cleaning in Mountain View, from Old Mountain View to Monta Loma. Eichlers, mature trees and timing.",
    local: [
      "Old Mountain View, near downtown and Castro Street, has homes from the early 1900s through the 1940s. Neighborhoods such as Monta Loma include Eichler homes with low-slope roofs, and newer townhomes have been built across the city.",
      "Mature trees shade many streets, especially in Old Mountain View and around Cuesta Park. Low-slope roofs hold onto leaves longer than steep ones, so debris builds up in places a quick look from the ground misses.",
    ],
    issues: [
      "Leaves resting on low-slope Eichler roofs and edges",
      "Older gutters on early homes in Old Mountain View",
      "Townhome gutters that clog at shared downspouts",
    ],
    costNote:
      "In Mountain View, roof shape matters as much as size. Low-slope roofs and older homes can take more care than a simple newer home.",
    timing:
      "Early December is a good time for most Mountain View homes. Homes under large trees in Old Mountain View may need a second cleaning in spring.",
  },

  cupertino: {
    answer: `${name} cleans gutters in Cupertino, from Monta Vista and the foothill homes near Rancho San Antonio to the neighborhoods east of De Anza Boulevard. Many Cupertino homes have been rebuilt as larger two-story houses, and the foothill oaks drop leaves through fall, so book before the winter rain.`,
    description:
      "Gutter cleaning in Cupertino, from Monta Vista to the foothills. Rebuilt two-story homes, oaks and timing.",
    local: [
      "Cupertino was mostly orchards until the 1950s and 1960s, when ranch homes filled the valley floor. Many of those homes have since been replaced or expanded into larger two-story houses with more roof lines.",
      "The west side of the city rises into the foothills toward Rancho San Antonio and the Santa Cruz Mountains. Homes there sit closer to oaks and get more rain than the neighborhoods on the flat east side.",
    ],
    issues: [
      "Leaves in the roof valleys of rebuilt two-story homes",
      "Oak leaves and twigs on foothill homes",
      "Gutter corners overflowing where several roof lines meet",
    ],
    costNote:
      "In Cupertino, home size and height drive the price. A large rebuilt two-story home has more gutter to clean than an original ranch house.",
    timing:
      "Late November or December works for most Cupertino homes. Foothill homes under oaks often need a spring cleaning too.",
  },

  "los-altos": {
    answer: `${name} cleans gutters in Los Altos, from the streets around downtown and Main Street to the larger lots toward the foothills. Los Altos is known for its heavy tree canopy, with oaks, redwoods and big street trees over many roofs, so most homes do best with a cleaning in December and another in spring.`,
    description:
      "Gutter cleaning in Los Altos, from downtown to the foothill lots. Heavy tree canopy, redwoods and timing.",
    local: [
      "Los Altos has a small downtown around Main Street and State Street, surrounded by neighborhoods of single-story and two-story homes on large lots. Many lots keep their old orchard trees, oaks and tall redwoods.",
      "That canopy is a big part of what people love about Los Altos, and it is also why gutters here fill fast. Redwood needles and oak leaves fall through much of the year, not just in autumn.",
    ],
    issues: [
      "Redwood needles packing gutters and downspouts tightly",
      "Oak leaves falling for months after the first cleaning",
      "Moss growing in gutters that stay shaded and damp",
    ],
    costNote:
      "In Los Altos, the trees over the roof matter most. A home under redwoods and oaks has much more to clear than one with open sky.",
    timing:
      "Book in December, then again in March or April. Homes under redwoods may need cleaning more often than twice a year.",
  },

  saratoga: {
    answer: `${name} cleans gutters in Saratoga, from Saratoga Village and the streets near Hakone Gardens to the foothill homes toward Villa Montalvo. Saratoga's large lots sit under oaks, redwoods and pines at the edge of the Santa Cruz Mountains, so plan on a cleaning before winter and another before fire season.`,
    description:
      "Gutter cleaning in Saratoga, from the Village to the foothills. Oaks, redwoods and fire season timing.",
    local: [
      "Saratoga is a small city of large lots at the base of the Santa Cruz Mountains, with Saratoga Village at its center. Many homes are large one- and two-story houses on wooded parcels, and some foothill homes sit on steep slopes.",
      "Oaks, redwoods and pines cover much of the town. Dry needles and leaves in gutters can catch embers during a wildfire, so keeping them clear matters before summer as well as before the rain.",
    ],
    issues: [
      "Pine and redwood needles packing gutters on wooded lots",
      "Needles drying out in gutters through the summer, a risk when fire season comes",
      "Steep foothill lots where ladder access needs care",
    ],
    costNote:
      "In Saratoga, lot slope, home size and tree cover all add to the time a job takes. A large wooded property takes longer than a home on a flat street.",
    timing:
      "Book in December, and again in late spring before fire season. Homes in the foothills often need both cleanings.",
  },

  "los-gatos": {
    answer: `${name} cleans gutters in Los Gatos, from the historic homes near downtown and Main Street to the neighborhoods by Vasona Lake and the hillside homes along Highway 17. Los Gatos gets more rain than most of the valley, and its redwoods and oaks shed often, so clean before winter and again in spring.`,
    description:
      "Gutter cleaning in Los Gatos, from downtown to the hills along Highway 17. Redwoods, extra rain and timing.",
    local: [
      "Los Gatos is a town at the base of the Santa Cruz Mountains. Near downtown and along its older streets are Victorian and early 1900s homes, while the neighborhoods near Vasona Lake and the hillsides are filled with newer houses.",
      "The hills above the town catch more rain than the valley floor, and redwoods, oaks and pines grow close to many roofs. Hillside homes along Highway 17 and in the mountains above get the most debris.",
    ],
    issues: [
      "Redwood and pine needles in gutters on hillside homes",
      "Older gutters on historic homes near downtown",
      "Heavy runoff from the hills during big storms",
    ],
    costNote:
      "In Los Gatos, slope and tree cover matter most. A historic home on a flat street is quicker to clean than a hillside home under redwoods.",
    timing:
      "Book in late November or December, then again in spring. Hillside homes may also want a check before fire season.",
  },
};

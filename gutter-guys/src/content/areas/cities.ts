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
      "Most Fremont homes are one or two stories with long, simple gutter runs, so the price mostly depends on total gutter length and roof height.",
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
      "Newark homes are mostly one and two stories on flat lots, so jobs are usually straightforward. Total gutter length and the number of downspouts drive most of the price.",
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
      "Richmond homes range from small single-story houses to hillside homes with steep access, and the price depends mostly on roof height, gutter length and how hard the gutters are to reach.",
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
      "Novato homes are mostly one or two stories with easy access, so the price depends mainly on gutter length, roof height and how much oak debris has built up.",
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
      "Most Sunnyvale homes are single-story with easy access, so the price mostly depends on total gutter length and how many downspouts need attention.",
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
      "In Vallejo, older homes with detailed rooflines and steep hillside lots take more time. Most other homes are straightforward, and the price depends on height and gutter length.",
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
      "In Santa Rosa, the price depends mostly on roof height, gutter length and how much oak debris has built up. Homes near the hills usually have more to clear.",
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
      "In Stockton, homes under big old trees usually have more debris to clear. Roof height and total gutter length make up most of the rest of the price.",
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
      "Most Tracy homes are two stories, so height is a big factor in the price, along with total gutter length.",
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
      "Most Davis homes are one or two stories with easy access, so the price comes mostly from gutter length and how much debris the trees have dropped.",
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
      "In Woodland, tall historic homes take more time than single-story homes in newer neighborhoods. Height and gutter length drive most of the price.",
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
      "Most Hollister homes are one or two stories with easy access, so the price mostly depends on gutter length and how long it has been since the last cleaning.",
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
};

/**
 * Guides: plain, factual answers to the questions Bay Area homeowners ask
 * about gutters. No claims about Gutter Guys beyond what config/business.ts
 * says. Prices only appear where config allows (see the cost guide's page).
 */
import { ol, p, table, ul, type ContentSection } from "./types";

export type Guide = {
  slug: string;
  /** Page H1, phrased as the question people ask. */
  title: string;
  /** Title tag (the brand suffix is added automatically). */
  metaTitle: string;
  /** Meta description, under 155 characters. */
  description: string;
  /** 40-60 word direct answer that opens the page. */
  answer: string;
  datePublished: string;
  dateModified: string;
  sections: ContentSection[];
  /** Interactive extra shown after the sections. */
  tool?: "checklist" | "estimator";
  /** Show the config price table (only renders when prices are published, or outside production). */
  priceTable?: boolean;
  /** Service slugs to link to (disabled services are skipped). */
  services: string[];
  /** Other guide slugs to link to. */
  related: string[];
};

const PUBLISHED = "2026-12-03";

export const guides: Guide[] = [
  {
    slug: "how-often-to-clean-gutters-bay-area",
    title: "How often should you clean gutters in the Bay Area?",
    metaTitle: "How Often to Clean Gutters in the Bay Area",
    description:
      "How often Bay Area homes need gutter cleaning, the best month to do it, and how oaks, pines, redwoods and eucalyptus change the schedule.",
    answer:
      "Most Bay Area homes need their gutters cleaned at least once a year, ideally in late fall after the leaves drop and before the heaviest winter storms. Homes under pines, oaks, redwoods or eucalyptus often need a second cleaning in late winter or spring, and homes near wildland benefit from a cleaning before summer.",
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    sections: [
      {
        heading: "Why is late fall the best time to clean gutters?",
        blocks: [
          p(
            "The Bay Area gets most of its rain between November and March, and the largest storms usually arrive from December through February. Most deciduous trees have dropped their leaves by late November or December.",
          ),
          p(
            "Cleaning after the leaf drop and before the big storms means your gutters are clear when they have the most water to carry. Clean too early, in September or October, and the gutters can fill up again before the first major storm.",
          ),
        ],
      },
      {
        heading: "How do the trees near your home change the schedule?",
        blocks: [
          table(
            "Suggested cleaning schedule by tree type",
            ["Trees near the roof", "What they drop", "Suggested schedule"],
            [
              ["Few or none", "Wind-blown leaves and roof grit", "Once a year, in late fall"],
              ["Sycamore, sweetgum, pistache, London plane", "Big leaves and seed pods, mostly October to December", "Once a year, after the leaves drop"],
              ["Oaks", "Leaves and acorns in fall; coast live oaks also shed old leaves in spring", "Late fall and spring"],
              ["Pines, redwoods, cypress", "Needles and cones for much of the year", "Twice a year, sometimes more"],
              ["Eucalyptus", "Leaves, bark strips and seed capsules all year", "Twice a year, sometimes more"],
            ],
          ),
        ],
      },
      {
        heading: "Does where you live in the Bay Area matter?",
        blocks: [
          p(
            "Yes. Wetter places such as Marin, the Santa Cruz Mountains, the Peninsula hills and the Oakland hills send more water through gutters each winter, and the dense tree cover there fills them faster.",
          ),
          p(
            "Drier inland valleys get less rain, but that cuts both ways: gutters can sit full of dry leaves for months without anyone noticing, then overflow in the first big storm of the season.",
          ),
        ],
      },
      {
        heading: "Should you clean gutters before fire season?",
        blocks: [
          p(
            "If you live near open space or wildland, yes. Dry leaves and needles in gutters can catch embers carried ahead of a wildfire. Fire officials recommend keeping roofs and gutters clear of this debris, so a late-spring cleaning is worth adding to the usual fall cleaning.",
          ),
        ],
      },
      {
        heading: "How can you tell it is time to clean your gutters?",
        blocks: [
          ul(
            "Water spills over the gutter edge during rain",
            "You can see leaves or plants sticking up out of the gutter",
            "It has been more than a year since the last cleaning",
            "The trees near your home have just finished dropping their leaves",
          ),
        ],
      },
    ],
    tool: "checklist",
    services: ["gutter-cleaning", "roof-edge-debris-removal"],
    related: ["signs-your-gutters-are-clogged", "what-winter-storms-do-to-clogged-gutters"],
  },

  {
    slug: "signs-your-gutters-are-clogged",
    title: "What are the signs your gutters are clogged?",
    metaTitle: "Signs Your Gutters Are Clogged",
    description:
      "Eight signs of clogged gutters, how to check them safely from the ground, and what happens if you leave them through a Bay Area winter.",
    answer:
      "The clearest signs of clogged gutters are water spilling over the edge during rain, plants or moss growing in the gutter, sagging sections, and downspouts that stay dry in a storm. Stains on the siding, peeling paint and puddles along the foundation also point to gutters that are not draining.",
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    sections: [
      {
        heading: "What are the most common signs of clogged gutters?",
        blocks: [
          ol(
            "Water spills over the edge during rain. This is the most direct sign: the water has nowhere to go but over the side.",
            "Plants, grass or moss grow in the gutter. Seeds sprout in wet debris, which means it has been sitting there for a while.",
            "The gutter sags or pulls away from the roofline. Wet debris is heavy, and its weight bends hangers and pulls fasteners loose.",
            "A downspout stays dry or barely trickles in a storm. The water is stuck somewhere above it.",
            "Stains, streaks or peeling paint appear on the siding or fascia below the gutter.",
            "Puddles, washed-out mulch or a small trench form in the soil along the foundation.",
            "Birds, insects or rodents nest in the gutter.",
            "Water stains show up on ceilings or walls near the edge of the house, which can mean water is backing up under the roof edge.",
          ),
        ],
      },
      {
        heading: "How can you check your gutters safely from the ground?",
        blocks: [
          ul(
            "Watch the gutters during a steady rain, from a window or under an umbrella",
            "Look along the gutter line from the street or the far side of the yard for sagging or plants",
            "Check the bottom of each downspout during rain to make sure water is coming out",
            "Walk along the foundation after a storm and look for puddles or washed-out soil",
            "From a second-story window, look down into the gutter if you can see it",
          ),
          p(
            "Avoid climbing a ladder in rain or wind, and never lean a ladder against the gutter itself. It can bend the gutter and the ladder can slide.",
          ),
        ],
      },
      {
        heading: "What happens if you ignore clogged gutters?",
        blocks: [
          p(
            "Over a wet winter, overflowing gutters can rot fascia boards, stain and damage siding, wash soil away from the foundation and let water into crawl spaces or basements. Gutters heavy with water and wet leaves can also pull away from the house.",
          ),
        ],
      },
      {
        heading: "What should you do if you see these signs?",
        blocks: [
          p(
            "Get the gutters cleaned before the next big storm. If you also see sagging, leaks at the seams or loose downspouts, have those checked at the same time, since a clean gutter that is tilted the wrong way still will not drain.",
          ),
        ],
      },
    ],
    services: ["gutter-cleaning", "downspout-flushing", "gutter-repair"],
    related: ["how-often-to-clean-gutters-bay-area", "what-is-downspout-flushing"],
  },

  {
    slug: "what-winter-storms-do-to-clogged-gutters",
    title: "What do winter storms do to clogged gutters?",
    metaTitle: "What Winter Storms Do to Clogged Gutters",
    description:
      "How much water a Bay Area storm sends off your roof, what overflow from clogged gutters damages, and how to get gutters storm-ready.",
    answer:
      "When a winter storm hits a clogged gutter, the water spills over the edge instead of reaching the downspout. In the Bay Area, where a single atmospheric river can drop several inches of rain in a day or two, that overflow can soak fascia boards, stain siding and pool around the foundation.",
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    sections: [
      {
        heading: "How much water comes off a roof in a storm?",
        blocks: [
          p(
            "Every inch of rain that falls on 1,000 square feet of roof produces about 623 gallons of water. A home with a 2,000-square-foot roof sheds roughly 1,250 gallons in a one-inch storm, and a strong atmospheric river can drop several inches. All of that has to get through your gutters and downspouts.",
          ),
          table(
            "Approximate gallons of runoff by roof size and rainfall",
            ["Rainfall", "1,500 sq ft roof", "2,000 sq ft roof", "2,500 sq ft roof"],
            [
              ["1 inch", "about 930 gallons", "about 1,250 gallons", "about 1,560 gallons"],
              ["2 inches", "about 1,870 gallons", "about 2,490 gallons", "about 3,120 gallons"],
              ["3 inches", "about 2,800 gallons", "about 3,740 gallons", "about 4,670 gallons"],
            ],
          ),
        ],
      },
      {
        heading: "What is an atmospheric river?",
        blocks: [
          p(
            "An atmospheric river is a long, narrow band of moisture that flows from the Pacific toward the West Coast. When one stalls over Northern California, it can bring heavy rain for a day or more. Many of the Bay Area's biggest winter storms are atmospheric rivers, and they often arrive in a series, one after another.",
          ),
        ],
      },
      {
        heading: "What damage can overflowing gutters cause?",
        blocks: [
          ul(
            "Fascia boards and roof edges that stay wet and start to rot",
            "Stained, peeling or damaged siding and trim",
            "Soil washed away from the foundation, and water in crawl spaces or basements",
            "Cracked or heaving walkways and patios where water pools beside them",
            "Gutters that sag or tear loose under the weight of water and wet debris",
            "Erosion on hillside lots, where overflow runs straight downhill",
          ),
        ],
      },
      {
        heading: "How do you get gutters ready before storm season?",
        blocks: [
          ol(
            "Clean the gutters after the leaves drop, in late fall",
            "Check that every downspout drains, and flush any that are clogged",
            "Make sure downspouts empty several feet away from the foundation, or into a working drain line",
            "Tighten loose hangers and seal leaky seams",
            "Clear leaves from roof valleys and from behind the chimney",
          ),
        ],
      },
      {
        heading: "What should you check after a big storm?",
        blocks: [
          ul(
            "Look for water stains, sagging, or gutters pulling away from the house",
            "Check the ground at the bottom of each downspout for washed-out soil",
            "Look for puddles along the foundation",
            "Check the crawl space or basement for water",
            "Clear any new debris before the next storm arrives",
          ),
        ],
      },
    ],
    tool: "checklist",
    services: ["gutter-cleaning", "downspout-flushing"],
    related: ["signs-your-gutters-are-clogged", "how-often-to-clean-gutters-bay-area"],
  },

  {
    slug: "are-gutter-guards-worth-it",
    title: "Are gutter guards worth it?",
    metaTitle: "Are Gutter Guards Worth It? A Bay Area Guide",
    description:
      "When gutter guards are worth it for a Bay Area home, the main types compared, the upkeep they still need, and the best choice near wildland.",
    answer:
      "Gutter guards are worth it for many homes with trees over the roof, because they keep most leaves out and cut down how often gutters need cleaning. They are not maintenance-free, though. Fine needles and grit still get through or pile on top, and homes with few trees often do better with a yearly cleaning.",
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    sections: [
      {
        heading: "What types of gutter guards are there?",
        blocks: [
          table(
            "Gutter guard types compared",
            ["Type", "How it works", "Best for", "Drawbacks"],
            [
              ["Screens", "A metal or plastic grid over the gutter", "Big leaves", "Needles and seed pods slip through or wedge in the holes"],
              ["Micro-mesh", "A fine stainless or aluminum mesh on a frame", "Pine and redwood needles, fine debris", "Pollen and grit coat the mesh; costs more"],
              ["Reverse-curve", "A solid cover that curves water into the gutter and sheds leaves off the edge", "Heavy leaf fall", "Heavy rain can overshoot it; visible from the street"],
              ["Foam or brush inserts", "Inserts that sit inside the gutter", "Quick, low-cost fixes", "Trap fine debris and break down over a few years"],
            ],
          ),
        ],
      },
      {
        heading: "When are gutter guards worth it?",
        blocks: [
          ul(
            "Large trees hang over the roof and you already clean more than once a year",
            "The gutters are high or hard to reach, so each cleaning is a bigger job",
            "Big leaves from oaks, sycamores or maples are the main problem",
          ),
        ],
      },
      {
        heading: "When are gutter guards not worth it?",
        blocks: [
          ul(
            "There are few trees near the house and one cleaning a year keeps up",
            "Fine pine or redwood needles are the main debris, and the guard you are considering is a basic screen",
            "The gutters themselves are sagging, leaking or rusted, and need repair or replacement first",
          ),
        ],
      },
      {
        heading: "Do gutter guards need maintenance?",
        blocks: [
          p(
            "Yes. Guards keep most leaves out, but fine debris, pollen and roof grit can build up on top of a mesh guard or slip into the gutter underneath. Plan on checking and brushing guards at least once a year, and cleaning underneath them when water stops flowing freely.",
          ),
        ],
      },
      {
        heading: "Which gutter guards suit wildfire areas?",
        blocks: [
          p(
            "Choose guards made from noncombustible material such as metal. Plastic and foam can melt or burn. A guard that lets dry needles pile up on top can still hold fuel, so keep guards clear through the dry season. Homes in designated fire hazard zones may also have local building rules that apply.",
          ),
        ],
      },
    ],
    services: ["gutter-guard-installation", "gutter-cleaning"],
    related: ["how-often-to-clean-gutters-bay-area", "gutter-cleaning-cost-bay-area"],
  },

  {
    slug: "what-is-downspout-flushing",
    title: "What is downspout flushing?",
    metaTitle: "What Is Downspout Flushing?",
    description:
      "What downspout flushing is, why downspouts clog at the elbows, how to tell if yours is blocked, and what to do about underground drain lines.",
    answer:
      "Downspout flushing means pushing water through a downspout to find and clear the clogs inside it, usually at the elbows where the pipe bends. It matters because a blocked downspout makes even a clean gutter overflow. Flushing also shows whether water reaches the ground or an underground drain line freely.",
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    sections: [
      {
        heading: "Why do downspouts clog?",
        blocks: [
          p(
            "Most downspouts have bends, called elbows, at the top where the pipe jogs back toward the wall, and often at the bottom where it turns out into the yard. Leaves, sweetgum balls, acorns and pine cones wash down from the gutter and catch at those bends. Each storm packs more debris on top until water backs up into the gutter.",
          ),
        ],
      },
      {
        heading: "How do you know a downspout is clogged?",
        blocks: [
          ul(
            "The gutter overflows near the downspout even though the gutter is clean",
            "Little or no water comes out the bottom during rain",
            "Water sprays from a seam or elbow partway down",
            "You hear dripping inside the downspout long after the rain has stopped",
            "The downspout sounds solid, not hollow, when you tap it",
          ),
        ],
      },
      {
        heading: "How does downspout flushing work?",
        blocks: [
          ol(
            "Clear the gutter around the outlet at the top of the downspout",
            "Run water into the downspout from the top with a hose",
            "Watch for water backing up or leaking at seams and elbows",
            "Clear the clog from the top, from the bottom, or by taking off the elbow",
            "Run water again to confirm it flows freely out the bottom",
          ),
        ],
      },
      {
        heading: "What about downspouts that drain underground?",
        blocks: [
          p(
            "Many homes have downspouts that connect to underground pipes leading to the street, a dry well or a yard drain. Those pipes can clog with silt, roots and debris from the roof. If water backs up at the point where the downspout enters the ground, the clog is likely in the underground line.",
          ),
          p(
            "Flushing from above can show that the underground line is slow, but clearing it may take a plumber with a drain camera or hydro-jetter.",
          ),
        ],
      },
      {
        heading: "Can you flush downspouts yourself?",
        blocks: [
          p(
            "A single-story downspout can often be flushed with a garden hose. Work from the ground where you can, and keep a few safety basics in mind:",
          ),
          ul(
            "Set a ladder on firm, level ground, and never lean it against the gutter",
            "Stay off ladders in rain or wind",
            "Get help for second-story downspouts, steep roofs and hillside lots",
          ),
        ],
      },
    ],
    services: ["downspout-flushing", "gutter-cleaning"],
    related: ["signs-your-gutters-are-clogged", "what-winter-storms-do-to-clogged-gutters"],
  },

  {
    slug: "gutter-cleaning-cost-bay-area",
    title: "How much does gutter cleaning cost in the Bay Area?",
    metaTitle: "Gutter Cleaning Cost in the Bay Area",
    description:
      "What drives the cost of gutter cleaning in the Bay Area: home size, stories, debris, access and extras. Plus how to get an accurate price.",
    answer:
      "The cost of gutter cleaning in the Bay Area depends mostly on how big and how tall your home is and how much debris has built up. Steep roofs, hard access and extras such as downspout flushing add to the price. The quickest way to a real number is a short quote request.",
    datePublished: PUBLISHED,
    dateModified: PUBLISHED,
    sections: [
      {
        heading: "What affects the cost of gutter cleaning?",
        blocks: [
          table(
            "What affects the price of a gutter cleaning",
            ["Factor", "Why it matters"],
            [
              ["Number of stories", "Taller homes need longer ladders, more setup and more care."],
              ["Home size", "A bigger home has more gutter to clear. Many companies, including ours, price by square foot."],
              ["Amount of debris", "Gutters under big trees, or ones not cleaned in years, take longer."],
              ["Roof pitch and access", "Steep roofs, hillside lots, tight side yards and fragile tile roofs slow the work."],
              ["Downspouts", "Clogged downspouts and underground lines take extra time to flush."],
              ["Gutter guards", "Guards have to be brushed off, or lifted and refitted, to clean underneath."],
            ],
          ),
        ],
      },
      {
        heading: "Why do gutter cleaning prices vary so much in the Bay Area?",
        blocks: [
          p(
            "Homes here range from single-story ranch homes on flat lots to three-story hillside homes under redwoods. Two homes with the same square footage can take very different amounts of time to clean, depending on height, access and the trees overhead.",
          ),
        ],
      },
      {
        heading: "How can you get an accurate price?",
        blocks: [
          ol(
            "Count the stories on the tallest side of your home",
            "Note any big trees that hang over the roof",
            "Take a few photos of the gutters from the ground",
            "Try the estimator for a range, then request a quote for an exact price",
          ),
        ],
      },
      {
        heading: "Is it cheaper to clean gutters yourself?",
        blocks: [
          p(
            "Cleaning your own single-story gutters can save money if you are comfortable on a ladder and have the right gear. Ladder falls are a common cause of serious injuries at home, so for two-story homes, steep roofs or hillside lots, hiring help is usually the safer choice.",
          ),
        ],
      },
    ],
    tool: "estimator",
    priceTable: true,
    services: ["gutter-cleaning", "downspout-flushing"],
    related: ["how-often-to-clean-gutters-bay-area", "are-gutter-guards-worth-it"],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}

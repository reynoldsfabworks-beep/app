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
  tool?: "checklist";
  /** Show the config price table (only renders when prices are published, or outside production). */
  priceTable?: boolean;
  /** Offer ids from config/offers.ts whose prices show after the sections. */
  priceOffers?: string[];
  /** Service slugs to link to (disabled services are skipped). */
  services: string[];
  /** Other guide slugs to link to. */
  related: string[];
};

const PUBLISHED = "2026-12-03";
/** The dryer vent, soft washing and solar guides. */
const GUIDES_2 = "2026-12-04";
/** The driveway, solar and trash can cost guides. */
const GUIDES_3 = "2026-12-04";
/** The window cleaning guides. */
const GUIDES_4 = "2026-12-04";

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
      "The cost of gutter cleaning in the Bay Area depends mostly on how big and how tall your home is and how much debris has built up. Steep roofs, hard access and extras such as downspout flushing add to the price. The quickest way to a real number is to enter your home's size online.",
    datePublished: PUBLISHED,
    dateModified: "2026-12-04",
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
            "Enter those details online for an exact price, or send the photos for a free quote",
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
    priceTable: true,
    services: ["gutter-cleaning", "downspout-flushing"],
    related: ["how-often-to-clean-gutters-bay-area", "are-gutter-guards-worth-it"],
  },
  {
    slug: "how-often-to-clean-dryer-vents",
    title: "How often should you clean your dryer vent?",
    metaTitle: "How Often to Clean a Dryer Vent",
    description:
      "How often to clean a dryer vent, the signs of a clogged vent, why built-up lint is a fire risk, and what a vent cleaning includes.",
    answer:
      "Most homes should have the dryer vent cleaned about once a year, and more often with a big household, a long vent run or a vent that exits on the roof. Lint that gets past the lint screen builds up in the duct, slowing drying and raising the risk of fire.",
    datePublished: GUIDES_2,
    dateModified: GUIDES_2,
    sections: [
      {
        heading: "What are the signs of a clogged dryer vent?",
        blocks: [
          ul(
            "Towels and jeans need a second cycle to dry",
            "The top of the dryer feels very hot to the touch",
            "Clothes smell musty or hot when they come out",
            "The outside vent flap barely moves while the dryer runs",
            "A burning smell while the dryer runs: stop using it until the vent is checked",
          ),
        ],
      },
      {
        heading: "Why is a clogged dryer vent a fire risk?",
        blocks: [
          p(
            "Lint burns easily. When the vent is blocked, hot, damp air cannot get out, so the dryer runs hotter and longer while lint gathers near the heat. The U.S. Fire Administration names failure to clean as the leading factor in home clothes dryer fires.",
          ),
          p(
            "A clogged vent also wastes energy and wears out the dryer sooner, because every load takes longer than it should.",
          ),
        ],
      },
      {
        heading: "How often should a dryer vent be cleaned?",
        blocks: [
          table(
            "Suggested dryer vent cleaning schedule",
            ["Your home", "How often"],
            [
              ["Short vent straight through an outside wall", "Once a year"],
              ["Large household, or laundry most days", "Every 6 to 12 months"],
              ["Long vent run with several bends", "Every 6 to 12 months"],
              ["Vent that exits on the roof", "Once a year, with the roof cap checked"],
              ["Pets that shed a lot", "Once a year, and clear the lint screen every load"],
            ],
          ),
        ],
      },
      {
        heading: "What happens during a dryer vent cleaning?",
        blocks: [
          ol(
            "The dryer is pulled out and the hose behind it is disconnected",
            "Rotary brushes and a strong vacuum clear the duct from end to end",
            "The outside hood or roof cap is cleared so its flap swings freely",
            "The hose is checked for kinks or crushed spots and reconnected",
            "The dryer is run to confirm strong airflow at the outside vent",
          ),
        ],
      },
      {
        heading: "What can you do between cleanings?",
        blocks: [
          ul(
            "Empty the lint screen every time you run the dryer",
            "Wash the lint screen with soap and water now and then if dryer sheets leave a film on it",
            "Replace a plastic or foil accordion hose with a metal duct",
            "Keep boxes and laundry piles away from the back of the dryer",
            "Avoid running the dryer when nobody is home or while you sleep",
          ),
        ],
      },
    ],
    services: ["dryer-vent-cleaning"],
    related: ["soft-washing-vs-pressure-washing", "how-often-to-clean-solar-panels-bay-area"],
  },

  {
    slug: "soft-washing-vs-pressure-washing",
    title: "What is the difference between soft washing and pressure washing?",
    metaTitle: "Soft Washing vs Pressure Washing",
    description:
      "Soft washing vs pressure washing: how each one works, which surfaces need which, and why siding, stucco and fences get a gentle wash.",
    answer:
      "Pressure washing cleans with a strong jet of water, which suits hard surfaces such as concrete driveways and walkways. Soft washing uses low pressure and a cleaning solution that loosens dirt, mildew and algae, then rinses it away gently. Siding, stucco, painted wood and fences usually get a soft wash so they are not damaged.",
    datePublished: GUIDES_2,
    dateModified: GUIDES_2,
    sections: [
      {
        heading: "How does pressure washing work?",
        blocks: [
          p(
            "A pressure washer forces water through a narrow nozzle at high pressure. The force knocks dirt, grime and many stains off hard surfaces. Concrete driveways, walkways, patios and steps can take that force without harm.",
          ),
        ],
      },
      {
        heading: "How does soft washing work?",
        blocks: [
          p(
            "Soft washing puts a cleaning solution on the surface at low pressure, gives it a few minutes to break down dirt and growth, and then rinses it off with a gentle stream. The solution does the work, so the surface never takes a hard blast of water.",
          ),
        ],
      },
      {
        heading: "Which surfaces need which method?",
        blocks: [
          table(
            "Which cleaning method suits each surface",
            ["Surface", "Usual method"],
            [
              ["Vinyl, wood and fiber cement siding", "Soft wash"],
              ["Stucco", "Soft wash"],
              ["Painted trim, eaves and fences", "Soft wash"],
              ["Concrete driveways, walkways and patios", "Pressure wash"],
              ["Brick and stone", "Low pressure, depending on the mortar's condition"],
              ["Solar panels", "Neither: a soft brush and plain water"],
            ],
          ),
        ],
      },
      {
        heading: "How can high pressure damage a house?",
        blocks: [
          ul(
            "It can drive water behind siding and into the walls",
            "It can tear the surface of wood, leaving it fuzzy and rough",
            "It can chip paint and break down old caulk around windows",
            "It can gouge stucco and wear away its texture",
          ),
        ],
      },
      {
        heading: "Is soft washing safe for plants and pets?",
        blocks: [
          p(
            "Plants along the walls are usually soaked with water before washing and rinsed again afterward, which keeps the solution diluted. Keep pets indoors until the job is finished and the walls and ground have been rinsed.",
          ),
        ],
      },
    ],
    services: ["soft-washing", "driveway-and-concrete-cleaning"],
    related: ["driveway-cleaning-cost-bay-area", "how-often-to-clean-solar-panels-bay-area"],
  },

  {
    slug: "how-often-to-clean-solar-panels-bay-area",
    title: "How often should you clean solar panels in the Bay Area?",
    metaTitle: "How Often to Clean Solar Panels in the Bay Area",
    description:
      "How often to clean solar panels in the Bay Area, why the dry season leaves dust and pollen behind, and how to clean panels safely.",
    answer:
      "Most Bay Area solar panels do well with a cleaning once or twice a year, often in late spring and again near the end of the dry season. Winter rain rinses off some dirt, but little rain falls from May through October, so dust, pollen and bird droppings pile up when the sun is strongest.",
    datePublished: GUIDES_2,
    dateModified: GUIDES_2,
    sections: [
      {
        heading: "Why do solar panels get dirty here?",
        blocks: [
          p(
            "Most of the Bay Area's rain falls between November and March. Through the long dry months, dust, pollen, leaves, bird droppings and sometimes ash from wildfire smoke settle on the panels, with no rain to wash them off.",
          ),
          p(
            "Homes near busy roads, farm fields, construction sites or big trees collect grime faster, and panels with a shallow tilt hold onto dirt longer than steep ones.",
          ),
        ],
      },
      {
        heading: "How can you tell your panels need cleaning?",
        blocks: [
          ul(
            "Output in your solar app is down compared with the same sunny month a year ago",
            "A gray film of dust is visible from an upstairs window",
            "Dirt lines up along the bottom edge of each panel",
            "Droppings or leaves have sat on the glass for weeks",
          ),
        ],
      },
      {
        heading: "How are solar panels cleaned without damage?",
        blocks: [
          ul(
            "With a soft brush or sponge, never a scraper or scouring pad",
            "With plain water, ideally filtered so it dries without spots",
            "Without a pressure washer, which can force water past the seals",
            "In the morning or late in the day, so cold water does not hit hot glass",
            "Without stepping on the panels",
          ),
          p(
            "Before cleaning, read your panel maker's care instructions. Some list the methods and cleaners they allow.",
          ),
        ],
      },
      {
        heading: "Should you clean solar panels yourself?",
        blocks: [
          p(
            "Panels on the ground or on a low, flat roof can often be rinsed from the ground with a soft brush on a pole and a hose. Most rooftop panels mean working on a pitched roof, so many homeowners hire help instead of climbing.",
          ),
        ],
      },
      {
        heading: "How much difference does cleaning make?",
        blocks: [
          p(
            "It depends on how dirty the panels are. After a long dry summer, or near a dusty road, the gain can be easy to see in your app. Right after a rainy winter, it may be small. Comparing your output before and after a cleaning is the best way to judge it for your own system.",
          ),
        ],
      },
    ],
    services: ["solar-panel-cleaning"],
    related: ["solar-panel-cleaning-cost-bay-area", "soft-washing-vs-pressure-washing"],
  },

  {
    slug: "driveway-cleaning-cost-bay-area",
    title: "How much does driveway pressure washing cost in the Bay Area?",
    metaTitle: "Driveway Pressure Washing Cost in the Bay Area",
    description:
      "What sets the price of driveway pressure washing in the Bay Area: size, oil and rust stains, walkways, patios and sealing, and how to see an exact price.",
    answer:
      "The cost of pressure washing a driveway in the Bay Area depends mostly on its size, often counted by how many cars wide it is, and on how much oil, rust and grime it holds. Walkways, patios and sealing add to the price. You can see an exact price online by picking the width and any extras.",
    datePublished: GUIDES_3,
    dateModified: GUIDES_3,
    sections: [
      {
        heading: "What affects the cost of driveway cleaning?",
        blocks: [
          table(
            "What affects the price of a driveway cleaning",
            ["Factor", "Why it matters"],
            [
              ["Size", "A three-car driveway has about half again the surface of a two-car one, and a long driveway more still."],
              ["Oil and rust stains", "Stains need a degreaser or a rust remover and time to soak before the wash."],
              ["Walkways, steps and patios", "Each one adds surface to clean and edges to work around."],
              ["Sealing", "Sealer adds product, a second visit or a dry day, and time to cure."],
              ["Runoff", "Dirty water has to be kept out of the street and storm drains, which takes setup."],
              ["Time since the last cleaning", "Thick grime, moss and tire marks take more passes."],
            ],
          ),
        ],
      },
      {
        heading: "Why does the runoff matter in the Bay Area?",
        blocks: [
          p(
            "Storm drains in the Bay Area carry water straight to creeks and the bay without treatment, so cities do not allow wash water with soap, oil or grime to flow into them. A careful job blocks the nearby drains and steers or collects the runoff. It takes longer, but it avoids harm to the creeks and fines for the homeowner.",
          ),
        ],
      },
      {
        heading: "Can pressure washing damage a driveway?",
        blocks: [
          p(
            "Too much pressure, or a nozzle held too close, can etch concrete and leave stripes, and it can wash the sand out from between pavers. A surface cleaner, which spins the spray under a round cover, gives an even finish without lines.",
          ),
        ],
      },
      {
        heading: "Is it cheaper to rent a pressure washer?",
        blocks: [
          p(
            "Renting a machine for a day can cost less for a small, plain driveway if you have the time. It takes practice to avoid stripes, oil stains usually need a degreaser as well, and you are still the one responsible for keeping the runoff out of the storm drain.",
          ),
        ],
      },
      {
        heading: "How do you get an exact price?",
        blocks: [
          ol(
            "Count how many cars wide the driveway is",
            "Decide whether you want the walkway, steps or patio done too",
            "Count any oil or rust stains you want treated",
            "Pick those options online and the price shows right away",
          ),
        ],
      },
    ],
    priceOffers: ["driveway-cleaning"],
    services: ["driveway-and-concrete-cleaning", "soft-washing"],
    related: ["soft-washing-vs-pressure-washing", "trash-can-cleaning-cost-bay-area"],
  },
  {
    slug: "solar-panel-cleaning-cost-bay-area",
    title: "How much does solar panel cleaning cost in the Bay Area?",
    metaTitle: "Solar Panel Cleaning Cost in the Bay Area",
    description:
      "What sets the price of solar panel cleaning in the Bay Area: how many panels, roof height and pitch, and how dirty they are. Plus how to clean them safely.",
    answer:
      "Solar panel cleaning in the Bay Area is usually priced per panel or as a flat rate for a typical home system, with more for panels on a second-story or steep roof. Heavy bird droppings and baked-on pollen take longer. Small systems often cost the minimum, so a few panels can cost about the same as a dozen.",
    datePublished: GUIDES_3,
    dateModified: GUIDES_3,
    sections: [
      {
        heading: "What affects the cost of solar panel cleaning?",
        blocks: [
          table(
            "What affects the price of a solar panel cleaning",
            ["Factor", "Why it matters"],
            [
              ["Number of panels", "Each panel is washed and rinsed by hand, so more panels take more time."],
              ["Roof height", "Panels on a second-story roof need a taller ladder and more setup."],
              ["Roof pitch and type", "Steep roofs and fragile tile slow the work and call for more care."],
              ["How dirty the panels are", "Bird droppings and pollen baked on through a dry summer need soaking before they rinse off."],
            ],
          ),
        ],
      },
      {
        heading: "Does cleaning solar panels make a difference?",
        blocks: [
          p(
            "Dust, pollen and bird droppings block some of the sunlight that reaches the cells. Bay Area summers are long and dry, so grime can build up for months before the first storm rinses any of it away. How much output a cleaning brings back depends on how dirty the panels were, and your solar app shows it.",
          ),
        ],
      },
      {
        heading: "Why only a soft brush and plain water?",
        blocks: [
          p(
            "Panel makers generally warn against pressure washers, harsh soaps and scrub pads, which can scratch the glass coating or force water past the seals. Before anyone cleans your panels, check the cleaning instructions from your panel maker or installer.",
          ),
        ],
      },
      {
        heading: "Can you clean solar panels yourself?",
        blocks: [
          ul(
            "Rinse ground-mounted panels, or ones you can reach from the ground with a soft brush on a pole",
            "Clean in the early morning or evening, never on hot glass in full sun",
            "Leave panels on a second story or a steep roof to someone with the right gear: a wet roof is slippery",
            "Never touch the wiring, the connectors or the inverter",
          ),
        ],
      },
    ],
    priceOffers: ["solar-panel-cleaning"],
    services: ["solar-panel-cleaning"],
    related: ["how-often-to-clean-solar-panels-bay-area", "gutter-cleaning-cost-bay-area"],
  },
  {
    slug: "trash-can-cleaning-cost-bay-area",
    title: "How much does trash can cleaning cost in the Bay Area?",
    metaTitle: "Trash Can Cleaning Cost in the Bay Area",
    description:
      "What trash can cleaning costs in the Bay Area: how many carts, one time or monthly, and adding it to another wash. Plus how to keep carts cleaner.",
    answer:
      "Trash can cleaning in the Bay Area is priced per cart, with lower prices on a monthly plan or when it is added to another job, such as a driveway wash. Most Bay Area homes have three carts: trash, recycling and compost. A one-time cleaning is a good start, and many people then keep them clean on a plan.",
    datePublished: GUIDES_3,
    dateModified: GUIDES_3,
    sections: [
      {
        heading: "What affects the cost of trash can cleaning?",
        blocks: [
          table(
            "What affects the price of a trash can cleaning",
            ["Factor", "Why it matters"],
            [
              ["Number of carts", "Each cart is washed inside and out, deodorized and left to dry."],
              ["One time or a plan", "Carts cleaned every month stay cleaner, so each visit is quicker and costs less."],
              ["Added to another job", "When a driveway or house is being washed, the water and equipment are already set up."],
              ["How dirty the carts are", "Old food, liquids and maggots at the bottom take longer to clear out."],
            ],
          ),
        ],
      },
      {
        heading: "Why clean trash cans at all?",
        blocks: [
          ul(
            "Food scraps and liquids at the bottom of a cart smell, more so in summer",
            "Flies lay their eggs in dirty carts",
            "A clean cart draws fewer ants, rats and raccoons",
            "Compost carts get the messiest, since food scraps go in them",
          ),
        ],
      },
      {
        heading: "Where does the dirty water go?",
        blocks: [
          p(
            "Water from washing trash cans carries food waste and bacteria, so Bay Area cities do not allow it to run into the street or a storm drain. Ask any cleaner how they collect it or where they empty it.",
          ),
        ],
      },
      {
        heading: "How can you keep carts cleaner between washes?",
        blocks: [
          ul(
            "Wrap food scraps in newspaper or a paper bag, if your city allows it in the compost cart",
            "Keep the lids closed and the carts in the shade",
            "Sprinkle a little baking soda in the bottom of an empty cart to cut the smell",
          ),
        ],
      },
    ],
    priceOffers: ["trash-can-cleaning"],
    services: ["driveway-and-concrete-cleaning"],
    related: ["driveway-cleaning-cost-bay-area", "soft-washing-vs-pressure-washing"],
  },

  {
    slug: "window-cleaning-cost-bay-area",
    title: "How much does window cleaning cost in the Bay Area?",
    metaTitle: "Window Cleaning Cost in the Bay Area",
    description:
      "What sets the price of window cleaning in the Bay Area: how many windows, inside or outside, screens, tracks, upper stories and skylights.",
    answer:
      "Window cleaning in the Bay Area is usually priced per window, counting each frame once, with more for inside and outside than for outside only. Screens, tracks, upper-story glass and skylights add to the price, and many companies set a smallest visit. Twice-yearly plans often cost less per visit than a single cleaning.",
    datePublished: GUIDES_4,
    dateModified: GUIDES_4,
    sections: [
      {
        heading: "What affects the cost of window cleaning?",
        blocks: [
          table(
            "What affects the price of a window cleaning",
            ["Factor", "Why it matters"],
            [
              ["Number of windows", "Each window is washed, squeegeed and detailed by hand, so more windows take more time."],
              ["Inside and out, or outside only", "Cleaning both sides takes about twice as long, plus time to protect floors and move things away from the glass."],
              ["Screens", "Each screen is taken out, brushed, washed and put back."],
              ["Tracks and sills", "Dirt, dead bugs and old leaves in sliding tracks need vacuuming and wiping."],
              ["Upper stories", "Outside glass on a second story takes a taller ladder or a pole, and more setup."],
              ["Skylights and hard-to-reach glass", "Skylights may mean roof access, and glass over stairs or slopes needs extra care."],
              ["Hard water spots", "White mineral spots from sprinklers can need special products and time, and very old ones may not come off completely."],
            ],
          ),
        ],
      },
      {
        heading: "What counts as one window?",
        blocks: [
          ul(
            "Each window frame counts once, however many panes it has",
            "A sliding glass door counts as one",
            "A large picture window counts as one",
            "French doors and windows with many small panes take longer, so mention them when you book",
          ),
        ],
      },
      {
        heading: "Is it worth paying for window cleaning?",
        blocks: [
          p(
            "On a single-story home with easy-to-reach glass, many people clean the outside themselves with a bucket, a squeegee and a towel. Second-story windows mean ladder work, which is where most of the risk is. A pro also brings the tools to leave the glass clear in far less time.",
          ),
        ],
      },
      {
        heading: "How do you get an exact price?",
        blocks: [
          ol(
            "Count the window frames in your home, upstairs and down",
            "Decide between inside and out, or outside only",
            "Add screens, tracks, upper-story windows or skylights",
            "Pick those options online and the price shows right away",
          ),
        ],
      },
    ],
    priceOffers: ["window-cleaning", "window-cleaning-outside"],
    services: ["window-cleaning", "gutter-cleaning"],
    related: ["how-often-to-clean-windows-bay-area", "gutter-cleaning-cost-bay-area"],
  },
  {
    slug: "how-often-to-clean-windows-bay-area",
    title: "How often should you clean your windows in the Bay Area?",
    metaTitle: "How Often to Clean Windows in the Bay Area",
    description:
      "How often Bay Area homes need window cleaning, inside and out, and what makes glass dirty faster: pollen, salt air, busy roads, sprinklers and trees.",
    answer:
      "Most Bay Area homes need their windows cleaned twice a year: in spring, after the rains and the worst of the pollen, and in early fall, after the dry season. Homes near the bay, freeways, construction or big trees may want the outside done every three months. Inside glass is usually fine once a year.",
    datePublished: GUIDES_4,
    dateModified: GUIDES_4,
    sections: [
      {
        heading: "What makes windows get dirty faster?",
        blocks: [
          table(
            "What makes windows get dirty faster",
            ["Cause", "What it does"],
            [
              ["Pollen", "In spring it leaves a yellow-green film on the glass and clogs the screens."],
              ["Salt air", "Homes near the bay or the ocean get a salty haze that dulls the glass."],
              ["Busy roads and freeways", "Traffic leaves a gray, greasy film that plain water will not rinse off."],
              ["Sprinklers", "Spray on the lower windows dries into white mineral spots."],
              ["Trees", "Sap, leaves and bird droppings land on the glass below them."],
              ["Construction nearby", "Dust from grading and new building settles on every window facing it."],
              ["The first rain after summer", "Rain on dusty glass dries into streaks and spots."],
            ],
          ),
        ],
      },
      {
        heading: "When is the best time of year to clean windows?",
        blocks: [
          p(
            "Late spring works well: the rains are mostly over, so clean glass stays clean longer, and pollen season is winding down. Early fall is the other good time, to clear away the summer dust before the first storms and before guests come for the holidays.",
          ),
        ],
      },
      {
        heading: "Should you clean windows and gutters together?",
        blocks: [
          p(
            "Both jobs use the same ladder setup, so doing them on one visit saves time and often money. Cleaning the gutters first keeps any debris that splashes down off the freshly cleaned glass.",
          ),
        ],
      },
      {
        heading: "How do you keep windows clean longer?",
        blocks: [
          ul(
            "Aim sprinklers away from the glass",
            "Trim branches that hang over windows",
            "Brush spider webs off with a soft broom between cleanings",
            "Wash the screens when you wash the glass, or the next rain carries their dirt back onto it",
          ),
        ],
      },
    ],
    services: ["window-cleaning", "gutter-cleaning"],
    related: ["window-cleaning-cost-bay-area", "how-often-to-clean-solar-panels-bay-area"],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}

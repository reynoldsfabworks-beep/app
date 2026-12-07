/**
 * Page copy for each service. Keyed by the slug in config/services.ts.
 * Turning a service off in config hides its page; the copy can stay here.
 *
 * TODO(owner): read each "What does it include?" list and the "How it works"
 * steps, and change anything that does not match how you actually work.
 */
import { business } from "@config/business";
import { formatClock } from "@/lib/booking";
import { quoteVisitsOnline } from "@/lib/bookingStatus";
import { p, ul, table, type ContentSection } from "./types";

const name = business.name;
/** Jobs with a set price are priced and booked online. */
const online = quoteVisitsOnline();

/** The closing line for a service with a set price. */
const bookBody = (job: string) =>
  online
    ? `See your price and book ${job} online in about a minute, or call ${business.phone.display}.`
    : `Book ${job}. Calling is the quickest way to get on the schedule.`;

export type ServiceContent = {
  /** Page H1. */
  heading: string;
  /** Title tag (the brand suffix is added automatically). */
  title: string;
  /** Meta description, under 155 characters. */
  description: string;
  /** 40-60 word direct answer that opens the page. */
  answer: string;
  /** "What does X include?" */
  includes: string[];
  /** Optional "What is not included?" list. */
  excludes?: string[];
  /** "When do you need X?" */
  signs: string[];
  /** "How does X work?" Three short steps. */
  steps: { title: string; body: string }[];
  /** Extra question-led sections unique to the service. */
  sections: ContentSection[];
  /** FAQ ids (content/faq.ts) to show on the page. */
  faqIds: string[];
  /** Guide slugs to link to. */
  guides: string[];
  /** Show the before/after slider and photo slots (outside production only, until real photos exist). */
  showcase?: boolean;
  /** Closing call to action, when the rain-and-gutters one does not fit. */
  cta?: { heading: string; body: string };
};

export const serviceContent: Record<string, ServiceContent> = {
  "gutter-cleaning": {
    heading: "Gutter cleaning in the Bay Area",
    title: "Gutter Cleaning in the Bay Area",
    description:
      "Gutter cleaning for Bay Area homes: what it includes, how often you need it and how it works. Call (510) 371-4872 or request a quote.",
    answer:
      "Gutter cleaning means removing the leaves, needles, seed pods and grit that build up in your gutters so rain can flow to the downspouts. Most Bay Area homes need it at least once a year, ideally in late fall before the winter storms. Homes under big trees often need it twice.",
    includes: [
      "Clearing leaves, needles, seed pods and grit from every gutter run",
      "Checking that each downspout drains, and clearing clogs near the top",
      "Picking up the debris that falls during the job",
      "Pointing out loose hangers, leaky seams or sagging runs we spot along the way",
    ],
    signs: [
      "Water spills over the edge of the gutter when it rains",
      "Plants, grass or moss are growing in the gutter",
      "A gutter sags or pulls away from the roofline",
      "Stains or peeling paint on the siding below the gutter",
      "Puddles or washed-out soil along the foundation",
      "A downspout stays dry, or only drips, during a storm",
    ],
    steps: online
      ? [
          {
            title: "See your price and book",
            body: "Enter your home's size and how many stories it has, and the price shows right away. Then pick a day and a two-hour arrival window.",
          },
          {
            title: "We clean and check",
            body: "We clear every gutter run, haul the debris away and make sure each downspout drains.",
          },
          {
            title: "Photos when we finish",
            body: "You get photos of the clean gutters, plus a note about anything worth keeping an eye on.",
          },
        ]
      : [
          {
            title: "Tell us about your home",
            body: "Call, or send the quote form with your city, how many stories your home has and a few photos if you have them.",
          },
          {
            title: "Get a clear price",
            body: "We confirm the price with you before any work starts.",
          },
          {
            title: "We clean and check",
            body: "We clear the gutters, remove the debris, check the downspouts and tell you about anything worth keeping an eye on.",
          },
        ],
    sections: [
      {
        heading: "How often should gutters be cleaned in the Bay Area?",
        blocks: [
          p(
            "Once a year, in late fall, is enough for many Bay Area homes. Homes under pines, oaks, redwoods or eucalyptus usually need a second cleaning in late winter or spring, because those trees drop debris for much of the year.",
          ),
          p(
            "Homes near open space or wildland also benefit from a cleaning in late spring, so dry leaves are not sitting in the gutters through fire season.",
          ),
        ],
      },
      {
        heading: "Why clean gutters before winter storms?",
        blocks: [
          p(
            "Most of the Bay Area's rain falls between November and March, often in a few big storms. A clogged gutter cannot carry that much water, so it spills over the edge, soaks the fascia board and siding, and lands right next to the foundation.",
          ),
          p(
            "Wet debris is also heavy. Over a rainy winter, a full gutter can bend its hangers and start to sag, which makes the next overflow worse.",
          ),
        ],
      },
    ],
    faqIds: ["how-often", "cost", "best-time", "diy"],
    guides: [
      "how-often-to-clean-gutters-bay-area",
      "signs-your-gutters-are-clogged",
      "gutter-cleaning-cost-bay-area",
    ],
    showcase: true,
  },

  "downspout-flushing": {
    heading: "Downspout flushing",
    title: "Downspout Flushing in the Bay Area",
    description:
      "Downspout flushing clears clogs in downspouts and elbows so clean gutters can actually drain. How it works, and when you need it.",
    answer:
      "Downspout flushing clears clogs inside downspouts and their elbows, where leaves and seed pods jam at the bends. If your gutters are clean but still overflow in a storm, a blocked downspout is often the reason. Flushing pushes water through each downspout to find the blockage and clear it.",
    includes: [
      "Running water through each downspout to find blockages",
      "Clearing clogs at the top outlet, the elbows and the bottom",
      "Checking that water flows freely out the bottom",
      "Noting downspouts that drain into underground pipes",
    ],
    signs: [
      "Gutters overflow even though they were cleaned recently",
      "Water sprays out of a seam or elbow partway down the downspout",
      "Little or no water comes out the bottom during rain",
      "You hear dripping or gurgling inside the downspout long after the rain stops",
      "Sweetgum balls, acorns or pine cones collect around the gutter outlet",
    ],
    steps: [
      {
        title: "Check the outlet",
        body: "We clear the gutter around the opening at the top of each downspout, where debris collects first.",
      },
      {
        title: "Flush each downspout",
        body: "Water goes in at the top. Where it backs up or leaks, we clear the clog from the top, the bottom or at the elbow.",
      },
      {
        title: "Confirm the flow",
        body: "We run water again to make sure it comes out the bottom freely, and let you know about any underground lines that seem slow.",
      },
    ],
    sections: [
      {
        heading: "Why do downspouts clog?",
        blocks: [
          p(
            "Most downspouts have two or more bends, called elbows, where the pipe jogs back toward the wall. Leaves, sweetgum balls, acorns and pine cones wash into the downspout and catch at those bends. Every storm adds another layer until the downspout stops draining and the gutter overflows.",
          ),
        ],
      },
      {
        heading: "What about downspouts that drain underground?",
        blocks: [
          p(
            "Some downspouts run into buried drain lines that carry water to the street, a dry well or a yard drain. Those lines clog too, usually with silt, roots or debris washed off the roof.",
          ),
          p(
            "Flushing shows whether water is moving through the underground pipe. Clearing a blocked underground line can take a plumber with a drain camera or a hydro-jetter.",
          ),
        ],
      },
    ],
    faqIds: ["downspout-flushing", "signs", "if-not-cleaned"],
    guides: [
      "what-is-downspout-flushing",
      "what-winter-storms-do-to-clogged-gutters",
    ],
  },

  "gutter-repair": {
    heading: "Gutter repair",
    title: "Gutter Repair in the Bay Area",
    description: `Gutter repair for sagging gutters, leaky seams, loose hangers and detached downspouts. Send photos for a quote from ${name}.`,
    answer:
      "Gutter repair fixes the problems that stop gutters from doing their job: loose or broken hangers, leaky seams and end caps, sagging runs that hold standing water, and downspouts that have pulled away from the wall. Most of these repairs are smaller, quicker jobs than replacing the whole gutter system.",
    includes: [
      "Re-securing or replacing loose hangers and brackets",
      "Sealing leaky seams, corners and end caps",
      "Re-pitching sagging sections so water runs to the downspout",
      "Reattaching or replacing loose downspouts, elbows and straps",
      "Replacing short damaged sections of gutter",
    ],
    signs: [
      "A gutter sags or pulls away from the fascia board",
      "Drips from seams or corners when it rains",
      "Standing water in the gutter days after a storm",
      "Rust spots or holes in older steel gutters",
      "A downspout is loose or has come apart from the gutter",
      "Peeling paint or soft, rotting wood on the fascia behind the gutter",
    ],
    steps: [
      {
        title: "Send photos",
        body: "A few photos from the ground help us understand the problem. You can attach them to the quote form.",
      },
      {
        title: "Get a quote",
        body: "Repairs are priced after we see the problem, in photos or in person, so the quote matches the actual work.",
      },
      {
        title: "Repair and test",
        body: "We make the repair and run water through the gutter to check that it drains to the downspout.",
      },
    ],
    sections: [
      {
        heading: "Should you repair or replace your gutters?",
        blocks: [
          p(
            "Repair makes sense when the problems are local: a few loose hangers, a leaky corner or one sagging run. Replacement starts to make sense when the gutters are rusted through in many places, the fascia behind them has rotted, or the gutters are too small for the roof they drain.",
          ),
        ],
      },
      {
        heading: "Why do gutters start to sag?",
        blocks: [
          p(
            "Gutters full of wet leaves are heavy. Over time that weight bends the hangers, pulls fasteners out of the fascia board and tips the gutter forward, so water no longer reaches the downspout. Keeping gutters clean is the cheapest way to prevent sagging.",
          ),
        ],
      },
    ],
    faqIds: ["photos", "signs", "if-not-cleaned"],
    guides: [
      "signs-your-gutters-are-clogged",
      "what-winter-storms-do-to-clogged-gutters",
    ],
  },

  "gutter-guard-installation": {
    heading: "Gutter guard installation",
    title: "Gutter Guard Installation in the Bay Area",
    description:
      "Gutter guards for Bay Area homes: screens, micro-mesh and other types compared, what they do well and what upkeep they still need.",
    answer:
      "Gutter guards are covers or inserts that keep leaves out of your gutters while letting rain through. They can cut down how often gutters need cleaning, especially under big-leaf trees, but no guard is maintenance-free: fine needles, pollen and roof grit still need clearing from time to time.",
    includes: [
      "Looking at your trees and roof to suggest a guard type that fits",
      "Cleaning the gutters before the guards go on",
      "Fitting the guards along each gutter run and around corners",
      "Checking that water still flows to every downspout",
    ],
    signs: [
      "Big trees hang over your roof and you clean gutters more than once a year",
      "Your gutters are high or hard to reach",
      "Large leaves from oaks, sycamores or maples are the main problem",
      "You want less debris collecting in the gutters during fire season",
    ],
    steps: [
      {
        title: "Look at your trees and roof",
        body: "The right guard depends on what falls on your roof: big leaves, fine needles or both.",
      },
      {
        title: "Choose a guard",
        body: "We walk through the options and their trade-offs, and confirm the exact price before any work starts.",
      },
      {
        title: "Clean, then install",
        body: "The gutters are cleaned first, then the guards are fitted and water is run to check the flow.",
      },
    ],
    sections: [
      {
        heading: "What types of gutter guards are there?",
        blocks: [
          table(
            "Common gutter guard types",
            ["Type", "Good for", "Watch out for"],
            [
              [
                "Screens",
                "Large leaves from oaks, maples and sycamores",
                "Pine needles and seed pods can slip through or lodge in the openings",
              ],
              [
                "Micro-mesh",
                "Fine debris such as pine and redwood needles",
                "Pollen and fine dirt can coat the mesh and need brushing off",
              ],
              [
                "Reverse-curve covers",
                "Shedding leaves off the roof edge",
                "Very heavy rain can overshoot the curve, and they are visible from the street",
              ],
              [
                "Foam and brush inserts",
                "Simple, low-cost installs",
                "They trap fine debris and break down over time",
              ],
            ],
          ),
        ],
      },
      {
        heading: "What about gutter guards in wildfire areas?",
        blocks: [
          p(
            "In fire-prone areas, choose guards made from noncombustible material such as metal. Plastic and foam inserts can melt or burn, and any guard that lets dry needles pile up on top can still hold fuel. Local building rules for homes in fire hazard zones may also apply.",
          ),
        ],
      },
      {
        heading: "Do gutter guards need maintenance?",
        blocks: [
          p(
            "Yes. Guards keep most leaves out, but fine debris, pollen and roof grit can build up on top of the guard or slip into the gutter. Expect to brush them off at least once a year, and to lift and clean beneath them if water starts spilling over the front.",
          ),
        ],
      },
    ],
    faqIds: ["gutter-guards", "guard-cost", "how-often"],
    guides: ["are-gutter-guards-worth-it"],
  },

  "roof-edge-debris-removal": {
    heading: "Roof-edge debris removal",
    title: "Roof-Edge Debris Removal in the Bay Area",
    description:
      "Roof-edge debris removal clears leaves and needles from roof valleys, chimneys and the roof edge before they wash into your gutters.",
    answer:
      "Roof-edge debris removal clears leaves, needles and small branches from the lower edge of the roof, the valleys and the spots behind chimneys and skylights, so that debris does not wash into the gutters with the next storm. It is a light cleanup, not a full roof cleaning or moss treatment.",
    includes: [
      "Clearing debris from roof valleys, where two roof slopes meet",
      "Removing leaves and needles piled behind chimneys, skylights and vents",
      "Clearing the lower few feet of roof just above the gutter",
      "Removing small fallen branches",
    ],
    excludes: [
      "Pressure washing",
      "Moss or algae treatment",
      "Roof repairs or tile replacement",
    ],
    signs: [
      "Leaves or needles piled in roof valleys or behind the chimney",
      "Gutters refill with debris soon after a cleaning",
      "Small branches on the roof after a windy storm",
      "Dry debris on the roof heading into fire season",
    ],
    steps: [
      online
        ? {
            title: "Add it when you book",
            body: "Pick roof-edge debris removal as an extra when you book a gutter cleaning online, and it is done at the same visit.",
          }
        : {
            title: "Tell us what you see",
            body: "Call or send the quote form. Photos of the roof from the ground or a window help.",
          },
      {
        title: "Clear the roof edge",
        body: "Valleys, chimneys and the lower edge of the roof are cleared by hand, working down toward the gutters.",
      },
      {
        title: "Finish with the gutters",
        body: "With the roof edge clear, the gutters can be cleaned so nothing is left to wash down in the next storm.",
      },
    ],
    sections: [
      {
        heading: "Why does debris on the roof edge matter?",
        blocks: [
          p(
            "Leaves and needles that pile up in valleys and behind chimneys hold moisture against the roof and act like a small dam, pushing water sideways toward the shingles. When the next storm comes, the whole pile washes into the gutter at once and can block the downspout.",
          ),
        ],
      },
      {
        heading: "Is roof-edge debris removal the same as roof cleaning?",
        blocks: [
          p(
            "No. Roof-edge debris removal is a light, hand cleanup of loose debris. Full roof cleaning, moss removal and roof treatments are separate jobs that depend on the type of roof.",
          ),
        ],
      },
      {
        heading: "Does roof debris matter in fire season?",
        blocks: [
          p(
            "Dry leaves and needles on the roof and in the gutters can catch embers during a wildfire. Fire officials recommend keeping roofs and gutters clear of this debris, especially before summer.",
          ),
          ul(
            "Clear valleys and the roof edge in late spring",
            "Trim branches that hang over the roof where you can",
            "Keep gutters clear through the dry season",
          ),
        ],
      },
    ],
    faqIds: ["if-not-cleaned", "best-time"],
    guides: [
      "how-often-to-clean-gutters-bay-area",
      "what-winter-storms-do-to-clogged-gutters",
    ],
  },

  // Added Dec 4, 2026. Jacob: read these lists and steps and change anything
  // that does not match how you do the job.
  "window-cleaning": {
    heading: "Window cleaning in the Bay Area",
    title: "Window Cleaning in the Bay Area",
    description: `Window cleaning for Bay Area homes: glass, frames and sills inside and out, plus screens, tracks and skylights. Call ${business.phone.display}.`,
    answer:
      "Window cleaning means washing the glass, frames and sills, inside, outside or both, so dust, pollen, road film and bird droppings come off. Bay Area windows collect grime through the long dry season, then the first rains streak it. Most homes need a cleaning once or twice a year, often in spring and early fall.",
    includes: [
      "Washing the glass of each window you book, inside and out or outside only",
      "Wiping the frames and sills, and drying the edges so drips do not dry into spots",
      "Screens washed and tracks vacuumed and wiped, if you add them",
      "Towels down under inside windows to catch drips",
      "Telling you about cracked glass, torn screens or foggy double panes we notice",
    ],
    excludes: [
      "Hard water stains etched into the glass, paint overspray and old stickers (ask us; some need special treatment)",
      "Fog or moisture between the panes of double-pane glass, which only a new seal or a new pane fixes",
      "Windows we cannot reach safely, such as some glass over steep slopes",
    ],
    signs: [
      "A film or haze you notice when the sun hits the glass",
      "Pollen, dust or spider webs in the corners and on the screens",
      "Streaks left by the first rains after a dry summer",
      "Bird droppings or sprinkler spots on the glass",
      "Moving in or out, selling the house or having people over",
    ],
    steps: [
      {
        title: online ? "Count your windows" : "Tell us about your windows",
        body: online
          ? "Count each window frame once, pick inside and out or outside only, and the price shows right away. Then pick a day and an arrival window."
          : "Call or send the quote form with how many windows you have, how many stories, and whether you want inside, outside or both.",
      },
      {
        title: "Wash and detail",
        body: "Each pane is washed, squeegeed and detailed at the edges, then the frames and sills are wiped. Screens and tracks are cleaned if you added them.",
      },
      {
        title: "Look it over",
        body: "We look over the windows with you, or text you photos if you are out.",
      },
    ],
    sections: [
      {
        heading: "How do you count windows?",
        blocks: [
          p(
            "Count each window frame once, however many panes it has. A sliding glass door counts as one window, and so does a big picture window. French doors and windows with many small panes take longer, so mention them in the notes when you book and we will confirm the price before we start.",
          ),
        ],
      },
      {
        heading: "Inside and out, or just the outside?",
        blocks: [
          p(
            "The outside of the glass takes the most dirt: dust, pollen, spider webs, bird droppings and spray from sprinklers. The inside collects fingerprints, pet nose prints and a haze from cooking. Many people have the outside done twice a year and the inside once.",
          ),
        ],
      },
      {
        heading: "Why do windows streak after cleaning?",
        blocks: [
          p(
            "Streaks usually come from too much soap, dirty water or glass cleaned in hot sun, which dries the cleaner before it can be wiped off. Sprinkler water, which is hard in parts of the Bay Area, leaves white spots that ordinary cleaning may not lift. A squeegee and a clean, dry towel on the edges leave the glass clear.",
          ),
        ],
      },
      {
        heading: "Can you clean second-story windows?",
        blocks: [
          p(
            "Yes, where they can be reached safely from a ladder or with an extension pole. The outside of upper-story glass takes more setup, so it costs a little more per window. If a window cannot be reached safely, we tell you before we start and leave it out of the price.",
          ),
        ],
      },
      {
        heading: "Should windows and gutters be cleaned on the same visit?",
        blocks: [
          p(
            "It saves a second trip and a second ladder setup, so outside windows cost less when you add them to a gutter cleaning. The gutters are done first, so nothing that splashes down lands on clean glass.",
          ),
        ],
      },
    ],
    faqIds: ["window-how-often", "be-home", "quote"],
    guides: [
      "window-cleaning-cost-bay-area",
      "how-often-to-clean-windows-bay-area",
    ],
    cta: {
      heading: "Ready for clear windows?",
      body: bookBody("a window cleaning"),
    },
  },
  "dryer-vent-cleaning": {
    heading: "Dryer vent cleaning in the Bay Area",
    title: "Dryer Vent Cleaning in the Bay Area",
    description: `Dryer vent cleaning for Bay Area homes: lint cleared from the duct and outside hood so loads dry faster. Call ${business.phone.display}.`,
    answer:
      "Dryer vent cleaning means clearing the lint that builds up inside the duct between your dryer and the outside wall. A clogged vent makes loads take longer to dry and lets heat build up, and failure to clean is the leading cause of home dryer fires, according to the U.S. Fire Administration.",
    includes: [
      "Clearing lint from the vent duct, from the back of the dryer to the outside wall",
      "Cleaning out the outside vent hood and checking that its flap opens and closes",
      "Checking the duct behind the dryer for crushed, kinked or loose sections",
      "Picking up the lint and dust from the job",
    ],
    excludes: [
      "Repairs to the dryer itself",
      "Moving or rebuilding a vent line through walls, floors or the roof",
    ],
    signs: [
      "Loads take longer than they used to, or need a second cycle",
      "Clothes come out hot but still damp",
      "The dryer or the laundry room gets very hot",
      "Lint collects around the outside vent, or its flap stays shut while the dryer runs",
      "A burning smell when the dryer runs (stop using it until the vent is checked)",
      "It has been more than a year since the vent was cleaned",
    ],
    steps: [
      {
        title: "Check the vent",
        body: "We look at the dryer, the duct behind it and the hood outside, and see how long the vent run is.",
      },
      {
        title: "Clear the lint",
        body: "Lint is cleared from the full length of the duct and the outside hood.",
      },
      {
        title: "Reconnect and test",
        body: "The dryer is reconnected and run, so you can feel the air moving at the outside vent.",
      },
    ],
    sections: [
      {
        heading: "How often should a dryer vent be cleaned?",
        blocks: [
          p(
            "About once a year for most homes. Big households, long vent runs, vents that exit through the roof and homes with pets that shed often need it sooner. Either way, empty the lint screen after every load, because it catches only part of the lint and the rest ends up in the duct.",
          ),
        ],
      },
      {
        heading: "Why does a clogged dryer vent matter?",
        blocks: [
          p(
            "Lint is light, dry and catches fire easily. When it packs the duct, hot, damp air cannot get out, so the dryer runs longer and hotter. That wastes energy, wears the dryer out sooner and raises the risk of fire. On a gas dryer, a blocked vent can also let carbon monoxide build up indoors.",
          ),
        ],
      },
      {
        heading: "Can I clean my own dryer vent?",
        blocks: [
          p(
            "You can clear the lint screen, the slot it sits in and the outside hood yourself. Brush kits for the duct are sold at hardware stores, but long runs, roof vents and ducts inside walls are easy to damage or leave half done. Unplug the dryer first, and shut off the gas on a gas dryer, before you move it.",
          ),
        ],
      },
    ],
    faqIds: ["dryer-vent-signs", "be-home", "quote"],
    guides: ["how-often-to-clean-dryer-vents"],
    cta: {
      heading: "Dryer taking forever?",
      body: bookBody("a dryer vent cleaning"),
    },
  },

  "soft-washing": {
    heading: "Soft washing for houses and fences",
    title: "House and Fence Soft Washing in the Bay Area",
    description:
      "Soft washing for Bay Area homes: low-pressure cleaning that lifts dirt, mildew and the gray weathered look off siding, stucco and wooden fences.",
    answer:
      "Soft washing cleans a house or fence with low water pressure and a cleaning solution instead of a high-pressure blast. It lifts dirt, mildew, algae and the gray, weathered film off siding, stucco, painted trim and wooden fences, with less risk of stripping paint, gouging wood or forcing water behind siding than a pressure washer.",
    includes: [
      "Wetting down and protecting plants near the walls before we start",
      "Washing siding, stucco, trim and eaves with low pressure",
      "Rinsing off dirt, mildew, algae and cobwebs",
      "For wooden fences: washing off the gray, weathered surface and green growth",
      "Rinsing plants, walkways and windows when we finish",
    ],
    signs: [
      "Green or black streaks on siding, stucco or eaves",
      "A wooden fence that has turned gray, green or patchy",
      "Moss or algae on the shady side of the house or fence",
      "Cobwebs and dirt built up under the eaves",
      "You are getting ready to paint, stain or sell",
    ],
    steps: [
      {
        title: "Look at the surfaces",
        body: "Siding, stucco, paint and bare wood each need a different mix and pressure, so we check what you have first.",
      },
      {
        title: "Protect and wash",
        body: "Plants are wetted down, then the walls or fence are washed with low pressure and a cleaning solution.",
      },
      {
        title: "Rinse and walk around",
        body: "Everything is rinsed, and we walk around with you to look at the result.",
      },
    ],
    sections: [
      {
        heading: "Is soft washing better than pressure washing?",
        blocks: [
          p(
            "For most siding, stucco, painted surfaces and wood, yes. A pressure washer can strip paint, gouge soft wood, crack old stucco and push water behind siding. High pressure is still the right tool for concrete, like driveways and walkways, and we do that too.",
          ),
        ],
      },
      {
        heading: "Can a gray wooden fence look new again?",
        blocks: [
          p(
            "Often a lot closer to new. The gray color on aging redwood and cedar is a thin weathered layer on the surface, and washing it off can bring back much of the wood color underneath. How far it comes back depends on the age and condition of the boards, so we will tell you what to expect when we see the fence. Many owners stain or seal a fence after cleaning to keep the color longer.",
          ),
        ],
      },
      {
        heading: "Where does the wash water go?",
        blocks: [
          p(
            "Not down the storm drain. Bay Area cities do not allow wash water in storm drains, which flow straight to creeks and the bay, so runoff is kept on the property, sent to landscaping or collected. Plants are rinsed so the cleaning solution does not soak in.",
          ),
        ],
      },
    ],
    faqIds: ["soft-washing-plants", "quote"],
    guides: ["soft-washing-vs-pressure-washing"],
    cta: {
      heading: "Time for a fresh look?",
      body: bookBody("a soft wash for your house or fence"),
    },
  },

  "solar-panel-cleaning": {
    heading: "Solar panel cleaning in the Bay Area",
    title: "Solar Panel Cleaning in the Bay Area",
    description: `Solar panel cleaning for Bay Area homes: dust, pollen and bird droppings washed off gently with water and soft brushes. Call ${business.phone.display}.`,
    answer:
      "Solar panel cleaning means gently washing the dust, pollen, leaves and bird droppings off the panels on your roof. The Bay Area's long dry season lets grime build up between rains, and dirty panels make less power. Most homes need it once or twice a year, and more often near freeways, farms or trees.",
    includes: [
      "Rinsing off loose dust and leaves",
      "Washing each panel with a soft brush and water, never a pressure washer",
      "Clearing leaves and debris from the panel edges where we can reach",
      "Telling you about any cracked panels or bird nests we notice",
    ],
    excludes: [
      "Electrical, wiring or inverter work (call your solar installer)",
    ],
    signs: [
      "Your solar app shows less power than the same month last year",
      "A film of dust or pollen you can see from the ground",
      "Bird droppings or leaves sitting on the panels",
      "No good rain for a few months",
      "You live near a freeway, farm fields, construction or big trees",
    ],
    steps: [
      {
        title: "Check the roof and panels",
        body: "We look at how the panels are mounted and how to reach them safely.",
      },
      {
        title: "Wash gently",
        body: "Each panel is rinsed, then washed with a soft brush and water.",
      },
      {
        title: "Rinse and report",
        body: "The panels are rinsed clean, and we tell you about any damage or nests we saw.",
      },
    ],
    sections: [
      {
        heading: "Does cleaning solar panels make a difference?",
        blocks: [
          p(
            "It can. How much depends on how dirty the panels are, how steeply they tilt and how long it has been since a good rain. Flat and low-tilt panels hold dirt longer, and a patch of bird droppings shades the cells underneath it. Your solar app is the easiest way to compare the output before and after a cleaning.",
          ),
        ],
      },
      {
        heading: "Is cleaning safe for my solar panels?",
        blocks: [
          p(
            "Gentle cleaning with water and a soft brush is what most panel makers recommend. Many warn against pressure washers, harsh chemicals and scrub pads, which can damage the coating on the glass. If you have your panel or installer care instructions, share them with us and we will follow them.",
          ),
        ],
      },
      {
        heading: "Can I clean solar panels myself?",
        blocks: [
          p(
            "Panels on the ground or on a low, flat roof, yes: use a hose and a soft brush early or late in the day, when the glass is cool. Climbing onto a roof is where most of the danger is, so leave second-story and steep roofs to a pro.",
          ),
        ],
      },
    ],
    faqIds: ["solar-how-often", "quote"],
    guides: [
      "how-often-to-clean-solar-panels-bay-area",
      "solar-panel-cleaning-cost-bay-area",
    ],
    cta: {
      heading: "Ready for clean panels?",
      body: bookBody("a solar panel cleaning"),
    },
  },
  "driveway-and-concrete-cleaning": {
    heading: "Driveway and concrete cleaning",
    title: "Driveway and Concrete Cleaning in the Bay Area",
    description: `Pressure washing for Bay Area driveways, walkways and patios, plus oil, rust and tire mark removal and sealing. Call ${business.phone.display}.`,
    answer:
      "Driveway and concrete cleaning means pressure washing the dirt, moss and grime off driveways, walkways, patios and steps, and treating stains like oil, rust and tire marks. A clean slab looks newer and is less slippery when wet, and sealing it afterward helps it shrug off the next spill.",
    includes: [
      "Pressure washing driveways, walkways, patios and steps",
      "Treating oil, rust and tire mark stains",
      "Washing moss and grime out of cracks and joints",
      "Sealing a concrete driveway or sealcoating an asphalt one, if you want it",
      "Keeping wash water and cleaners out of the street and storm drains",
    ],
    excludes: [
      "Repairing or replacing cracked concrete",
      "Pouring new concrete or laying new asphalt",
    ],
    signs: [
      "Oil drips or rust marks where cars park",
      "Dark, dingy concrete, or green moss on the shady side",
      "Walkways or steps that get slippery when wet",
      "An asphalt driveway that has faded to gray",
      "You are getting the house ready to sell",
    ],
    steps: [
      {
        title: "Look at the surface",
        body: "Concrete, pavers and asphalt each need a different pressure and cleaner, so we check what you have and which stains bother you most.",
      },
      {
        title: "Treat and wash",
        body: "Stains are treated first, then the surface is pressure washed in even passes to avoid stripes.",
      },
      {
        title: "Rinse, then seal if you want",
        body: "Everything is rinsed. If you chose sealing, it goes on once the surface is dry.",
      },
    ],
    sections: [
      {
        heading: "Can old oil stains come out?",
        blocks: [
          p(
            "Fresh oil comes out best. Older stains that have soaked deep into the concrete usually fade a lot but can leave a shadow, and rust marks from sprinklers or fertilizer need their own cleaner. We will tell you what to expect for your stains before we start.",
          ),
        ],
      },
      {
        heading: "Should I seal my driveway after cleaning?",
        blocks: [
          p(
            "It is optional, but it helps. On concrete, a sealer soaks in or forms a thin coat, so oil and water bead up instead of sinking in. On asphalt, a sealcoat brings back the dark color and protects the surface from sun and oil. Both need redoing every few years.",
          ),
        ],
      },
      {
        heading: "Is pressure washing safe for concrete?",
        blocks: [
          p(
            "For most concrete, yes, with the right nozzle held at a steady distance. Too much pressure up close can etch the surface or leave stripes, and pavers can lose the sand between them, which then needs topping up. Siding, stucco and wood fences get a gentler soft wash instead.",
          ),
        ],
      },
    ],
    faqIds: ["driveway-how-often", "quote"],
    guides: ["soft-washing-vs-pressure-washing"],
    cta: {
      heading: "Driveway looking tired?",
      body: bookBody("a driveway and concrete cleaning"),
    },
  },
  "dumpster-area-cleaning": {
    heading: "Dumpster area cleaning",
    title: "Dumpster Area Cleaning in the Bay Area",
    description: `Pressure washing for dumpsters, dumpster pads and trash enclosures at Bay Area businesses, HOAs and apartments, at a set price from ${name}.`,
    answer:
      "Dumpster area cleaning means pressure washing the dumpsters, the pad, walls and gates of the trash enclosure and the ground around it, to lift grease, spilled food, stains and the smell that draws flies and pests. Restaurants, shops, HOAs and apartment complexes can have it done once or on a schedule.",
    includes: [
      "Treating grease and food stains on the pad before washing",
      "Pressure washing the dumpster pad and the ground around it",
      "Washing the enclosure walls and gates",
      "Washing out the dumpsters inside and out, right after your garbage pickup",
      "Blocking nearby storm drains and collecting the wash water",
      "Cleaning wheeled carts and trash cans at the same visit, if you want",
    ],
    signs: [
      "A sour smell around the enclosure, worse on warm days",
      "Dumpsters crusted with old food or grease",
      "Flies, rats or birds around the bins",
      "Grease or dark stains spreading past the enclosure",
      "Sticky ground where staff, customers or residents walk",
      "An inspection or walk-through coming up",
    ],
    steps: [
      online
        ? {
            title: "See your price and book",
            body: "Pick how many dumpsters the enclosure holds and any add-ons, and the price shows right away. Choose a day right after your garbage pickup. Five or more dumpsters: send photos for a price.",
          }
        : {
            title: "Tell us about the area",
            body: "Tell us how many dumpsters the enclosure holds and your garbage pickup day. Five or more dumpsters: send photos for a price.",
          },
      {
        title: "Cover the drains",
        body: "Before any water runs, nearby storm drains are covered so the dirty water stays in the work area.",
      },
      {
        title: "Treat, wash and collect",
        body: "Stains are treated first, then the dumpsters, pad, walls and gates are pressure washed and the dirty water is collected.",
      },
    ],
    sections: [
      {
        heading: "Where does the wash water go?",
        blocks: [
          p(
            "Wash water from trash areas is dirty, so it must never reach a storm drain. We cover nearby storm drains before we start and collect the water as we wash.",
          ),
        ],
      },

      {
        heading: "Can you wash out the dumpsters too?",
        blocks: [
          p(
            "Yes. We wash them inside and out right after your garbage pickup, while they are empty, and collect that water too. Most dumpsters belong to your garbage company, so if one is cracked or rusted through, ask them for a replacement.",
          ),
        ],
      },
      {
        heading: "How often should a dumpster area be cleaned?",
        blocks: [
          p(
            "It depends on what goes in the bins. Restaurants and food shops often need it every month, and more often in hot weather. Offices, shops and apartment complexes with mostly dry trash may only need it every few months. We suggest a schedule once we see the area.",
          ),
        ],
      },
      {
        heading: "Can it be done before we open?",
        blocks: [
          p(
            business.booking?.startTimes[0]
              ? `Yes. Work can start as early as ${formatClock(business.booking.startTimes[0])}, so the area is clean before most businesses open. Tell us any times to avoid, such as garbage pickup.`
              : "Yes. Tell us when you open and any times to avoid, such as garbage pickup, and we plan around them.",
          ),
        ],
      },
    ],
    faqIds: ["book-online", "trip-fee", "photos"],
    guides: ["soft-washing-vs-pressure-washing"],
    cta: {
      heading: "Dumpster area need a wash?",
      body: bookBody("a dumpster area cleaning"),
    },
  },

  "yard-care-and-landscaping": {
    heading: "Yard care and basic landscaping",
    title: "Yard Care, Leaf Removal and Landscaping in the Bay Area",
    description: `Basic landscaping for Bay Area homes: mowing, trimming, weeding, fresh mulch, and leaf blowing and removal. Call ${business.phone.display}.`,
    answer:
      "Yard care and basic landscaping covers the regular jobs that keep a yard tidy: mowing, trimming, pulling weeds, spreading fresh mulch, and blowing, mulching or hauling away fallen leaves. In the Bay Area, a fall leaf cleanup pairs well with a gutter cleaning, since the same trees fill both.",
    includes: [
      "Mowing lawns and trimming the edges",
      "Trimming shrubs, hedges and overgrown edges",
      "Pulling weeds by hand from beds, walkways and gravel",
      "Spreading fresh mulch in garden beds",
      "Blowing leaves off lawns, beds, patios and driveways",
      "Mulching leaves into the lawn, or bagging and removing them",
    ],
    excludes: [
      "Spraying weed killer or other pesticides",
      "Tree removal and tall tree trimming",
      "New landscape installs, irrigation and hardscape",
    ],
    signs: [
      "The lawn is getting ahead of you",
      "Weeds are coming up through beds, cracks and gravel",
      "Bare, dry soil in beds that could use mulch",
      "Leaves are piling up on the lawn, patio or driveway",
      "You want the yard looking sharp for guests or a sale",
    ],
    steps: [
      {
        title: "Walk the yard",
        body: "We go over what you want done and what to leave alone, like favorite plants or a wild corner.",
      },
      {
        title: "Do the work",
        body: "Mowing, trimming, weeding, mulch and leaves, in the order that makes the least mess.",
      },
      {
        title: "Clean up",
        body: "Clippings and leaves are blown off hard surfaces, then bagged, mulched or hauled away, as you prefer.",
      },
    ],
    sections: [
      {
        heading: "When should leaves be cleaned up in the Bay Area?",
        blocks: [
          p(
            "Most Bay Area trees drop their leaves from October through December, though some, like sycamores and liquidambars, keep going into January. One cleanup after most leaves have fallen, timed with a gutter cleaning, works for many yards. Under big trees, two or three visits keep leaves from smothering the lawn and clogging drains.",
          ),
        ],
      },
      {
        heading: "Is it better to mulch leaves or remove them?",
        blocks: [
          p(
            "A thin layer of leaves can be mulched into the lawn with the mower, which feeds the soil. Thick piles, wet mats and leaves on beds, patios and walkways are better removed, since they smother grass, stay slippery and wash into gutters and storm drains.",
          ),
        ],
      },
      {
        heading: "How much mulch do garden beds need?",
        blocks: [
          p(
            "Two to three inches is the usual rule for beds. Mulch holds moisture in through the dry season, keeps weeds down and keeps the soil cooler. Keep it a few inches back from tree trunks and the walls of the house. In fire-prone areas, use gravel or other noncombustible cover within five feet of the house instead of wood mulch.",
          ),
        ],
      },
    ],
    faqIds: ["yard-waste", "quote"],
    guides: [],
    cta: {
      heading: "Time for a yard cleanup?",
      body: bookBody("lawn mowing or yard work"),
    },
  },
};

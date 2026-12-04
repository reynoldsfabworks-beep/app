/**
 * Page copy for each service. Keyed by the slug in config/services.ts.
 * Turning a service off in config hides its page; the copy can stay here.
 *
 * TODO(owner): read each "What does it include?" list and the "How it works"
 * steps, and change anything that does not match how you actually work.
 */
import { business } from "@config/business";
import { p, ul, table, type ContentSection } from "./types";

const name = business.name;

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
    steps: [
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
        body: "We walk through the options and their trade-offs, and confirm the exact price at the quote visit.",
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
      {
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
};

/**
 * Privacy policy, terms of use, cookie policy and accessibility statement.
 * Plain language, written for a small California service business.
 *
 * TODO(owner): have a California lawyer review all four before launch, and
 * update them whenever you add a tool that touches visitor data (a CRM,
 * booking software, ads, chat, embedded maps or videos). See
 * docs/LEGAL_REVIEW.md.
 */
import { business } from "@config/business";
import {
  neighborDiscount,
  prepayYear,
  referral,
  secondPlan,
} from "@config/offers";
import { CASH_BACK_UNDER } from "@/lib/giftRules";
import { membershipRules, membershipShown } from "@/lib/membership";
import { formatMoney, legalNameLine } from "@/lib/format";
import { MAX_PHOTOS } from "@/lib/quoteSchema";
import { workTermsText } from "@/lib/workPromise";
import { zoneMiles } from "@/lib/zipZones";
import { p, table, ul, type ContentSection } from "./types";

const name = business.name;
const windowHours = (business.booking?.arrivalWindowMinutes ?? 120) / 60;
const who = legalNameLine();
const contactLine = business.email
  ? `call ${business.phone.display} or email ${business.email}`
  : `call ${business.phone.display}`;

/** How long quote requests that never became a job are kept. Jacob confirmed 12 months (Dec 4, 2026). */
export const quoteRetentionMonths = 12;

export type LegalDoc = { updated: string; sections: ContentSection[] };

export const privacyPolicy: LegalDoc = {
  updated: "2026-12-04",
  sections: [
    {
      heading: "Who is responsible for your information?",
      blocks: [
        p(
          `This website is run by ${who}, a gutter cleaning and home care business based in ${business.baseCity}, ${business.state}. When this policy says "we" or "us", it means ${name}. To reach us about your information, ${contactLine}.`,
        ),
      ],
    },
    {
      heading: "What information do we collect?",
      blocks: [
        p(
          "Only what we need to answer you and do the job. From the quote form:",
        ),
        ul(
          "Your name",
          "A phone number, an email address, or both (we need at least one to reply)",
          "Your city or ZIP code (we ask for the street address only when we book a visit)",
          "The service you need, and any message you choose to write",
          `Up to ${MAX_PHOTOS} photos, if you choose to add them`,
          "That you agreed to be contacted about your request, with the date and time",
        ),
        p("When you book a job or a quote visit online:"),
        ul(
          "Your name and phone number, and your email address if you give it",
          "The street address of the home",
          "What you want done or quoted, the details you enter for the price (such as your home's size), any repeat plan you pick, the day and arrival window, and any notes you write",
          "That you agreed to the booking terms, with the date and time",
        ),
        p(
          "If you tick the box asking us to text you when the job is due again, we also keep your name, phone number, the job and its date, so we can send that one text later. The box is optional and starts unticked.",
        ),
        p(
          "When you book a job online, we also make you a referral link. We keep your name and phone number with it, and how many friends booked with it, so we can give you and them the referral discounts.",
        ),
        p(
          "If you save a price on the booking page without booking, we get your name, your phone number or email, your ZIP code, the price you saw and that you agreed to be contacted about it. We keep it like a quote request.",
        ),
        p(
          "If you call, text or email us, we get your number or address and whatever you tell us. If you become a customer, we also keep the job details, the address of the work and billing records.",
        ),
        p(
          "If you write a review and agree to have it shown on this site, we show the review, its stars and date, your name the way you agreed (for example a first name and last initial) and, if you agree, your city.",
        ),
        p(
          "Like every website, our hosting provider, Vercel, receives technical details such as your IP address, browser type and the pages you open, so it can deliver the site and protect it from attacks. To stop form spam, the site keeps your IP address in memory for up to 10 minutes to count how many requests come from it. For bookings, it also keeps a scrambled, one-way code made from your IP address in our booking database for up to 15 minutes, for the same reason.",
        ),
      ],
    },
    {
      heading: "What about photos?",
      blocks: [
        p(
          "Phone photos can carry hidden details, such as where they were taken. When your browser allows it, the quote form re-saves each photo before sending it, which removes those details. Please avoid photos that show people, car plates or anything you would rather we did not see. We use photos only to understand and price your job.",
        ),
      ],
    },
    {
      heading: "How do we use your information?",
      blocks: [
        ul(
          "To reply to your request and give you a price",
          "To schedule and do the work, and follow up about that work",
          "To send one text when a job is due again, only if you asked for it when you booked",
          "To give you and your friends referral discounts",
          "To keep the business and tax records the law requires",
          "To keep the website working and free of spam",
        ),
        p(
          "We do not use your details for unrelated marketing. If we ever want to send you reminders or offers, we will ask first, and you can say no.",
        ),
      ],
    },
    {
      heading: "Do we sell or share your information?",
      blocks: [
        p(
          `No. ${name} does not sell your personal information and does not share it for advertising. We do not give it to other businesses for their own marketing. We also do not let other companies use this website to collect information about what you do across other websites over time.`,
        ),
        p(
          "We only pass information to the service providers that help us run the business, and only what each one needs:",
        ),
        ul(
          "Vercel, which hosts this website and runs our page-view analytics, unless you turn them off",
          "Resend, which delivers quote requests and quote visit emails",
          "Upstash, whose database holds our quote visit calendar",
          "The email and phone services we use to talk with you",
        ),
        p(
          "We may also share information when the law requires it, or to protect people or property.",
        ),
      ],
    },
    {
      heading: "Does this site use cookies or analytics?",
      blocks: [
        p(
          "We do not set cookies. We use Vercel Web Analytics and Speed Insights to count page views, see which buttons people use (such as call, text or book) and see how fast pages load. They do not set cookies and are not used to identify you or to follow you to other sites. We cut off anything after the question mark in a page address before it is sent, so what you type into a form, like your ZIP code, is not included.",
        ),
        p(
          'You can turn them off at any time: choose "Don\'t count my visit" under the "Cookie settings" link at the bottom of every page. If your browser sends a Global Privacy Control or Do Not Track signal, they stay off unless you turn them on yourself. The cookie policy has the details.',
        ),
      ],
    },
    {
      heading: "How long do we keep it?",
      blocks: [
        p(
          `Quote requests that do not turn into a job are deleted within ${quoteRetentionMonths} months. If you become a customer, we keep job and billing records for as long as tax and business laws require, and then delete them. Bookings made online are deleted from our booking database automatically ${business.booking?.keepDays ?? 30} days after the visit, or right away if the booking is cancelled. A repeat plan is kept while it runs and deleted when it is stopped. A "due again" reminder is deleted once we send it, if you cancel the booking, or about four months after it was due, whichever comes first. Your referral link and its details are deleted a year after your last booking or referral. A gift certificate, with the buyer's phone number, is kept until it is used up or refunded.${membershipShown() ? " A home care membership's visit schedule is deleted when it stops; its payment record is kept like other billing records." : ""} The email we get about each booking is kept and deleted like a quote request. Reviews stay on the site until you ask us to take yours down, and we do that right away.`,
        ),
      ],
    },
    {
      heading: "What can you ask us to do?",
      blocks: [
        p(`Wherever you live, you can ask us to:`),
        ul(
          "Tell you what information we have about you",
          "Correct anything that is wrong",
          "Delete your information, unless we must keep it by law or for work we have done for you",
          "Stop contacting you",
        ),
        p(
          `To ask, ${contactLine}. We will confirm it is you before we act, reply within 45 days, and never charge you or treat you differently for asking.`,
        ),
      ],
    },
    {
      heading: "How do we protect it?",
      blocks: [
        p(
          "The site only works over a secure (HTTPS) connection, the quote form is checked for spam, and only the people who run the business can see your requests. No system is perfectly secure, so please do not send anything through the form that you would not want to share, such as payment card numbers.",
        ),
        p(
          "The cancel link on a booking confirmation shows only the job, its price, the day and the arrival window, never your name or address. Anyone with the link can cancel the booking or stop its plan, so keep it to yourself. Our own calendar page is protected by a password.",
        ),
      ],
    },
    {
      heading: "Is this site for children?",
      blocks: [
        p(
          "No. This site is for adults arranging work on their homes. We do not knowingly collect information from children under 13. If you think a child has sent us information, contact us and we will delete it.",
        ),
      ],
    },
    {
      heading: "What happens if this policy changes?",
      blocks: [
        p(
          'We will post the new version on this page and change the "Last updated" date at the top. If a change affects how we use information you already gave us, we will ask you first.',
        ),
      ],
    },
  ],
};

export const termsOfUse: LegalDoc = {
  updated: "2026-12-04",
  sections: [
    {
      heading: "Who are these terms with?",
      blocks: [
        p(
          `These terms are between you and ${who}, based in ${business.baseCity}, ${business.state}. By using this website, you agree to them. If you do not agree, please do not use the site.`,
        ),
      ],
    },
    {
      heading: "Are the prices on this site final?",
      blocks: [
        p(
          "A price you book online is set for the job you describe: your home's size and stories, or the number, size or hours you pick, plus the extras, plan and trip fee shown. If the job matches what you entered, that is the price. If it does not, for example the home is larger or taller, or there are more panels or vents, we tell you the new price before we start, and you can say no and cancel at no charge.",
        ),
        p(
          "Other prices and price ranges on this site are guides to help you plan, not offers. For those, your price is set when we confirm it for your home and job, after seeing the home or photos of it. Damage we find on the day can change the work needed; if so, we will tell you before doing extra work.",
        ),
      ],
    },
    {
      id: "plans",
      heading: "How do repeat plans work?",
      blocks: [
        ul(
          "A plan books your first visit, then repeats on the same weekday and arrival window, as often as you picked.",
          "Each visit costs the plan price shown when you booked. Nothing is charged when you book.",
          `You can stop a plan at any time with the link on your confirmation or by ${business.phone.texts ? "calling or texting" : "calling"} us. There is no fee to stop.`,
          `Plans that come more often than twice a year are only for homes within about ${zoneMiles[0]} miles of ${business.baseCity}.`,
          "If a visit falls on a day we cannot work, because of weather or safety, we contact you to move it.",
          "If we need to change a plan's price, we tell you before the next visit, and you can stop the plan.",
          ...(secondPlan
            ? [
                `Once a home has two or more plans with us, each plan's visits cost ${secondPlan.percent}% less. If only one plan is left, it goes back to its full price.`,
              ]
            : []),
          ...(prepayYear
            ? [
                `You can pay for a plan's first year up front when you book. Every visit that year then costs another ${prepayYear.percent}% less. You pay at the first visit. If you stop the plan, we refund the visits that year you did not get.`,
              ]
            : []),
        ),
      ],
    },
    ...(membershipShown()
      ? [
          {
            id: "membership",
            heading: "How does the home care membership work?",
            blocks: [ul(...membershipRules())],
          },
        ]
      : []),
    {
      id: "gift-certificates",
      heading: "How do gift certificates work?",
      blocks: [
        ul(
          "We issue a gift certificate once the buyer has paid. It comes as a link the buyer can send or print.",
          "Gift certificates never expire and have no fees.",
          "They work for any job we do. Use one when you book online with its code, or tell us the code at the job. What is not used stays on it for next time.",
          `If less than ${formatMoney(CASH_BACK_UNDER)} is left on one, we pay it to you in cash if you ask.`,
          `If the link is lost, ${business.phone.texts ? "call or text" : "call"} us and we will send it again.`,
          "Apart from that, gift certificates are not exchanged for cash unless the law requires it.",
        ),
      ],
    },
    ...(neighborDiscount > 0
      ? [
          {
            id: "neighbor-deal",
            heading: "How does the neighbor deal work?",
            blocks: [
              ul(
                "After you book a job online, you get a link to share with neighbors.",
                `When a neighbor in the same ZIP code books a job for the same day with your link, ${formatMoney(neighborDiscount)} comes off each of the two bookings.`,
                "Each booking gets the discount once. It is not paid out as cash.",
                "If one of the two bookings is cancelled, the other keeps its discount.",
              ),
            ],
          },
        ]
      : []),
    ...(referral
      ? [
          {
            id: "referrals",
            heading: "How do referrals work?",
            blocks: [
              ul(
                "After you book a job online, you get your own referral link.",
                `A friend who books a job online with your link gets ${referral.friendPercent}% off that job. Using your own link does not count.`,
                `For each friend who books, you get ${referral.referrerPercent}% off your next job, one job per friend. It comes off when you book online with the same phone number, or tell us when you book by phone.`,
                "Referral discounts are not paid out as cash. If your friend cancels, the discount it earned you is removed.",
                "We never give discounts or anything else in return for reviews.",
              ),
            ],
          },
        ]
      : []),
    {
      heading: "Does a quote request or quote visit commit me to anything?",
      blocks: [
        p(
          "No, and it does not commit us either. After a quote, you decide whether to book the work. We may decline a job, for example if it is outside our service area or something we do not do. Booked dates can move because of weather or safety; we will let you know as soon as we can.",
        ),
      ],
    },
    {
      id: "booking",
      heading: "What if I book online?",
      blocks: [
        ul(
          "When you book a job, we do the job you booked at the price shown, as long as the job matches what you entered.",
          `On a quote visit, we come to your home, look at the job and give you a price.${business.freeQuotes ? " The visit is free." : ""} You decide afterwards whether to book the work. Quote visits are for homes within about ${zoneMiles[0]} miles of ${business.baseCity}.`,
          "Nothing is charged when you book.",
          `You pick a ${windowHours}-hour arrival window, and we arrive within it. If something will make us late, we will contact you.`,
          `You can cancel at any time before your arrival window starts, with the link on your confirmation or by ${business.phone.texts ? "calling or texting" : "calling"} us. There is no fee to cancel.`,
          "We may need to move a visit because of rain, wind or other safety reasons, or decline it if the home is outside our service area or the job is not one we do. If so, we will contact you to find another time.",
          "You do not need to be home. Please make sure we can reach the gutters or the job on the day, for example by leaving a gate unlocked or adding a gate code to your notes. For work inside the home, such as dryer vents or inside windows, tell us in your notes how we can get in.",
        ),
      ],
    },
    {
      heading: "What terms cover the work itself?",
      blocks: [p(workTermsText())],
    },
    {
      heading: "Is the information in the guides advice for my home?",
      blocks: [
        p(
          "The guides and answers on this site are general information about gutters and home care in the Bay Area. Every home is different. Use them to understand the topic, not as instructions for work on your own home. Working on ladders and roofs is dangerous; if you do it yourself, you do so at your own risk.",
        ),
      ],
    },
    {
      heading: "What should I not do on this site?",
      blocks: [
        ul(
          "Send false information, or information about someone else without their permission",
          "Send spam, harmful files or automated requests through the forms",
          "Try to break into, overload or interfere with the site",
          "Copy the site's text, logo or design for your own business",
        ),
      ],
    },
    {
      heading: "Who owns the photos and messages I send?",
      blocks: [
        p(
          "You do. By sending them, you confirm you are allowed to, and you let us use them to answer your request and do the job. We will not publish your photos, your home or your name without asking you first.",
        ),
      ],
    },
    {
      heading: "Who owns the content of this site?",
      blocks: [
        p(
          `The text, logo, graphics and design of this site belong to ${name} and are protected by copyright and trademark law. You may share links to any page and quote short parts with a link back. The fonts are used under the SIL Open Font License.`,
        ),
      ],
    },
    {
      heading: "What about links to other sites?",
      blocks: [
        p(
          "Some links go to other websites, such as Google. We do not control those sites and are not responsible for their content or how they handle your information.",
        ),
      ],
    },
    {
      heading: "What are the limits of our responsibility for this website?",
      blocks: [
        p(
          `We work to keep this site accurate and available, but we provide it "as is", without promises that it will always be error-free or online. To the extent the law allows, ${name} is not responsible for losses that come from using the website's general information. This does not limit any rights you have under California law that cannot be limited, and it does not change what we owe you under an agreement for work.`,
        ),
      ],
    },
    {
      heading: "Which law applies?",
      blocks: [
        p(
          "California law applies to these terms. Any dispute about this website will be handled in the state or federal courts located in California, unless the law gives you the right to bring it somewhere else.",
        ),
      ],
    },
    {
      heading: "Can these terms change?",
      blocks: [
        p(
          `Yes. We will post the new version on this page with a new date. The terms in place when you used the site apply to that use. Questions? ${contactLine.charAt(0).toUpperCase()}${contactLine.slice(1)}.`,
        ),
      ],
    },
  ],
};

export const cookiePolicy: LegalDoc = {
  updated: "2026-12-04",
  sections: [
    {
      heading: "Does this site use cookies?",
      blocks: [
        p(
          `Not for visitors. ${name} does not set cookies for people using this website. There are no advertising, social media or tracking cookies, and no embedded videos, maps or chat widgets that could set their own.`,
        ),
        p(
          `The one cookie on the site is "gg_owner", a sign-in cookie for the owner's calendar page. Only the business owner gets it, when they sign in with the owner password. It is needed for that page to work, is sent only to the calendar's own server address, and lasts 30 days or until the owner signs out.`,
        ),
      ],
    },
    {
      heading: "What does the site store in my browser?",
      blocks: [
        p(
          "Two small settings, kept in your browser's local storage. They stay on your device and are never sent to us:",
        ),
        table(
          "What the site stores in your browser",
          ["Name", "What it is for", "How long it stays"],
          [
            [
              "gg-consent-v1",
              "Remembers whether you turned analytics off or back on",
              "Until you clear it or change your choice",
            ],
            [
              "gg-rain-ready-v1",
              "Remembers which rain-ready checklist items you ticked",
              "Until you clear it or untick the items",
            ],
          ],
        ),
      ],
    },
    {
      heading: "What analytics do you use?",
      blocks: [
        p(
          "Vercel Web Analytics, which counts page views and the pages people come from, and Vercel Speed Insights, which measures how fast pages load. Both are made by Vercel, the company that hosts this site. They do not set cookies and are not used to identify you or follow you to other sites. We cut off anything after the question mark in a page address before it is sent to them.",
        ),
        p(
          'They count your visit unless you choose "Don\'t count my visit" in the cookie settings. If your browser sends a Global Privacy Control or Do Not Track signal, we treat that as a no until you say otherwise.',
        ),
      ],
    },
    {
      heading: "How do I change my choice?",
      blocks: [
        p(
          'Use the "Cookie settings" button below or at the bottom of any page. If you clear this site\'s data in your browser, your choice is cleared too, and visits are counted again unless your browser sends a Global Privacy Control or Do Not Track signal.',
        ),
      ],
    },
  ],
};

export const accessibilityStatement: LegalDoc = {
  updated: "2026-12-03",
  sections: [
    {
      heading: "What have we done to make the site accessible?",
      blocks: [
        ul(
          "Every page works with a keyboard alone, with a visible focus outline and a skip link to the main content",
          "Text and buttons meet WCAG AA color contrast, and text can be zoomed to 200% without breaking the layout",
          "Headings, landmarks and labels are marked up for screen readers; decorative graphics are hidden from them",
          "Forms have visible labels, say which fields are required, and explain errors in words, with a list of problems at the top",
          "Animations are turned off when your device asks for reduced motion",
          "The phone number is on every page for anyone who would rather call",
        ),
      ],
    },
    {
      heading: "What are the known limits?",
      blocks: [
        p(
          "Links to other websites, such as Google, follow those sites' own accessibility. If you find anything on this site that is hard to use, we want to know.",
        ),
      ],
    },
    {
      heading: "How do I report a problem?",
      blocks: [
        p(
          `Please ${contactLine}. Tell us the page and what went wrong, and we will help you get what you need another way while we fix it.`,
        ),
      ],
    },
  ],
};

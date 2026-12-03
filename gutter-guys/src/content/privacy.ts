/**
 * Privacy policy. Plain language. TODO(owner): have this reviewed, and
 * update it if you add cookies, ads, a CRM or other tools.
 */
import { business } from "@config/business";
import { p, ul, type ContentSection } from "./types";

const contactLine = business.email
  ? `Call ${business.phone.display} or email ${business.email}.`
  : `Call ${business.phone.display}.`;

export const privacySections: ContentSection[] = [
  {
    heading: "What information do we collect?",
    blocks: [
      p("Only what you choose to send us through the quote form or by phone:"),
      ul(
        "Your name, phone number and email address",
        "Your address or city",
        "The service you need and any message you write",
        "Photos you attach",
      ),
    ],
  },
  {
    heading: "How do we use it?",
    blocks: [
      p(
        "To reply to your request, give you a price, schedule and do the work, and follow up about that work. We do not sell your information, and we do not use it for unrelated marketing.",
      ),
    ],
  },
  {
    heading: "How is a quote request sent?",
    blocks: [
      p(
        "When you submit the form, your request and photos are sent to us by email through Resend, an email delivery service. The website itself does not keep a copy in a database, and it does not write your details to its logs.",
      ),
    ],
  },
  {
    heading: "Does this site use cookies or tracking?",
    blocks: [
      p(
        "The site uses Vercel Web Analytics and Speed Insights to count page views and measure how fast pages load. They do not use cookies and do not identify you personally. There are no advertising trackers.",
      ),
      p(
        "The rain-ready checklist remembers which items you ticked in your own browser's storage. That stays on your device and is never sent to us.",
      ),
    ],
  },
  {
    heading: "Can you ask us to delete your information?",
    blocks: [p(`Yes. ${contactLine} We will delete your quote request and any photos you sent, unless we need them for work we have done for you.`)],
  },
];

export const privacyUpdated = "2026-12-03";

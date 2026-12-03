/**
 * Privacy policy text. Plain-language starting point, not legal advice.
 * TODO(owner): have this reviewed, and fill in how long you keep requests.
 */
export const privacyLastUpdated = "2026-12-03";

export const privacySections: { heading: string; paragraphs?: string[]; list?: string[] }[] = [
  {
    heading: "What information do we collect?",
    paragraphs: ["When you request a quote, we collect what you type into the form:"],
    list: [
      "Your name, and the phone number and/or email address you give us",
      "Your street address or ZIP code",
      "Details about your home (type, rough size) and when you would like the work done",
      "Any notes you add",
    ],
  },
  {
    heading: "How do we use it?",
    paragraphs: [
      "Only to respond to your request: to confirm details, give you a quote and arrange the work if you go ahead. We do not sell your information, and we do not share it for advertising.",
    ],
  },
  {
    heading: "Which services handle it?",
    list: [
      "Vercel hosts this website.",
      "Resend delivers quote requests from the website to our inbox by email.",
      "Vercel Web Analytics and Speed Insights measure page visits and page speed in aggregate. They do not use cookies.",
    ],
  },
  {
    heading: "How long do we keep it?",
    paragraphs: [
      "We keep quote requests only as long as we need them to respond to you and to keep reasonable business records.",
    ],
  },
  {
    heading: "What are your choices?",
    paragraphs: [
      "You can ask us what information we have about you, or ask us to delete it, by calling us. We will not treat you differently for asking.",
    ],
  },
  {
    heading: "Changes to this policy",
    paragraphs: ["If we change how we handle information, we will update this page and the date below."],
  },
];

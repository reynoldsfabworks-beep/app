/**
 * Quote form copy and options. Never show prices here.
 */

export const quoteCopy = {
  steps: ["Location", "Your home", "Timing & contact", "Done"],
  location: {
    legend: "Where is your home?",
    label: "Street address or ZIP code",
    hint: "A ZIP code is enough to start.",
    served: (city: string) => `We serve your area. Golden Gate Gutters cleans gutters in ${city}.`,
    unknown: "Not sure yet. Send your details and we'll check.",
  },
  home: {
    typeLegend: "What type of home is it?",
    sizeLegend: "Roughly how big is it?",
  },
  timing: {
    legend: "When would you like the work done?",
  },
  contact: {
    legend: "How should we reach you?",
    nameLabel: "Your name",
    phoneLabel: "Phone",
    emailLabel: "Email",
    contactHint: "Give us a phone number, an email, or both.",
    notesLabel: "Anything else we should know? (optional)",
    notesHint: "For example: gate code, pets, or trees over the roof.",
  },
  done: {
    title: (name: string) => `Thanks, ${name}. We have your request.`,
    body: "We will follow up to confirm a few details and give you a quote.",
  },
  errors: {
    generic: "Something went wrong sending your request. Please try again, or call us.",
    rateLimited: "We received several requests from you in a short time. Please wait a few minutes or call us.",
  },
  privacyNote: "We only use these details to respond to your request.",
} as const;

export const homeTypes = [
  { value: "one-story", label: "One story" },
  { value: "two-story", label: "Two story" },
  { value: "three-story", label: "Three story" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const homeSizes = [
  { value: "small", label: "Smaller home (under about 1,500 sq ft)" },
  { value: "medium", label: "Medium home (about 1,500 to 2,500 sq ft)" },
  { value: "large", label: "Larger home (over about 2,500 sq ft)" },
  { value: "not-sure", label: "Not sure" },
] as const;

export const timingOptions = [
  { value: "soon", label: "As soon as possible" },
  { value: "month", label: "Within the next month" },
  { value: "before-rain", label: "Before the rainy season" },
  { value: "flexible", label: "I'm flexible" },
] as const;

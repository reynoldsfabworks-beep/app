import { z } from "zod";
import { business } from "@config/business";
import { enabledServices } from "@config/services";
import { MAX_SQFT, MIN_SQFT } from "./estimate";

/** Add-ons that can be booked: priced in config and the service is offered. */
export const bookableAddOns = Object.entries(business.pricing.addOns)
  .filter(([slug]) => enabledServices.some((s) => s.slug === slug))
  .map(([slug, a]) => ({ slug, ...a }));

const phoneDigits = (v: string) => v.replace(/\D/g, "");

export const homeSchema = z.object({
  stories: z.union([z.literal(1), z.literal(2), z.literal(3)], {
    error: "Please choose how many stories your home has.",
  }),
  sqft: z
    .number({ error: "Please enter your home's size in square feet." })
    .int("Please enter a whole number of square feet.")
    .min(
      MIN_SQFT,
      `Please enter at least ${MIN_SQFT.toLocaleString("en-US")} square feet.`,
    )
    .max(
      MAX_SQFT,
      `For homes over ${MAX_SQFT.toLocaleString("en-US")} square feet, please call or request a quote.`,
    ),
  addOns: z
    .record(z.string(), z.number().int().min(0).max(40))
    .default({})
    .transform((r) =>
      Object.fromEntries(
        Object.entries(r).filter(
          ([slug, n]) => n > 0 && bookableAddOns.some((a) => a.slug === slug),
        ),
      ),
    ),
});

export const bookingSchema = homeSchema.extend({
  slot: z
    .string({ error: "Please pick a day and arrival window." })
    .regex(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/,
      "Please pick a day and arrival window.",
    ),
  name: z
    .string()
    .trim()
    .min(1, "Please tell us your name.")
    .max(100, "That name is too long."),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (v) => phoneDigits(v).length >= 10 && phoneDigits(v).length <= 11,
      "Please enter a 10-digit phone number.",
    ),
  email: z
    .email("Please enter a valid email address.")
    .max(200, "That email address is too long."),
  street: z
    .string()
    .trim()
    .min(3, "Please enter the street address of the home.")
    .max(120, "That address is too long."),
  city: z
    .string()
    .trim()
    .min(2, "Please enter the city.")
    .max(60, "That city name is too long."),
  zip: z
    .string()
    .trim()
    .regex(/^\d{5}(-\d{4})?$/, "Please enter a 5-digit ZIP code."),
  notes: z
    .string()
    .trim()
    .max(500, "Please keep notes under 500 characters.")
    .default(""),
  consent: z.literal("yes", {
    error: "Please tick the box to agree to the booking terms.",
  }),
  /** Honeypot: people never see or fill this. */
  company: z.string().max(200).default(""),
});

export type BookingData = z.infer<typeof bookingSchema>;

/** Field order, so the error list reads top to bottom. */
export const bookingFieldOrder = [
  "stories",
  "sqft",
  "slot",
  "name",
  "phone",
  "email",
  "street",
  "city",
  "zip",
  "notes",
  "consent",
] as const;

export type BookingField = (typeof bookingFieldOrder)[number];

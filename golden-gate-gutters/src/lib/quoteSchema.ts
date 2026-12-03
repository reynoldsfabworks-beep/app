import { z } from "zod";
import { homeSizes, homeTypes, timingOptions } from "@/content/quote";

const values = <T extends readonly { value: string }[]>(opts: T) =>
  opts.map((o) => o.value) as [T[number]["value"], ...T[number]["value"][]];

const phonePattern = /^[0-9()+.\-\s]{7,20}$/;

export const quoteSchema = z
  .object({
    location: z
      .string()
      .trim()
      .min(3, "Enter your street address or ZIP code.")
      .max(200, "Please keep this under 200 characters."),
    homeType: z.enum(values(homeTypes), { error: "Choose the type of home." }),
    homeSize: z.enum(values(homeSizes), { error: "Choose a rough size." }),
    timing: z.enum(values(timingOptions), { error: "Choose a timing option." }),
    name: z.string().trim().min(1, "Enter your name.").max(100, "Please keep your name under 100 characters."),
    phone: z
      .string()
      .trim()
      .max(20)
      .refine((v) => v === "" || phonePattern.test(v), "Enter a valid phone number.")
      .optional()
      .default(""),
    email: z
      .union([z.literal(""), z.email("Enter a valid email address.").max(200)])
      .optional()
      .default(""),
    notes: z.string().trim().max(1000, "Please keep notes under 1,000 characters.").optional().default(""),
    /** Honeypot. Real people never see or fill this field. */
    company: z.string().max(200).optional().default(""),
  })
  .refine((d) => d.phone !== "" || d.email !== "", {
    message: "Give us a phone number or an email so we can reach you.",
    path: ["phone"],
  });

export type QuoteInput = z.input<typeof quoteSchema>;
export type QuoteData = z.output<typeof quoteSchema>;

/** Fields validated on each wizard step. */
export const stepFields = {
  0: ["location"],
  1: ["homeType", "homeSize"],
  2: ["timing", "name", "phone", "email", "notes"],
} as const satisfies Record<number, readonly (keyof QuoteInput)[]>;

export function isSpam(data: Pick<QuoteInput, "company">): boolean {
  return Boolean(data.company && data.company.trim() !== "");
}

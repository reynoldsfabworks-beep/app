import * as z from "zod";
import { enabledServices, handyman } from "@config/services";

export const NOT_SURE = "not-sure";

export const serviceOptions = [
  ...enabledServices.map((s) => ({ value: s.slug, label: s.name })),
  ...(handyman.enabled ? [{ value: handyman.slug, label: handyman.name }] : []),
  { value: NOT_SURE, label: "Not sure yet" },
];

export const MAX_PHOTOS = 3;
/** Vercel functions accept request bodies up to 4.5 MB, so photos are capped (and shrunk in the browser first). */
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
export const PHOTO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];

const phoneDigits = (v: string) => v.replace(/\D/g, "");

export const quoteSchema = z
  .object({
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
        (v) =>
          v === "" ||
          (phoneDigits(v).length >= 10 && phoneDigits(v).length <= 11),
        {
          message: "Please enter a 10-digit phone number.",
        },
      ),
    email: z.union([
      z.literal(""),
      z.email("Please enter a valid email address.").max(200),
    ]),
    location: z
      .string()
      .trim()
      .min(2, "Please tell us your city or ZIP code.")
      .max(120),
    service: z.enum(
      serviceOptions.map((o) => o.value) as [string, ...string[]],
      {
        error: "Please choose a service.",
      },
    ),
    message: z
      .string()
      .trim()
      .max(2000, "Please keep the message under 2,000 characters."),
    /** The visitor ticked "I agree to be contacted about this request". Required. */
    consent: z.literal("yes", {
      error: "Please tick the box so we can contact you about your request.",
    }),
    /** Honeypot: hidden from people, filled in by bots. */
    company: z.string().max(200),
    /** Optional summary carried over from the instant estimate. */
    estimate: z.string().trim().max(300),
    /** Where the form was sent from, for analytics. */
    source: z.string().trim().max(60),
  })
  .refine((d) => d.phone !== "" || d.email !== "", {
    message: "Please give us a phone number or an email so we can reply.",
    path: ["phone"],
    // Check this even when other fields have errors, so every problem shows at once.
    when: (payload) =>
      !payload.issues.some(
        (i) => i.path?.[0] === "phone" || i.path?.[0] === "email",
      ),
  });

export type QuoteData = z.infer<typeof quoteSchema>;

const text = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");

/** Reads the text fields from a submitted form (missing fields become ""). */
export function fieldsFromFormData(
  form: FormData,
): Record<keyof QuoteData, string> {
  return {
    name: text(form.get("name")),
    phone: text(form.get("phone")),
    email: text(form.get("email")).trim(),
    location: text(form.get("location")),
    consent: text(form.get("consent")),
    service: text(form.get("service")),
    message: text(form.get("message")),
    company: text(form.get("company")),
    estimate: text(form.get("estimate")),
    source: text(form.get("source")),
  };
}

export type PhotoCheck =
  | { ok: true; photos: File[] }
  | { ok: false; message: string };

/** Validates uploaded photos: count, type and total size. Empty file inputs are ignored. */
export function checkPhotos(entries: FormDataEntryValue[]): PhotoCheck {
  const photos = entries.filter(
    (e): e is File => typeof e !== "string" && e.size > 0,
  );
  if (photos.length > MAX_PHOTOS)
    return { ok: false, message: `Please attach up to ${MAX_PHOTOS} photos.` };
  if (photos.some((p) => !PHOTO_TYPES.includes(p.type))) {
    return {
      ok: false,
      message: "Photos must be JPEG, PNG, WebP or HEIC images.",
    };
  }
  const total = photos.reduce((sum, p) => sum + p.size, 0);
  if (total > MAX_PHOTO_BYTES)
    return {
      ok: false,
      message: "Photos are too large. Please attach smaller or fewer photos.",
    };
  return { ok: true, photos };
}

export function isSpam(d: Pick<QuoteData, "company">): boolean {
  return d.company.trim() !== "";
}

"use client";

import { useEffect, useId, useRef, useState } from "react";
import { business } from "@config/business";
import { offers } from "@config/offers";
import { trackEvent } from "@/lib/analytics";
import {
  MAX_PHOTO_BYTES,
  MAX_PHOTOS,
  checkPhotos,
  fieldsFromFormData,
  quoteSchema,
  serviceOptions,
} from "@/lib/quoteSchema";

type Errors = Partial<
  Record<
    | "name"
    | "phone"
    | "email"
    | "location"
    | "service"
    | "message"
    | "photos"
    | "consent",
    string
  >
>;

/** The order fields appear in, so the error list reads top to bottom. */
const fieldOrder: (keyof Errors)[] = [
  "name",
  "phone",
  "email",
  "location",
  "service",
  "message",
  "photos",
  "consent",
];
type Status = "idle" | "sending" | "sent" | "failed";

const MAX_EDGE = 1600;

/**
 * Re-saves a photo in the browser: shrinks it so uploads stay small, and drops
 * hidden metadata such as GPS location. Falls back to the original file.
 */
async function shrinkPhoto(file: File): Promise<File> {
  if (typeof createImageBitmap !== "function") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas
      .getContext("2d")
      ?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82),
    );
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", {
      type: "image/jpeg",
    });
  } catch {
    return file;
  }
}

/** Hints for quote forms on the business pages, by `source`. */
const businessForms: Record<string, { message: string; photos: string }> = {
  storefront: {
    message:
      "For example: how many panes, how high the glass goes, inside or outside, and how often.",
    photos: "Photos of your storefront",
  },
  community: {
    message:
      "For example: how many buildings and stories, which jobs (gutters, windows, walkways, trash areas, dryer vents) and how often.",
    photos: "Photos of the property",
  },
};

const inputClass =
  "mt-2 block min-h-12 w-full rounded-lg border-2 border-line bg-white px-3 py-2 text-base text-navy aria-invalid:border-red-700";

/**
 * Quote request form. Without JavaScript it posts straight to /api/quote and
 * lands on /quote/sent. With JavaScript it validates as you go, shrinks
 * photos before upload, and shows the success message in place.
 */
export function QuoteForm({
  source = "quote-page",
  defaultService = "",
}: {
  source?: string;
  /** Service picked to start with; a ?service= link still wins. */
  defaultService?: string;
}) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [failMessage, setFailMessage] = useState("");
  const [service, setService] = useState(defaultService);
  // Business pages ask about their property, not a home's gutters.
  const kind = businessForms[source];

  // Carry over the service (?service=) from links on other pages.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // A /book?offer= link (from a listing or post) names an offer instead.
    const s =
      params.get("service") ??
      offers.find((o) => o.id === params.get("offer"))?.service;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the URL after hydration
    if (s && serviceOptions.some((o) => o.value === s)) setService(s);
    // From the ZIP code box on other pages. The field is uncontrolled.
    const place = params.get("location")?.trim().slice(0, 120);
    const field = formRef.current?.elements.namedItem("location");
    if (place && field instanceof HTMLInputElement && !field.value)
      field.value = place;
  }, []);

  useEffect(() => {
    if (status === "sent") successRef.current?.focus();
  }, [status]);

  const fieldId = (name: string) => `${uid}-${name}`;
  const describedBy = (name: keyof Errors, hint?: boolean) =>
    [
      errors[name] ? `${fieldId(name)}-error` : "",
      hint ? `${fieldId(name)}-hint` : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    const parsed = quoteSchema.safeParse(fieldsFromFormData(data));
    const next: Errors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]) as keyof Errors;
        if (!next[key]) next[key] = issue.message;
      }
    }

    setStatus("sending");
    const shrunk = await Promise.all(
      data
        .getAll("photos")
        .filter((p): p is File => typeof p !== "string" && p.size > 0)
        .map(shrinkPhoto),
    );
    const photoCheck = checkPhotos(shrunk);
    if (!photoCheck.ok) next.photos = photoCheck.message;

    setErrors(next);
    if (Object.keys(next).length > 0) {
      setStatus("idle");
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    data.delete("photos");
    for (const p of shrunk) data.append("photos", p);

    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        issues?: { path: string; message: string }[];
      };
      if (res.ok && body.ok) {
        trackEvent({
          name: "Quote Submitted",
          props: {
            service: String(data.get("service")),
            photos: shrunk.length,
            source,
          },
        });
        setStatus("sent");
        return;
      }
      if (res.status === 400 && body.issues) {
        const serverErrors: Errors = {};
        for (const i of body.issues)
          serverErrors[i.path as keyof Errors] ??= i.message;
        setErrors(serverErrors);
        setStatus("idle");
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }
      setFailMessage(
        res.status === 429
          ? "You have sent a few requests in a short time. Please wait a few minutes, or give us a call."
          : "Your request could not be sent right now.",
      );
      setStatus("failed");
    } catch {
      setFailMessage(
        "Your request could not be sent. Please check your connection.",
      );
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <div
        className="rounded-card bg-white p-6 ring-2 ring-navy sm:p-8"
        role="status"
      >
        <h2 ref={successRef} tabIndex={-1} className="text-3xl">
          Thanks, we got your request
        </h2>
        <p className="mt-3 text-lg">
          {business.name} will get back to you using the phone number or email
          you gave us. If it is urgent, call{" "}
          <a
            href={`tel:${business.phone.e164}`}
            className="font-semibold underline"
          >
            {business.phone.display}
          </a>
          .
        </p>
      </div>
    );
  }

  const errorList = fieldOrder
    .filter((k) => errors[k])
    .map((k) => [k, errors[k]] as [keyof Errors, string]);

  return (
    <form
      ref={formRef}
      action="/api/quote"
      method="post"
      encType="multipart/form-data"
      noValidate
      onSubmit={onSubmit}
      className="grid gap-6 rounded-card bg-white p-5 ring-1 ring-line sm:p-8"
    >
      <div ref={summaryRef} tabIndex={-1} aria-live="assertive">
        {errorList.length > 0 ? (
          <div className="rounded-lg border-2 border-red-700 bg-red-50 p-4">
            <h2 className="font-display text-lg text-red-900">
              Please check{" "}
              {errorList.length === 1 ? "this field" : "these fields"}:
            </h2>
            <ul className="mt-2 grid gap-1">
              {errorList.map(([k, msg]) => (
                <li key={k}>
                  <a href={`#${fieldId(k)}`} className="text-red-900 underline">
                    {msg}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {status === "failed" ? (
          <div className="rounded-lg border-2 border-navy bg-off-white p-4">
            <p className="font-semibold">{failMessage}</p>
            <p className="mt-1">
              Please call{" "}
              <a
                href={`tel:${business.phone.e164}`}
                className="font-semibold underline"
              >
                {business.phone.display}
              </a>{" "}
              and we will take your details over the phone.
            </p>
          </div>
        ) : null}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={fieldId("name")} className="font-semibold">
            Your name <span className="font-normal text-steel">(required)</span>
          </label>
          <input
            id={fieldId("name")}
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy("name")}
            className={inputClass}
          />
          <FieldError id={`${fieldId("name")}-error`} message={errors.name} />
        </div>

        <div>
          <label htmlFor={fieldId("phone")} className="font-semibold">
            Phone
          </label>
          <input
            id={fieldId("phone")}
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            maxLength={30}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={describedBy("phone", true)}
            className={inputClass}
          />
          <p
            id={`${fieldId("phone")}-hint`}
            className="mt-1 text-sm text-steel"
          >
            A phone number or an email is required.
          </p>
          <FieldError id={`${fieldId("phone")}-error`} message={errors.phone} />
        </div>

        <div>
          <label htmlFor={fieldId("email")} className="font-semibold">
            Email
          </label>
          <input
            id={fieldId("email")}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={200}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy("email")}
            className={inputClass}
          />
          <FieldError id={`${fieldId("email")}-error`} message={errors.email} />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={fieldId("location")} className="font-semibold">
            City or ZIP code{" "}
            <span className="font-normal text-steel">(required)</span>
          </label>
          <input
            id={fieldId("location")}
            name="location"
            autoComplete="address-level2"
            required
            maxLength={120}
            aria-invalid={errors.location ? true : undefined}
            aria-describedby={describedBy("location", true)}
            className={inputClass}
          />
          <p
            id={`${fieldId("location")}-hint`}
            className="mt-1 text-sm text-steel"
          >
            No street address yet. We only ask for it when we book a visit.
          </p>
          <FieldError
            id={`${fieldId("location")}-error`}
            message={errors.location}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={fieldId("service")} className="font-semibold">
            Service <span className="font-normal text-steel">(required)</span>
          </label>
          <select
            id={fieldId("service")}
            name="service"
            required
            value={service}
            onChange={(e) => setService(e.target.value)}
            aria-invalid={errors.service ? true : undefined}
            aria-describedby={describedBy("service")}
            className={inputClass}
          >
            <option value="">Choose a service</option>
            {serviceOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <FieldError
            id={`${fieldId("service")}-error`}
            message={errors.service}
          />
        </div>

        <input type="hidden" name="source" value={source} />

        <div className="sm:col-span-2">
          <label htmlFor={fieldId("message")} className="font-semibold">
            What do you need done?{" "}
            <span className="font-normal text-steel">(optional)</span>
          </label>
          <textarea
            id={fieldId("message")}
            name="message"
            rows={4}
            maxLength={2000}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={describedBy("message", true)}
            className={inputClass}
          />
          <p
            id={`${fieldId("message")}-hint`}
            className="mt-1 text-sm text-steel"
          >
            {kind
              ? kind.message
              : "For example: how many stories, big trees over the roof, a handyman job you need, or what days suit you."}
          </p>
          <FieldError
            id={`${fieldId("message")}-error`}
            message={errors.message}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={fieldId("photos")} className="font-semibold">
            {kind ? kind.photos : "Photos of your gutters"}{" "}
            <span className="font-normal text-steel">
              (optional, up to {MAX_PHOTOS})
            </span>
          </label>
          <input
            id={fieldId("photos")}
            name="photos"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            multiple
            aria-invalid={errors.photos ? true : undefined}
            aria-describedby={describedBy("photos", true)}
            className="mt-2 block w-full rounded-lg border-2 border-dashed border-line bg-off-white px-3 py-3 text-base file:mr-3 file:min-h-10 file:rounded-md file:border-0 file:bg-navy file:px-4 file:font-semibold file:text-white"
          />
          <p
            id={`${fieldId("photos")}-hint`}
            className="mt-1 text-sm text-steel"
          >
            JPEG, PNG, WebP or HEIC, up to {MAX_PHOTO_BYTES / 1024 / 1024} MB in
            total. Photos are resized before sending, which also removes hidden
            location data.
          </p>
          <FieldError
            id={`${fieldId("photos")}-error`}
            message={errors.photos}
          />
        </div>
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            id={fieldId("consent")}
            name="consent"
            type="checkbox"
            value="yes"
            required
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={describedBy("consent", true)}
            className="mt-1 size-6 shrink-0 accent-navy"
          />
          <label htmlFor={fieldId("consent")} className="font-semibold">
            I agree that {business.name} may contact me by phone, text or email
            about this request.{" "}
            <span className="font-normal text-steel">(required)</span>
          </label>
        </div>
        <p
          id={`${fieldId("consent")}-hint`}
          className="mt-1 pl-9 text-sm text-steel"
        >
          We use your details only for this request, never for unrelated
          marketing. See the{" "}
          <a href="/privacy" className="underline">
            privacy policy
          </a>
          .
        </p>
        <FieldError
          id={`${fieldId("consent")}-error`}
          message={errors.consent}
        />
      </div>

      {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor={fieldId("company")}>Company (leave this empty)</label>
        <input
          id={fieldId("company")}
          name="company"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-sky px-6 font-semibold text-navy hover:bg-sky-deep disabled:opacity-70"
        >
          {status === "sending" ? "Sending..." : "Send quote request"}
        </button>
        <p className="text-sm text-steel">
          By sending, you agree to the{" "}
          <a href="/terms" className="underline">
            terms of use
          </a>
          .
        </p>
      </div>
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 font-semibold text-red-800">
      {message}
    </p>
  );
}

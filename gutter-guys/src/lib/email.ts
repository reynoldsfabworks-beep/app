import { business } from "@config/business";
import { serviceOptions, type QuoteData } from "./quoteSchema";

export function formatQuoteEmail(
  d: QuoteData,
  photoCount: number,
  receivedAt: Date = new Date(),
): { subject: string; text: string } {
  const service =
    serviceOptions.find((o) => o.value === d.service)?.label ?? d.service;
  const text = [
    `New quote request from the ${business.name} website`,
    "",
    `Name:     ${d.name}`,
    `Phone:    ${d.phone || "(not given)"}`,
    `Email:    ${d.email || "(not given)"}`,
    `Location: ${d.location}`,
    `Service:  ${service}`,
    `Photos:   ${photoCount > 0 ? `${photoCount} attached` : "none"}`,
    `Consent:  agreed to be contacted about this request (${receivedAt.toISOString()})`,
    "",
    "Message:",
    d.message || "(none)",
  ].join("\n");

  return {
    subject: `Quote request: ${service}, ${d.location}`.slice(0, 150),
    text,
  };
}

export type EmailConfig = { apiKey?: string; to?: string; from?: string };

export function emailConfig(
  env: Record<string, string | undefined> = process.env,
): EmailConfig {
  return {
    apiKey: env.RESEND_API_KEY,
    to: env.QUOTE_TO_EMAIL,
    from: env.QUOTE_FROM_EMAIL,
  };
}

export function isEmailConfigured(c: EmailConfig): c is Required<EmailConfig> {
  return Boolean(c.apiKey && c.to && c.from);
}

/** Sends through Resend's REST API (no SDK needed). Photos go as attachments. */
export async function sendQuoteEmail(
  d: QuoteData,
  photos: File[],
  c: Required<EmailConfig>,
): Promise<void> {
  const { subject, text } = formatQuoteEmail(d, photos.length);
  const attachments = await Promise.all(
    photos.map(async (photo, i) => ({
      filename: safeFilename(photo, i),
      content: Buffer.from(await photo.arrayBuffer()).toString("base64"),
    })),
  );

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${c.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: c.from,
      to: c.to
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      subject,
      text,
      ...(d.email ? { reply_to: d.email } : {}),
      ...(attachments.length > 0 ? { attachments } : {}),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    // Only the status code: the response could echo request details.
    throw new Error(`Resend responded ${res.status}`);
  }
}

function safeFilename(photo: File, i: number): string {
  const ext = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/heic": "heic",
    "image/heif": "heif",
  }[photo.type];
  return `photo-${i + 1}.${ext ?? "jpg"}`;
}

/** Sends one plain-text email through Resend. Throws on failure, with the status only. */
export async function sendEmail(
  c: Required<EmailConfig>,
  m: {
    to: string[];
    subject: string;
    text: string;
    replyTo?: string;
    /** Text attachments, such as a calendar file. */
    attachments?: { filename: string; content: string }[];
  },
): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${c.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: c.from,
      to: m.to,
      subject: m.subject.slice(0, 150),
      text: m.text,
      ...(m.replyTo ? { reply_to: m.replyTo } : {}),
      ...(m.attachments?.length
        ? {
            attachments: m.attachments.map((a) => ({
              filename: a.filename,
              content: Buffer.from(a.content, "utf8").toString("base64"),
            })),
          }
        : {}),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}`);
}

/** The owner's address(es) from QUOTE_TO_EMAIL. */
export const ownerAddresses = (c: Required<EmailConfig>) =>
  c.to
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

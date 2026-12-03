import { business } from "@/content/business";
import { homeSizes, homeTypes, timingOptions } from "@/content/quote";
import type { QuoteData } from "./quoteSchema";
import { checkServiceArea } from "./cities";

const label = (opts: readonly { value: string; label: string }[], v: string) =>
  opts.find((o) => o.value === v)?.label ?? v;

export function formatQuoteEmail(d: QuoteData): { subject: string; text: string } {
  const area = checkServiceArea(d.location);
  const areaLine =
    area.status === "served" ? `In service area (${area.city.name})` : "Not matched to a confirmed city: check by hand";

  const text = [
    `New quote request from the ${business.domain} website`,
    "",
    `Name:      ${d.name}`,
    `Phone:     ${d.phone || "(not given)"}`,
    `Email:     ${d.email || "(not given)"}`,
    "",
    `Location:  ${d.location}`,
    `Area:      ${areaLine}`,
    `Home type: ${label(homeTypes, d.homeType)}`,
    `Size:      ${label(homeSizes, d.homeSize)}`,
    `Timing:    ${label(timingOptions, d.timing)}`,
    "",
    "Notes:",
    d.notes || "(none)",
  ].join("\n");

  return { subject: `Quote request: ${d.name}, ${d.location}`.slice(0, 150), text };
}

export type EmailConfig = { apiKey?: string; to?: string; from?: string };

export function emailConfig(env: Record<string, string | undefined> = process.env): EmailConfig {
  return { apiKey: env.RESEND_API_KEY, to: env.QUOTE_TO_EMAIL, from: env.QUOTE_FROM_EMAIL };
}

export function isEmailConfigured(c: EmailConfig): c is Required<EmailConfig> {
  return Boolean(c.apiKey && c.to && c.from);
}

/** Sends through Resend's REST API (no SDK needed). */
export async function sendQuoteEmail(d: QuoteData, c: Required<EmailConfig>): Promise<void> {
  const { subject, text } = formatQuoteEmail(d);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${c.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: c.from,
      to: c.to.split(",").map((s) => s.trim()).filter(Boolean),
      subject,
      text,
      ...(d.email ? { reply_to: d.email } : {}),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend responded ${res.status}: ${body.slice(0, 300)}`);
  }
}

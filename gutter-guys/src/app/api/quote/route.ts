import { business } from "@config/business";
import { emailConfig, isEmailConfigured, sendQuoteEmail } from "@/lib/email";
import { checkPhotos, fieldsFromFormData, isSpam, quoteSchema } from "@/lib/quoteSchema";
import { createRateLimiter } from "@/lib/rateLimit";

// 5 requests per IP per 10 minutes (per server instance).
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

/** Minimal page for browsers without JavaScript (the form posted directly here). */
function htmlPage(status: number, title: string, lines: string[]): Response {
  const body = `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(
    title,
  )} | ${escapeHtml(business.name)}</title><style>body{font-family:Arial,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem;color:#102A48;line-height:1.6}a{color:#102A48;font-weight:bold}</style></head><body><h1>${escapeHtml(
    title,
  )}</h1>${lines.map((l) => `<p>${escapeHtml(l)}</p>`).join("")}<p><a href="/quote">Back to the quote form</a> or call <a href="tel:${
    business.phone.e164
  }">${escapeHtml(business.phone.display)}</a>.</p></body></html>`;
  return new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

export async function POST(request: Request) {
  const wantsJson = (request.headers.get("accept") ?? "").includes("application/json");
  const fail = (status: number, error: string, message: string, extra: Record<string, unknown> = {}, headers: HeadersInit = {}) =>
    wantsJson
      ? Response.json({ ok: false, error, ...extra }, { status, headers })
      : htmlPage(status, "Your request was not sent", [message]);
  const success = () =>
    wantsJson ? Response.json({ ok: true }) : Response.redirect(new URL("/quote/sent", request.url), 303);

  const rate = limiter(clientIp(request));
  if (!rate.ok) {
    return fail(429, "rate_limited", "You have sent several requests in a short time. Please wait a few minutes.", {}, {
      "Retry-After": String(rate.retryAfterSeconds),
    });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "invalid_form", "The form could not be read. Please try again.");
  }

  const parsed = quoteSchema.safeParse(fieldsFromFormData(form));
  const photos = checkPhotos(form.getAll("photos"));
  if (!parsed.success || !photos.ok) {
    const issues = [
      ...(parsed.success ? [] : parsed.error.issues.map((i) => ({ path: String(i.path[0] ?? ""), message: i.message }))),
      ...(photos.ok ? [] : [{ path: "photos", message: photos.message }]),
    ];
    return wantsJson
      ? Response.json({ ok: false, error: "invalid", issues }, { status: 400 })
      : htmlPage(400, "Some details need fixing", issues.map((i) => i.message));
  }

  // Honeypot filled: pretend it worked so bots learn nothing, but send nothing.
  if (isSpam(parsed.data)) return success();

  const config = emailConfig();
  if (!isEmailConfigured(config)) {
    if (process.env.NODE_ENV !== "production") {
      // Development only. No names, phone numbers, emails, addresses or messages in logs.
      console.info(
        `[quote] Email is not configured, so nothing was sent. Received a request for "${parsed.data.service}" with ${photos.photos.length} photo(s).`,
      );
      return success();
    }
    console.error("[quote] RESEND_API_KEY, QUOTE_TO_EMAIL or QUOTE_FROM_EMAIL is missing.");
    return fail(503, "not_configured", "Online requests are not available right now.");
  }

  try {
    await sendQuoteEmail(parsed.data, photos.photos, config);
    return success();
  } catch (err) {
    console.error("[quote] Email send failed:", err instanceof Error ? err.message : "unknown error");
    return fail(502, "send_failed", "Your request could not be sent right now.");
  }
}

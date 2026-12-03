import { quoteSchema, isSpam } from "@/lib/quoteSchema";
import { createRateLimiter } from "@/lib/rateLimit";
import { emailConfig, formatQuoteEmail, isEmailConfigured, sendQuoteEmail } from "@/lib/email";

// 5 requests per IP per 10 minutes (per server instance).
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: Request) {
  const rate = limiter(clientIp(request));
  if (!rate.ok) {
    return Response.json(
      { ok: false, error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: "invalid", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) },
      { status: 400 },
    );
  }

  // Honeypot filled: pretend it worked so bots learn nothing, but send nothing.
  if (isSpam(parsed.data)) {
    return Response.json({ ok: true });
  }

  const config = emailConfig();
  if (!isEmailConfigured(config)) {
    if (process.env.NODE_ENV !== "production") {
      const { subject, text } = formatQuoteEmail(parsed.data);
      console.info(`[quote] Email is not configured; logging the request instead.\n${subject}\n${text}`);
      return Response.json({ ok: true, delivered: false });
    }
    console.error("[quote] RESEND_API_KEY, QUOTE_TO_EMAIL or QUOTE_FROM_EMAIL is missing in production.");
    return Response.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  try {
    await sendQuoteEmail(parsed.data, config);
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[quote] Failed to send email:", err);
    return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
  }
}

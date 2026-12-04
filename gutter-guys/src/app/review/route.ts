import { business } from "@config/business";

/**
 * A short link for printed cards, door hangers and receipts:
 * /review opens your Google "write a review" box. Until googleReviewUrl is
 * set in config/business.ts, it answers "not found".
 */
export function GET(): Response {
  const url = business.googleReviewUrl.trim();
  if (!/^https:\/\//.test(url))
    return new Response("Not found", { status: 404 });
  return Response.redirect(url, 307);
}

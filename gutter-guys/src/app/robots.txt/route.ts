import { buildRobotsTxt } from "@/lib/robots";
import { absoluteUrl } from "@/lib/site";

// Plain-text route (not app/robots.ts) so every crawler line can carry a comment.
// Prerendered at build time.
export async function GET() {
  return new Response(buildRobotsTxt(absoluteUrl("/sitemap.xml")), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

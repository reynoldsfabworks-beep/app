import { buildLlmsTxt } from "@/lib/llms";

// A plain-Markdown summary for AI assistants. Prerendered at build time from the same config as the site.
export async function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}

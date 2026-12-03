import { buildLlmsTxt } from "@/lib/llms";

// Static: prerendered at build time from the content config.
export async function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}

/**
 * robots.txt, written as plain text so each crawler line can carry a comment
 * saying which search engine or assistant it belongs to.
 *
 * Names checked against each company's crawler documentation (December 2026):
 * - Google: developers.google.com/search/docs/crawling-indexing/overview-google-crawlers
 * - Microsoft Bing: bing.com/webmasters/help/which-crawlers-does-bing-use
 * - OpenAI: developers.openai.com/api/docs/bots
 * - Anthropic: support.claude.com, "Does Anthropic crawl data from the web"
 * - Perplexity: docs.perplexity.ai/guides/bots
 * - Apple: support.apple.com/119829
 * - xAI publishes no crawler documentation. "GrokBot" and "xAI-Grok" are the
 *   names reported in server logs; they are listed as a best effort.
 */

export type Crawler = { userAgent: string; comment: string };

export const crawlers: Crawler[] = [
  { userAgent: "Googlebot", comment: "Google Search, including AI Overviews and AI Mode" },
  { userAgent: "Google-Extended", comment: "Google Gemini (control token; crawling is done by Googlebot)" },
  { userAgent: "Bingbot", comment: "Microsoft Bing search and Microsoft Copilot" },
  { userAgent: "OAI-SearchBot", comment: "OpenAI ChatGPT search results" },
  { userAgent: "ChatGPT-User", comment: "OpenAI ChatGPT, when a user asks it to open a page" },
  { userAgent: "GPTBot", comment: "OpenAI, training for ChatGPT models" },
  { userAgent: "Claude-SearchBot", comment: "Anthropic Claude search results" },
  { userAgent: "Claude-User", comment: "Anthropic Claude, when a user asks it to open a page" },
  { userAgent: "ClaudeBot", comment: "Anthropic, training for Claude models" },
  { userAgent: "PerplexityBot", comment: "Perplexity search results" },
  { userAgent: "Perplexity-User", comment: "Perplexity, when a user asks it to open a page" },
  { userAgent: "Applebot", comment: "Apple Siri, Spotlight and Safari suggestions" },
  { userAgent: "Applebot-Extended", comment: "Apple Intelligence (control token; crawling is done by Applebot)" },
  { userAgent: "GrokBot", comment: "xAI Grok (unofficial name, no published documentation)" },
  { userAgent: "xAI-Grok", comment: "xAI Grok (unofficial name, no published documentation)" },
];

const rules = ["Allow: /", "Disallow: /api/"];

export function buildRobotsTxt(sitemapUrl: string): string {
  return [
    "# robots.txt: every search engine and AI assistant may read the public site.",
    "# /api/ only handles the quote form, so there is nothing there to index.",
    "",
    "# All other crawlers",
    "User-agent: *",
    ...rules,
    "",
    "# Search engines and AI assistants, named so the intent is explicit.",
    ...crawlers.flatMap((c) => [`# ${c.comment}`, `User-agent: ${c.userAgent}`]),
    ...rules,
    "",
    `Sitemap: ${sitemapUrl}`,
    "",
  ].join("\n");
}

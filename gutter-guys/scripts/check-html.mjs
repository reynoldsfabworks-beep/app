#!/usr/bin/env node
/**
 * Post-build check over every prerendered page in .next/server/app.
 * Runs automatically after `next build` (see package.json "build") and fails
 * the build when a page breaks a rule:
 *
 *  - every <script type="application/ld+json"> block is valid JSON with
 *    @context, and every node has an @type (top level or inside @graph)
 *  - the site-wide business entity (HomeAndConstructionBusiness) is present
 *  - exactly one <h1>
 *  - <html lang="en-US">, a <title>, a meta description and a canonical link
 *  - no unfinished placeholders ("[YOUR", "TODO", "lorem") in the visible HTML
 *  - the phone number shown matches config (one consistent NAP everywhere)
 *  - every <img> has an alt attribute (empty alt only for decorative images)
 *  - every link that opens a new tab says so to screen readers
 */
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

const root = join(process.cwd(), ".next/server/app");
const PHONE = "(510) 371-4872";

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(p)));
    else if (entry.name.endsWith(".html")) out.push(p);
  }
  return out;
}

// Not real pages: fallback shells for dynamic routes ([slug].html) and the framework error pages.
const skip = (file) =>
  /\[.+\]\.html$/.test(file) ||
  file.endsWith("_global-error.html") ||
  file.endsWith("_not-found.html");

/** Pages that render notFound() at build are stored with status 404. */
async function isNotFound(file) {
  try {
    const meta = JSON.parse(
      await readFile(file.replace(/\.html$/, ".meta"), "utf8"),
    );
    return meta.status === 404;
  } catch {
    return false;
  }
}

/** Visible text only: drop scripts, styles and tags. */
function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ");
}

const failures = [];
let blocks = 0;
let pages = 0;

for (const file of await htmlFiles(root)) {
  if (skip(file) || (await isNotFound(file))) continue;
  pages += 1;
  const name = relative(root, file);
  const html = await readFile(file, "utf8");
  let hasBusiness = false;

  for (const match of html.matchAll(
    /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    blocks += 1;
    try {
      const data = JSON.parse(match[1]);
      for (const node of Array.isArray(data) ? data : [data]) {
        if (!node["@context"])
          failures.push(`${name}: JSON-LD block missing @context`);
        const nodes = Array.isArray(node["@graph"]) ? node["@graph"] : [node];
        for (const n of nodes) {
          if (!n["@type"]) failures.push(`${name}: JSON-LD node missing @type`);
          if (n["@type"] === "HomeAndConstructionBusiness" && n.telephone)
            hasBusiness = true;
        }
      }
    } catch (err) {
      failures.push(`${name}: invalid JSON-LD (${err.message})`);
    }
  }
  if (!hasBusiness)
    failures.push(`${name}: site-wide business JSON-LD missing`);

  const h1s = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1s !== 1)
    failures.push(`${name}: expected exactly one <h1>, found ${h1s}`);

  if (!/<html[^>]*lang="en-US"/.test(html))
    failures.push(`${name}: <html lang="en-US"> missing`);
  if (!/<title>[^<]{10,}<\/title>/.test(html))
    failures.push(`${name}: <title> missing or too short`);
  if (!/<meta name="description" content="[^"]{50,}"/.test(html))
    failures.push(`${name}: meta description missing or too short`);
  if (!/<link rel="canonical" href="[^"]+"/.test(html))
    failures.push(`${name}: canonical link missing`);

  const text = visibleText(html);
  for (const banned of ["[YOUR", "TODO", "Lorem", "lorem ipsum"]) {
    if (text.includes(banned))
      failures.push(
        `${name}: unfinished placeholder text "${banned}" on the page`,
      );
  }
  if (!html.includes(PHONE))
    failures.push(`${name}: phone number ${PHONE} not shown`);

  for (const img of html.match(/<img\b[^>]*>/g) ?? []) {
    if (!/\salt="/.test(img))
      failures.push(`${name}: <img> without alt: ${img.slice(0, 80)}`);
  }
  for (const link of html.matchAll(
    /<a\b[^>]*target="_blank"[^>]*>([\s\S]*?)<\/a>/g,
  )) {
    if (!/new tab/i.test(link[0]))
      failures.push(
        `${name}: new-tab link without a "new tab" note: ${link[0].slice(0, 80)}`,
      );
    if (!/rel="[^"]*noopener/.test(link[0]))
      failures.push(`${name}: new-tab link without rel="noopener"`);
  }
}

if (pages === 0) {
  console.error(
    "check-html: no prerendered pages found. Did `next build` run?",
  );
  process.exit(1);
}

if (failures.length > 0) {
  console.error(
    `check-html: ${failures.length} problem(s):\n- ${failures.join("\n- ")}`,
  );
  process.exit(1);
}

console.log(`check-html: ${pages} pages, ${blocks} JSON-LD blocks, all valid.`);

#!/usr/bin/env node
/**
 * Post-build check over every prerendered page in .next/server/app:
 *  - every <script type="application/ld+json"> block must be valid JSON
 *    with @context and @type (fails the build otherwise)
 *  - exactly one <h1> per page
 *  - <html lang="en-US">
 *
 * Runs automatically after `next build` (see package.json "build").
 */
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

const root = join(process.cwd(), ".next/server/app");

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(p)));
    else if (entry.name.endsWith(".html")) out.push(p);
  }
  return out;
}

// Not real pages: fallback shells for dynamic routes ([slug].html) and the framework error page.
const skip = (file) => /\[.+\]\.html$/.test(file) || file.endsWith("_global-error.html");

const failures = [];
let blocks = 0;
let pages = 0;

/** Pages that render notFound() at build (e.g. /guides while every guide is a draft) are stored with status 404. */
async function isNotFound(file) {
  try {
    const meta = JSON.parse(await readFile(file.replace(/\.html$/, ".meta"), "utf8"));
    return meta.status === 404;
  } catch {
    return false;
  }
}

for (const file of await htmlFiles(root)) {
  if (skip(file) || (await isNotFound(file))) continue;
  pages += 1;
  const name = relative(root, file);
  const html = await readFile(file, "utf8");

  for (const match of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    blocks += 1;
    try {
      const data = JSON.parse(match[1]);
      for (const node of Array.isArray(data) ? data : [data]) {
        if (!node["@context"] || !node["@type"]) failures.push(`${name}: JSON-LD block missing @context or @type`);
      }
    } catch (err) {
      failures.push(`${name}: invalid JSON-LD (${err.message})`);
    }
  }

  const h1s = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1s !== 1) failures.push(`${name}: expected exactly one <h1>, found ${h1s}`);

  if (!/<html[^>]*lang="en-US"/.test(html)) failures.push(`${name}: <html lang="en-US"> missing`);
}

if (pages === 0) {
  console.error("check-html: no prerendered pages found. Did `next build` run?");
  process.exit(1);
}

if (failures.length > 0) {
  console.error(`check-html: ${failures.length} problem(s):\n- ${failures.join("\n- ")}`);
  process.exit(1);
}

console.log(`check-html: ${pages} pages, ${blocks} JSON-LD blocks, all valid.`);

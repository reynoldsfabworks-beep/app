#!/usr/bin/env node
/**
 * Tell IndexNow (Bing, Yandex, Seznam, Naver and others) that pages changed.
 * Run after each production deploy:
 *
 *   SITE_URL=https://your-domain.com npm run indexnow
 *
 * It reads the live sitemap and submits every URL in it. The key file
 * public/<key>.txt must already be live on the site.
 */

const KEY = "e0f3e468f42f3a3e13e1ee9989a21f12";

const siteUrl = (process.env.SITE_URL || "").replace(/\/+$/, "");
if (!siteUrl.startsWith("https://")) {
  console.error("Set SITE_URL to your live https:// address, e.g. SITE_URL=https://example.com npm run indexnow");
  process.exit(1);
}

const host = new URL(siteUrl).host;

const sitemap = await fetch(`${siteUrl}/sitemap.xml`);
if (!sitemap.ok) {
  console.error(`Could not read ${siteUrl}/sitemap.xml (HTTP ${sitemap.status}).`);
  process.exit(1);
}
const urls = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (urls.length === 0) {
  console.error("The sitemap has no URLs.");
  process.exit(1);
}

const keyCheck = await fetch(`${siteUrl}/${KEY}.txt`);
if (!keyCheck.ok || (await keyCheck.text()).trim() !== KEY) {
  console.error(`The key file ${siteUrl}/${KEY}.txt is not live yet. Deploy first, then run this again.`);
  process.exit(1);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key: KEY, keyLocation: `${siteUrl}/${KEY}.txt`, urlList: urls }),
});

if (res.ok || res.status === 202) {
  console.log(`IndexNow: submitted ${urls.length} URLs for ${host} (HTTP ${res.status}).`);
} else {
  console.error(`IndexNow rejected the submission (HTTP ${res.status}): ${(await res.text()).slice(0, 300)}`);
  process.exit(1);
}

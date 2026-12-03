# Golden Gate Gutters website

Marketing site for Golden Gate Gutters, a residential gutter cleaning business in the San Francisco Bay Area. It is built with Next.js (App Router), TypeScript and Tailwind CSS, and hosted on Vercel at **golden-gate-gutters.com**.

- Every content page is prerendered, so its full text is in the HTML.
- All editable text and business facts live in typed config under `src/content/`.
- Anything left empty in config (email, hours, pricing, license, reviews, cities...) hides itself on the site.
- `CONTENT_TODO.md` lists everything still waiting on the owner.

## Quick start

Requires Node.js 22.12 or newer.

```bash
cd golden-gate-gutters
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. In development the quote form works without email keys: each request is printed to the terminal and the form shows its normal success screen.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server with hot reload |
| `npm run build` | Production build, then `scripts/check-html.mjs`, which fails the build if any page has invalid JSON-LD, not exactly one `<h1>`, or no `lang="en-US"` |
| `npm start` | Serve the production build locally |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generates route types, then runs `tsc` |
| `npm test` | Vitest: content rules (word counts, no invented facts), JSON-LD, quote validation, area check, robots/sitemap/llms.txt, colour contrast |
| `npm run check` | All of the above in order |

## Where to edit things

| What | File |
| --- | --- |
| Phone, email, hours, pricing, license, insurance, years, about story, profile links, reviews, cities | `src/content/business.ts` |
| Service description, what a cleaning includes, how-it-works steps | `src/content/services.ts` |
| Nav, hero text, seasonal banner, before/after flag and photos | `src/content/site.ts` |
| Page titles, meta descriptions, intro answers | `src/content/pages.ts` |
| FAQ questions and answers | `src/content/faq.ts` |
| Guides (articles) | `src/content/guides.ts` |
| Quote form labels and options | `src/content/quote.ts` |
| Gutter health check questions | `src/content/healthCheck.ts` |
| Privacy policy | `src/content/privacy.ts` |
| Search phrases to use naturally in copy | `src/content/keywords.ts` |
| Brand colours and fonts | `src/app/globals.css`, `src/app/layout.tsx` |
| Logo mark (SVG) | `src/components/brand/LogoMark.tsx` |

Rules the code enforces:

- **Cities** only appear (service-area list, area check, JSON-LD) when `confirmed: true`. A city also gets its own page at `/service-area/<slug>` only when it has at least two `localNotes` from you, so no city page is thin or made up.
- **Reviews**: an aggregate rating is only added to structured data when `reviews` has real entries. Never add reviews you cannot prove.
- **Guides** with `draft: true` show on local and preview deployments with a "Draft" notice, and are hidden (404, not in sitemap or llms.txt) in production. Set `draft: false` after you have reviewed one.
- **Before/after slider** stays hidden until `features.beforeAfter.enabled` is `true` and real photo pairs are listed.
- When you change a page's text, update the matching date (`siteConfig.lastUpdated`, `faqLastUpdated`, a guide's `dateModified`) so the visible "Last updated" and the structured data stay in step.

## Environment variables

Set these in Vercel under **Project → Settings → Environment Variables** (Production, and Preview if you want preview deploys to send email). Locally, put them in `.env.local`, which git ignores. Never commit real values.

| Name | Required | Example | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | `https://golden-gate-gutters.com` | Canonical apex URL, no trailing slash. Used for canonical tags, Open Graph, sitemap, robots.txt, llms.txt and JSON-LD. Defaults to this value if unset. |
| `RESEND_API_KEY` | Yes in production | `re_...` | Resend API key for sending quote requests. |
| `QUOTE_TO_EMAIL` | Yes in production | `you@example.com` | Inbox that receives quote requests. Comma-separate several. |
| `QUOTE_FROM_EMAIL` | Yes in production | `Golden Gate Gutters <quotes@golden-gate-gutters.com>` | Sender address. Must be on a domain verified in Resend. |
| `SHOW_DRAFT_CONTENT` | No | `true` / `false` | Forces draft guides on or off. By default drafts show everywhere except Vercel production. |

`VERCEL_ENV` is set by Vercel automatically; the site uses it to hide drafts in production.

If the three email variables are missing in production, or Resend fails, the form shows an error asking the visitor to try again or call, and the server logs the problem. A request is never reported as sent when it was not.

## Quote form

`POST /api/quote` validates with zod (the same schema the form uses), drops spam caught by a hidden honeypot field without telling the bot, and allows 5 requests per IP per 10 minutes. The rate limit is in memory, so it is per server instance, which is enough to stop casual abuse. For a strict global limit, move it to a shared store such as Upstash Redis later.

The email goes to `QUOTE_TO_EMAIL` with the visitor's email as reply-to, so you can reply directly. The form never shows prices.

## Analytics

Vercel Web Analytics and Speed Insights are included. Turn them on in the Vercel dashboard (**Project → Analytics** and **Project → Speed Insights**). Custom events:

- `Call Click`, with a `location` property (header, hero, mobile bar, footer...)
- `Quote Submitted`, with `homeType`, `timing`, `area` (served or unknown) and `source` (home page or /quote). No personal details are sent.

Custom events need a Vercel plan that includes them; page views work on all plans. The analytics scripts are only added to builds made on Vercel (where `VERCEL=1`), because Vercel serves them; local builds leave them out.

## Deploying

### 1. Get the code on GitHub

This site lives in the `golden-gate-gutters/` folder of the `reynoldsfabworks-beep/app` repository, on the branch `claude/ecstatic-hypatia-xa6trm`. Choose one:

**Option A (simplest): deploy from this repository.** Merge the branch into `main` (open a pull request on GitHub and merge it), then in Vercel set the Root Directory to `golden-gate-gutters` (step 2).

**Option B (cleaner): give the site its own repository.** Create an empty private repository on GitHub (for example `golden-gate-gutters`, no README), then from the root of this repository:

```bash
git subtree split --prefix=golden-gate-gutters -b gg-site
```

```bash
git push https://github.com/<your-username>/golden-gate-gutters.git gg-site:main
```

The new repository's root is then the site itself, with its history, and Vercel needs no Root Directory setting.

### 2. Import into Vercel

1. In Vercel, click **Add New → Project** and import the repository.
2. Framework Preset: **Next.js** (detected automatically).
3. Option A only: next to **Root Directory**, click **Edit** and choose `golden-gate-gutters`.
4. Leave the build command (`npm run build`) and output settings as detected.
5. Open **Environment Variables** and add the five variables above (at least `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `QUOTE_TO_EMAIL`, `QUOTE_FROM_EMAIL`).
6. Click **Deploy**.

Vercel deploys production from the repository's production branch (`main` by default) and makes a preview deployment for every other branch.

**Plan:** Vercel's Hobby plan is free but for non-commercial use only. A business site needs the Pro plan, which is paid. That choice is yours.

### 3. Connect the domain

1. In the Vercel project, go to **Settings → Domains**.
2. Add `golden-gate-gutters.com`, then add `www.golden-gate-gutters.com`.
3. Make the apex (`golden-gate-gutters.com`) the primary domain, and set `www` to **redirect** to it (permanent redirect). The site also redirects `www` to the apex in `next.config.ts` as a backup.
4. Vercel's Domains card then shows the DNS records to create. At your domain registrar's DNS settings:
   - Add the **A** record for `@` with the value shown on Vercel's card. It is typically `76.76.21.21`, but copy it exactly from the card.
   - Add the **CNAME** record for `www` with the value shown on Vercel's card. Copy it exactly; do not guess it.
   - Delete any other **A** or **AAAA** records for `@` and `www` (for example a registrar's parking page), or they will conflict.
5. Wait for the Domains card to show both domains as valid. DNS changes can take from minutes to a few hours.
6. Vercel issues the SSL certificate automatically once DNS is correct. There is nothing to buy or upload.

### 4. Set up email sending (Resend)

1. Create a Resend account and add the domain `golden-gate-gutters.com` under **Domains**.
2. Resend shows DNS records (TXT/MX for SPF and DKIM, usually on a subdomain such as `send`). Add each one at your registrar exactly as shown, then click **Verify**. These do not conflict with the Vercel A and CNAME records.
3. Create an API key with sending access and put it in Vercel as `RESEND_API_KEY`.
4. Set `QUOTE_FROM_EMAIL` to an address on the verified domain, and `QUOTE_TO_EMAIL` to your inbox.
5. Redeploy (**Deployments → ⋯ → Redeploy**) so the new variables take effect, then send a test quote from the live site.

Resend has a free tier with monthly limits; check that it covers your volume before relying on it.

### 5. Make sure search engines and AI assistants can read the site

- `robots.txt` allows every crawler except on `/api/`, and names Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, GPTBot, Claude-SearchBot, Claude-User, ClaudeBot, PerplexityBot, Google-Extended and Applebot-Extended.
- **Check Vercel's Firewall** (**Project → Firewall**). Keep **Attack Challenge Mode** off unless you are actually under attack, because it challenges every visitor, and crawlers cannot solve challenges. Also check that no bot-protection or AI-bot rule is set to deny or challenge the crawlers you want.
- Submit `https://golden-gate-gutters.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
- Use `docs/ai-visibility-checklist.md` once a month.

## Project layout

```
src/
  app/          routes, metadata, robots, sitemap, llms.txt, OG image, /api/quote
  components/   small UI pieces by area (layout, home, quote, faq, area, guides, seo, ui, brand)
  content/      all editable text and business facts
  lib/          helpers: SEO metadata, JSON-LD, city logic, email, rate limit, analytics
scripts/        post-build HTML and JSON-LD check
tests/          Vitest tests
docs/           AI visibility checklist
public/brand/   final logo files go here
```

## Technical notes

- Next.js 16 with Cache Components. The root layout sets `ensureStatic = "navigation"`, so the build fails if any page stops prerendering fully. The month (seasonal banner) and year (footer) are cached for a day.
- Dynamic routes (`/services/[slug]`, `/guides/[slug]`, `/service-area/[city]`) prerender every known slug. When there are no city pages or no published guides, a placeholder slug keeps the build valid and returns 404.
- Structured data: HomeAndConstructionBusiness (no street address), WebSite, Service, FAQPage, Article and BreadcrumbList. There is no rating or review markup until real reviews exist.
- Security headers (nosniff, referrer policy, frame denial, permissions policy) are set in `next.config.ts`.
- Fonts are Barlow and Barlow Condensed via `next/font` (self-hosted at build). The OG image uses the TTF copies in `src/assets/fonts` (SIL Open Font License).

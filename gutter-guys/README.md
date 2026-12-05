# Gutter Guys website

The website for **Gutter Guys, Bay Area gutter cleaning**: gutter cleaning
and gutter care for homes across the San Francisco Bay Area, run by
Reynolds Fabworks LLC from Newark.

Built with Next.js (App Router), TypeScript and Tailwind CSS. Every public
page is prerendered as static HTML. Server code: the quote form, the quote
visit calendar and the owner page (`src/app/api/`).

- **How to change the site later: [docs/EDITING.md](./docs/EDITING.md)**
- What still needs your input: [TODO.md](./TODO.md)
- Turn on the calendar and reviews: [docs/BOOKING_SETUP.md](./docs/BOOKING_SETUP.md)
- What to do around launch: [docs/LAUNCH_CHECKLIST.md](./docs/LAUNCH_CHECKLIST.md)

## Where things live

| To change | Edit |
| --- | --- |
| Name, phone, email, hours, base city, license, insurance, profiles, prices, booking hours | `config/business.ts` |
| Customer reviews | The owner page, `/admin`, **Reviews** (no code) |
| Which services you offer | `config/services.ts` (`enabled: true/false`) |
| Counties and cities | `config/areas.ts` (drives pages, schema, the picker and the sitemap) |
| Job photos and the before/after slider | `config/photos.ts` and `public/photos/` |
| Page wording | `src/content/` (services, counties, cities, guides, FAQ, page intros) |
| Colors | `src/app/globals.css` (tokens) and `src/lib/brand.ts` (icons, share image) |

Empty values hide themselves. If a fact such as hours, license, reviews or a
profile link is not filled in, nothing about it appears on the site or in the
structured data. Prices stay hidden on the live site until you set
`pricing.published: true`. Preview and local builds show the placeholder
prices with a note so you can check the price table.

## Run it locally

Needs Node.js 22.12 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

Checks (run all of these before pushing):

```bash
npm run lint
```

```bash
npm run typecheck
```

```bash
npm test
```

```bash
npm run build
```

`npm run build` also runs `scripts/check-html.mjs`. It fails the build if any
page is missing its H1, title, description, canonical, phone number or
business JSON-LD, or if "TODO", "[YOUR" or lorem ipsum text would show on the
site.

To try the production build locally:

```bash
npm start
```

## Deploy on Vercel

The repository holds other code at its root, so this app lives in the
`gutter-guys/` folder. Vercel needs to be told that.

1. Pick the branch Vercel builds the live site from. This repository's
   default branch holds a different app, so after importing, open
   **Settings > Environments > Production** (on older screens **Settings >
   Git**) and set the production branch to the branch with this site (now
   `claude/ecstatic-hypatia-xa6trm`). `GO_LIVE.md` has the whole thing in
   order.
2. In Vercel, choose **Add New > Project**, then **Import** the
   `reynoldsfabworks-beep/app` repository.
3. On the configure screen:
   - **Root Directory**: click **Edit** and pick `gutter-guys`.
   - **Framework Preset**: Next.js (detected automatically).
   - Leave the build, output and install commands at their defaults.
4. Open **Environment Variables** and add the values from the table below
   for **Production** (and Preview if you want the form to send email from
   previews too).
5. Click **Deploy**. When it finishes you get a `*.vercel.app` address to
   check the site on.
6. In the project, open the **Analytics** tab and enable Web Analytics, then
   the **Speed Insights** tab and enable it. The site already includes both
   scripts.

Plan choice: Vercel's Hobby plan is meant for personal, non-commercial use,
so a business site generally belongs on a paid plan. That is your call. Check
Vercel's current pricing before you pick.

### Environment variables

| Name | Required | Value |
| --- | --- | --- |
| `SITE_URL` | Yes | `https://thegutter-guys.com` (apex, https, no trailing slash) |
| `RESEND_API_KEY` | For email (quote form and calendar) | API key from Resend |
| `QUOTE_TO_EMAIL` | Optional | Where quote requests go. Default: the `email` in `config/business.ts` |
| `QUOTE_FROM_EMAIL` | Optional | Sender, e.g. `Gutter Guys <quotes@thegutter-guys.com>`, on a domain verified in Resend. Needed only to email customers their confirmations. Default: Resend's test sender, which can only email you |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | For the calendar and reviews | Added by Vercel when you connect Upstash for Redis; see `docs/BOOKING_SETUP.md` |
| `ADMIN_PASSWORD` | For the calendar and reviews | Your password for `/admin`, 12+ characters (mark it Sensitive) |
| `BOOKING_LINK_SECRET` | Optional | Long random text that signs customers' cancel links |
| `OLD_DOMAINS` | If you had an old domain | e.g. `old-name.com,www.old-name.com` |
| `GOOGLE_SITE_VERIFICATION` | Optional | The `content` value of Google's HTML tag |
| `BING_SITE_VERIFICATION` | Optional | The `content` value of Bing's HTML tag |

`SITE_URL` is read at build time. After changing it, redeploy.

### Connect your domain

1. In the Vercel project, open **Settings > Domains**.
2. Add your apex domain, e.g. `thegutter-guys.com`.
3. Add `www.thegutter-guys.com` too. Set it to **redirect** to
   `thegutter-guys.com`, and pick **301 Moved Permanently** as the status code.
   The site also redirects www to the apex on its own, as a backup.
4. Vercel then shows the DNS records each domain needs. At your domain
   registrar's DNS settings, add:
   - for the apex (`@`): an **A** record
   - for `www`: a **CNAME** record

   **Copy the exact values from Vercel's Domains screen.** Do not use values
   from this README or anywhere else. They can differ between projects and
   change over time.
5. Delete any older A, AAAA or CNAME records for `@` and `www` that point
   somewhere else (for example the registrar's parking page). Leave MX and
   TXT records alone; your email depends on them.
6. Wait until Vercel shows both domains as valid. It issues the HTTPS
   certificate on its own. DNS changes can take from minutes to a few hours.
7. Set `SITE_URL` to `https://thegutter-guys.com` and redeploy.

### Redirect an old domain

1. Add the old domain (and its `www`) to the same Vercel project under
   **Settings > Domains**, and point its DNS at Vercel the same way as above.
2. Either set each one to **redirect** to your new domain with a 301 in that
   screen, or list them in `OLD_DOMAINS` and redeploy. Both send every old
   URL to the same path on the new domain.
3. Keep the old domain registered for at least a year so links and search
   results that still use it keep working.

## Privacy, consent and legal pages

- `/privacy`, `/terms`, `/cookies` and `/accessibility` are written in
  `src/content/legal.ts` and linked from every page's footer.
- The site sets no cookies. Vercel Web Analytics and Speed Insights load only
  after a visitor clicks "Allow analytics" (`src/components/consent/`); Global
  Privacy Control and Do Not Track count as "no". `trackEvent` sends nothing
  without consent.
- The quote form needs a ticked consent box, asks for a city or ZIP code
  instead of a street address, and strips location data from photos before
  upload. The email you get records the consent and its time.
- `docs/LEGAL_REVIEW.md` lists the legal questions to settle before launch
  (contractor license, business name, "home care" wording and more). It is
  not legal advice.

## Free quote visit calendar

`/quote` lets customers book a free quote visit: they pick what needs
quoting, then a day and a two-hour arrival window from the site's own
calendar, which shows only open times. You get an email with a calendar
file for each booking, and `/admin` (password protected) lists every visit
and lets you cancel visits and block time off.

It goes live when `booking.enabled` is true and the database,
`ADMIN_PASSWORD` and `RESEND_API_KEY` are set. Until then the live site shows
the quote request form instead, `/admin` shows a checklist of what is left,
and preview builds show the calendar and owner page with sample data.
Setup, step by step: `docs/BOOKING_SETUP.md`.

The owner page also has a **Reviews** tab for adding real customer reviews
to the home page. They are kept in the same database and show on the site
right away, without a redeploy.

## Quote form email (Resend)

1. Create a free Resend account **with the business email**
   (thegutterguys2026@gmail.com).
2. Create an API key with sending access.
3. Put it in `RESEND_API_KEY` on Vercel and redeploy. Quote requests now
   reach the business email.
4. Send a test request from the live `/quote` page.

Optional, later: to email customers too (booking confirmations), add
thegutter-guys.com under **Domains** in Resend, add the DNS records it shows
at your registrar (copy them exactly), wait for it to verify, then set
`QUOTE_FROM_EMAIL` to `Gutter Guys <quotes@thegutter-guys.com>` and
redeploy. Until then the site sends from Resend's test address, which can
only email the account owner.

The form checks every field on the server, has a hidden spam trap, allows 5
requests per visitor per 10 minutes, and accepts up to 3 photos (they are
shrunk in the browser first). On the live site the server logs nothing from
the form except Resend's error status code if a send fails.

## Tell search engines about changes (IndexNow)

After each production deploy that changes pages:

```bash
SITE_URL=https://thegutter-guys.com npm run indexnow
```

It reads the live sitemap and sends every URL to IndexNow (used by Bing and
others). The key file `public/e0f3e468f42f3a3e13e1ee9989a21f12.txt` must stay
in place.

## Search and AI crawlers

- `/robots.txt` allows search engines and AI assistants' crawlers, with a
  comment above each saying who it belongs to. Edit the list in
  `src/lib/robots.ts`.
- `/sitemap.xml` lists every indexable page with its last-changed date, taken
  from `src/content/dates.ts` and each guide's `dateModified`. When you change
  a page's wording, update the matching date there.
- `/llms.txt` gives AI tools a plain-text summary of the business: facts,
  prices, how to hire, services, every city served and common questions.
- Each page has a keywords list (`src/content/keywords.ts`): the site-wide
  phrases, plus the city, county or service on those pages.
- The structured data lists each service with its price and per-square-foot
  rates, and each review on the home page as its own Review, never a star
  average.
- Every page has JSON-LD structured data: the business, the website, and,
  where they apply, services, FAQs, breadcrumbs and articles.

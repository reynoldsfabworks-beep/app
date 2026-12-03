# Content to-do (owner)

Everything below is waiting on facts only you can give. Until you fill an item in, the site hides it: nothing here appears as a placeholder on the live site.

Each item names the file to edit. After editing, run `npm run check` (or just push and let Vercel build). The build fails if something breaks the page rules.

## Business facts (`src/content/business.ts`)

- [ ] **Email address** (`email`). Shown on /about, in the footer, on /privacy and in structured data.
- [ ] **Business hours** (`hours`). Shown on /about and in structured data. Format is in the comment in the file.
- [ ] **Pricing guidance** (`pricing`), only if you want it public. Until then, every cost answer says it depends on home size, height and condition.
- [ ] **Contractor license** (`license`: label, number, optional CSLB lookup link). Only if you hold one.
- [ ] **Insurance** (`insurance`), e.g. "General liability insured". Only with proof.
- [ ] **Years in business** (`yearsInBusiness`).
- [ ] **About story** (`aboutStory`): two or three short paragraphs about who you are and how you work. /about shows only the Business Facts block until this is filled in.
- [ ] **Profile links** (`sameAs`): Google Business Profile, Yelp, Nextdoor, Facebook and so on. These help search engines and AI assistants connect the site to your listings.
- [ ] **Real reviews** (`reviews`): only reviews you can point to (for example copied from your Google profile, with the reviewer's name as shown there). Never invent or reword them.
- [ ] **Legal name** (`legalName`), if different from "Golden Gate Gutters" (for example an LLC name). Used in structured data only.

## Service area (`src/content/business.ts` → `cities`)

Eight seed cities are listed, all unconfirmed, so none appear on the site yet. The service-area page and area check say "send us your address and we will let you know" until you confirm cities.

For each city you actually serve:

- [ ] Set `confirmed: true`.
- [ ] Check the ZIP code list, and trim large cities (San Jose, Oakland, San Francisco) to the parts you serve.
- [ ] To give the city its own page (`/service-area/<city>`), add at least two `localNotes`: real things you see there, such as common trees and debris, typical home styles, or scheduling notes. Without two notes the city is listed but gets no page.

Seed cities: Newark, Fremont, Union City, Hayward, Milpitas, San Jose, Oakland, San Francisco. Remove any you do not serve, and add any that are missing (copy an existing entry).

## Service details (`src/content/services.ts`)

- [ ] **What a standard cleaning includes** (`includes`). It currently lists only "Removing leaves, pine needles and other debris from the gutter channels". Add only what you always do, for example bagging and hauling debris away, flushing downspouts, or photos of the finished gutters.
- [ ] **Downspout clearing**: confirm whether you do it. If yes, add it to `includes` and add "downspout clearing" to `src/content/keywords.ts`.
- [ ] **Other services** (gutter guards, repairs, roof debris...): add only once confirmed. Each confirmed service gets its own page automatically.

## FAQ answers that need your facts (`src/content/faq.ts`)

These questions are left out until you can answer them. Add them when you can:

- [ ] How many stories do you work on? (The quote form accepts one to three stories plus "Not sure".)
- [ ] Do I need to be home during the cleaning?
- [ ] Do you haul the debris away?
- [ ] How do I pay? (methods, when payment is due)
- [ ] How soon can you come out? (Only if you want to state a timeframe.)
- [ ] Are you licensed and insured? Appears automatically once `license` or `insurance` is filled in.

## Guides (`src/content/guides.ts`)

Three draft articles are written. They show on local and preview deployments with a "Draft" notice, and are hidden in production.

- [ ] Read "How often should gutters be cleaned in the Bay Area?" and edit anything that does not match your experience. Then set `draft: false` and update `dateModified`.
- [ ] Same for "What are the signs of clogged gutters?"
- [ ] Same for "How do you get your home ready for the rainy season?"

The Guides link in the menu and /guides appear once at least one guide is published.

## Photos (`src/content/site.ts` → `features.beforeAfter`)

- [ ] Real before/after photos of your own jobs (same gutter, same angle). Put them in `public/photos/`, list each pair with alt text, then set `enabled: true`. The slider stays hidden until then. Never use stock or AI photos.

## Brand files

- [ ] Final logo files: put them in `public/brand/` (SVG and a square PNG of at least 512 × 512). The site currently draws the logo from the `LogoMark` component, and structured data uses `/logo.png`, which is generated from the same artwork. If you add a final PNG, point `logoPath` in `src/lib/site.ts` at it.

## Privacy policy (`src/content/privacy.ts`)

- [ ] Have the policy reviewed. It is a plain-language starting point, not legal advice.
- [ ] Say how long you keep quote requests (for example "We delete requests after 12 months").

## Keep dates honest

Whenever you change page text, update the date that goes with it, so the visible "Last updated" matches the structured data:

- FAQ → `faqLastUpdated` in `src/content/faq.ts`
- A guide → its `dateModified`
- Privacy → `privacyLastUpdated`
- Other pages → `siteConfig.lastUpdated` in `src/content/site.ts`

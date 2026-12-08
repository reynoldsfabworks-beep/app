# Launch checklist

Work through this after the site is live on your domain. Anything that costs
money is marked; decide on those yourself.

## 1. Deploy and domain

- [ ] Project imported in Vercel with **Root Directory** `gutter-guys`.
- [ ] **Settings > Git > Production Branch** set to the branch with this
      site (the repository's default branch is a different app).
- [ ] Vercel plan chosen. Hobby is for non-commercial use, so a business
      site generally needs a paid plan. **(costs money)**
- [ ] `SITE_URL` set to `https://thegutter-guys.com` and redeployed.
- [ ] Apex A record and `www` CNAME added at the registrar, with values copied
      exactly from Vercel's Domains screen. Both domains show as valid.
- [ ] `https://www.thegutter-guys.com/any-page` redirects with a 301 to
      `https://thegutter-guys.com/any-page`.
- [ ] Old domain (if any) added to the project and redirecting with a 301.
- [ ] Web Analytics and Speed Insights enabled in the Vercel project.

## 2. Check the live site

- [ ] Home, a service page, a county page, a city page, a guide and `/quote`
      load on your phone.
- [ ] The phone number dials when tapped (header, sticky bottom bar, footer).
- [ ] Send a test quote request with a photo; it arrives at
      thegutterguys2026@gmail.com.
- [ ] Quote visit calendar (once the database, `ADMIN_PASSWORD` and email
      are set, see `docs/BOOKING_SETUP.md`): book a test visit on `/quote`,
      get the email with the calendar file, find it on `/admin`, block and
      unblock an hour, then cancel the visit.
- [ ] Add your first real review on `/admin`, **Reviews**, and see it on the
      home page.
- [ ] `/robots.txt`, `/sitemap.xml` and `/llms.txt` show your real domain,
      not `localhost` or `vercel.app`.
- [ ] No placeholder prices or photo slots on the live site (they only show
      on previews until you fill them in).
- [ ] On a first visit the "Can we count your visit?" panel appears; "Don't
      allow" hides it, and "Cookie settings" in the footer brings it back.
- [ ] "Since 2024" and "Liability insured, $1M per occurrence" show in the
      trust strip on the home and about pages.
- [ ] Every box in the checklist at the end of `docs/LEGAL_REVIEW.md` is
      ticked.

## 3. Google

- [ ] **Search Console**: add a *Domain* property (verified with a DNS TXT
      record at your registrar), or a *URL prefix* property verified by
      putting the HTML tag's `content` value in `GOOGLE_SITE_VERIFICATION`.
- [ ] Submit `https://thegutter-guys.com/sitemap.xml` under **Sitemaps**.
- [ ] Use **URL Inspection > Request indexing** for the home page and your
      most important city pages.
- [ ] **Rich Results Test** (search.google.com/test/rich-results) on the home
      page, `/services/gutter-cleaning`, a city page, `/faq` and a guide. No
      errors expected. Warnings about optional fields are fine.
- [ ] **Schema Markup Validator** (validator.schema.org) on the same pages.
- [ ] **Google Business Profile**: create or claim it as a *service-area
      business*. Use the same name ("Gutter Guys") and phone, hide the street
      address, add your counties and cities as service areas, primary category
      *Gutter cleaning service*, your website, hours and real photos. Then
      paste its URL into `profiles.googleBusinessProfile`.
- [ ] Once Google has verified the profile, copy the review link (**Ask for
      reviews** in the profile) into `googleReviewUrl` in
      `config/business.ts`, or send it to Claude. The "Leave a Google review"
      buttons and `/review` then go straight to Google, and **Ask for a
      review** shows on `/admin`.

## 4. Bing (Microsoft Copilot runs on it, and other assistants draw on its index)

- [ ] **Bing Webmaster Tools**: sign in and *Import from Google Search
      Console*, or verify with `BING_SITE_VERIFICATION`.
- [ ] Submit the sitemap there too.
- [ ] Run `SITE_URL=https://thegutter-guys.com npm run indexnow`, and again after
      each deploy that changes pages.
- [ ] **Bing Places for Business**: create or import the listing with the same
      name and phone.

## 5. Speed and accessibility

- [ ] PageSpeed Insights (pagespeed.web.dev), **Mobile**, on the home page, a
      city page, `/quote` and a guide. Target 95+ for Performance,
      Accessibility, Best Practices and SEO. LCP under 2.5 s, CLS under 0.1,
      INP under 200 ms.
- [ ] After a couple of weeks of visits, check Vercel Speed Insights for real
      visitor numbers.

## 6. Off-site (what AI assistants and map results lean on most)

Use exactly the same name, phone and website everywhere.

- [ ] Apple Business Connect (Apple Maps, Siri).
- [ ] Yelp, Nextdoor business page, Facebook page, Angi. Add each URL to
      `profiles` in `config/business.ts` as it goes live.
- [ ] Ask happy customers for Google reviews right after each job (a short
      text with your review link works best). Copy real reviews into
      `reviews` in the config if you want them on the site.
- [ ] Local links: chamber of commerce, neighborhood associations, local
      business directories in the cities you serve.
- [ ] After a month, ask ChatGPT, Gemini, Copilot, Perplexity, Claude and
      Grok "who cleans gutters in [your city]?" and note whether Gutter Guys
      shows up. Fixing gaps usually means more reviews and listings, not
      website changes.

## 7. Keep it fresh

- [ ] Before each fall season, review prices, the FAQ and the guides, and
      update the dates in `src/content/dates.ts` (and a guide's
      `dateModified`) when you change wording.
- [ ] Add new job photos each season.

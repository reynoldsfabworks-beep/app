# What the site still needs from you

Nothing below shows on the live site as "TODO". Each missing item simply
hides itself until you fill it in. Most edits are in `config/business.ts`.

## Before launch

1. **Domain.** Buy or confirm the domain, connect it in Vercel (see README),
   and set `SITE_URL=https://your-domain.com` in Vercel.
2. **Base city.** The site assumes **Newark**. It appears in every title, the
   home H1 and the structured data ("Gutter Guys, Newark gutter cleaning").
   Change `baseCity` in `config/business.ts` if that is wrong.
3. **License decision (required).** Either fill in `license` with your CSLB
   number, or set `notLicensedDisclosure: true`. California requires one or
   the other in your ads. See section 1 of `docs/LEGAL_REVIEW.md`.
4. **Services.** All five gutter services are switched on: gutter cleaning,
   downspout flushing, gutter repair, gutter guard installation and roof-edge
   debris removal. In `config/services.ts`, set `enabled: false` on any you do
   not offer. Its page, links, schema and FAQ answers go away with it.
5. **Handyman work.** The "Handyman work and other home care needs" section
   is on the services page and the home page, with an empty job list. Tell me
   the jobs you do, or add them to `handyman.tasks` in `config/services.ts`.
   Each one becomes a card. Set `handyman.enabled: false` to hide it all.
6. **What each service includes.** Read the "What does it include?" lists and
   the three "How it works" steps in `src/content/services.ts`, and the three
   home-page steps (`howItWorks` in `src/content/pages.ts`). Keep only what
   you actually do.
7. **Quote form email.** Set up Resend and add `RESEND_API_KEY`,
   `QUOTE_TO_EMAIL` and `QUOTE_FROM_EMAIL` in Vercel. Until then the live form
   asks people to call.
8. **Email address.** `email` (shown on the contact page and footer, and in
   the structured data).
9. **Legal name.** `legalName`, e.g. "Gutter Guys LLC". If you trade under a
   name that is not your own or your company's, file a Fictitious Business
   Name statement.
10. **Hours.** `hours`. The format is shown in the comment above it.
11. **Legal pages.** Have a California lawyer read the privacy policy, terms,
    cookie policy and accessibility statement (`src/content/legal.ts`) and
    `docs/LEGAL_REVIEW.md`. Confirm the 12-month quote retention
    (`quoteRetentionMonths`) and actually delete old quote emails on that
    schedule.
12. **"Home care" wording.** The tagline is now "Gutter cleaning & home care
    needs". In California "home care" usually means senior in-home care; see
    section 2 of `docs/LEGAL_REVIEW.md`. Change `tagline` if you prefer
    "home maintenance".
13. **Analytics.** Turn on Web Analytics and Speed Insights in the Vercel
    project. They load only for visitors who click "Allow analytics".

## Prices

14. Replace the placeholder numbers under `pricing` in
    `config/business.ts`: minimum job, per-foot rates by stories, home-size
    footage, and the add-on prices. Then set `published: true`. Until you do,
    the live site shows no prices anywhere: the estimator asks people to
    request a quote, and the structured data has no price range.

## When you have them

15. **Google links.** `profiles.googleBusinessProfile` (your profile's share
    link) and `googleReviewUrl` (the "Ask for reviews" link from your
    profile). They show as "See us on Google" and "Leave a Google review"
    buttons in the footer, on the contact page and on the about page. Preview
    deployments show a dashed placeholder where they go; the live site hides
    them until set.
16. **Other profile links** (`profiles`): Yelp, Facebook, Instagram,
    Nextdoor, Angi. They appear in the footer and as `sameAs` in the
    structured data, which helps search engines and AI assistants tie your
    listings to this site.
17. **Photos** (`config/photos.ts`): a real before/after pair and up to three
    job photos for the gutter cleaning page. Put the files in
    `public/photos/`. Only photos you took, with the homeowner's OK. Avoid
    faces, house numbers and car plates, and write a real `alt` description.
18. **Reviews** (`reviews`): only real reviews, copied word for word from
    where customers posted them, with the author name as shown there and the
    date. The star rating in search results is calculated from these. Never
    add made-up ones, and never pay or give discounts for reviews.
19. **Insurance** (`insurance`): only if you can show proof.
20. **Year founded** (`foundedYear`).
21. **About story.** Done: written from what you told me, signed by you as
    founder (`founder` and `aboutStory`). Read it on the About page and change
    anything that doesn't sound like you.
22. **Commitments** (`commitments`): promises you are willing to stand behind,
    such as arriving in a set window or hauling away all debris. The About
    page shows them; nothing is promised until you add them.
23. **Old domain.** If you had a previous domain, add it to the Vercel project
    and list it in `OLD_DOMAINS` so it 301s to the new one.

## Logo

24. The GG mark, wordmark and share image were redrawn in code from the logo
    image you sent, so they stay sharp at any size. If you have the original
    files (SVG is best), send them and I will match them exactly, or put them
    in `public/brand/` and set `logoFiles` in `config/business.ts`.

# What the site still needs from you

Nothing below shows on the live site as "TODO". Each missing item simply
hides itself until you fill it in. Most edits are in `config/business.ts`.

## Before launch

1. **Domain.** Buy or confirm the domain, connect it in Vercel (see README),
   and set `SITE_URL=https://your-domain.com` in Vercel.
2. **Base city.** The site assumes **Newark**. It appears in every title, the
   home H1 and the structured data ("Gutter Guys, Newark gutter cleaning").
   Change `baseCity` in `config/business.ts` if that is wrong.
3. **Services.** All five are switched on: gutter cleaning, downspout
   flushing, gutter repair, gutter guard installation and roof-edge debris
   removal. In `config/services.ts`, set `enabled: false` on any you do not
   offer. Its page, links, schema and FAQ answers go away with it.
4. **What each service includes.** Read the "What does it include?" lists and
   the three "How it works" steps in `src/content/services.ts`, and the three
   home-page steps (`howItWorks` in `src/content/pages.ts`). The home steps
   promise a price before work starts and a tidy yard afterwards. Keep only
   what you actually do.
5. **Quote form email.** Set up Resend and add `RESEND_API_KEY`,
   `QUOTE_TO_EMAIL` and `QUOTE_FROM_EMAIL` in Vercel. Until then the live form
   asks people to call.
6. **Email address.** `email` (shown on the contact page and footer, and in
   the structured data).
7. **Legal name.** `legalName`, e.g. "Gutter Guys LLC".
8. **Hours.** `hours`. The format is shown in the comment above it.
9. **Privacy policy.** Have someone review `src/content/privacy.ts`.

## Prices

10. Replace the placeholder numbers under `pricing` in
    `config/business.ts`: minimum job, per-foot rates by stories, home-size
    footage, and the add-on prices. Then set `published: true`. Until you do,
    the live site shows no prices anywhere: the estimator asks people to
    request a quote, and the structured data has no price range.

## When you have them

11. **Profile links** (`profiles`): Google Business Profile, Yelp, Facebook,
    Instagram, Nextdoor, Angi. They appear in the footer and as `sameAs` in
    the structured data, which helps search engines and AI assistants tie your
    listings to this site.
12. **Photos** (`config/photos.ts`): a real before/after pair and up to three
    job photos for the gutter cleaning page. Put the files in
    `public/photos/`. Avoid faces and house numbers.
13. **Reviews** (`reviews`): only real reviews, copied word for word from
    where customers posted them, with the author name as shown there and the
    date. The star rating in search results is calculated from these. Never
    add made-up ones.
14. **License** (`license`): only if you hold a contractor license. It shows
    with the number and adds an FAQ answer.
15. **Insurance** (`insurance`): only if you can show proof.
16. **Year founded** (`foundedYear`).
17. **About story** (`aboutStory`): two or three short paragraphs about who
    you are. The About page shows them under "Who is Gutter Guys?".
18. **Old domain.** If you had a previous domain, add it to the Vercel project
    and list it in `OLD_DOMAINS` so it 301s to the new one.

## Logo

19. The GG mark, wordmark and share image were redrawn in code from the logo
    image you sent, so they stay sharp at any size. If you have the original
    files (SVG is best), send them and I will match them exactly, or put them
    in `public/brand/` and set `logoFiles` in `config/business.ts`.

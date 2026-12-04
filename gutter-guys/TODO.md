# What the site still needs from you

Nothing below shows on the live site as "TODO". Each missing item simply
hides itself until you fill it in. Most edits are in `config/business.ts`.

## Before launch

1. **Domain.** Buy or confirm the domain, connect it in Vercel (see README),
   and set `SITE_URL=https://your-domain.com` in Vercel.
2. **Base city.** The site assumes **Newark**. It appears in every title, the
   home H1 and the structured data ("Gutter Guys, Newark gutter cleaning").
   Change `baseCity` in `config/business.ts` if that is wrong.
3. **License.** Decided: no CSLB license, and nothing about it on the site.
   Read section 1 of `docs/LEGAL_REVIEW.md` about repair and handyman ads.
4. **Services.** All five gutter services are switched on: gutter cleaning,
   downspout flushing, gutter repair, gutter guard installation and roof-edge
   debris removal. In `config/services.ts`, set `enabled: false` on any you do
   not offer. Its page, links, schema and FAQ answers go away with it.
5. **Handyman work.** Done: your job list is in `handyman.groups` in
   `config/services.ts`, shown as grouped cards. Check the one-line
   descriptions, and read section 14 of `docs/LEGAL_REVIEW.md`. Car repair
   was removed on your decision.
6. **What each service includes.** Read the "What does it include?" lists and
   the three "How it works" steps in `src/content/services.ts`, and the three
   home-page steps (`howItWorks` in `src/content/pages.ts`). Keep only what
   you actually do.
7. **Quote form email.** Set up Resend and add `RESEND_API_KEY`,
   `QUOTE_TO_EMAIL` and `QUOTE_FROM_EMAIL` in Vercel. Until then the live form
   asks people to call.
8. **Email address.** Done: thegutterguys@gmail.com. Use it as
   `QUOTE_TO_EMAIL` in Vercel too, so quote requests land there.
9. **Legal name.** Set to "Gutter Guys LLC" from what you told me. Check it
   matches the exact name on your LLC filing with the California Secretary
   of State (including any comma or "L.L.C."). If the registered name is
   different, change `legalName`; the site then says "doing business as
   Gutter Guys", and you may need a Fictitious Business Name statement.
10. **Hours.** Done: open 24 hours, 7 days a week, call or text.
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

14. Prices are now by the square foot of the home, as you charge. Replace the
    placeholder numbers under `pricing` in `config/business.ts`: minimum job,
    the per-square-foot rate for 1, 2 and 3+ stories, and the add-on prices.
    Then set `published: true` if you want the price table on the pricing
    page. Until you do, the live site shows no prices anywhere and asks
    people to book a free quote visit, and the structured data has no price
    range. Quotes are given in person, so publishing prices is optional.

## Quote visit calendar

15. **Turn on the booking calendar.** Add the free Upstash database in
    Vercel, set `ADMIN_PASSWORD`, and set up Resend email (item 7). About 10
    minutes; follow `docs/BOOKING_SETUP.md`. Then sign in at `/admin`.
    Booking hours are in `booking` in `config/business.ts` (now: every day,
    arrival windows starting 8 am to 2 pm, 24 hours' notice, 30-minute
    visits with an hour of travel after each).
16. **Customer confirmation emails** need your own domain verified in Resend
    (item 1). Until then, only you get booking emails, and customers get
    their confirmation on screen.

## When you have them

17. **Google links.** `profiles.googleBusinessProfile` (your profile's share
    link) and `googleReviewUrl` (the "Ask for reviews" link from your
    profile). They show as "See us on Google" and "Leave a Google review"
    buttons in the footer, on the contact page and on the about page. Preview
    deployments show a dashed placeholder where they go; the live site hides
    them until set.
18. **Other profile links** (`profiles`): Yelp, Facebook, Instagram,
    Nextdoor, Angi. They appear in the footer and as `sameAs` in the
    structured data, which helps search engines and AI assistants tie your
    listings to this site.
19. **Photos** (`config/photos.ts`): a real before/after pair and up to three
    job photos for the gutter cleaning page. Put the files in
    `public/photos/`. Only photos you took, with the homeowner's OK. Avoid
    faces, house numbers and car plates, and write a real `alt` description.
20. **Reviews** (`reviews`): only real reviews, copied word for word from
    where customers posted them, with the author name as shown there and the
    date. The star rating in search results is calculated from these. Never
    add made-up ones, and never pay or give discounts for reviews.
21. **Insurance.** Done: general liability, $1M per occurrence and $2M
    aggregate. Update `insurance` if the policy changes.
22. **Year founded.** Done: 2024 (shows as "Since 2024").
23. **About story.** Done: written from what you told me, signed by you as
    founder (`founder` and `aboutStory`). Read it on the About page and change
    anything that doesn't sound like you.
24. **Commitments.** Done: price first, arrival window, debris hauled away,
    photos after the job, and a re-clean if something is missed and you are
    told within 3 days of the cleaning.
25. **Old domain.** If you had a previous domain, add it to the Vercel project
    and list it in `OLD_DOMAINS` so it 301s to the new one.

## Logo

26. The GG mark, wordmark and share image were redrawn in code from the logo
    image you sent, so they stay sharp at any size. If you have the original
    files (SVG is best), send them and I will match them exactly, or put them
    in `public/brand/` and set `logoFiles` in `config/business.ts`.

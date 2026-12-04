# What the site still needs from you

Nothing below shows on the live site as "TODO". Each missing item simply
hides itself until you fill it in. Most edits are in `config/business.ts`.

## Before launch

1. **Domain.** Yours is **thegutter-guys.com**. Connect it in Vercel (see
   README, "Connect your domain"), then set
   `SITE_URL=https://thegutter-guys.com` in Vercel and redeploy.
2. **Base city.** Done: Newark, confirmed. Titles and the top of the home
   page say "Bay Area"; Newark stays in the structured data, footer and
   llms.txt (`baseCity` in `config/business.ts`), which helps local search.
3. **License.** Decided: no CSLB license, and nothing about it on the site.
   Read section 1 of `docs/LEGAL_REVIEW.md` about repair and handyman ads.
4. **Services.** Done: you confirmed all five gutter services. Added on
   Dec 4, 2026, each with its own page: dryer vent cleaning, soft washing
   (houses and fences), solar panel cleaning, driveway and concrete
   cleaning (pressure washing, stain removal and sealing), and yard care
   and landscaping (mowing, trimming, weeding, mulch, leaves). Driveways
   and yard care each have their own section on the services page. Trash
   can cleaning and dog waste pickup are in the handyman list. To stop
   offering one, set `enabled: false` in `config/services.ts` (or delete
   its handyman line). Its page, links, schema and FAQ answers go away with
   it. **Send the rest of your list** when your phone is charged.
5. **Handyman work.** Done: your job list is in `handyman.groups` in
   `config/services.ts`, shown as grouped cards. Check the one-line
   descriptions, and read section 14 of `docs/LEGAL_REVIEW.md`. Car repair
   was removed on your decision.
6. **What each service includes.** Read the "What does it include?" lists and
   the three "How it works" steps in `src/content/services.ts`, and the three
   home-page steps (`howItWorks` in `src/content/pages.ts`). Keep only what
   you actually do. Read the five new pages first (dryer vents, soft
   washing, solar panels, driveways and concrete, yard care): they
   describe how the job is done.
7. **Quote form email.** Make a free Resend account with
   thegutterguys@gmail.com and add its API key in Vercel as `RESEND_API_KEY`.
   That is the only setting needed: emails go to thegutterguys@gmail.com.
   Until then the live form asks people to call.
8. **Email address.** Done: thegutterguys@gmail.com. Quote requests and
   bookings go there (set `QUOTE_TO_EMAIL` only to send them somewhere else).
9. **Legal name.** Done: "Reynolds Fabworks LLC", the name on your LLC
   filing. The footer, contact page and terms now say "Reynolds Fabworks
   LLC, doing business as Gutter Guys". Because you trade as "Gutter Guys",
   which differs from the LLC's name, California requires a **Fictitious
   Business Name statement** for "Gutter Guys" with the Alameda County
   Clerk-Recorder, plus a newspaper notice. See section 3 of
   `docs/LEGAL_REVIEW.md`. **(small filing and newspaper fees)**
10. **Hours.** Done: open 24 hours, 7 days a week, call or text.
11. **Legal pages.** Have a California lawyer read the privacy policy, terms,
    cookie policy and accessibility statement (`src/content/legal.ts`) and
    `docs/LEGAL_REVIEW.md`. The 12-month quote retention is confirmed; set
    a reminder to actually delete old quote emails on that schedule.
12. **"Home care" wording.** The tagline is now "Gutter cleaning & home care
    needs". In California "home care" usually means senior in-home care; see
    section 2 of `docs/LEGAL_REVIEW.md`. Change `tagline` if you prefer
    "home maintenance".
13. **Analytics.** Turn on Web Analytics and Speed Insights in the Vercel
    project. They load only for visitors who click "Allow analytics".

## Prices

14. Done: prices are published, by the square foot of the home. Gutter
    cleaning is $0.11, $0.13 and $0.16 per sq ft for 1, 2 and 3+ stories
    ($150 minimum), downspout flushing $15 each, roof-edge debris removal
    $75. Gutter guards are $0.85, $1.00 and $1.20 per sq ft ($400 minimum),
    with a cleaning first. All of it is under `pricing` in
    `config/business.ts`; change any number and redeploy. To take every
    price off the live site, set `published: false`. Gutter repair is still
    quoted after you see the job.

## Quote visit calendar

15. **Turn on the booking calendar and reviews.** Three free steps in
    Vercel: add the Upstash database, set `ADMIN_PASSWORD`, add
    `RESEND_API_KEY` (item 7). Open `/admin` on your site: it shows which
    steps are done. Follow `docs/BOOKING_SETUP.md`.
    Booking hours are in `booking` in `config/business.ts` (now: every day,
    two-hour arrival windows starting every hour from 5 am to 10 pm, so
    the last is 10 pm to midnight; 24 hours' notice; 30-minute visits with
    an hour of travel after each).
16. **Customer confirmation emails** (optional) need your own domain
    verified in Resend and `QUOTE_FROM_EMAIL` set to
    `Gutter Guys <quotes@thegutter-guys.com>`. Until then, only you get
    booking emails, and customers get their confirmation on screen.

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
20. **Reviews.** Add them yourself at `/admin`, **Reviews** (once item 15
    is done). Only real reviews, copied word for word, with the customer's
    OK. They show on the home page right away, newest first. Never add
    made-up ones, and never pay or give discounts for reviews. See section 7
    of `docs/LEGAL_REVIEW.md`. Your Google Business Profile reviews matter
    most for Google and AI search, so ask customers there first.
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

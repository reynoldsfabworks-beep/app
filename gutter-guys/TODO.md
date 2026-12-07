# What the site still needs from you

Nothing below shows on the live site as "TODO". Each missing item simply
hides itself until you fill it in. Most edits are in `config/business.ts`.

**To go live, follow `GO_LIVE.md`** (Vercel, email, booking, domain).

## Start here: beating local competitors

- **`docs/COMPETITORS.md`**: who you're up against, where you already beat
  them, and the decisions (all made: the re-clean promise, windows,
  landlords, and keeping the name in Marin).
- **Window cleaning prices.** Done: you approved them on Dec 4, 2026 ($11
  a window inside and out, smallest visit $149; $7 outside only, $129; $6
  added to a gutter cleaning; screens and tracks $3). Add a line about
  windows to the truck magnet if you reprint it. Done: the magnet files in
  `print/truck-magnet/` now say "Gutters · Windows · Home care". Printing
  is your call.
- **Re-clean promise.** Done: 30 days (was 3), for anything missed. Change
  `reClean` in `config/business.ts` if you want a different length.
- **Customers don't need to be home.** Done: the terms, FAQ and "Before we
  come" lines say so, and ask how to get in for inside work. Read
  `docs/LEGAL_REVIEW.md` section 15 about door codes and insurance.
- **Home page, first screen.** The price card now lets people pick the
  job first (in winter: Gutters, Windows, Dryer vent or Something else).
  From November to January a line under the buttons points to holiday
  light hanging (then takedown after Christmas), booked online. Remove it
  with `homeNotes` in `src/content/seasonal.ts`.
- **Owner page texts.** Each job on `/admin` now has **Reminder text**
  and **On my way** buttons, and each day has its total and **Route for
  the day**. Read the wording once (`src/lib/ownerTexts.ts`); it signs
  as "Jacob from Gutter Guys". The reminder includes each job's "Before
  we come" line from `config/offers.ts`.
- **Due-again reminders (repeat business).** The booking form has an
  optional box: "Text me when my gutter cleaning is due again, in about
  a year." People who tick it show under **Due again** on `/admin` 3
  weeks before it's due, with the text ready to send. Check the intervals
  (`remindMonths` in `config/offers.ts`: 12 months for gutters, dryer
  vents, washing and driveways; 6 for windows and solar; you left the
  timing to Claude, and these match the "how often" guides) and the rules
  in `docs/LEGAL_REVIEW.md` section 6.
- **How customers pay you.** Done: you take every way to pay. The **Job
  done** text says "cash, check, card, Zelle, Venmo, Cash App, PayPal or any
  other way that's easiest for you", and the site has a "How can I pay?"
  answer. Edit `paymentNote` and `paymentMethods` in `config/business.ts`.
  Tip: put your Zelle and Venmo names in `paymentNote` so customers don't
  have to ask.
- **Friend referral is live on the branch:** 10% off for the friend, 10%
  off your next job. The review discount you planned was not built (it
  breaks Google's and Yelp's rules); see `docs/LEGAL_REVIEW.md` section 7.
- **`docs/GOOGLE_PROFILE_KIT.md`**: set up your free Google Business
  Profile with paste-ready text. This is the biggest free source of leads.
- **`docs/LISTINGS_KIT.md`**: then Apple Maps, Bing, Yelp, Nextdoor and
  Facebook, all free, with the exact name, phone and links to paste.
- **`docs/NEIGHBORHOOD_POSTS.md`**: ready-to-post text for Nextdoor and
  Facebook groups, built around the neighbor deal and friend referral.
- **New pages for agents, landlords and storefronts:** `/real-estate`,
  `/property-managers` and `/storefront-window-cleaning`. They use your
  normal prices. If you want a package price for agents or a storefront
  price list, tell Claude the numbers. Storefront requests arrive as
  "Storefront quote" emails. Read the insurance note in
  `docs/LEGAL_REVIEW.md` section 18 before your first storefront job.
- **`docs/JOB_CHECKLIST.md`**: what to do on every job, with ready-to-send
  texts, so every customer leaves a review.
- **Work every month: `docs/RECURRING_WORK.md`.** How to build a route:
  route days by area, trash cans on pickup day, what repeat plans are
  worth (about $140 a month for one home with four plans), and where
  repeat customers come from. New on the site for this: the `/plans` page
  (every plan and what a visit costs, in the menu), "already nearby" days
  in the booking calendar, `?plan=` links that pick the plan, a plan offer
  at the end of the **Job done** text for one-time jobs, and yard work
  every 2 or 4 weeks at the normal hourly price.
- **Big contracts: `docs/CONTRACTS_PLAYBOOK.md`.** HOAs, apartment
  complexes, property managers, agents and flippers: where to find them,
  what to say, what they ask for (W-9, certificate of insurance), the
  walk-through and how to price it. New page:
  `/hoa-and-apartment-services`; its requests arrive as "HOA/apartment
  quote" emails. `/real-estate` now covers move-ins and flips too.
- **Service agreement: `docs/SERVICE_AGREEMENT_TEMPLATE.md`.** A draft for
  HOA and property manager contracts. Have a lawyer review it once before
  using it (costs money, your call).
- **Move-in special is live** (approved Dec 5, 2026, with 3 trash cans):
  $750 for homes up to 2,000 sq ft on one or two stories, booked online.
  Link for agents: `thegutter-guys.com/book?offer=move-in-special`.
- **Mailbox repair and replacement** is on the handyman list. Call 811
  before digging a post hole; see `docs/LEGAL_REVIEW.md` section 14.
- **Approved Dec 5, 2026 and live on the branch:**
  - Holiday lights: hanging $3 a foot ($199 at least), booked Nov 1 to
    Dec 23; takedown $1 a foot ($99 at least), booked Dec 26 to Jan 31.
    Clips are on you. Ask your insurance agent whether it is covered
    (`docs/LEGAL_REVIEW.md` section 19).
  - Gift certificates: `/gift-certificates`. People text or call to buy;
    after they pay, make the certificate on the **Gift certificates** tab
    of `/admin` and text them the link. Take money off after each job on
    the same tab.
  - Second plan at the same home: 5% off each plan.
  - First year paid up front: another 5% off (change `prepayYear` in
    `config/offers.ts` if you want another number).
  - Turnover pointer to the move-in special on `/property-managers`, and
    dumpster-area washing on the storefront and HOA pages (quoted from
    photos; wash water must not reach a storm drain).
  - Print files in `print/cards/`: a closing gift card for agents and a
    trade referral card. Printing is your call.
  - `docs/TRADE_PARTNERS.md` (trade referral swaps) and a weekly
    before-and-after photo routine in `docs/GOOGLE_PROFILE_KIT.md`.
- **Home care membership is live on the branch:** $109 a month (up to
  2,000 sq ft), $125 a month (2,001 to 3,000 sq ft) and the early-cancel
  rule (approved Dec 5, 2026; you left the $125 to Claude). No card processor: people call
  or text to join and pay you monthly in cash or another way you agree on.
  The owner page has a **Members** tab: add a member and their visits go
  on your calendar, record payments, send reminder and receipt texts, and
  stop a membership with the early-cancel amount worked out. Steps in
  `docs/MEMBERSHIP.md`. Have a lawyer read its rules once when you can
  (`docs/LEGAL_REVIEW.md` section 19).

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
   cleaning (pressure washing, stain removal and sealing), yard care
   and landscaping (mowing, trimming, weeding, mulch, leaves), and window
   cleaning (inside and out, screens, tracks, skylights). Windows,
   driveways and yard care each have their own section on the services
   page. Dumpster area cleaning (pads, trash enclosures and bin areas for
   businesses, HOAs and apartments) was added on Dec 6, 2026, with its own
   page at `/services/dumpster-area-cleaning`. Set prices approved Dec 7,
   2026 ($249 / $349, monthly about half, $75 a dumpster washed out, $50
   heavy grease), booked online like the other jobs; see
   `docs/PRICING.md`. Trash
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
   thegutterguys2026@gmail.com and add its API key in Vercel as `RESEND_API_KEY`.
   That is the only setting needed: emails go to thegutterguys2026@gmail.com.
   Until then the live form asks people to call.
8. **Email address.** Done: thegutterguys2026@gmail.com (switched from
   thegutterguys@gmail.com on Dec 5, 2026). Quote requests and bookings go
   there (set `QUOTE_TO_EMAIL` only to send them somewhere else). If you
   already opened a Resend account with the old address, change its email
   in Resend to the new one (or open a new account and swap the API key in
   Vercel): until your domain is verified, Resend only delivers to the
   address the account was opened with. Update the email on your Google
   Business Profile and other listings too.
9. **Legal name.** Done: "Reynolds Fabworks LLC", the name on your LLC
   filing. The footer, contact page and terms now say "Reynolds Fabworks
   LLC, doing business as Gutter Guys". Because you trade as "Gutter Guys",
   which differs from the LLC's name, California requires a **Fictitious
   Business Name statement** for "Gutter Guys" with the Alameda County
   Clerk-Recorder, plus a newspaper notice. See section 3 of
   `docs/LEGAL_REVIEW.md`. **(small filing and newspaper fees)**
10. **Hours.** Done: calls and texts 24 hours, 7 days a week. Online
    bookings run from first light: arrival windows from 6:30 am to 3:30
    pm, every job done by 6 pm (changed Dec 4, 2026 from 5 am to 10 pm).
11. **Legal pages.** Have a California lawyer read the privacy policy, terms,
    cookie policy and accessibility statement (`src/content/legal.ts`) and
    `docs/LEGAL_REVIEW.md`. The 12-month quote retention is confirmed; set
    a reminder to actually delete old quote emails on that schedule.
12. **"Home care" wording.** The tagline is now "Gutter cleaning & home care
    needs". In California "home care" usually means senior in-home care; see
    section 2 of `docs/LEGAL_REVIEW.md`. Change `tagline` if you prefer
    "home maintenance".
13. **Analytics.** Turn on Web Analytics and Speed Insights in the Vercel
    project. Visits are now counted unless a visitor turns it off. Every
    Call, Text, booking and photo-quote button also sends a count, so you
    can see what brings in work; Vercel shows these button counts ("custom
    events") on its paid Pro plan, which a business site should be on
    anyway (see `docs/LAUNCH_CHECKLIST.md`). Page visits show on every
    plan. **(Pro costs money, your call)**

## Prices

14. Done: every service except gutter repair has a set price that
    customers see and book online on `/book`, with no call and no quote
    visit. Gutter cleaning and guards are under `pricing` in
    `config/business.ts`; everything else, plus plans, trip fees and the
    neighbor deal, is in `config/offers.ts`. **Read `docs/PRICING.md`**: it
    lists every price, what Bay Area companies charge, and why. Change any
    number you don't like. Gutter repair is still priced from photos or a
    visit.
14a. **How customers pay you.** The site says nothing about payment
    methods yet. Tell me what you take (cash, card, Zelle, Venmo, check)
    and I'll add it to the booking confirmation and FAQ.
14b. **Door hangers** (`print/door-hanger/`). A print-ready PDF with your
    prices and a QR code to `/book`. Nothing has been ordered. Read its
    README first. **(costs money to print, your call)**
14c. **"Saved price" emails.** People who see their price but are not
    ready to pick a time can leave a name and number under "Save this
    price" on `/book`. You get an email headed "Saved price" with the job,
    the price and their ZIP code. Call or text them the same day: they
    already know the price and nearly booked. Nothing is on your calendar
    until they book.

## Quote visit calendar

15. **Turn on the booking calendar and reviews.** Three free steps in
    Vercel: add the Upstash database, set `ADMIN_PASSWORD`, add
    `RESEND_API_KEY` (item 7). Open `/admin` on your site: it shows which
    steps are done. Follow `docs/BOOKING_SETUP.md`.
    Booking hours are in `booking` in `config/business.ts` (now: every day,
    two-hour arrival windows starting every hour from 6:30 am to 3:30 pm,
    so the last is 3:30 to 5:30 pm; 24 hours' notice; an hour of travel after each
    job or visit). The same three steps turn on online job booking, plans
    and the neighbor deal.
16. **Customer confirmation emails** (optional) need your own domain
    verified in Resend and `QUOTE_FROM_EMAIL` set to
    `Gutter Guys <quotes@thegutter-guys.com>`. Until then, only you get
    booking emails, and customers get their confirmation on screen.

## When you have them

17. **Google links.** `profiles.googleBusinessProfile` (your profile's share
    link) and `googleReviewUrl` (the "Ask for reviews" link from your
    profile). They show as "See us on Google" and "Leave a Google review"
    buttons in the footer, on the contact page and on the about page. The
    review link also turns on `thegutter-guys.com/review` (a short link to
    put on receipts and door hangers) and the one-tap "Ask for a review"
    text on your owner page. **This is the single most useful thing to send
    next.** Preview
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
    told within 30 days of the cleaning.
25. **Old domain.** If you had a previous domain, add it to the Vercel project
    and list it in `OLD_DOMAINS` so it 301s to the new one.

## Logo

26. The GG mark, wordmark and share image were redrawn in code from the logo
    image you sent, so they stay sharp at any size. If you have the original
    files (SVG is best), send them and I will match them exactly, or put them
    in `public/brand/` and set `logoFiles` in `config/business.ts`.

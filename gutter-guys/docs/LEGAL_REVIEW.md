# Legal and risk review

**This is not legal advice.** It is a checklist of the legal questions a
small California home-service business usually runs into, written while
building this site. Laws and dollar limits change. Before you launch, have a
California business lawyer read this list, the privacy policy, the terms of
use and the cookie policy (`src/content/legal.ts`). Many lawyers and local
Small Business Development Centers (SBDCs) offer a low-cost first meeting.

Each item says what the risk is, what the site already does about it, and
what you need to do.

---

## 1. Contractor license (most important)

**The risk.** In California, anyone who advertises or does construction or
repair work on a home needs a license from the Contractors State License
Board (CSLB), unless the job is "minor work". As of 2025 the minor-work limit
is **under $1,000 per job, counting labor and materials**, and only for work
that needs no building permit (Business and Professions Code 7048, as changed
by AB 2622). Splitting one job into smaller bills to stay under the limit is
not allowed. Working without a license when one is needed is a crime, and an
unlicensed contractor cannot sue a customer to get paid.

- **Gutter cleaning, downspout flushing and roof-edge debris removal** are
  maintenance and generally do not need a license.
- **Gutter repair, gutter guard installation and most handyman work** are
  repair or improvement work. Jobs of $1,000 or more, or any job that needs a
  permit (most electrical, plumbing and structural work), need a license.

**Advertising rules.**

- **If you hold a license:** every ad, including this website, must show
  your license number (B&P Code 7030.5). Fill in `license` in
  `config/business.ts`; the number then shows in the footer, on the contact
  page, in the trust strip, in an FAQ answer and in the structured data.
- **If you do not hold a license:** you may still advertise minor work, but
  the ad must say you are not licensed (B&P Code 7027.2). Set
  `notLicensedDisclosure: true` in `config/business.ts`, and the site shows
  "Gutter Guys is not licensed by the California Contractors State License
  Board." in the footer and on the contact page. Then only take repair,
  guard and handyman jobs under $1,000 that need no permit.

**Your decision (December 2026):** no CSLB license, and the site says nothing
about license status. That is your call. Know the trade-off:

- Gutter cleaning, downspout flushing and roof-edge debris removal are
  maintenance, so advertising them without a statement is low risk.
- Gutter repair, gutter guard installation and handyman work are repair
  work. Advertising them with no license and no "not licensed" statement is
  what 7027.2 targets. The CSLB watches ads and runs sting operations;
  penalties include citations and fines.
- Two ways to remove that risk without saying much: turn on
  `notLicensedDisclosure` (one line in the footer and on the contact page),
  or switch off the repair, guard and handyman services in
  `config/services.ts` until you are licensed. Either way, keep those jobs
  under $1,000 with no permit.

**Also, for licensed work:** home improvement jobs over $500 need a written
contract with specific notices (B&P Code 7159), and contracts signed in the
customer's home usually carry a three-day right to cancel.

## 2. The words "home care"

**The risk.** In California, "home care" usually means non-medical in-home
care for seniors and people with disabilities (bathing, meals, companionship).
That is a licensed industry, regulated by the Department of Social Services
under the Home Care Services Consumer Protection Act. Gutter and handyman
work is not that, so the site is very unlikely to break that law. But:

- Some visitors and search engines may think you offer senior care.
- Google may show the site for "home care near me" searches, which brings
  the wrong visitors, and may make a Google Business Profile category choice
  confusing.

**What the site does.** It always pairs the phrase with gutters or repairs
("gutter cleaning and other home care needs", "small repairs and odd jobs").

**Your call.** "Home maintenance", "home upkeep" or "home repair" say the
same thing without the overlap. It is a one-line change to `tagline` in
`config/business.ts` plus a few sentences in `src/content/pages.ts`.

## 3. Business name

- **Fictitious business name (DBA): needed.** Your LLC is registered as
  "Reynolds Fabworks LLC" and trades as "Gutter Guys", so California
  requires a Fictitious Business Name statement for "Gutter Guys" with the
  Alameda County Clerk-Recorder (Newark is your base) within 40 days of
  starting to use the name, then a notice in a local newspaper once a week
  for four weeks, and proof of publication filed with the county (B&P Code
  17910 and following). The statement lasts five years. Banks often ask for
  it before opening an account in the "Gutter Guys" name.
- **Trademark.** "Gutter Guys" is used by many gutter companies across the
  country, and some may hold a registered trademark. Search the USPTO
  trademark database (tmsearch.uspto.gov) and the California Secretary of
  State trademark records **before** paying for signs, vehicle wraps or a
  domain. A descriptive name is also hard to protect for yourself. Adding the
  place ("Gutter Guys Newark", or "Bay Area Gutter Guys") helps both search
  and distinctiveness.
- **Other "Gutter Guys" near you (found December 2026).** Directory
  listings show at least three Bay Area businesses with the same or a
  similar name: "The Gutter Guys" in Kentfield, Marin County
  (gutterguysmarin.com, reviews going back years), a "Gutter Guys" in San
  Rafael, and "A-1 Gutter Guys" in Santa Clara. The Marin company has used
  the name longest, so it may hold rights to it there even without a
  registration, and customers searching "gutter guys Marin" may find it,
  not you. Before you advertise in Marin (truck magnet, door hangers, paid
  ads), ask a trademark lawyer whether to add something distinctive to the
  name, such as "Gutter Guys Bay Area". The site already says "Bay Area
  gutter cleaning" next to the name. Nothing on the site was changed for
  this. **Decided December 4, 2026:** you are keeping the name everywhere,
  Marin included, since the Marin company's name is not a registered
  trademark. Worth knowing: in the US a business that used a name first can
  have rights to it in its own area without registering it, so if that
  company ever contacts you about the name, talk to a lawyer before
  replying.
- **City business licenses.** Newark, and most Bay Area cities you work in,
  require a city business license or business tax registration. Some
  (Oakland, San Francisco, San Jose) require it even for out-of-town
  businesses doing jobs there.

## 4. Privacy (CalOPPA, CCPA, GPC)

- **CalOPPA** (B&P Code 22575 and following) requires a privacy policy on
  any website that collects personal information from Californians, with set
  contents, including how the site responds to Do Not Track. **Done:** the
  privacy policy at `/privacy` covers every required item and is linked from
  every page.
- **CCPA/CPRA** applies to businesses with over $25 million a year in
  revenue (adjusted for inflation), or that buy, sell or share data on
  100,000 or more people, or earn half their revenue from selling data. A
  gutter business almost certainly does not qualify. The site still honors
  Global Privacy Control and Do Not Track, and offers the same access and
  deletion requests, because it costs nothing and builds trust.
- **Data kept to a minimum. Done:** the quote form asks for a city or ZIP
  code, not a street address. It needs a phone number or an email, not both.
  Photos are re-saved in the browser to remove hidden GPS location data.
  Nothing is stored in a database: the request goes to your inbox by email.
- **Your part:**
  - Delete old quote emails that never became jobs. The policy promises
    within 12 months (`quoteRetentionMonths` in `src/content/legal.ts`).
    Change that number if you prefer, and keep to it.
  - If you later add a CRM, booking tool, chat widget, Google Maps embed,
    ads pixel or Google Analytics, update the privacy policy and cookie
    policy first. Ad pixels may count as "sharing" under the CCPA and need
    more notices.

## 5. Cookies and analytics

**Changed December 4, 2026.** The site sets no cookies. Vercel Web
Analytics and Speed Insights now count visits by default, so you can see
which pages and buttons bring in bookings. A visitor can turn this off from
"Cookie settings" in the footer of every page ("Don't count my visit"). A
browser sending Global Privacy Control or Do Not Track is still treated as
"no", and nothing loads for it. Neither tool sets cookies or follows
visitors to other sites. The privacy and cookie policies say all of this.

Before this change, analytics loaded only after a visitor clicked "Allow".
California does not require opt-in consent for cookieless, first-party
analytics run by a service provider: it is not a "sale" or "sharing" under
the CCPA, which is about cross-site advertising. Keep it that way: adding an
ad pixel (Google Ads, Meta, Nextdoor) changes this and needs a lawyer's look
and an opt-in first. Remember to turn on Web
Analytics in the Vercel dashboard. Included usage depends on your Vercel
plan, so check it before turning on anything paid.

## 6. Calls, texts and the quote form (TCPA)

**The risk.** Federal law (the TCPA) and California law restrict marketing
calls and texts, especially automated ones, without written consent. Fines
are per message.

**What the site does.** The quote form has a required checkbox: "I agree that
Gutter Guys may contact me by phone, text or email about this request". The
email you receive records that consent and the time. The privacy policy says
details are not used for unrelated marketing.

The "Save this price" box on `/book` works the same way: it has its own
required checkbox ("Gutter Guys may contact me by phone, text or email about
this price"), it reaches you as an email headed "Saved price", and it is kept
and deleted like a quote request (12 months). The privacy policy lists it.
Calling or texting back about that one price is fine; adding the person to
marketing texts is not.

**Due-again reminders.** When a job usually comes due again (gutters,
windows, dryer vents, washing, solar panels, driveways), the booking form
shows an optional box that starts unticked: "Text me when my gutter
cleaning is due again, in about a year." That is the separate, clear opt-in
this section asks for, and it covers **one** text for that job. The site
keeps only the name, phone number, job and date for it (no address or
email), and deletes it when you tap **Sent** on `/admin`, when the booking
is cancelled, or 120 days after it was due. The privacy policy says so.
Send the text by hand from your phone, once. If they don't answer or say
no, don't follow up, and never text anyone who did not tick the box.

**Your part:**

- Replying to someone who asked for a quote is fine.
- Do **not** add form contacts to marketing texts, "spring special"
  blasts or newsletters without a separate, clear opt-in, and always honor
  "stop".
- If you buy a texting or calling tool that sends automated messages, check
  its consent rules.

## 7. Reviews and claims (FTC rules)

**The risk.** The FTC's rule on fake reviews and testimonials (16 CFR Part
465, in force since October 2024) bans fake or AI-written reviews, buying
reviews, paying for positive ones only, posting reviews by family or staff
without saying so, and hiding negative reviews. Civil penalties run over
$50,000 per violation. California law also bars contracts that stop
customers from posting honest reviews (Civil Code 1670.8). Google bans
offering discounts for reviews and asking only happy customers.

**What the site does.**

- No ratings, testimonials, customer counts, "years of experience", awards,
  "licensed and insured" badges or guarantees are written into the site. A
  test fails the build if page copy invents any of these claims.
- Reviews appear only once you add them on the owner page (`/admin`,
  **Reviews**). Each one needs a ticked box saying it is a real review from
  a real customer, copied as they wrote it, shown with their OK. The home
  page shows them newest first, with the date and where each came from.
- There is **no star average** anywhere, on the page or in the structured
  data. An average of reviews you picked yourself could mislead, and Google
  does not show stars for a business's own reviews of itself anyway.
- The privacy policy says reviews are shown with the customer's agreement and
  taken down when they ask.
- The about page invites "an honest review, good or bad".

**Your part:**

- Only add real reviews, copied word for word from where customers posted
  them, or from a text or email they sent you.
- Ask the customer before you put their review on the site, and use their
  name the way they want it shown. Keep the text or email where they said
  yes.
- **Never give a discount, credit, gift or anything else for a review,**
  on Google, Yelp or anywhere. On December 4, 2026 you planned "10% off
  for a Google review and a Yelp review". Claude did not build that:
  Google removes reviews it finds were paid for with a discount and can
  suspend the listing, Yelp forbids both asking for reviews and rewarding
  them, and the FTC treats rewarded reviews as endorsements that must be
  disclosed. Ask every customer for an honest Google review, for free.
  Don't ask for Yelp reviews at all; just keep your Yelp page up to date.
- The friend referral (10% off for the friend, 10% off your next job for
  each friend who books) is fine: it rewards a booking, not a review. The
  terms of use spell it out, and the privacy policy says what is kept for
  it (name, phone and credits, deleted a year after the last booking or
  referral).
- Do not pick only the glowing ones. If you add reviews, add the mixed ones
  too, and never remove one because it is negative. Removing one because the
  customer asked, or because it is fake or abusive, is fine.
- Ask every customer for a review, not just the happy ones.
- Never offer anything in return for a review, and never write one for a
  customer, even with their OK.

**Promises.** I removed lines like "on time", "we leave your place clean" and
"no surprises", because I could not confirm them. If they are true and you
want them back, add them to `commitments` in `config/business.ts`.
"Insured" shows only if you fill in `insurance`, and only say it if you can
show the certificate.

## 8. Accessibility (ADA and the Unruh Act)

**The risk.** California's Unruh Civil Rights Act allows lawsuits with $4,000
minimum damages per violation for websites people with disabilities cannot
use, and small businesses are frequent targets.

**What the site does.** It aims at WCAG 2.2 AA and has been tested:

- An automated axe-core scan of all 70 pages at desktop and phone width found
  no violations.
- Forms work by keyboard alone, with a visible focus outline.
- Errors are listed at the top of the form and the list gets focus.
- Text contrast meets AA, and a test enforces it.
- Pages fit without sideways scrolling at 200% and 400% zoom.
- Links that open a new tab say so to screen readers.
- The build fails if an image has no `alt` text.
- There is an accessibility statement at `/accessibility`.

**Your part.** When you add photos in `config/photos.ts`, write a real
description in each `alt` (for example, "Gutter full of oak leaves on a
two-story home in Fremont"). Don't embed videos without captions.

## 9. Photos and copyright

**Done.** Every graphic on the site is drawn in code. The fonts (Barlow and
Rubik) are under the SIL Open Font License, which allows commercial use; the
license file sits next to them in `src/assets/fonts/OFL.txt`. There are no
stock photos.

**Your part:**

- Only use photos you took, or ones you have a written license for. Never use
  pictures from Google Images or other companies' sites.
- Before posting a photo of a customer's home, get their OK, in a text or
  email you keep.
- Leave out faces, house numbers and car plates.
- The terms of use already tell customers you will ask before publishing
  their photos.

## 10. Insurance and safety

Not a website item, but the biggest real-world risk for ladder and roof work:

- **General liability insurance.** Done: you carry $1,000,000 per occurrence
  and $2,000,000 aggregate. The site shows "Liability insured, $1M per
  occurrence" and an FAQ answer. Keep the certificate handy for customers
  who ask, and update `insurance` in `config/business.ts` if the policy
  changes or lapses.
- **Your own injuries.** General liability does not cover you if you fall.
  As a one-person business you are not required to carry workers' comp for
  yourself, but look at disability or accident coverage.
- **Workers' compensation** is required by California law as soon as you have
  any employee, even part time (Labor Code 3700).
- Cal/OSHA fall-protection rules apply to employees working at height.

## 11. Storm drains

Gutter debris and the water from downspout flushing must not be washed into
the street or storm drains. Bay Area cities fine this under their stormwater
rules. Bag the debris and point flush water at landscaping.

## 12. Terms of use

The terms at `/terms` are plain and short:

- Prices shown when booking online are the price of the job, plus any
  trip fee shown before booking (section 18).
- Prices and estimates elsewhere are guides; quotes from photos or a visit
  are confirmed before work starts.
- A quote request commits no one.
- The work itself is covered by a separate agreement.
- California law applies.

There is no arbitration clause or class-action waiver. Those need a
lawyer's drafting and are often unenforceable against consumers if done
badly.

**Your part.** Ask your lawyer whether you want a written job agreement or
estimate template. It's required for licensed jobs over $500.

**Published prices (Dec 2026).** The pricing page now shows your
per-square-foot rates and "starts at" prices for gutter cleaning and gutter
guards. California's false advertising law (B&P Code 17500) and the FTC's
bait advertising guides expect advertised prices to be real: charge them
for a standard job, and don't advertise a starting price you rarely
charge. When a job costs more (heavy debris, steep roof, a premium guard),
say so and give the new price **before** starting, as the site promises.
To pull every price off the site, set `published: false` in
`config/business.ts`.

## 13. Giving back and hiring

The About page says Gutter Guys gives back through donations and charity and
wants to help people who are down on their luck find work. That is fine as
long as it stays true. Two things to know as it grows:

- **Tying sales to a charity.** If you ever advertise that a job benefits a
  specific charity (for example, "5% of every cleaning goes to the food
  bank"), California treats that as a "commercial coventurer" arrangement
  (Government Code 12599.2). Get the charity's written permission first,
  pay the money promptly, and keep records; otherwise you may need to
  register with the Attorney General's Registry of Charities. General
  statements that you give back don't trigger this. Never name a charity
  without its OK.
- **Hiring.** In California, almost anyone who works for you is an
  employee, not a 1099 contractor (the "ABC test", Labor Code 2775). You
  need workers' comp from the first hire, payroll taxes and at least
  California minimum wage. Two things help when hiring people who are
  having a hard time:
  - The federal **Work Opportunity Tax Credit** gives you a tax credit for
    hiring from certain groups, including people with a felony conviction,
    the long-term unemployed, veterans and people on SNAP. File IRS Form
    8850 with the state within 28 days of their start date.
  - Once you have five or more employees, California's **Fair Chance Act**
    bars asking about criminal history before you make a job offer.

## 14. Your other services

These are the jobs in `handyman.groups` in `config/services.ts`, and the
jobs that moved from it to service pages of their own. Most are fine as
small jobs. These ones have their own rules:

- **Car repair: removed (December 4, 2026, your decision).** The site no
  longer offers it, and the "other small mechanical repairs" line says you
  do not repair cars. If you ever add it back, register with the Bureau of
  Automotive Repair as an Automotive Repair Dealer first. Mobile mechanics
  count, and customers must get a written estimate before work starts (B&P
  Code 9884 and following). Small engines (mowers, blowers) don't need this
  registration.
- **Jobs that need a contractor license over $1,000.** These include:
  - welding on structures
  - gate and garage door work (CSLB "doors, gates and activating devices")
  - permanent lighting
  - driveway sealcoating
  - larger home repairs
  - stump and tree work
  - mailbox replacement with a new post set in concrete

  Keep each job under $1,000, including materials, with no permit, as
  section 1 explains.
- **Seven jobs became main services (December 8, 2026, your request).**
  Holiday lights, permanent lighting, gate and garage door repair, mailbox
  repair and replacement, welding repairs, stump grinding and junk removal
  moved off the handyman list onto service pages of their own, so the site
  now advertises them. That raises the stakes on section 1:
  - Ads for repair and install work with no license and no "not licensed"
    statement are what B&P Code 7027.2 targets, and these pages are ads.
    Most of these jobs are CSLB trades once a job tops $1,000 with labor
    and materials: doors, gates and activating devices (C-61/D-28), tree
    service, which covers stump grinding (C-61/D-49), welding (C-60) and
    electrical (C-10). Quote only jobs under $1,000 with no permit, turn on
    `notLicensedDisclosure`, or get licensed in the trade.
  - **The pages say things you must do every time.** The stump grinding
    and mailbox pages say you have underground lines marked through 811
    before digging or grinding. California requires the call at least two
    working days ahead (Government Code 4216.2), and skipping it can mean
    fines of up to $10,000, or $50,000 if knowing and willful. The junk
    removal page says you check each city's hauling rules before quoting.
    The permanent lighting page says plug-in systems only, with no new
    outlets or hardwiring. The holiday lights page says no nails or
    staples.
  - **Junk removal and hazardous waste.** The page turns away paint,
    solvents, motor oil, pesticides, propane, batteries and asbestos.
    Hauling hazardous waste for others takes a registered hazardous waste
    transporter (California DTSC), so keep turning it away. Take TVs,
    computers and other e-waste only to recyclers that accept them, and
    mattresses to a Bye Bye Mattress drop-off site. Fridges, freezers and
    air conditioners need their refrigerant recovered by a certified
    technician before disposal.
  - **Garage doors and gate openers.** A garage door spring under tension
    can cause serious injury; learn spring work from a trainer before
    taking it on. Any new or replacement garage door opener you install
    must have a battery backup (California SB 969, since July 1, 2019).
  - **Welding.** Hot work starts fires: keep an extinguisher at hand,
    clear dry grass first, and don't weld outdoors on red flag days.
  - **Insurance.** Ask your agent whether your policy covers gate and
    garage door work, welding, stump grinding and hauling. Some general
    liability policies leave out trades they were not told about.
- **Mailbox repair and replacement** (added December 5, 2026, your
  request). A single home's mailbox and post is usually well under $1,000.
  - **Call 811 before you dig a post hole,** at least two working days
    ahead. California law requires it for any digging (Government Code
    4216.2), and the call is free. Gas and power lines are often near the
    curb.
  - **Curbside boxes must meet Postal Service rules,** or the carrier can
    skip them. Use a box marked "Approved by the Postmaster General". Set
    the bottom of the box (or the mail slot) 41 to 45 inches above the
    road, with the front 6 to 8 inches back from the curb. A custom-built
    box needs the local postmaster's okay.
  - **Apartment and HOA cluster mailboxes** belong to the property, but the
    post office has to approve where they go, and only the Postal Service
    installs and changes the master lock. Replacing a cluster unit usually
    passes $1,000 with materials, which needs a license, so quote only
    repairs under $1,000 on those.
- **Move-in special** (December 5, 2026, your approval, with 3 trash
  cans). It says "less than booking each job on its own". That is true at
  every home size, because the special is priced from your own current
  prices, and `tests/jobs.test.ts` checks it for homes from 800 to 6,000
  sq ft. If you raise or cut the single-job prices, the test tells you if
  the claim stops being true. Never show a made-up "regular price" next
  to it (B&P Code 17501).
- **Permanent lighting.** Anything wired into the home's electrical system
  needs a licensed electrician and usually a permit, at any price. Plug-in
  systems avoid that. The service page (December 8, 2026) offers plug-in
  systems only and leaves out new outlets and hardwiring; keep to that.
- **Pressure washing and soft washing.** Wash water, and especially the
  bleach mix used in soft washing, must not run into the street or storm
  drains. Bay Area cities fine this. Block drains, collect the runoff or
  send it to landscaping, and protect plants.
- **Junk removal.** Many Bay Area cities, including Newark, Fremont,
  Oakland and San Jose, give one company the exclusive right to haul trash
  for pay. Junk removal has its own page since December 8, 2026, and it
  tells customers you check each city's rules before quoting, so do that
  every time. Where the city's garbage company holds the right, point the
  customer to its bulky item pickup instead. Hauling debris from your own
  job is usually allowed. Take
  e-waste, paint, batteries and tires only to facilities that accept them.
- **Yard care and landscaping** (its own page). Mowing, trimming, weeding
  by hand, mulch and leaf cleanup need no license. Applying weed killer or
  other pesticides for pay needs a license from the Department of Pesticide
  Regulation, so the page says spraying is not included. New landscape
  installs, irrigation and hardscape over $1,000 need a C-27 landscaping
  license; the page leaves those out too.
- **Leaf blowers.** Many Bay Area cities limit the hours blowers can run,
  and some ban gas-powered blowers outright (Palo Alto, for one). Check
  each city where you work. New gas-powered blowers and mowers can no
  longer be sold in California, though ones you already own can still be
  used.
- **Hauling leaves and clippings.** Taking away green waste from your own
  job is usually fine, but read the junk removal note below: some cities
  give one company the right to haul for pay.

Added December 4, 2026:

- **Dryer vent cleaning.** Cleaning needs no license. Replacing or
  rerouting a vent duct is construction work, so keep it under $1,000 with
  no permit (section 1) or leave it to a licensed contractor. The page says
  moving or rebuilding vent lines is not included. It never promises the
  cleaning prevents fires; it only quotes the U.S. Fire Administration on
  what causes them. On gas dryers, moving the dryer strains the gas
  connector: if you disconnect it, check for leaks before you leave, or
  leave gas connections to a plumber or appliance technician. A fire after
  a cleaning is the main claim risk, so confirm with your insurance agent
  that dryer vent work is covered.
- **Soft washing (houses and fences).** The runoff rule above applies. The
  page says soft washing "lifts" or "washes off" mildew and algae, never
  that it "kills" them. Products sold to kill mold, mildew or algae are
  pesticides, and applying them for pay in California can need a license
  from the Department of Pesticide Regulation. Keep to cleaning claims, and
  check with DPR before you advertise killing anything.
- **Solar panel cleaning.** This is roof work, so the fall risk and the
  insurance question are the same as for gutters. Never touch wiring,
  connectors or the inverter. The page promises a soft brush and water,
  never a pressure washer, which is what most panel makers ask for.
- **Trash can cleaning.** Water from washing bins is dirty and must never
  reach a storm drain. Collect it, or send it to a sanitary sewer drain with
  the owner's OK. Check each city's rules before you advertise it widely.
- **Driveways and concrete** (pressure washing, stain removal, sealing;
  its own page). Degreasers and oily runoff are exactly what storm drain
  rules target: block the drain, collect the runoff and use products made
  for concrete. Sealcoating is on the $1,000 license list above; since
  Dec 8, 2026 it is booked online at set prices that stay far under it
  ($369 at most, plus extras and the trip fee). Use asphalt-based sealer,
  never coal-tar sealer: coal tar is banned in some states and cities
  because it washes into creeks. Use sealers sold in California, cover
  plants and walls, and never rinse squeegees or sprayers into a gutter or
  storm drain. The page
  says repairing cracked concrete and pouring new concrete or asphalt are
  not included, because those need a license.
- **Curb address painting** (added Dec 8, 2026, on the handyman list,
  quoted). The curb usually belongs to the city, not the homeowner. Some
  cities need a permit for it or don't allow it, so check with each
  city's public works department before you advertise there. Only paint
  the house number with the owner's OK. Never paint a curb red, white,
  yellow, green or blue: those colors are traffic markings that only the
  city sets. Don't go door to door saying or hinting that the city or the
  fire department sent you, and skip "No soliciting" homes.
- **Jobs added Dec 8, 2026 with set prices** (window screens, downspout
  extensions, fence and deck staining, TV mounting, handyman hours, trash
  can valet). Work without a contractor's license must stay under $1,000
  a job, labor, materials and trip fee together. The booking form first
  capped each job's size to stay under that. **On Dec 8, 2026 you asked to
  let customers book any price, so the caps now only keep a job to one
  day's work** (for example, a 1,000 sq ft deck is $2,500 and 200 feet of
  fence stained on both sides is $1,800). The risk: staining, screen
  frames, TV mounting, downspout extensions and sealcoating can count as
  repair or improvement work. If one of those jobs is $1,000 or more and you have no
  CSLB license, that is a misdemeanor (Business and Professions Code
  7028), and the customer can sue to get back everything they paid, even
  for good work (section 7031). Cleaning jobs (gutters, windows, washing,
  trash cans, valet) are maintenance and are not affected. The fix is a
  license: a C-33 painting license covers staining; ask the CSLB
  ((800) 321-2752) which one fits the rest. Never split a bigger job into
  smaller bills to stay under; that is against the law too.
  - Staining: use stains sold in California (they meet the air district's
    limits), cover plants and paths, and never rinse brushes or sprayers
    into a gutter or storm drain.
  - TV mounting is hanging only. Moving outlets or running power inside a
    wall is electrical work. Smoke alarms: batteries only; replacing a
    hard-wired alarm is electrical work too.
  - Downspout extensions should drain onto the customer's own yard, not a
    neighbor's property or the sidewalk.
  - Trash can valet is two trips a week (out the day before pickup, back
    after), but the calendar only shows the first. Keep gate codes
    private.
  - Ask your insurance agent to confirm all of these are covered.
- **Solar panel bird-proofing** (built Dec 8, 2026, not on the site yet).
  California's Structural Pest Control Board may require a pest control
  license for bird exclusion; a trade article says licensed pest control
  companies do this work. Call the board at (916) 561-8700 and ask whether
  you may put bird mesh around solar panels without one. If they say yes,
  ask Claude to turn it on (`onHold` in config/offers.ts). It books up to
  60 panels ($2,100); big jobs pass $1,000, which section 1 covers.
  Clip the mesh to the panel frames; never
  drill into the roof or the panels.
- **Heavy equipment cleaning** (added Dec 8, 2026, on the handyman list,
  quoted). Water from washing machines carries oil, grease, hydraulic
  fluid and mud, which is exactly what storm drain rules target, and the
  site does not say you collect it. Wash only where the water cannot reach
  a street or storm drain, such as the customer's own wash pad that drains
  to an oil separator, and ask the city before the first job. Don't clean
  around hot engines, open electrical parts or hydraulic lines under
  pressure, and get the owner's OK before using a degreaser.
- **Sidewalk and parking lot washing, graffiti removal and roof moss
  removal** (added Dec 8, 2026, on the handyman list, quoted).
  - Wash water from sidewalks and parking lots carries gum, oil, grease
    and dirt, and is one of the main things Bay Area storm drain rules
    target. Sweep up loose dirt and litter first, use no soap or
    degreaser where water can reach a gutter or storm drain, and ask each
    city what it requires before the first job. The site does not say you
    collect or block the water, and must not.
  - Graffiti removers are strong solvents. Use products sold in
    California, follow the label, wear gloves and eye protection, keep
    runoff off plants and out of drains, and test a small spot first.
    Only remove graffiti with the property owner's OK. Graffiti on city
    property (poles, signal boxes, city walls) is the city's to remove.
  - Roof moss: the site says moss is removed **by hand only**. Spraying or
    sprinkling a moss killer on someone else's roof for pay is pest
    control work and needs a Pest Control Business license from the
    Department of Pesticide Regulation (DPR, (916) 445-4038,
    LicenseMail@cdpr.ca.gov), or possibly a Structural Pest Control Board
    license; ask DPR before offering any treatment. Zinc and copper moss
    killers also wash into gutters and creeks. Roof work is the highest
    fall risk you have: no wet or steep roofs, use a harness on anything
    steep, and walk gently on old shingles or tile, which break. Ask your
    insurance agent to confirm roof work is covered.
- **Dog waste pickup.** Bag it and put it in the customer's garbage cart,
  never the green waste or compost cart, and never a storm drain. Clean
  your tools and shoes between yards so you do not carry dog diseases from
  one yard to the next.
- **Stump grinding.** Call 811 (DigAlert) before grinding, so buried gas,
  water and power lines get marked.
- **"Trained by Encon Electronics."** The gate service says this instead
  of "LiftMaster certified". Saying you were trained is fine if it's true.
  Keep proof of the training (a certificate or a receipt), and don't use
  their logo without permission. Encon Electronics is a company name and
  may be a trademark: naming it to describe your training is fine, but
  don't suggest you are part of them or endorsed by them.
- **Window cleaning** (added the same day, its own page). Ladder work,
  so the fall risk and insurance question are the same as for gutters; many
  window cleaners use a water-fed pole for upper stories so they stay on
  the ground. Cal/OSHA's safety rules, including its ladder and window
  cleaning rules, protect employees, so read them before your first hire. Inside
  a home, protect floors and move nothing fragile yourself. Scrapers can
  scratch tempered glass (sliding doors, glass near doors and tubs) and
  some coated glass, so check with the owner before using one. The page
  says foggy double-pane glass and etched hard water stains are not
  included, so nobody expects a cleaning to fix them.
- **Your insurance.** General liability policies cover listed kinds of
  work. Ask your agent to confirm in writing that yours covers every
  service on the site. Welding, auto repair, tree and stump work, solar
  panels, window cleaning and roof work are often excluded or need to be
  added.

## 15. Promises on the site

The About page lists your promises:

- a price before work starts
- an arrival window
- debris hauled away
- photos after the job
- a free re-clean if something is missed

The re-clean is a guarantee in all but name. Under FTC guidance, say any
limits up front. Done: it now says "tell us within 30 days of the
cleaning" (it was 3 days until December 4, 2026, when you asked for a
longer one). It covers anything you missed, not new leaves that fall after
the cleaning. Honor it every time someone asks within those 30 days.

Since December 4, 2026 the same promise, word for word, also shows next to
prices on the cleaning service pages, under the price in the booking form,
in the quick facts strip and as an FAQ answer, and the terms of use now
repeat it instead of saying that nothing on the site is a guarantee (they
used to contradict the About page). It covers gutter cleaning, window
cleaning, downspout flushing, roof-edge debris, dryer vents, soft washing,
solar panels and driveways: the `guarantee` setting in `config/business.ts`. Yard work,
handyman jobs and trash cans are not listed. To change it, edit `reClean`
at the top of that file and everything updates together.

**Customers don't need to be home** (your answer, December 4, 2026). The
terms, an FAQ answer and the "Before we come" lines for dryer vents and
inside windows ask people who won't be home to say how you can get in.
Going inside an empty home is the riskiest part of that:

- Only go in when the customer said how, in writing (the booking notes or
  a text). Go only where the job is, and take before photos inside too.
- Door codes reach you in the booking email and on `/admin`. Never share
  them, and delete the text or email with the code once the job is done.
- Ask your insurance agent whether your policy covers work inside a home
  when nobody is there.

## 16. Free quote visits booked online

Customers book a free quote visit on the site's own calendar; there are no
online payments. Since December 2026 quote visits are only for homes within
about 35 miles of Newark, and are for jobs without a set price (section 18). The terms are in `src/content/legal.ts` (the
"What if I book a quote visit online?" section of the terms) and the
privacy policy covers the booking data. Points to know:

- **"Free" means free.** The quote visit must cost nothing, with no
  trip charge. Trip fees apply only to jobs booked at a set price, and are
  shown before booking (section 18). If you want a travel fee on a job you
  quoted in person, say so in the quote, and keep the visit itself free.
- **No fee to cancel.** The terms say customers can cancel free at any time
  before the arrival window. If you ever want a late-cancellation fee, it
  has to be in the terms and shown before they book.
- **"We arrive within it" and "If something will make us late, we will
  contact you."** Both are in the terms. Keep them, or ask to change them.
- **Rain and safety.** The terms say you may move a visit for weather or
  safety, or decline it if the home is outside your area or the job is not
  one you do. You can't decline someone for a reason that discriminates
  (Unruh Civil Rights Act).
- **Customer details.** They are kept in the booking database (Upstash,
  listed in the privacy policy) and deleted automatically 30 days after the
  visit, or right away on cancel. Your booking emails stay in your inbox:
  delete them on the same schedule as quote requests (section 4). Keep
  `ADMIN_PASSWORD` private; anyone with it sees names, phone numbers and
  addresses.
- **The owner sign-in cookie.** `/admin` sets one sign-in cookie, only for
  you. The cookie policy says so. Visitors still get no cookies.
- **Texts.** The booking checkbox covers calls, texts and emails about that
  visit only. Marketing texts (offers, reminders to book again) need a
  separate opt-in under the TCPA.
- **Your hosting plan.** Vercel's free Hobby plan is for non-commercial use.
  A business site with bookings should be on Pro (see
  `docs/LAUNCH_CHECKLIST.md`). That costs money, so it is your call.

## 17. Your LLC

The site names "Reynolds Fabworks LLC, doing business as Gutter Guys" in
the footer, the contact page and the terms, from the name on your LLC
filing. An LLC owes
California's annual franchise tax and files a Statement of Information every
two years; missing these can suspend the LLC, which weakens the liability
protection. Sign contracts and quotes in the LLC's name ("Reynolds
Fabworks LLC dba Gutter Guys, by Jacob Reynolds, Manager or Member"), and
keep business money in an LLC bank account, so the LLC, not you
personally, is the party to each job.

## 18. Set prices, trip fees, plans and deals booked online

Since December 4, 2026, customers book most jobs on `/book` at a set price,
with no quote. Points to know:

- **The online price is the price.** Under California's false advertising
  law (B&P Code 17500) and the Consumers Legal Remedies Act, you must
  charge what the customer booked. The terms let you change the price only
  if what you find on arrival is different from what they told you (a
  bigger home, more stories, more panels), and only with their OK before
  work starts. If they say no, they pay nothing. Do this rarely, and never
  as a habit to raise the price at the door.
- **Trip fees and California's Honest Pricing Law (SB 478).** Since July
  2024 an advertised price must include every mandatory fee except taxes
  and shipping. The trip fee depends on the customer's ZIP code, so the
  booking form adds it into the price before anyone books, the pricing page
  lists every zone, and the "from" prices are true for homes within 35 miles
  with no trip fee. The door hanger says "Trip fee beyond 35 miles of
  Newark." Ask a lawyer whether that is enough for "from" prices seen by
  people farther away; the safest change is to drop trip fees and build
  travel into the price for far zones.
- **Repeat plans and the Automatic Renewal Law (B&P Code 17600 and
  following).** That law covers plans that charge a card or account again
  and again. Plans here charge nothing automatically: each visit is booked
  and paid like any other, and customers stop a plan any time with the
  link in their confirmation, at no cost. The plan, its price per visit
  and how to stop it are shown before booking and in the confirmation. If
  you ever take a card on file and charge it for each visit, the full law
  applies (clear terms, consent, an online cancel, yearly reminders): ask
  a lawyer before turning that on.
- **Neighbor deal.** $20 off each home when two neighbors in the same ZIP
  code book the same day through one customer's link. It is a referral
  discount, which is fine. Never tie it, or any discount, to leaving a
  review (section 7).
- **Same-visit work.** If a customer asks for more while you are there,
  give the price before you start. For anything with a set price, charge
  that price.
- **The $1,000 license limit (section 1).** Online prices can pass $1,000
  for a big soft wash, or for a long yard day with a lot of mulch. Cleaning
  and garden upkeep are generally maintenance, not contracting, but
  installing landscaping is contracting. If a job would pass $1,000 and
  includes any repair or installation, quote it separately.
- **Booking hours.** Windows now run 6:30 am to 6 pm. In winter the first
  and last of these are before sunrise or after sunset; ladder and roof
  work in the dark raises the safety and insurance risk (section 10), so
  block those times on dark days.
- **Pages for agents, landlords and storefronts** (December 4, 2026).
  They use the same online prices as everyone else and promise nothing
  new. Storefronts are quoted from photos. Before your first storefront
  job: shop landlords and property managers often ask for a certificate of
  insurance naming them as "additional insured", so ask your insurance
  agent how to issue one, and confirm the policy covers business
  properties, not only homes (section 10). The landlord page quotes
  California's entry-notice rule (Civil Code section 1954: reasonable
  written notice, 24 hours presumed reasonable, normal business hours);
  it is the landlord's duty, not yours, but don't go inside a rental
  unless the tenant knows you are coming.
- **Plans page, HOA page and the plan offer** (December 4, 2026). `/plans`
  lists the plans already in the booking form, and its "How do plans
  work?" list is the same text as the terms. The HOA and apartment page
  promises no prices; contracts are quoted, and its insurance answer comes
  from `insurance` in `config/business.ts`, so update that if the policy
  changes. The **Job done** text now ends with a plan offer for one-time
  jobs. It is a one-to-one text you send yourself from your phone to a
  customer you just worked for, which is fine; if they say no, don't
  offer it again. Yard work every 2 or 4 weeks uses the normal hourly
  price, with no discount. For contracts, see
  `docs/CONTRACTS_PLAYBOOK.md` sections 4 and 6 (insurance, city business
  licenses, public works) and the draft in
  `docs/SERVICE_AGREEMENT_TEMPLATE.md`, which needs a lawyer's review
  before use.
- **Door hangers** (`print/door-hanger/`). Never put them in or on a
  mailbox: federal law (18 U.S.C. 1725) bars anything without postage in a
  mailbox. Hang them on the door handle, skip homes with "No soliciting"
  signs (several Bay Area cities make that a citation), and only tick a
  "Today we noticed" box for something you really saw from the street.
  Printing them costs money, so that is your call.

## 19. Holiday lights, gift certificates, plan savings and the membership

Added December 5, 2026.

- **Holiday lights.** You hang the customer's own lights with plastic
  clips and plug them into an outdoor outlet. Don't hardwire anything, add
  outlets or run cords through windows: that is electrical work. Keep
  ladders and lights at least 10 feet from overhead power lines (Cal/OSHA
  and utility rules), check each strand before hanging, and don't use
  nails or staples. Ask your insurance agent whether holiday light hanging
  is covered (section 10). Lights you supply are quoted from photos.
- **Gift certificates (Civil Code section 1749.5).** In California a gift
  certificate can't have an expiration date or a service fee, and a
  balance under $10 must be paid in cash if the holder asks. The site, the
  certificate page and the terms say all three. The law has narrow
  exceptions; ask a lawyer whether 1749.5(b)(1) changes anything for
  certificates you sell. Federal rules (the CARD Act and Regulation E)
  mostly cover cards from banks and stores; paper or link certificates
  that never expire fit them easily. Unused balances generally don't have
  to be turned over to the state in California when the certificate never
  expires (Code of Civil Procedure section 1520.5), but keep the list on
  your owner page as your record. The owner page keeps the buyer's phone
  number so you can resend a lost link; delete a certificate once it is
  used up and no longer needed.
- **Second plan and the year paid up front.** These are plain discounts on
  visits you already price online. The year paid up front is money for
  work not done yet: refund the visits not done if the plan stops (the
  owner page works out the amount, and the terms promise it). Keep a
  record of what you collected. If the business ever closes or stops a
  service, refund prepaid visits.
- **Home care membership.** Members pay you once a month in cash or
  another way you agree on, and nothing is charged to a card
  automatically, so the parts of California's automatic renewal law
  (Business and Professions Code sections 17600 to 17606) about charging
  cards don't come into play. The law also covers "continuous service"
  that runs until the customer cancels, so keep doing what the site
  already does: the full rules shown before anyone joins (the page and the
  terms), an easy way to stop (a call or text), and notice before a price
  change. Get each member's yes in writing, a text is fine. Have a lawyer
  read the rules in `src/lib/membership.ts` once, especially the
  early-cancel rule (members who stop in the first year pay the
  difference if the visits they got are worth more than they paid). Keep
  a record of each payment (the Members tab on your owner page does). If
  you ever switch to automatic card charges,
  the whole law applies: ask a lawyer first. See `docs/MEMBERSHIP.md`.
- **Dumpster and trash enclosure washing.** Wash water from dumpster areas
  is dirty and must never reach a storm drain (section 11; the Bay Area
  stormwater permit treats this as an illegal discharge). Block the drain,
  collect the water with a mat and vacuum, and dump it into a sanitary
  sewer drain with the owner's OK or haul it. Price the collection gear
  into the quote. Some cities require a permit or a certified method for
  commercial wash water; check with the city before your first job.
  Since Dec 6, 2026 it has its own page (`/services/dumpster-area-cleaning`),
  and since Dec 7 it is booked online at set prices with no look first.
  On Dec 8, 2026 you said you don't collect or clean the wash water, so
  the site no longer says anything about where wash water goes (on the
  dumpster, driveway, soft washing, storefront and HOA pages). The rule
  above still applies to every job, whatever the site says: letting
  dumpster wash water reach a storm drain can bring a city fine, for you
  and for the property. Until you have a way to keep it out (drain cover
  or berm, plus a wet vacuum or reclaim unit, or a sewer drain the owner
  lets you use), think about pausing online booking for this job. The
  page also offers to wash out the dumpsters, right after pickup while
  they are empty; that water is dirtier still. Most dumpsters belong to
  the garbage company: wash them, but don't repair, paint or move them
  without its OK.
- **Promotions and ads on the owner page** (added Dec 8, 2026). You write
  them yourself, so these rules are yours to follow:
  - Honor every promotion for every customer who books while it runs.
    Money off that you set on the form comes off automatically: the
    booking page shows it in the price, and the owner page shows it on
    each job. Anything else a promotion promises (a free add-on, a deal for
    phone bookings), give at the job, and keep a note of who got it.
  - If the headline names an amount, set the same amount in the money-off
    boxes, so the price people see matches the ad.
  - Say plainly what it covers and when it ends (the site shows the end
    day on home page cards). "Free" must really be free, with no catch
    hidden in the price (FTC guide on "free" offers).
  - Don't claim a "regular" or "was" price unless you really charged it
    recently: California bans former-price claims unless that was the going
    price in the last three months (Business and Professions Code 17501).
  - Never offer a discount, gift or entry for a review. The form refuses
    any promotion that mentions reviews (section 7).
  - Don't use another company's name or logo, and don't promise results
    you can't guarantee.

---

## Checklist

- [x] Decide on license wording (section 1): no license, nothing said. Revisit if you keep advertising repair and handyman work
- [ ] Decide: keep "home care" or switch to "home maintenance" (section 2)
- [ ] File a Fictitious Business Name statement for "Gutter Guys" in Alameda County, and publish the notice (section 3)
- [ ] Run a trademark search on "Gutter Guys" (section 3)
- [x] Decide about the older "The Gutter Guys" in Marin (section 3): keep the name everywhere
- [ ] Get city business licenses where you work (section 3)
- [x] Confirm the 12-month quote retention (section 4): confirmed
- [ ] Set a reminder to delete quote emails older than 12 months (section 4)
- [x] General liability insurance (section 10)
- [ ] Workers' comp before your first hire (section 10)
- [ ] Have a lawyer read `src/content/legal.ts` and this file
- [ ] Turn on Vercel Web Analytics (section 5)
- [ ] Before your first hire: payroll, workers' comp and WOTC paperwork (section 13)
- [x] Car repair removed from the site (section 14)
- [ ] Get written confirmation from your insurance agent that every listed service is covered, including dryer vent cleaning, soft washing, solar panel and window cleaning (section 14)
- [ ] Check city hauling rules before advertising junk removal (section 14)
- [x] Add a time limit to the re-clean promise (section 15): 30 days since December 4, 2026 (was 3)
- [ ] Ask your insurance agent about working inside a home when nobody is there (section 15)
- [x] Read and confirm the booking terms: free cancellation, the late-arrival promise, weather moves (section 16)
- [ ] Keep `ADMIN_PASSWORD` private, and delete old booking emails on the quote schedule (section 16)
- [x] Exact LLC name: Reynolds Fabworks LLC (section 17)
- [ ] Keep the LLC's yearly filings current (section 17)
- [ ] Ask a lawyer about trip fees and "from" prices under the Honest Pricing Law (section 18)
- [ ] Charge the booked online price; change it only with the customer's OK before work starts (section 18)
- [ ] Never put door hangers in mailboxes, and skip "No soliciting" homes (section 18)
- [ ] Before the first storefront job, ask your insurance agent about business properties and certificates of insurance (section 18)
- [ ] Ask a lawyer before ever charging a card automatically for a plan (section 18)
- [ ] Ask your insurance agent whether holiday light hanging is covered, and never hardwire (section 19)
- [ ] Ask a lawyer to check the gift certificate rules (section 19)
- [ ] Refund prepaid visits not done when a plan stops (section 19)
- [ ] Have a lawyer read the membership rules once, and before ever charging cards automatically (section 19)
- [ ] Never let dumpster-area wash water reach a storm drain; check city rules first (section 19)
- [ ] Only real reviews on the site, each with the customer's OK, and never remove one for being negative (section 7)
- [ ] Keep proof of your Encon Electronics training (section 14)
- [ ] Call 811 at least two working days before digging a post hole or grinding a stump (section 14)
- [ ] Check the city's hauling rules before every junk removal quote (section 14)
- [ ] Ask your insurance agent whether gate, garage door, welding, stump and hauling work is covered (section 14)

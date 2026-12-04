# Neighborhood posts kit

Ready-to-post text for Nextdoor and local Facebook groups. Neighbors trust
neighbors, and one good job on a street often leads to two more, which is
what the neighbor deal and friend referral are for.

The numbers below match `config/offers.ts` on December 4, 2026: the
neighbor deal is $20 off each home, and the friend referral is 10% off for
the friend and 10% off your customer's next job. If you change either one
there, change it here too.

## Rules first (they keep your account safe)

- **Post from your business page** on Nextdoor (see
  `docs/LISTINGS_KIT.md`), not your personal profile. Nextdoor limits
  business posts in the main neighborhood feed.
- **Read each Facebook group's rules before posting.** Many allow business
  posts only on one day a week or in one weekly thread, and some not at
  all. Ask an admin if you are not sure. Posting where it is not allowed
  gets you removed.
- **Say you're the owner** whenever you post or reply. Never recommend
  yourself from a second account, and never ask friends or family to
  recommend you as if they were customers.
- **Never offer anything for a recommendation or review**, on any site.
  The neighbor deal and referral reward a booking, never a review.
- **Customers' photos:** ask before posting a photo of their home, and
  leave out house numbers, faces and license plates. Never name the street
  address.
- **Once a week at most** in the same group. More looks like spam.

The `?utm_...` ending on each link lets your site's analytics show which
posts bring visits. Keep it when you paste.

## 1. Introduce yourself (once per group or neighborhood)

> Hi neighbors, I'm Jacob, and I run Gutter Guys from Newark. I clean
> gutters and windows and look after the outside of homes around the Bay
> Area: dryer vents, solar panels, driveways, siding and trash cans too.
> You can see the price for your home and book online, and you don't need
> to be home while I work. Happy to answer any questions here.
> https://thegutter-guys.com/?utm_source=nextdoor&utm_medium=social&utm_campaign=intro

For Facebook groups, change `utm_source=nextdoor` to `utm_source=facebook`.

## 2. Working on your street (the neighbor deal)

Post this the day before you have a job in a neighborhood:

> I'm cleaning gutters in [neighborhood] tomorrow. If yours need it before
> the rain, I can do them the same day. Book a time here:
> https://thegutter-guys.com/book?utm_source=nextdoor&utm_medium=social&utm_campaign=street
> Neighbor deal: when you book, you get a link to send to a neighbor in
> your ZIP code. If they book for the same day, you each get $20 off.

Never say whose house you are working at.

## 3. Before the rain (October and November)

> The first big storms are coming. Clogged gutters overflow onto siding
> and foundations, and the fall leaves are down now. I'm booking gutter
> cleanings across [city] for the next few weeks. See your price and pick a
> day: https://thegutter-guys.com/book?utm_source=nextdoor&utm_medium=social&utm_campaign=rain
> Jacob, Gutter Guys, (510) 371-4872

## 4. Spring windows (March to May)

> Spring sun shows every streak on the windows. I'm cleaning windows inside
> and out around [city] this month, with screens and tracks if you like.
> Book a day and see the price first:
> https://thegutter-guys.com/book?offer=window-cleaning&utm_source=nextdoor&utm_medium=social&utm_campaign=windows
> Jacob, Gutter Guys

## 5. Dryer vent safety (any time, good in winter)

> Quick tip from a local home care guy: if your clothes take more than one
> cycle to dry, or the laundry room gets hot, the dryer vent may be clogged
> with lint. Lint in the vent is a fire risk. Clean the lint screen every
> load, and have the vent cleaned about once a year. If you'd like me to do
> it: https://thegutter-guys.com/book?offer=dryer-vent-cleaning&utm_source=nextdoor&utm_medium=social&utm_campaign=dryer

## 6. Before and after (with the customer's OK)

> Before and after from a gutter cleaning in [city] this week. This one
> was packed with oak leaves and the downspout was blocked solid.
> [photos] If yours look like the "before", I'm at
> https://thegutter-guys.com/?utm_source=nextdoor&utm_medium=social&utm_campaign=photos

## 7. When someone asks for a recommendation

People often post "Can anyone recommend a gutter cleaner?" Reply from the
business page, and say who you are:

> Hi [name], I'm the owner of Gutter Guys, so I'm biased! I'm based in
> Newark and clean gutters around here. You can see the price for your
> home and book online at https://thegutter-guys.com/book, or text me at
> (510) 371-4872 with any questions.

If a past customer has already recommended you in the thread, just thank
them. Don't pile on.

## 8. Thank your customers (after a busy week)

> Thank you to everyone in [neighborhood] who booked this week. If a friend
> needs their gutters or windows done, your booking confirmation has your
> own referral link: they get 10% off, and you get 10% off your next job.

## What to skip

- Prices that are not on the website, or "today only" deals you have not
  set up in `config/offers.ts`.
- Anything about licenses, insurance, awards or years in business that is
  not in `config/business.ts`.
- Paid boosts and ads. They cost money; decide on those yourself.

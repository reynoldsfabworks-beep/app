# Home care membership

One monthly payment covers a set of visits a year. You approved it on
December 5, 2026, with the $109 price and the early-cancel rule, and asked
for it to run without a card processor: people call or text to join and pay
you each month in cash or another way you agree on. It is on the site at
`/membership`, in the footer, on the plans page and in the terms.

## What it is

- **$109 a month**, for homes up to 2,000 sq ft and 2 stories.
- Covers gutter cleaning twice a year, window cleaning inside and out (up
  to 20 windows) twice a year, a dryer vent cleaning once a year and trash
  can cleaning (up to 3 cans) every 4 weeks.
- On repeat plans, those visits cost **$1,493 a year** for a one-story
  2,000 sq ft home ($1,565 for two stories). The membership is **$1,308 a
  year**, about 12% less, for steady monthly money.
- Because trash cans come every 4 weeks, only homes within about 35 miles
  of Newark can join (the same rule as other frequent plans).

## The rules on the site

- **Paying:** once a month, in cash or another way you both agree on. The
  first month is paid at the first visit. Nothing is ever charged to a
  card automatically.
- **Missed payment:** visits pause until it is paid.
- **Stopping:** any time, by calling or texting before the next monthly
  payment. No more payments are owed after that.
- **Early-cancel rule:** if someone stops in the first 12 months, add up
  what the visits they got cost on your repeat plans. If that is more than
  they paid, they owe the difference. If not, nothing more is owed. Spread
  the bigger visits (gutters, windows) through the year, so nobody gets
  them all in the first two months.
- **Price changes:** at least 30 days' notice, and they can stop before.
- **Extra work** (more windows, more cans) is priced the usual way, and
  you give the price before doing it.

The wording is in `membershipRules` in `src/lib/membership.ts`. Change the
price, the home size or what it covers in `membership` near the end of
`config/offers.ts`; the page works out the plan prices itself. Setting
`membership` to `null` turns it off and hides the page.

## When someone calls or texts to join

1. Check the home: square feet, stories, and that it is within about 35
   miles of Newark. Bigger homes don't fit the $109 price; offer repeat
   plans instead, or ask Claude to add a bigger-home price.
2. Read them the rules above, or text them the page link
   (`thegutter-guys.com/membership`), and get a clear yes, by text if you
   can, so you have a record.
3. Set the visit dates together: trash cans every 4 weeks on or after
   pickup day, gutters in late fall and spring, windows twice a year
   spread apart, the dryer vent any time.
4. Put the visits on your calendar. On your owner page, block the time,
   or book each kind of visit as a repeat plan on `/book` with their
   details and a note "Member: no charge per visit".
5. Collect $109 at the first visit and once a month after that. Keep a
   simple list of members, the month each paid, and how.

## When someone stops

Add up the plan prices of the visits they got (the table on the
membership page has each one) and subtract what they paid. If that is more
than zero, let them know the amount owed. If not, nothing more is owed.
Cancel any repeat visits you booked for them.

## If you ever want automatic card payments

Then California's automatic renewal law applies in full (clear terms next
to the sign-up button, the customer's clear OK, a confirmation email, an
online cancel and yearly reminders), and you would need a card processor
such as Stripe or Square (fees of about 3%). Ask Claude to set it up and
have a lawyer check it first. See `docs/LEGAL_REVIEW.md` section 19.

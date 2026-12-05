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
`membership` to `null` turns it off and hides the page and the Members tab.

Where people see it: the membership page, the footer, the plans and
pricing pages, the gutter cleaning, window cleaning and dryer vent
cleaning pages, and the terms. Your **Job done** text also mentions it to
homes with two or more jobs or plans on your calendar (one offer per
text: it takes the place of the plan offer).

## When someone calls or texts to join

1. Check the home: square feet, stories, and that it is within about 35
   miles of Newark. Bigger homes don't fit the $109 price; offer repeat
   plans instead, or ask Claude to add a bigger-home price. The owner page
   refuses a home that doesn't fit.
2. Read them the rules above, or text them the page link
   (`thegutter-guys.com/membership`).
3. Pick the first day of each kind of visit together: trash cans every 4
   weeks on or after pickup day, gutters in late fall and spring, windows
   twice a year spread apart, the dryer vent any time.
4. On your owner page, open **Members**, then **Add a member**. Their visits
   go on your calendar by themselves, from the days you picked, marked
   "Member visit" with nothing to collect for the visit. They also block
   that time, so nobody can book it online. If a first visit overlaps
   something already booked, the page tells you.
5. Tap **Text the welcome note**. It lists their first visits and the rules
   link, and asks them to reply YES, so you have their OK in writing.
6. The first $109 is due on their earliest first visit, then the same day
   each month. When a payment is due, their next visit on your calendar
   says "collect $109 membership payment". Tap **Record payment** when
   they pay (cash, check, Zelle, Venmo, card or other), and **Receipt
   text** if they'd like a receipt. **Undo last payment** fixes a mistake.
7. The line at the top of **Members** shows who has paid this month. A late
   member gets a **Payment reminder text** link. If a payment is missed,
   the rules say visits pause until it is paid: skip their visit and let
   them know.

## When someone stops

On **Members**, tap **Stop membership**. In their first 12 months, it adds
up the plan prices of the visits on the calendar so far and subtracts what
they paid; the difference, if any, is what they owe. Change the amount if
a visit was skipped or moved, then tap **Yes, stop membership**. Their
visits come off your calendar.

They move to **Past members**, which keeps their payments for your books.
**Text that it's stopped** sends a short note with what is owed, if
anything. Delete the record once you no longer need it for taxes.

## If you ever want automatic card payments

Then California's automatic renewal law applies in full (clear terms next
to the sign-up button, the customer's clear OK, a confirmation email, an
online cancel and yearly reminders), and you would need a card processor
such as Stripe or Square (fees of about 3%). Ask Claude to set it up and
have a lawyer check it first. See `docs/LEGAL_REVIEW.md` section 19.

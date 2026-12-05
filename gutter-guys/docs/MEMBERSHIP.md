# Home care membership

One monthly charge to the customer's card covers a set of visits a year.
You said yes to the idea on December 5, 2026. The site has the page and
the rules ready, but **it stays hidden on the live site** until you do the
steps below. Previews show it so you can read it first.

## What it is now (Claude's proposal, needs your yes)

- **$109 a month**, for homes up to 2,000 sq ft and 2 stories.
- Covers gutter cleaning twice a year, window cleaning inside and out (up
  to 20 windows) twice a year, a dryer vent cleaning once a year and trash
  can cleaning (up to 3 cans) every 4 weeks.
- On repeat plans, those visits cost **$1,493 a year** for a one-story
  2,000 sq ft home ($1,565 for two stories). The membership is **$1,308 a
  year**, about 12% less, for steady monthly money.
- Because trash cans come every 4 weeks, only homes within about 35 miles
  of Newark can join (the same rule as other frequent plans).
- **Early-cancel rule:** a member who cancels in the first 12 months pays
  the difference if the visits they got are worth more, at plan prices,
  than what they paid. Without it, someone could join, get two gutter
  cleanings and both window visits in the first months, and cancel.
  Schedule the bigger visits spread through the year as well.

Change any of it in `membership` near the end of `config/offers.ts`
(`monthly`, `maxSqft`, `maxStories`, `visits`). The page works out the
plan prices itself, so they always match the booking form. The rules shown
next to the Join button are in `membershipRules` in
`src/lib/membership.ts`.

## Steps to turn it on

1. **Say yes to the price and the early-cancel rule**, or tell Claude what
   to change.
2. **Pick a card processor that does subscriptions.** Two easy ones:
   - **Stripe**: make a Product with a $109 monthly price, then a
     **Payment Link** for it. Turn on "Require customers to accept your
     terms of service" and link it to your terms page. Turn on the
     **customer portal** so members can cancel and change their card
     online; its login link is the cancel link.
   - **Square**: Subscriptions, create a $109 monthly plan, and use its
     checkout link. Square sends members a link to manage or cancel.

   Fees are about 3% of each charge (about $3.20 a month on $109). That
   costs money, so the choice and the sign-up are yours.
3. **Have a lawyer check it** (see `docs/LEGAL_REVIEW.md` section 19).
   California's automatic renewal law requires:
   - the terms clear and next to the Join button (the page does this);
   - the customer's clear OK to those terms (the processor's checkbox);
   - a confirmation email with the terms and how to cancel (set the
     processor's receipt or welcome email to include the rules from the
     page and the cancel link);
   - online cancel, as easy as joining (the processor's portal);
   - a reminder once a year of what they pay and how to cancel, and
     notice before any price change (set a yearly reminder for yourself,
     or use the processor's renewal emails).
4. **Add the two links** to `config/offers.ts`:
   `signUpUrl` (the Payment Link or checkout link) and `manageUrl` (the
   customer portal or manage link). Or send them to Claude.

Once both links are in, the page goes live at `/membership`, it joins the
sitemap, and the footer, the plans page and the terms show it.

## Running it

- When someone joins, the processor emails you. Call or text them to set
  the visit dates, and add each visit to your calendar on your owner page
  (block the time) or book it for them on `/book` with the plan.
- Each month the processor charges the card. If a charge fails, the
  processor emails you; pause visits until it is fixed.
- When someone cancels, check the early-cancel rule: add up the plan
  prices of the visits they got, subtract what they paid, and if that is
  more than zero, send them a bill for the difference. If it is zero or
  less, nothing more is owed.

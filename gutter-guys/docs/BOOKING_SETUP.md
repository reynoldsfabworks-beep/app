# Online booking and reviews: how to turn them on

**Three free steps in Vercel, about 15 minutes.** Then open `/admin` on your
site (for example `https://thegutter-guys.com/admin`). Until everything is
set, that page shows a checklist of which steps are done; nothing secret is
shown there.

What you get:

- **Jobs booked at a set price.** On `/book`, customers pick a service,
  answer a few questions (home size, stories, how many panels), see the
  exact price with any trip fee, pick a day and a two-hour arrival window,
  and book. Only times with room for the whole job show, so two people can
  never get the same time. You get an email right away with the job, the
  price, the address and a calendar file: tap it to add the job to your
  phone's calendar. Prices are in `config/offers.ts` (see
  `docs/PRICING.md`).
- **Repeat plans.** Customers can pick a plan (every week, every 2 weeks,
  twice a year and so on). Each repeat shows on your calendar on the same
  weekday and window. Nothing is charged automatically.
- **Quote visits.** For gutter repair and anything without a set price,
  customers within 35 miles of Newark book a free quote visit on
  `/quote/visit`. Everyone else sends photos on `/quote`.
- **After booking,** the customer gets a calendar file, a link to cancel
  or stop a plan, and a neighbor link that takes $20 off for them and a
  neighbor who books the same day in the same ZIP code. These show on
  screen, and by email too once customer emails are on (Optional extras).
- **Your owner page, `/admin`.** Sign in with your password to see every
  upcoming job, quote visit and repeat (with Call, Text and Map buttons),
  cancel a booking, stop a plan, text a finished customer your Google review
  link in one tap, and block time off (a day, several days, or part of a
  day) so nobody can book it.
- **Reviews.** On `/admin`, tap **Reviews** to add a real customer's review.
  It shows on the home page right away. You can remove one any time.

Nothing is charged online: customers pay you at the job, the way they do
now. Until the steps are done, the live site keeps showing the simple quote
request form. Preview builds show the calendar and
owner page with sample data so you can try them; nothing is saved there.

---

## Step 1. Add the database (free)

1. In Vercel, open your project, then the **Storage** tab, and pick
   **Upstash for Redis** (it may be under **Marketplace**).
2. Choose the **Free** plan. Pick the region closest to you (US West), and
   name it, e.g. `gutter-guys`.
3. Connect it to this project for **Production** and **Preview**.

Vercel adds the database settings on its own (`KV_REST_API_URL` and
`KV_REST_API_TOKEN`, or `UPSTASH_REDIS_REST_URL` and
`UPSTASH_REDIS_REST_TOKEN`; either pair works). The free plan is far more
than one business needs. Only pick a paid plan if you decide to.

## Step 2. Set your owner password

In Vercel, **Settings > Environment Variables**, add:

| Name | Value |
| --- | --- |
| `ADMIN_PASSWORD` | A password only you know, **at least 12 characters**. Tick **Sensitive**. |

Four or five random words are easy to type on a phone and hard to guess.
Changing it later signs out every device. Sign-in slows down after a few
wrong tries, and lasts 30 days on each device unless you tap **Sign out**.

## Step 3. Turn on email (free)

1. Make a free account at resend.com **using thegutterguys2026@gmail.com**.
2. Open **API Keys**, create a key with sending access, and copy it.
3. In Vercel, **Settings > Environment Variables**, add `RESEND_API_KEY`
   with that key. Tick **Sensitive**.

That's all. Quote requests and bookings now email thegutterguys2026@gmail.com.

## Step 4. Redeploy and test

1. In Vercel, **Deployments**, click the three dots on the newest one and
   **Redeploy** (settings are read when the site is built).
2. Open `/admin`. It should ask for your password. Sign in.
3. Open `/book` and book a test job with your own phone number.
4. Check thegutterguys2026@gmail.com: the email has the details and a
   `job.ics` file. Open it on your phone to add it to your calendar.
5. Back on `/admin`, find the job, then cancel it.

## Optional extras

**Email customers their confirmation too.** Right now customers see their
confirmation, calendar file and cancel link on screen, and only you get
emails. To email them as well: in Resend, **Domains**, add
`thegutter-guys.com`, copy the DNS records it shows into your domain
registrar exactly, and wait for Resend to say it is verified. Then add
`QUOTE_FROM_EMAIL` in Vercel with the value
`Gutter Guys <quotes@thegutter-guys.com>` and redeploy.

**Send emails somewhere else.** Add `QUOTE_TO_EMAIL` with another address
(comma-separate several).

**A separate secret for cancel links.** Add `BOOKING_LINK_SECRET` with long
random text (16+ characters), Sensitive. Without it, cancel links are signed
with a key made from the database token, which also works. Changing either
makes older cancel links stop working (customers can still call or text).

## Reviews

On `/admin`, tap **Reviews**, fill in the form and tap **Add review**:

- **Customer's name** the way they agreed to have it shown, e.g. "Maria G."
- **City** (optional), **stars**, and **the review**, copied exactly as they
  wrote it (from Google, Yelp, a text or an email).
- **Date** they wrote it and **where it came from**.
- Tick the box confirming it is real and they said yes to showing it.

The home page shows the 6 newest reviews; the section stays hidden until you
add the first one. To take one down, tap **Remove** under it. Read section 7
of `docs/LEGAL_REVIEW.md` once: only real reviews, the customer's OK, and
never remove one just because it is negative.

## Booking hours

In `config/business.ts`, under `booking`:

| Setting | Now | Meaning |
| --- | --- | --- |
| `days` | every day | Days people can book |
| `startTimes` | 6:30 am to 3:30 pm, every hour | When arrival windows start (the first is 6:30 to 8:30 am, the last 3:30 to 5:30 pm) |
| `arrivalWindowMinutes` | 120 | So a visit says "8 to 10 am" |
| `visitMinutes` | 30 | How long a quote visit takes |
| `bufferMinutes` | 60 | Travel time kept free after each visit |
| `minNoticeHours` | 24 | No bookings sooner than this |
| `maxDaysAhead` | 45 | How far ahead people can book |
| `keepDays` | 30 | Visit details are deleted this many days after the visit |

A quote visit holds 1½ hours from the start of its window (the 30-minute
visit plus an hour to drive on). A job holds its working time, worked out
from its size, plus that hour. Every job must be done by 6 pm (`jobsDoneBy`
in `config/offers.ts`), so a long job only shows morning windows. Plan to
arrive near the start of each window and the day always fits. Change any of
these and redeploy, or ask Claude to.

Booking hours were 5 am to 10 pm until December 4, 2026, and are now
6:30 am to 6 pm, from first light (Jacob's choice). In winter the sun rises around 7:15 am and sets before 5 pm in the
Bay Area, so the earliest and latest windows from November to February
start or end in the dark. Block those times on `/admin` on days you want
to stay off the ladder in the dark.

## Day to day

- **New booking:** you get an email. Open the `.ics` file to add it to your
  phone's calendar.
- **The day before:** on `/admin`, tap **Reminder text** under each job.
  It opens a text with the day, the arrival window and what to get ready
  (unlocked gates, pets inside). Each day also shows what it adds up to and
  a **Route for the day** link that opens Google Maps through every stop.
- **Leaving for a job:** tap **On my way** under it to text the customer.
- **Job finished:** tap **Job done** under it. It opens a text with a
  thank-you, the total, how to pay (once `paymentNote` is set in
  `config/business.ts`) and your Google review link (once set).
- **Referrals:** every customer who books online gets their own link in
  the confirmation. A friend who books with it gets 10% off; the customer
  gets 10% off their next job, which comes off by itself when they book
  online with the same phone number. For a job booked by phone, look under
  **Referral credits** on `/admin`, take 10% off, and tap **Used one**.
- **Repeat business:** customers can tick "Text me when it's due again"
  when they book. About 3 weeks before the job is due, they show under
  **Due again** on `/admin`. Tap **Send text** (it opens a text with a
  booking link), send it, then tap **Sent**. Each person gets one text;
  `docs/LEGAL_REVIEW.md` section 6 has the rules. How long each job takes
  to come due is `remindMonths` in `config/offers.ts`.
- **Job done:** on `/admin`, under **Recent jobs**, tap **Ask for a review**
  to text the customer your Google review link (once `googleReviewUrl` is
  set). You can also send anyone `thegutter-guys.com/review`, which goes
  straight to your Google review page once that link is set. Until then it
  shows a short page saying reviews open soon, with your phone number.
- **Customer wants more done while you are there:** if it has a set price,
  quote them that price and do it. If not, give them a price on the spot.
- **Can't make it:** cancel it on `/admin`, then call or text the customer.
- **Time off or a phone booking:** block it on `/admin`.
- **Customer wants a different time:** they call or text you. Cancel the
  old booking on `/admin` and book the new time for them on `/book`, or
  block it.
- **Customer cancels:** you get an email with a calendar file that removes
  it from your calendar, and the time opens again.

## Privacy and safety

- Customer details are deleted from the database 30 days after the visit,
  or right away when a booking is cancelled. A repeat plan is kept while it
  runs and deleted when it is stopped. The privacy policy says so.
- The cancel page shows only the services, day and window, never names or
  addresses. Cancel links are signed, so they cannot be guessed.
- The owner page and its data are behind your password. The sign-in cookie
  goes only to the owner API, never to other pages.
- Nothing personal is written to the server logs.
- Reviews on the home page are public. If a customer asks you to take
  theirs down, remove it on `/admin` right away.
- Keep `ADMIN_PASSWORD` to yourself. If you think someone has it, change it
  in Vercel and redeploy.

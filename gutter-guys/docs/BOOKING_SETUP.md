# Calendar and reviews: how to turn them on

**Three free steps in Vercel, about 15 minutes.** Then open `/admin` on your
site (for example `https://thegutter-guys.com/admin`). Until everything is
set, that page shows a checklist of which steps are done; nothing secret is
shown there.

What you get:

- **Quote visit calendar.** Customers book a free quote visit on `/quote`:
  they tick what they want quoted, pick a day and a two-hour arrival window
  (only open times show, so two people can never get the same time), and
  give their name, phone, address and optional email and notes. You get an
  email right away with the details and a calendar file: tap it on your
  phone to add the visit to your calendar.
- **Your owner page, `/admin`.** Sign in with your password to see every
  upcoming visit (with Call, Text and Map buttons), cancel a visit, and block
  time off (a day, several days, or part of a day) so nobody can book it.
- **Reviews.** On `/admin`, tap **Reviews** to add a real customer's review.
  It shows on the home page right away. You can remove one any time.

Nothing is charged to anyone. Until the steps are done, the live site keeps
showing the simple quote request form. Preview builds show the calendar and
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

1. Make a free account at resend.com **using thegutterguys@gmail.com**.
2. Open **API Keys**, create a key with sending access, and copy it.
3. In Vercel, **Settings > Environment Variables**, add `RESEND_API_KEY`
   with that key. Tick **Sensitive**.

That's all. Quote requests and bookings now email thegutterguys@gmail.com.

## Step 4. Redeploy and test

1. In Vercel, **Deployments**, click the three dots on the newest one and
   **Redeploy** (settings are read when the site is built).
2. Open `/admin`. It should ask for your password. Sign in.
3. Open `/quote` and book a test visit with your own phone number.
4. Check thegutterguys@gmail.com: the email has the details and a
   `quote-visit.ics` file. Open it on your phone to add it to your calendar.
5. Back on `/admin`, find the visit, then cancel it.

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
| `days` | every day | Days people can book a visit |
| `startTimes` | 5 am to 10 pm, every hour | When arrival windows start (the last is 10 pm to midnight) |
| `arrivalWindowMinutes` | 120 | So a visit says "8 to 10 am" |
| `visitMinutes` | 30 | How long a quote visit takes |
| `bufferMinutes` | 60 | Travel time kept free after each visit |
| `minNoticeHours` | 24 | No bookings sooner than this |
| `maxDaysAhead` | 45 | How far ahead people can book |
| `keepDays` | 30 | Visit details are deleted this many days after the visit |

Each booking holds 1½ hours from the start of its window (the 30-minute
visit plus an hour to drive on), so the next window anyone can book that day
starts at least 1½ hours later. Plan to arrive near the start of each
window and the day always fits. Change any of these and redeploy, or ask
Claude to.

## Day to day

- **New booking:** you get an email. Open the `.ics` file to add it to your
  phone's calendar.
- **Can't make it:** cancel it on `/admin`, then call or text the customer.
- **Time off or a phone booking:** block it on `/admin`.
- **Customer wants a different time:** they call or text you. Cancel the
  old visit on `/admin` and book the new time for them on `/quote`, or
  block it.
- **Customer cancels:** you get an email with a calendar file that removes
  it from your calendar, and the time opens again.

## Privacy and safety

- Customer details are deleted from the database 30 days after the visit,
  or right away when a visit is cancelled. The privacy policy says so.
- The cancel page shows only the services, day and window, never names or
  addresses. Cancel links are signed, so they cannot be guessed.
- The owner page and its data are behind your password. The sign-in cookie
  goes only to the owner API, never to other pages.
- Nothing personal is written to the server logs.
- Reviews on the home page are public. If a customer asks you to take
  theirs down, remove it on `/admin` right away.
- Keep `ADMIN_PASSWORD` to yourself. If you think someone has it, change it
  in Vercel and redeploy.

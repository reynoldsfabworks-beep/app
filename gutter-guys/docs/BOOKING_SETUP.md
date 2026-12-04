# Free quote visits: how to turn on the booking calendar

Customers book a free quote visit on the quote page themselves:

1. They tick what they want quoted (gutter cleaning, repairs, handyman work
   and so on).
2. They pick a day and a two-hour arrival window. Only open times show.
   Anything already booked, and any time you blocked off, is hidden, so two
   people can never get the same time.
3. They give their name, phone, the address, and (optional) an email and notes.
4. You get an email right away with all the details and a calendar file.
   Tap the file on your phone to add the visit to your own calendar app.
5. They see a confirmation with a calendar file and a cancel link. If they
   gave an email, they get the same by email (once step 4 below is done).

Your own calendar page is **`/admin`** on your site (for example
`https://thegutter-guys.com/admin`). Sign in with your owner password to:

- see every upcoming quote visit with the customer's name, phone, address,
  what they want quoted and their notes, with Call, Text and Map buttons;
- cancel a visit (the customer gets an email if they gave one; otherwise
  the page reminds you to call or text them);
- block time off: a whole day, several days, or part of a day (a dentist
  appointment, a job you booked by phone). Customers cannot book that time.

Nothing is charged to anyone, and none of this costs you anything on the
free plans below.

Until steps 1 to 4 are done, the live site keeps showing the simple quote
request form, and `/admin` does not exist. Preview builds show the booking
calendar and the owner page with sample data so you can try them; nothing
is saved or sent there.

---

## 1. Add the booking database (about 5 minutes, free)

The calendar keeps visits in a small database from Upstash, added through
Vercel.

1. In Vercel, open your project, then the **Storage** tab (or the
   **Marketplace**), and pick **Upstash for Redis**.
2. Choose the **Free** plan. Pick the region closest to your Vercel
   functions (US West is fine), and name it, e.g. `gutter-guys-booking`.
3. Connect it to this project for **Production** and **Preview**.

Vercel adds the settings the site needs on its own (`KV_REST_API_URL` and
`KV_REST_API_TOKEN`, or `UPSTASH_REDIS_REST_URL` and
`UPSTASH_REDIS_REST_TOKEN`; either pair works).

Only pick a paid plan if you decide to. The free plan is far more than one
business's bookings need.

## 2. Set your owner password

In Vercel, **Settings > Environment Variables**, add:

| Name | Value |
| --- | --- |
| `ADMIN_PASSWORD` | A password only you know, **at least 12 characters**. Mark it **Sensitive**. |

A passphrase of four or five random words is easy to type on a phone and
hard to guess. Changing it later signs out every device.

Sign-in is slowed down after a few wrong tries, and the sign-in lasts 30
days on each device unless you tap **Sign out**.

## 3. Optional: a separate secret for cancel links

| Name | Value |
| --- | --- |
| `BOOKING_LINK_SECRET` | Long random text, 16 characters or more. Mark it **Sensitive**. |

Without it, cancel links are signed with a key made from the database
token, which also works. Changing either one makes older cancel links stop
working (customers can still call or text you).

## 4. Email (Resend)

Booking emails use the same Resend settings as the quote form:
`RESEND_API_KEY`, `QUOTE_TO_EMAIL` (where your booking emails go) and
`QUOTE_FROM_EMAIL`. See "Quote form email" in the README.

- **You** get every booking and cancellation as soon as these are set.
- **Customers** get their confirmation email only once your own domain is
  verified in Resend and `QUOTE_FROM_EMAIL` uses it, for example
  `Gutter Guys <quotes@thegutter-guys.com>`. Until then they still
  see the confirmation, calendar file and cancel link on screen.

Booking goes live only when email works, so a booking can never reach the
database without reaching you.

## 5. Redeploy and test

1. In Vercel, **Deployments**, redeploy the latest production deployment
   (settings are read at build time).
2. Open `/quote` and book a test visit with your own phone and email.
3. Check your inbox: the email should have the details and a
   `quote-visit.ics` file. Open it on your phone to add it to your calendar.
4. Open `/quote` again: that time should be gone.
5. Open `/admin`, sign in, and find the visit. Block an hour, check it is
   gone from `/quote`, then remove the block.
6. Cancel the test visit, either from `/admin` or with the customer's
   cancel link.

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
- Keep `ADMIN_PASSWORD` to yourself. If you think someone has it, change it
  in Vercel and redeploy.

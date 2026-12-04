# Online booking: how to turn it on

Customers can book a gutter cleaning on the site themselves. The booking page:

1. Shows a fixed price from the home's size in square feet, the number of
   stories and any extras.
2. Lists the open two-hour arrival windows. These come straight from your
   Google Calendar, so anything already in it blocks those times.
3. Takes the customer's name, phone, email, address and notes.
4. Puts the job in your Google Calendar and emails you.
5. Shows the customer a confirmation with a calendar file and a cancel link.
   They also get it by email once customer emails are set up (step 4).

Nothing is charged when someone books.

Booking stays hidden on the live site until all three are done: **prices
set**, **booking on** (it is), and **Google Calendar connected**. On preview
builds you can try the whole flow with sample times; nothing is booked.

All of this is free: the Google Calendar API costs nothing, and Resend's
free plan covers 3,000 emails a month.

---

## 1. Set your prices

In `config/business.ts`, under `pricing`:

- `perSqFt`: your price per square foot for 1, 2 and 3+ story homes, e.g.
  `0.12` for 12 cents a square foot.
- `minimumJob`: the least you charge for any job.
- `addOns`: the price for downspout flushing (per downspout) and roof-edge
  debris removal (per home).
- Then set `published: true`.

Or just send the numbers to Claude and it will put them in.

## 2. Check your booking hours

In `config/business.ts`, under `booking`. The current settings are starting
points:

| Setting | Now | Meaning |
| --- | --- | --- |
| `days` | every day | Days people can book |
| `startTimes` | 8 am to 2 pm, every hour | When arrival windows start |
| `arrivalWindowMinutes` | 120 | So a booking says "8 to 10 am" |
| `jobMinutes` | 60 + 30 per 1,000 sq ft + 30 per extra story | How long a job holds your calendar |
| `bufferMinutes` | 30 | Travel time after each job |
| `latestFinish` | 6 pm | Jobs must fit before this |
| `minNoticeHours` | 24 | No bookings sooner than this |
| `maxDaysAhead` | 45 | How far ahead people can book |

The easiest way to block time off is to add it to your Google Calendar:
a day off, a personal appointment, or a job you booked by phone. Booking
works around anything marked "Busy".

## 3. Connect your Google Calendar (about 15 minutes)

You create a "service account", a robot Google account that may add events
to your calendar. Sign in as **thegutterguys@gmail.com** for every step.

1. Go to **console.cloud.google.com**. Accept the terms if asked. At the
   top, open the project menu and choose **New project**. Name it "Gutter
   Guys Booking" and click **Create**. No billing account is needed.
2. In the search bar, type **Google Calendar API**, open it and click
   **Enable**.
3. In the search bar, type **Service accounts** and open it. Click
   **Create service account**, name it `booking`, click **Create and
   continue**, then **Done**. Skip the optional role and access steps.
4. Click the new service account. Copy its email address; it ends in
   `.iam.gserviceaccount.com`.
5. Open the **Keys** tab, then **Add key > Create new key > JSON > Create**.
   A file downloads. **This file is a password.** Do not email it, text it,
   or put it in the code or GitHub.
6. Open **calendar.google.com**. Click the gear icon, then **Settings**. On
   the left, under "Settings for my calendars", click your calendar. Under
   **Share with specific people or groups**, click **Add people and
   groups**. Paste the service account's email, choose **Make changes to
   events**, and click **Send**.
7. On the same page, scroll to **Integrate calendar** and copy the
   **Calendar ID**. For your main calendar it is `thegutterguys@gmail.com`.
8. In **Vercel**, open the project, then **Settings > Environment
   Variables**, and add these for **Production** (and **Preview** if you
   want to test there):

   | Name | Value |
   | --- | --- |
   | `GOOGLE_CALENDAR_ID` | The Calendar ID from step 7 |
   | `GOOGLE_SERVICE_ACCOUNT_EMAIL` | The `client_email` value in the JSON file |
   | `GOOGLE_PRIVATE_KEY` | The `private_key` value in the JSON file: everything from `-----BEGIN PRIVATE KEY-----` to `-----END PRIVATE KEY-----\n`, pasted as it is |
   | `BOOKING_LINK_SECRET` | Optional: any long random text. It signs the cancel links. If you leave it out, it is made from the key, and making a new key would stop old cancel links from working |

   Mark them **Sensitive** in Vercel.
9. Redeploy, either from the **Deployments** tab or by pushing a commit.
   The settings are read when the site is built.
10. Delete the downloaded JSON file from your computer once it is in
    Vercel, or keep it somewhere safe, like a password manager.

## 4. Emails

The site uses Resend, the same as the quote form:

- `RESEND_API_KEY`
- `QUOTE_TO_EMAIL`: thegutterguys@gmail.com
- `QUOTE_FROM_EMAIL`

You get an email for every booking and every cancellation.

**Customer confirmation emails need your own domain**, verified in Resend
(**Domains > Add domain**, then the DNS records it shows). Until then,
Resend only delivers to your own address. Bookings still work: the
customer's confirmation page has the details, a calendar file and the
cancel link, and the site tells them to save it.

## 5. Test it

1. Open `/book` on the live site and book yourself a time.
2. Check that it appears in Google Calendar as "Gutter cleaning: your name,
   city", with all the details in the description.
3. Check that the email arrived.
4. Open the cancel link and cancel. The event should disappear.

---

## Day to day

- **New booking:** you get an email, and it is in your calendar with the
  customer's phone, email, address, price and notes.
- **Moving a booking:** drag it in Google Calendar, then call or text the
  customer. The site does not tell them automatically.
- **Cancelling one yourself:** delete it in Google Calendar and call or text
  the customer.
- **Customer cancels:** they use their link (any time before the arrival
  window starts). The event is removed and you get an email.
- **Home bigger than they said:** the terms say you tell them the new price
  before you start, and they can cancel at no charge. Do that every time.
- **Pause online booking:** set `booking.enabled: false` and redeploy, or
  fill your calendar with a "Busy" block.

## If something goes wrong

- **The booking page says times could not be loaded:** the calendar is not
  shared with the service account (step 6), or one of the Vercel values is
  wrong (step 8). In Vercel, open the latest deployment's **Logs** and look
  for lines starting with `[booking]`. They name the step that failed and
  never include customer details.
- **Booking is not on the site at all:** prices are not published, or a
  Google setting is missing. Redeploy after fixing it.
- **A key may have leaked:** in Google Cloud, delete that key under the
  service account's **Keys** tab, create a new one, and update
  `GOOGLE_PRIVATE_KEY` in Vercel.

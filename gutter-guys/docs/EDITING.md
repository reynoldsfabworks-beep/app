# How to change your website later

There are three ways, from easiest to most hands-on. You never need to
touch Vercel for everyday changes: every change saved to GitHub rebuilds the
live site by itself in a minute or two.

## 1. Your owner page (no code)

Go to `https://thegutter-guys.com/admin` on your phone and sign in.

| You want to | Do this |
| --- | --- |
| See booked jobs, quote visits and plan repeats | **Calendar** tab |
| Cancel a booking | **Cancel** under it, then call or text the customer |
| Remind a customer the day before | **Reminder text** under the job (opens a text with the day, time and what to get ready) |
| Tell a customer you are coming | **On my way** under the job (opens a text) |
| Drive the day's jobs in order | **Route for the day** next to the date (opens Google Maps) |
| Rebook customers who asked for a reminder | **Due again**, **Send text**, then **Sent** (shows from 3 weeks before the job is due) |
| Add a customer who asked in person for a reminder | **Due again**, **Add a customer who asked you in person** |
| Thank a customer, send the total and how to pay | **Job done** under the job (opens a text). For a home with two or more jobs or plans, it also mentions the home care membership |
| Use a referral credit on a job booked by phone | **Referral credits**, take 10% off, tap **Used one** |
| See the month at a glance | The line under the heading: jobs booked online this month and what repeat plans bring in |
| Stop a customer's repeat plan | **Repeat plans**, **Stop plan** |
| Ask for a Google review | **Recent jobs**, **Ask for a review** (opens a text; shows once `googleReviewUrl` is set) |
| Take time off, or block a job you booked by phone | **Block time off** |
| Add a home care member who called or texted to join | **Members** tab, **Add a member**, then **Text the welcome note** (it asks them to reply YES to the rules) |
| See who has paid this month, record a payment | **Members** tab: the line at the top, then **Record payment** under the member (**Receipt text** sends a thank-you) |
| Remind a member to pay | **Members** tab, **Payment reminder text** (shows when a payment is late) |
| Stop a membership | **Members** tab, **Stop membership**: it shows what they owe under the early-cancel rule; change it if a visit was skipped |
| Add a customer review | **Reviews** tab, fill in the form, **Add review** |
| Take a review down | **Reviews** tab, **Remove** under it |
| Put up a promotion or ad | **Promotions** tab: write a headline, pick the first and last day, where it shows (a bar at the top of every page, a card on the home page, or both) and where its button goes, then **Add promotion**. It comes down by itself after the last day. To take money off, pick dollars or percent off and which jobs: the booking page takes it off every job booked online while it runs (the bigger one if two run at once) |
| Take a promotion down early | **Promotions** tab, **Remove** under it |

These changes show on the site right away. No rebuild needed.

A job marked `quiet: true` in `config/offers.ts` or `config/services.ts`
is one you take when booked but don't advertise (Dec 8, 2026): it stays on
the services page and its booking link works, but it is left off the home
page, the booking list, /pricing, /plans and search listings. Delete the
line to advertise it again.

## 2. Ask Claude (easiest for anything else)

Open [claude.ai/code](https://claude.ai/code), pick the
`reynoldsfabworks-beep/app` repository, and say what you want in plain
words. For example:

- "Change gutter cleaning to $0.12 per square foot for one story."
- "Raise solar panel cleaning to $9 a panel."
- "Turn off the neighbor deal."
- "Add Hayward to the cities we serve."
- "Turn off gutter repair, I don't do it anymore."
- "Add this photo of a job to the gutter cleaning page." (attach it)
- "Change my booking hours to 7 am to 7 pm, no Sundays."
- "Here's my Google Business Profile link: …"

Ask it to check, commit and push to the branch your site deploys from. The
site updates a minute or two after the push.

## 3. Edit a file on GitHub yourself

Most facts live in three files. On github.com, open the repository, switch
to the branch your site deploys from, open the file, click the **pencil**,
change the text between the quotes, then **Commit changes**. Change only
what is between quotes or after a colon, and keep the commas.

| To change | File | Look for |
| --- | --- | --- |
| Phone, email, hours, tagline | `gutter-guys/config/business.ts` | `phone`, `email`, `hours`, `tagline` |
| Gutter cleaning and guard prices | `gutter-guys/config/business.ts` | `pricing` (`perSqFt`, `minimumJob`, `guards`) |
| Every other price, plans, trip fees, neighbor deal | `gutter-guys/config/offers.ts` | the service's `name`, `tripFees`, `neighborDiscount` |
| Trash can price, alone and added to a wash | `gutter-guys/config/offers.ts` | `trashCan` (`each: 20`, `withWash: 10`) |
| Window price per window: inside and out, outside only, with a gutter cleaning | `gutter-guys/config/offers.ts` | `windowPrice` (`both: 11`, `outside: 7`, `withGutters: 6`) |
| Window screens, tracks, upper stories, skylights | `gutter-guys/config/offers.ts` | `windowExtras`, and `screens` and `tracks` in the two window offers |
| "Before we come" line in the booking email and on the booked screen | `gutter-guys/config/offers.ts` | `prep` on each job |
| How long until a job is due again (the optional reminder box on the booking form) | `gutter-guys/config/offers.ts` | `remindMonths` on each job; leave it out for no box |
| Move-in special: the price, the home size it covers, the gutter discount | `gutter-guys/config/offers.ts` | `moveIn` (`price: 750`, `upToSqFt: 2000`, `gutterFactor: 0.9`); what's included is the `move-in-special` job lower down |
| Holiday light prices and minimums | `gutter-guys/config/offers.ts` | `holidayLights` (`hangPerFoot: 3`, `hangMinimum: 199`, `takeDownPerFoot: 1`, `takeDownMinimum: 99`) |
| When a job can be booked (holiday lights only, for now) | `gutter-guys/config/offers.ts` | `season` on the job (`from: "11-01"`, `to: "12-23"`, month and day) |
| Second-plan saving (5%), or turn it off | `gutter-guys/config/offers.ts` | `secondPlan` (`null` turns it off) |
| First year paid up front (5%), or turn it off | `gutter-guys/config/offers.ts` | `prepayYear` (`null` turns it off) |
| Home care membership: price, home size, what it covers | `gutter-guys/config/offers.ts` | `membership` (`sizes`: `{ maxSqft: 2000, monthly: 109 }` and `{ maxSqft: 3000, monthly: 125 }`; `null` turns it off and hides the page). Its rules are `membershipRules` in `src/lib/membership.ts`. See `docs/MEMBERSHIP.md` |
| Gift certificates | Your owner page, **Gift certificates** tab | Make one after the buyer pays, text them the link, and take money off after a job |
| Friend referral percentages, or turn referrals off | `gutter-guys/config/offers.ts` | `referral` (`null` turns it off) |
| How customers pay you, in the "Job done" text | `gutter-guys/config/business.ts` | `paymentNote` |
| Ways to pay in the "How can I pay?" answer and for search engines | `gutter-guys/config/business.ts` | `paymentMethods` |
| Latest time an online job must finish | `gutter-guys/config/offers.ts` | `jobsDoneBy` (now `"18:00"`, 6 pm) |
| Booking hours and notice | `gutter-guys/config/business.ts` | `booking` |
| Google, Yelp, Facebook links | `gutter-guys/config/business.ts` | `profiles`, `googleReviewUrl` |
| Services on or off | `gutter-guys/config/services.ts` | `enabled: true` or `false` |
| Handyman job list | `gutter-guys/config/services.ts` | `handyman` |
| Cities and counties | `gutter-guys/config/areas.ts` | the city lists |
| What the home page leads with each season | `gutter-guys/src/content/seasonal.ts` | `homeSeasons` |
| Job buttons on the home page price card (Gutters, Windows, ...) | `gutter-guys/src/content/seasonal.ts` | `jobChipLabels`. The card shows the season's job first, then the next two from `featured` |
| A short seasonal line under the home page buttons (holiday lights in Nov and Dec) | `gutter-guys/src/content/seasonal.ts` | `homeNotes`. Each one names a service and hides itself if that service is turned off |
| The pages for real estate agents, landlords, storefronts, and HOAs and apartments | `gutter-guys/src/content/audiences.ts` (body) and `pages.ts` (title and opening answer) | `realEstate`, `propertyManagers`, `storefronts`, `communities` |
| The repeat plans page (`/plans`) | Builds itself from the `plans` on each job in `gutter-guys/config/offers.ts`; the opening answer is `plans` in `src/content/pages.ts` | add, change or remove a plan in `offers.ts` and the page follows |
| Page wording | `gutter-guys/src/content/` | the page's file |

If a change breaks something, the build stops and the live site keeps the
last working version, so a typo cannot take the site down. Vercel emails you
when a build fails; ask Claude to fix it, or undo your edit on GitHub.

Every price, and why it was chosen, is explained in `docs/PRICING.md`. If
you change a price that is printed on the door hanger (`print/door-hanger/`),
update the door hanger before printing more.

## Where the site appears in search and AI answers

Google, Bing, ChatGPT, Claude, Perplexity, Gemini and Copilot all read the
site. The site already lets their crawlers in, lists every page in
`/sitemap.xml`, and gives AI tools a summary at `/llms.txt`. What helps most
from here:

1. **Google Business Profile.** Set it up and verify it, with the same name,
   phone and website as the site, then add its link to `profiles` in
   `config/business.ts`. AI assistants and Google Maps lean on it heavily.
2. **Reviews on Google.** Ask every customer for one. More real reviews is
   the biggest single boost for "gutter cleaning near me".
3. **The same name, phone and website everywhere**: Yelp, Nextdoor, Angi,
   Facebook. Add each link to `profiles` so search engines connect them.
4. **Bing Webmaster Tools and Google Search Console.** Add the site to both
   (free). Bing feeds ChatGPT and Copilot search. After big changes, run
   `npm run indexnow` (see the README) to tell Bing right away.

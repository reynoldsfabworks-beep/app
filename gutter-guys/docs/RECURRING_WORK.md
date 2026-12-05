# Building a route: work every month

The goal: a calendar that fills itself, with the same homes on the same
streets every week or month, so you drive less and know what is coming.
Written December 2026. The prices below come from `config/offers.ts`, so
they match the website; if you change prices there, the math here changes
too.

## What the website already does for you

| Tool                              | Where                       | What it does                                                                                                                                                       |
| --------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Repeat plans                      | Booking form, `/plans` page | Customers pick a plan when they book. Every visit lands on your calendar on the same weekday and window, until they stop it.                                       |
| Plans page                        | `/plans`                    | Every plan, by how often it comes, with the price of a visit and a "Book this plan" link.                                                                          |
| "Already nearby" days             | Booking form                | When a customer types a ZIP code where you already have a job (or a plan visit), those days say "already nearby". Customers pick them, and your route stays tight. |
| Neighbor deal                     | Booking confirmation        | A customer's neighbor in the same ZIP code who books the same day with their link: $20 off each.                                                                   |
| "Job done" text with a plan offer | Owner page, each job        | For a one-time job that has plans, the text now ends with the first plan this home can get, and a link with the job, plan and ZIP filled in.                       |
| Due-again reminders               | Owner page                  | Customers who are not ready for a plan can ask for one text when the job is due again.                                                                             |
| Monthly view                      | Owner page                  | What this month's online jobs add up to, and what your plans bring in each month.                                                                                  |

## What repeat work is worth (website prices)

| Plan                                      | Per visit | Visits a year | A year, per home |
| ----------------------------------------- | --------- | ------------- | ---------------- |
| Trash cans every 4 weeks (2 cans)         | $30       | 13            | $390             |
| Dog waste every week (1 dog)              | $20       | 52            | $1,040           |
| Lawn every 2 weeks (medium lawn)          | $63       | 26            | $1,638           |
| Windows every 3 months (20, in and out)   | $187      | 4             | $748             |
| Gutters twice a year (2,000 sq ft, 2 st.) | $234      | 2             | $468             |
| Dryer vent once a year                    | $116      | 1             | $116             |

One home with gutters, windows, the dryer vent and trash cans on plans is
about **$1,700 a year, or about $140 a month**, and you only had to win
that customer once.

An example route that adds up to about **$9,000 a month**:

| Homes on a plan               | Each month |
| ----------------------------- | ---------- |
| 40 trash can homes            | $1,300     |
| 20 dog waste homes, weekly    | $1,730     |
| 15 lawns every 2 weeks        | $2,050     |
| 30 window homes, quarterly    | $1,870     |
| 60 gutter homes, twice a year | $2,340     |

You don't need all of it. Trash cans and dog waste are the fastest to stack
up, because each stop is short and they come every week or month.

## Set your route days

1. Pick a day of the week for each area, for example: **Monday** Newark
   and Fremont, **Tuesday** Union City and Hayward, **Wednesday** Fremont
   and Milpitas, **Thursday** San Jose, **Friday** for one-time jobs and
   anything that moved.
2. When someone calls or texts, steer them to that area's day ("I'm in
   your neighborhood every Tuesday").
3. Plans repeat on the weekday of the first visit, so the first booking
   sets the route. Get the first one on the right day.
4. On the owner page, the day view gives you a Google Maps route through
   the day's stops in order.

## Trash cans: book on pickup day

Cans are empty and already at the curb on trash day. The trash can
listing now says "Book it for your trash pickup day". When you sign up a
street, ask which day their pickup is; a whole street shares one day, so a
street is one stop after another.

## Where repeat customers come from

- **Every one-time job.** Send the "Job done" text from the owner page; it
  now asks about the plan for you. Ask in person too: "Want me to just put
  you on the schedule? Same day every time, 10% off, stop whenever."
- **The street you're on.** After a job, hang door hangers on the
  neighbors' doors (see `print/door-hanger/`; never in mailboxes) and
  mention the neighbor deal.
- **Nextdoor and Facebook groups.** `docs/NEIGHBORHOOD_POSTS.md` has posts
  ready to use. Trash can and dog waste posts do well there.
- **Property managers, HOAs and apartments.** One "yes" can be dozens of
  homes or buildings. See `docs/CONTRACTS_PLAYBOOK.md`.
- **Due-again list.** When a reminder comes due, the text asks them to
  pick a day; offer the plan in your reply.

## Keeping them

- Same day, same window. People stay with what is predictable.
- Send the reminder text the day before (owner page, "Reminder text").
- Send before and after photos every time, even for trash cans.
- If you must move a visit, text before they notice.
- A customer who stops a plan: ask once, kindly, why. Fix it if you can.

## Savings that keep plans going (approved December 5, 2026)

- **Second plan at the same home:** once a home has two or more plans,
  each plan is 5% less, the older one included. Your owner email tells
  you which plans changed price, so you can let the customer know. If one
  stops, the other goes back to full price and your owner page says so.
- **First year paid up front:** the customer ticks a box when booking a
  plan, every visit that year is another 5% off, and you collect the
  year at the first visit. Repeat visits that year show "paid up front"
  on your owner page with nothing to collect. If they stop the plan, the
  owner page shows the refund for the visits not done.
- **Home care membership:** $109 a month up to 2,000 sq ft, $125 a month
  up to 3,000 sq ft, on the site at `/membership`.
  People call or text to join and pay you monthly in cash or another way
  you agree on. See `docs/MEMBERSHIP.md` for what to do when someone joins.
- **Gift certificates:** a gift that turns into a first job. See
  `/gift-certificates` and the Gift certificates tab of your owner page.

The move-in special (your buddy's idea) is live: see
`docs/CONTRACTS_PLAYBOOK.md` section 10.

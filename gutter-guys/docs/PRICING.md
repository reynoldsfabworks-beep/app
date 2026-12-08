# Prices: what we charge and why

Every price on the site is the price the customer pays. They see it, pick
a time and book, with no call and no quote visit. All of these numbers are
in `config/offers.ts`, except gutter cleaning and gutter guards, which are
under `pricing` in `config/business.ts`. Change a number, redeploy (or ask
Claude to), and the site, the booking form, the price lists for search
engines and AI assistants all update together.

Prices were set on December 4, 2026 from Bay Area price research. The aim:
a little under the middle of what Bay Area companies charge, so the price is
easy to say yes to online, but not so low that a job loses money once you
count driving and dump fees. The door hanger in `print/door-hanger/` prints
some of these prices, so if you change them, reprint it or ask Claude to
update it.

## The prices

| Service | Price | Smallest visit | What the market charges |
| --- | --- | --- | --- |
| Gutter cleaning | $0.11 / $0.13 / $0.16 per sq ft of home, for 1 / 2 / 3 stories | $150 | Your own prices. A 2,000 sq ft one-story home is $220, two-story $260 |
| Downspout flushing | $15 each | | |
| Roof-edge debris | $75 | | |
| Dryer vent cleaning | $129 first vent, $79 each after; roof vent +$60 | $129 | $80 to $185, roof vents $150 to $250; California average about $188 |
| Dryer vent with a gutter cleaning | $99 | | Same visit, no extra drive |
| House soft washing | $0.22 / $0.26 / $0.32 per sq ft, 1 / 2 / 3 stories; gutter faces +$69 | $349 | $250 to $600 a house; San Jose whole-house jobs often over $500 |
| Fence soft washing | $1.10 per foot; both sides +$0.90 per foot | $175 | $0.50 to $2.50 per foot, about $1.25 typical |
| Solar panel cleaning | $8 per panel; two-story roof +$50 | $149 | $10 to $25 per panel; flat rates of $130 to $150 for up to about 30 panels |
| Window cleaning, inside and out | $11 per window; screens +$3 each, tracks +$3 each, upper-story windows +$3 each, skylights +$15 each | $149 | $10 to $18 a window inside and out; about $210 to $260 for 20 windows |
| Window cleaning, outside only | $7 per window; screens +$3 each, upper-story windows +$3 each, skylights +$15 each | $129 | About $8 to $13 a pane |
| Outside windows with a gutter cleaning | $6 per window | | Same visit, same ladder |
| Driveway cleaning | $149 / $199 / $269 for 1 / 2 / 3 cars wide; walk +$49; patio +$99; oil stain +$25 each | $149 | $100 to $350; San Jose average about $317 |
| Lawn mowing | $55 / $70 / $90 small / medium / large | $55 | $45 to $95 every two weeks; top Bay Area firms $70 to $130 |
| Yard work | $60 an hour, 2 hours or more; mulch $95 a cubic yard; haul away $49 a load | $120 | $50 to $70 an hour in the Bay Area |
| Trash can cleaning | $20 a can; $10 a can added to a driveway, house or fence wash | $20 | $25 to $45 a can one time; monthly plans $15 to $30 for two cans |
| Dog waste, one time | $65 first dog, $15 each after | $65 | $25 to $75 one time, more for a neglected yard |
| Dog waste, weekly | $20 a visit, $5 each extra dog | | $15 to $30 a weekly visit; one San Jose company charges $18 |
| Gutter guards | $0.85 / $1.00 / $1.20 per sq ft, cleaning included | $400 | Your own prices |
| Gutter repair | Priced after photos or a look | | |
| Dumpster area cleaning (approved Dec 7, 2026) | $249 for an enclosure with 1 or 2 dumpsters, $349 for 3 or 4 (pad, walls, gates and stains); wash out a dumpster +$75 each; heavy grease +$50. Every 4 weeks: 48% off each visit ($129 / $181, add-ons 48% off too; $181 OK'd Dec 8, 2026). Five or more dumpsters: priced from photos | $249 | One-time pad and enclosure washes about $200 to $350, monthly about $95 to $225 a visit; Santa Clara charges $145.11 and Berkeley $107.36 to clean one dumpster (researched Dec 6, 2026) |
| Holiday light hanging (customer's own lights) | $3 a foot of roofline, plastic clips, no nails or staples | $199 | Not checked against local installers yet; ask Claude to research before next season |
| Holiday light takedown | $1 a foot, coiled and packed up | $99 | Not checked yet |
| Asphalt driveway sealcoating (Dec 8, 2026) | $199 / $279 / $369 for one, two or three cars wide; oil spot primer +$25; crack filling +$49 | $199 | Bay Area paving firms list about $0.18 to $0.60 a sq ft, plus a $75 to $100 setup fee on small jobs (welovepaving.com 2026, homeblue.com) |
| Concrete driveway sealing (Dec 8, 2026) | $199 / $299 / $399 for one, two or three cars wide, sealing only | $199 | About $0.50 to $0.90 a sq ft for sealing alone in Southern California; $1 to $3 with cleaning nationally; minimums $150 to $300 (homeguide.com) |
| Window screen repair (Dec 8, 2026) | $35 a screen for new mesh; a new frame +$25 each; up to 40 screens | $99 | Rescreening runs about $20 to $60 a screen nationally (thisoldhouse.com, homeadvisor.com, homewyse.com); no Bay Area survey found |
| Downspout extensions (Dec 8, 2026) | $35 a downspout for an extension and a splash block, up to 20; the same $35 added to a gutter cleaning | $99 on its own | About $33 to $39 a downspout in labor (homewyse.com, Jan 2026); $50 to $200 installed on other guides |
| Fence staining (Dec 8, 2026) | $5 a foot for one side, stain included; both sides +$4 a foot; up to 200 feet | $299 | California painters list about $4 to $18 a foot (San Diego area, 2026); national guides $5 to $14 (angi.com, homeguide.com) |
| Deck staining (Dec 8, 2026) | $2.50 a sq ft, stain included; railings +$6 a foot; up to 1,000 sq ft, ground level | $299 | Sunnyvale and Contra Costa estimates about $2 to $3 a sq ft (homeyou.com); national $2 to $5 (homewyse.com) |
| TV mounting (Dec 8, 2026) | $129 for the first TV, $99 each more, up to 6; 65 inches or bigger +$40; above a fireplace or on brick or stone +$50; cord cover +$35 | $129 | San Jose estimates about $125 to $400, average about $225 (2026 handyman cost guide) |
| Handyman help by the hour (Dec 8, 2026) | $75 an hour, 1 to 8 hours | $75 | One San Jose handyman lists $65 an hour with a 2-hour minimum (thumbtack.com); area estimates $75 to $185 |
| Trash can valet (Dec 8, 2026, weekly only) | $10 a week for up to 3 cans, $15 for 4 to 6 (about $43 or $65 a month) | $10 | A San Diego valet starts at $45 a month; apartment residents pay about $25 to $35 a month (propertymanagerinsider.com) |
| Solar panel bird-proofing (built Dec 8, 2026, not on the site) | $35 a panel, 6 to 60 panels | $349 | US critter guards about $500 to $2,000 a system, or $8 to $30 a foot of panel edge (energysage.com and others). On hold until the pest control board says you may do it |

Why a few of these are where they are:

- **Dryer vents** sit under the California average because it is a quick
  job you can add to a gutter visit. $99 with a gutter cleaning, since
  you are already there.
- **Solar panels** at $8 a panel are under most per-panel prices. A 20-panel
  home comes out at $160, close to the common flat rates.
- **Windows** were added on December 4, 2026, when you said window
  cleaning is a major service. Claude set these prices from the research
  below, and you approved them the same day. Inside and out is $11 a window,
  so 20 windows come to $220, the low end of the $210 to $260 found for 20
  windows. Outside only is $7, and $6 added to a gutter cleaning, since the
  ladder is already up. Customers count each window frame once, and a
  sliding door counts as one. The numbers are in `windowPrice` and
  `windowExtras` at the top of `config/offers.ts`. If you price by the
  pane, or charge more for French doors, tell Claude and it changes the
  form.
- **Soft washing** is near the middle. A 2,000 sq ft two-story home is $520.
  This is the biggest ticket after guards, so watch whether people book it.
- **Lawn mowing and dog waste** are cheap single visits but repeat every
  week or two, which fills your calendar near home.
- **Trash cans** are $20 a can, your price, under most companies. Added to
  a driveway, house or fence wash they are $10 a can, since the water and
  pressure washer are already set up. Both numbers are in `trashCan` at the
  top of `config/offers.ts`. The every-4-weeks plan is $15 a can (25% off),
  because bin-cleaning companies sell monthly plans at about $7.50 to $15 a
  bin (two cans for $15 to $30 a month). One-time cleanings are where you
  win on price; the plan keeps you close to theirs.
- **Oil stains** are $25 each. No published per-stain price was found, so
  this is a guess: raise it if stains take longer than expected.

## Ways customers pay less

| Deal | How it works | Where to change it |
| --- | --- | --- |
| Rainy-season package | Gutter cleaning, downspout flushing and roof-edge debris together: 10% off the whole job | `bundle` on gutter cleaning |
| Twice a year (gutters, solar, windows) | 10% off each visit | `plans` on the service |
| Windows every 3 months | 15% off each visit | `windowPlans` in `config/offers.ts` |
| Once a year (dryer vent) | 10% off each visit | `plans` |
| Lawn mowing | Every week 15% off, every 2 weeks 10% off | `plans` |
| Trash cans every 4 weeks | 25% off each visit ($15 a can) | `plans` |
| Dog waste every 2 weeks | Costs 1.4 times a weekly visit, since more builds up | `plans` |
| Neighbor deal | $20 off each home when a neighbor in the same ZIP code books the same day through the customer's link | `neighborDiscount` (0 turns it off) |
| Second plan at the same home (approved Dec 5, 2026) | Once a home has two or more repeat plans, every visit of each plan is 5% less. The older plan gets the lower price too, and your owner email lists it. When the home is down to one plan, it goes back to full price | `secondPlan` (`null` turns it off) |
| First year paid up front (approved Dec 5, 2026) | A plan's whole first year paid at the first visit: every visit that year is another 5% off. Weekly mowing at $47 a visit comes to 52 visits at $45, $2,340 for the year. Visits not done yet are refunded if the plan stops; your owner page works out the refund | `prepayYear` (`null` turns it off) |
| Home care membership (approved Dec 5, 2026, with the early-cancel rule) | $109 a month for homes up to 2,000 sq ft, $125 a month from 2,001 to 3,000 sq ft (the $125 set by Claude the same day, at the same saving), up to 2 stories: gutters and 20 windows inside and out twice a year, the dryer vent once a year, 3 trash cans every 4 weeks. On repeat plans those visits cost $1,493 a year for a one-story 2,000 sq ft home (membership $1,308) and $1,691 for a one-story 3,000 sq ft home (membership $1,500). People call or text to join and pay you monthly in cash or another way you agree on; nothing is charged automatically. See `docs/MEMBERSHIP.md` | `membership` (`null` turns it off) |
| Move-in special (approved Dec 5, 2026) | $750 for homes up to 2,000 sq ft on 1 or 2 stories: gutters, 20 windows inside and out, the dryer vent, a two-car driveway and 3 trash cans. Bigger and 3-story homes: the gutters are priced by size at 10% off, the rest stays the same. Booked separately for a 2,000 sq ft two-story home, the same jobs cost $868. More windows ($11 each), a three-car driveway (+$70) and more cans ($10 each) cost the same as on their own | `moveIn` in `config/offers.ts` |

A repeat plan is booked one visit at a time: the customer books the first
visit, and each later one shows on your owner page as a repeat. Nobody is
charged automatically; you get paid at each visit the way you do now.
Customers can stop a plan any time from the link in their email.

Holiday lights (approved Dec 5, 2026): hanging is booked online from
November 1 to December 23 and takedown from December 26 to January 31. The
clips are on you: check what your supplier charges for plastic all-in-one clips;
about one clip a foot is used. Lights
the customer wants you to supply are quoted from photos, since the price of
the lights themselves varies a lot. The numbers are in `holidayLights` near
the end of `config/offers.ts`.

Quoted from photos, no set price (own pages since Dec 8, 2026): permanent
lighting, gate and garage door repair, mailbox repair and replacement,
welding repairs, stump grinding and junk removal. They are listed in
`pricing.quotedOnSite` in `config/business.ts`, and /pricing shows them as
"Quoted". To book any of them online at a set price, tell Claude the price
(and ask for a local price check first if you like).

## Trip fees

Measured in a straight line from Newark, by ZIP code.

| Distance | Trip fee | Example |
| --- | --- | --- |
| Up to 35 miles | None | Fremont, San Jose, Oakland, San Francisco, Santa Cruz |
| 35 to 60 miles | $35 | Napa, Petaluma, Stockton, Modesto, Gilroy |
| 60 to 90 miles | $65 | Santa Rosa, Sacramento, Monterey, Merced |
| 90 to 125 miles | $95 | Sonora and the foothills |
| Over 125 miles | Not booked online | Fresno: they send photos instead |

The trip fee is added once per visit, after every discount. Typical trip
charges elsewhere are $25 to $45 a zone, or $1 to $2 a mile.

Other limits that keep the driving worth it:

- **Quote visits** (for gutter repair and anything without a set price)
  are only for homes within 35 miles. Farther out, people book at the set
  price or send photos.
- **Plans more often than twice a year** (weekly mowing, dog waste, trash
  cans, windows every 3 months) are only within 35 miles. Twice-a-year and yearly plans work
  everywhere.

## Booking hours

Arrival windows start between 6:30 am and 3:30 pm, and every job has to be
done by 6 pm, so the form only offers times that fit. A big soft wash that takes
most of a day only shows early windows. Change `startTimes` in
`config/business.ts` and `jobsDoneBy` in `config/offers.ts`.

## How to change a price

Ask Claude: "Raise solar panel cleaning to $9 a panel." Or on GitHub, open
`gutter-guys/config/offers.ts`, find the service by its `name`, and change
the number after `price:`, `first:`, `each:`, `rate:` or `minimum:`.
Keep the commas. The tests check that every price still adds up before the
site goes live.

## Sources

Checked in December 2026. Prices online change often, so treat the ranges
as a guide.

- Dryer vents: HomeGuide, HomeAdvisor, Homeyou (California), Bob Vila
- Soft washing: Housecall Pro, Angi, Houzz, HomeGuide (San Jose), Fixr
- Driveways: HomeAdvisor (San Jose and Fremont), Bob Vila, Fixr
- Fences: Angi, Fixr
- Solar panels: Angi, HomeGuide, Thumbtack, LawnStarter
- Windows: HomeBlue (Bay Area), Housecall Pro, Sparkling Panes (California)
- Lawn mowing and yard work: Housecall Pro, LawnStarter, HomeAdvisor,
  HomeBlue (Bay Area)
- Trash cans: Houzz, HomeServe, City of Berkeley cart cleaning fee
- Dog waste: HomeGuide, local San Jose companies
- Mulch: HomeAdvisor, Inch Calculator
- Trip fees: ServiceTitan, FieldCamp and other field-service guides

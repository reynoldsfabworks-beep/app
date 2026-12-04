# How to change your website later

There are three ways, from easiest to most hands-on. You never need to
touch Vercel for everyday changes: every change saved to GitHub rebuilds the
live site by itself in a minute or two.

## 1. Your owner page (no code)

Go to `https://thegutter-guys.com/admin` on your phone and sign in.

| You want to | Do this |
| --- | --- |
| See booked quote visits | **Calendar** tab |
| Cancel a visit | **Cancel** under the visit, then call or text the customer |
| Take time off, or block a job you booked by phone | **Block time off** |
| Add a customer review | **Reviews** tab, fill in the form, **Add review** |
| Take a review down | **Reviews** tab, **Remove** under it |

These changes show on the site right away. No rebuild needed.

## 2. Ask Claude (easiest for anything else)

Open [claude.ai/code](https://claude.ai/code), pick the
`reynoldsfabworks-beep/app` repository, and say what you want in plain
words. For example:

- "Change gutter cleaning to $0.12 per square foot for one story."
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
| Prices | `gutter-guys/config/business.ts` | `pricing` (`perSqFt`, `minimumJob`, `guards`) |
| Booking hours and notice | `gutter-guys/config/business.ts` | `booking` |
| Google, Yelp, Facebook links | `gutter-guys/config/business.ts` | `profiles`, `googleReviewUrl` |
| Services on or off | `gutter-guys/config/services.ts` | `enabled: true` or `false` |
| Handyman job list | `gutter-guys/config/services.ts` | `handyman` |
| Cities and counties | `gutter-guys/config/areas.ts` | the city lists |
| Page wording | `gutter-guys/src/content/` | the page's file |

If a change breaks something, the build stops and the live site keeps the
last working version, so a typo cannot take the site down. Vercel emails you
when a build fails; ask Claude to fix it, or undo your edit on GitHub.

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

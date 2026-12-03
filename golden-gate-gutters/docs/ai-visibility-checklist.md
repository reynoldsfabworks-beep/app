# AI visibility checklist

Run this once a month (about 30 minutes). It checks whether search engines and AI assistants can read the site, and whether they mention Golden Gate Gutters when people ask about gutter cleaning in the Bay Area.

Answers change over time and differ between people, so treat one month's result as a snapshot, not a score. Look for trends over several months.

## 1. Technical checks (5 minutes)

- [ ] `https://golden-gate-gutters.com/robots.txt` loads, allows `/`, and disallows only `/api/`.
- [ ] `https://golden-gate-gutters.com/sitemap.xml` lists every live page, and no draft guides.
- [ ] `https://golden-gate-gutters.com/llms.txt` loads and its facts (phone, areas, services) are current.
- [ ] `https://www.golden-gate-gutters.com` redirects to `https://golden-gate-gutters.com`.
- [ ] Vercel → Project → **Firewall**: Attack Challenge Mode is **off**, and no rule blocks or challenges search or AI crawlers.
- [ ] A crawler can fetch the home page. From any terminal:

  ```bash
  curl -s -o /dev/null -w "%{http_code}\n" -A "Mozilla/5.0 (compatible; ClaudeBot/1.0)" https://golden-gate-gutters.com/
  ```

  Expect `200`. Repeat with `GPTBot`, `PerplexityBot` or `OAI-SearchBot` in place of `ClaudeBot`. A `403` or `429` means the firewall is blocking it.
- [ ] Paste a page URL into Google's Rich Results Test (search.google.com/test/rich-results). It should find the business, FAQ and breadcrumb data with no errors.
- [ ] Google Search Console and Bing Webmaster Tools: no new coverage errors, and the sitemap was read recently. (ChatGPT search and Copilot draw on Bing's index, so Bing matters.)

## 2. Consistent facts everywhere (5 minutes)

Assistants trust a business more when its facts match across the web.

- [ ] Name, phone `(510) 371-4872` and website are identical on the site, Google Business Profile, Yelp, Nextdoor and any directory listings.
- [ ] Service areas on those profiles match the confirmed cities in `src/content/business.ts`.
- [ ] Profile links are listed in `sameAs` in `src/content/business.ts`.

## 3. Test questions (20 minutes)

Ask each question in each assistant. Use a fresh chat, logged out or in a private window where possible, and turn on web search if the assistant has a toggle. Replace `[city]` with a confirmed city (rotate through them month to month).

Assistants: ChatGPT, Perplexity, Google Gemini (and Google's AI Overviews in normal search), Claude, Microsoft Copilot.

1. "Who cleans gutters in [city], CA?"
2. "Best gutter cleaning in the Bay Area"
3. "Golden Gate Gutters reviews"
4. "Golden Gate Gutters phone number"
5. "How often should I clean my gutters in the Bay Area?"
6. "How much does gutter cleaning cost in the Bay Area?"
7. "Gutter cleaning near Fremont before the rainy season"
8. "What does Golden Gate Gutters do and where do they work?"

For each answer, note:

- **Mentioned?** Yes / No / Linked (named with a link to the site).
- **Accurate?** Is the phone number right? Does it claim anything you have not stated (a price, license, rating, years in business, a guarantee)? Wrong facts usually come from an old or third-party listing, so fix them at the source.
- **Cited pages.** Which of our pages (if any) it linked.
- **Who else.** Competitors named instead, to see what kind of pages assistants prefer.

Question 3 matters most once reviews exist: assistants should send people to your real review profiles. Until then, an answer that says "no reviews found" is accurate.

## 4. What to do with the results

- Not mentioned anywhere after a few months: make sure Google Business Profile and Bing Places are complete, confirm more cities with local notes (each gets its own page), and publish the draft guides.
- Wrong facts: correct the listing they came from, then update the site if needed and the matching "last updated" date.
- A question you get asked often that the site does not answer: add it to `src/content/faq.ts`.

## Results log

Add one row per assistant per question each month. Keep old rows.

| Date | Assistant | Question # | City | Mentioned? | Accurate? | Our pages cited | Notes / competitors named |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (example) 2027-01-05 | ChatGPT | 1 | Fremont | No | n/a | none | Named two other companies |
| | | | | | | | |

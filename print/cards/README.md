# Gutter Guys cards: closing gift card and trade referral card

Two small pieces to hand to people who send you customers.

| File | Use it for |
| --- | --- |
| `Gutter-Guys-closing-card-6x4-with-bleed.pdf` | **Send this one** for the closing card. Two pages, front then back, each 6.25 × 4.25 in: the 6 × 4 in postcard plus 1/8 in of extra background on every side for trimming. |
| `Gutter-Guys-closing-card-6x4-no-bleed.pdf` | Only if the printer asks for the exact 6 × 4 in size. |
| `Gutter-Guys-closing-card-proof.png` | Both sides, to look at on your phone. Not for printing. |
| `Gutter-Guys-trade-card-3.5x2-with-bleed.pdf` | **Send this one** for the trade card. Standard business card size (3.5 × 2 in) plus bleed, front then back. |
| `Gutter-Guys-trade-card-3.5x2-no-bleed.pdf` | Only if the printer asks for the exact size. |
| `Gutter-Guys-trade-card-proof.png` | Both sides, to look at on your phone. |

## Closing gift card (for real estate agents)

Agents tuck it into the closing folder or a welcome basket. The front says
"Welcome home." The back explains the move-in special ($750 for homes up to
2,000 sq ft on one or two stories) with a QR code that opens the booking
page with the move-in special already picked
(`https://thegutter-guys.com/book?offer=move-in-special`).

Two lines are left blank to write on:

- **Gift certificate code:** if the agent buys a gift certificate for the
  buyers (make it on the Gift certificates tab of your owner page after
  they pay), write its code here. The buyers enter it when they book.
- **With best wishes from:** the agent's name.

Order: 6 × 4 in postcard, both sides, on 14 or 16 pt card. A matte or
uncoated back takes a pen better. Give agents 10 to 25 each to start.

## Trade referral card (for trade partners)

For plumbers, roofers, painters, electricians, landscapers and pest control
people you trade referrals with (see `gutter-guys/docs/TRADE_PARTNERS.md`).
They write their name on the white box on the front and hand it out. The
back lists your main services and has a QR code to the booking page. It
asks customers to say who sent them, so you know whom to thank. It promises
no discount; if you ever want to give one, ask Claude to add it.

Order: standard business cards, both sides, 14 or 16 pt, matte so the box
can be written on.

## Before you order

- Ordering costs money, so nothing has been ordered.
- Scan both QR codes on the proof with your phone before you order.
- The price on the closing card matches the website as of December 5,
  2026. If you change the move-in special in `config/offers.ts`, ask Claude
  to update the card too.
- Colors are RGB; ask the printer for a proof if the blue matters to you.

## Changing them

`source/build_cards.py` draws all four sides (text turned into shapes, so
the printer needs no fonts), and `source/render.cjs` makes the PDFs and
proofs with Chromium (Playwright). Ask Claude to change the wording and
rebuild.

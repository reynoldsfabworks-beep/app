# Gutter Guys door hanger, 4.25 × 11 in

A two-sided door hanger for the neighborhoods around Newark. The front sells
online booking with real starting prices and a QR code to the booking page.
The back has a "Today we noticed" checklist you tick by hand before you hang
it, the ways to save, and how to get a price for other jobs.

| File | Use it for |
| --- | --- |
| `Gutter-Guys-door-hanger-4.25x11-with-bleed.pdf` | **Send this one.** Two pages, front then back, each 4.5 × 11.25 in: the 4.25 × 11 in hanger plus 1/8 in of extra background on every side for trimming. |
| `Gutter-Guys-door-hanger-4.25x11-no-bleed.pdf` | Only if the printer asks for the exact 4.25 × 11 in size with no bleed. |
| `Gutter-Guys-door-hanger-proof.png` | Both sides side by side, to look at on your phone. Not for printing. |

## When you order

- Size: **4.25 × 11 in door hanger**, printed on both sides, with the
  printer's **standard hole and slit die cut** at the top. The top 2 in of
  both sides is kept clear for it.
- Paper: a thick, coated card stock (14 pt or 16 pt) holds up on doors. Matte
  or uncoated on the back makes it easy to write on with a pen.
- Upload the **with-bleed** PDF. Colors are RGB; ask for a proof if the blue
  matters to you.
- The QR code opens `https://thegutter-guys.com/book`. Scan the proof with
  your phone before you order to check it works.
- Ordering costs money, so nothing has been ordered. Quantities of 500 to
  1,000 are common for a first run.

## Before you hang them

- Prices on the front and the deals on the back match the website as of
  December 4, 2026. If you change prices in `config/offers.ts`, ask Claude to
  update the hanger too, and recycle the old ones.
- Tick a box on the back only when you really saw it at that home.
- Hang them on the door handle only. Federal law does not allow anything but
  mail in or on a mailbox.
- Respect "No soliciting" and "No flyers" signs, and any rules from the
  city or the homeowners' association.

## Changing it

`source/build_svg.py` draws both sides (all text is turned into shapes, so
the printer needs no fonts). `source/render.cjs` turns them into the PDFs
and the proof with Chromium (Playwright). Ask Claude to change the text or
the prices and rebuild.

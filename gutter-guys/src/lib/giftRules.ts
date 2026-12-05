/**
 * Gift certificate rules that the browser needs too: the code format and
 * the limits. The rest is in gifts.ts (server only).
 */

/** Letters and digits that cannot be mixed up: no I, L, O, 0 or 1. */
export const GIFT_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export const GIFT_CODE = /^GIFT-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/;

export const MIN_GIFT = 10;
export const MAX_GIFT = 2000;

/**
 * Under this, the holder can ask for the balance in cash (California Civil
 * Code section 1749.5(b)(2)).
 */
export const CASH_BACK_UNDER = 10;

/**
 * A code as people type it ("gift 7kqm 2xhp", "7KQM2XHP") in its standard
 * form, or null when it cannot be a code.
 */
export function normalizeGiftCode(input: string): string | null {
  const raw = input
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .replace(/^GIFT/, "");
  if (raw.length !== 8) return null;
  const code = `GIFT-${raw.slice(0, 4)}-${raw.slice(4)}`;
  return GIFT_CODE.test(code) ? code : null;
}

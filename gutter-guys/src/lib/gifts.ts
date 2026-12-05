import { randomInt } from "node:crypto";
import { z } from "zod";
import { DATE_RE } from "./booking";
import {
  GIFT_ALPHABET,
  MAX_GIFT,
  MIN_GIFT,
  normalizeGiftCode,
} from "./giftRules";
import type { GiftRecord, Store } from "./store";

export { normalizeGiftCode };

/**
 * Gift certificates. The buyer pays the owner (any way they like), the
 * owner issues the certificate on the owner page and sends the buyer its
 * link, and the person who gets it books online with the code or tells us
 * at the job. California Civil Code section 1749.5: no expiration date, no
 * fees, and a balance under $10 is paid in cash if the holder asks.
 */

/** A new random code: "GIFT-7KQM-2XHP" (about 850 billion possible codes). */
export function newGiftCode(rand: (max: number) => number = randomInt): string {
  const part = () =>
    Array.from({ length: 4 }, () => GIFT_ALPHABET[rand(GIFT_ALPHABET.length)]).join(
      "",
    );
  return `GIFT-${part()}-${part()}`;
}

const phoneDigits = (v: string) => v.replace(/\D/g, "");

/** What the owner enters to issue a certificate. */
export const giftSchema = z.object({
  amount: z.coerce
    .number()
    .int("Use whole dollars.")
    .min(MIN_GIFT, `The smallest gift certificate is $${MIN_GIFT}.`)
    .max(MAX_GIFT, `The largest gift certificate is $${MAX_GIFT}.`),
  to: z
    .string()
    .trim()
    .min(1, "Who is it for?")
    .max(60, "Keep the name under 60 characters."),
  from: z
    .string()
    .trim()
    .min(1, "Who is it from?")
    .max(60, "Keep the name under 60 characters."),
  message: z
    .string()
    .trim()
    .max(200, "Keep the message under 200 characters.")
    .default(""),
  buyerPhone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (v) => phoneDigits(v).length >= 10 && phoneDigits(v).length <= 11,
      "Enter the buyer's 10-digit phone number.",
    ),
  /** The owner confirms the buyer paid before the certificate exists. */
  paid: z.literal(true, {
    error: "Tick the box once the buyer has paid.",
  }),
});

export type GiftInput = z.infer<typeof giftSchema>;

/** A certificate as the owner page shows it. */
export type OwnerGift = Omit<GiftRecord, "createdAt"> & { issued: string };

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Every certificate, newest first. */
export async function ownerGifts(store: Store): Promise<OwnerGift[]> {
  return (await store.listGifts())
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(({ createdAt, ...g }) => ({ ...g, issued: isoDay(createdAt) }));
}

/** Issues a certificate with a new code, after the buyer paid. */
export async function addGift(
  store: Store,
  input: GiftInput,
  now: number,
  rand?: (max: number) => number,
): Promise<{ ok: true; code: string } | { ok: false; message: string }> {
  for (let i = 0; i < 5; i++) {
    const code = newGiftCode(rand);
    if (await store.getGift(code)) continue;
    await store.putGift({
      code,
      amount: input.amount,
      balance: input.amount,
      to: input.to,
      from: input.from,
      message: input.message,
      buyerPhone: input.buyerPhone,
      uses: [],
      createdAt: now,
    });
    return { ok: true, code };
  }
  return { ok: false, message: "Could not make a new code. Try again." };
}

/** Takes dollars off a certificate's balance after a job. */
export async function spendGift(
  store: Store,
  rawCode: string,
  rawAmount: unknown,
  rawDate: unknown,
): Promise<{ ok: true; balance: number } | { ok: false; message: string }> {
  const code = normalizeGiftCode(rawCode);
  const g = code ? await store.getGift(code) : null;
  if (!g) return { ok: false, message: "That gift certificate was not found." };
  const amount = Math.round(Number(rawAmount) * 100) / 100;
  const date = String(rawDate ?? "");
  if (!Number.isFinite(amount) || amount <= 0)
    return { ok: false, message: "Enter how many dollars to take off." };
  if (amount > g.balance)
    return {
      ok: false,
      message: `Only $${g.balance} is left on this gift certificate.`,
    };
  if (!DATE_RE.test(date))
    return { ok: false, message: "Pick the day it was used." };
  g.balance = Math.round((g.balance - amount) * 100) / 100;
  g.uses.push({ date, amount });
  await store.putGift(g);
  return { ok: true, balance: g.balance };
}

/** Deletes a certificate (refunded, or used up and no longer needed). */
export async function removeGift(
  store: Store,
  rawCode: string,
): Promise<{ ok: boolean }> {
  const code = normalizeGiftCode(rawCode);
  return { ok: code ? await store.removeGift(code) : false };
}

/** What the certificate's own page shows: never the buyer's phone. */
export type PublicGift = Pick<
  GiftRecord,
  "code" | "amount" | "balance" | "to" | "from" | "message"
>;

export async function lookupGift(
  store: Store,
  rawCode: string,
): Promise<PublicGift | null> {
  const code = normalizeGiftCode(rawCode);
  const g = code ? await store.getGift(code) : null;
  if (!g) return null;
  return {
    code: g.code,
    amount: g.amount,
    balance: g.balance,
    to: g.to,
    from: g.from,
    message: g.message,
  };
}

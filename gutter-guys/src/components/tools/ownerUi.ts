/** Shared bits of the owner page (/admin): styles and the API call. */

export const inputClass =
  "mt-2 block min-h-12 w-full rounded-lg border-2 border-line bg-white px-3 py-2 text-base text-navy aria-invalid:border-red-700";
export const cardClass = "rounded-card bg-white p-5 ring-1 ring-line sm:p-7";
export const navyButton =
  "inline-flex min-h-12 items-center justify-center rounded-lg bg-navy px-5 py-2 font-semibold text-white hover:bg-navy-soft disabled:opacity-70";
export const outlineButton =
  "inline-flex min-h-12 items-center justify-center rounded-lg border-2 border-navy px-5 py-2 font-semibold text-navy hover:bg-navy hover:text-white disabled:opacity-70";

/** POST /api/admin. Never throws: a network failure comes back as status 0. */
export async function ownerApi<T>(
  action: string,
  payload: Record<string, unknown> = {},
): Promise<{
  status: number;
  body: T & { ok?: boolean; error?: string; message?: string };
}> {
  try {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "same-origin",
      body: JSON.stringify({ action, ...payload }),
    });
    return { status: res.status, body: await res.json().catch(() => ({})) };
  } catch {
    return { status: 0, body: {} as T & { ok?: boolean } };
  }
}

/**
 * Basic in-memory rate limiter (sliding window, per key).
 *
 * Good enough to stop casual spam. Each serverless instance has its own
 * memory, so limits are per instance, not global. For a strict global limit,
 * swap this for a shared store (e.g. Upstash Redis) later.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>();

  return function check(key: string, now: number = Date.now()): { ok: boolean; retryAfterSeconds: number } {
    const windowStart = now - windowMs;
    const recent = (hits.get(key) ?? []).filter((t) => t > windowStart);
    if (recent.length >= limit) {
      hits.set(key, recent);
      const retryAfterSeconds = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
      return { ok: false, retryAfterSeconds };
    }
    recent.push(now);
    hits.set(key, recent);

    // Keep memory bounded.
    if (hits.size > 5000) {
      for (const [k, times] of hits) {
        if (times.every((t) => t <= windowStart)) hits.delete(k);
      }
    }
    return { ok: true, retryAfterSeconds: 0 };
  };
}

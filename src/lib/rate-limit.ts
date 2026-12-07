import { createHash } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type Options = { name: string; limit: number; minutes: number };

/**
 * Limits how often each visitor can do something. Uses Upstash when it's set up.
 * Otherwise counts in memory, which in production only covers one server instance.
 */
export function createRateLimiter({ name, limit, minutes }: Options) {
  const windowMs = minutes * 60_000;
  const inMemory = createMemoryLimiter(limit, windowMs);
  let upstash: Ratelimit | undefined;

  return async function isAllowed(request: Request) {
    const key = visitorKey(request);
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!url || !token) return inMemory(key);

    try {
      upstash ??= new Ratelimit({
        redis: new Redis({ url, token }),
        limiter: Ratelimit.slidingWindow(limit, `${minutes} m`),
        prefix: `ratelimit:${name}`,
      });
      return (await upstash.limit(key)).success;
    } catch {
      console.error("Upstash is unreachable; rate limiting in memory");
      return inMemory(key);
    }
  };
}

export function createMemoryLimiter(limit: number, windowMs: number) {
  const visits = new Map<string, number[]>();

  return function isAllowed(key: string, now = Date.now()) {
    const isRecent = (time: number) => now - time < windowMs;
    // Forget old visitors now and then, so that the map can't keep growing.
    if (visits.size > 1000) {
      for (const [visitor, times] of visits) {
        if (!times.some(isRecent)) visits.delete(visitor);
      }
    }

    const recent = (visits.get(key) ?? []).filter(isRecent);
    if (recent.length >= limit) return false;
    visits.set(key, [...recent, now]);
    return true;
  };
}

/** Hashed, so that IP addresses aren't stored. */
function visitorKey({ headers }: Request) {
  const ip =
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  return createHash("sha256").update(ip).digest("base64url").slice(0, 22);
}

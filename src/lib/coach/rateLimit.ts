/** Fixed-window counter in memory: per server instance only, a brake and not a guarantee. */
export const LIMIT_PER_MINUTE = 10;
const WINDOW_MS = 60_000;
const MAX_KEYS = 5_000;

const hits = new Map<string, { start: number; count: number }>();

export function allowRequest(key: string, now = Date.now(), limit = LIMIT_PER_MINUTE): boolean {
  const entry = hits.get(key);
  if (!entry || now - entry.start >= WINDOW_MS) {
    if (hits.size >= MAX_KEYS) hits.clear();
    hits.set(key, { start: now, count: 1 });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

/** Vercel sets x-forwarded-for. */
export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

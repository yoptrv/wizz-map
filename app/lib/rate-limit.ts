const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
type Attempts = { count: number; expiresAt: number };
const attempts = new Map<string, Attempts>();

const requests = new Map<string, Attempts>();

export function checkRateLimit(key: string, maximum: number, windowMs: number, now = Date.now()) {
  for (const [storedKey, entry] of requests) {
    if (entry.expiresAt <= now) requests.delete(storedKey);
  }
  const current = requests.get(key) ?? { count: 0, expiresAt: now + windowMs };
  const retryAfter = Math.max(1, Math.ceil((current.expiresAt - now) / 1000));
  if (current.count >= maximum || (!requests.has(key) && requests.size >= 10_000)) {
    return { allowed: false, retryAfter };
  }
  current.count += 1;
  requests.set(key, current);
  return { allowed: true, retryAfter: 0 };
}

export function checkUserIpRateLimit(scope: string, user: string, ip: string, maximum: number, windowMs: number) {
  const userLimit = checkRateLimit(`${scope}:user:${user}`, maximum, windowMs);
  const ipLimit = checkRateLimit(`${scope}:ip:${ip}`, maximum, windowMs);
  return {
    allowed: userLimit.allowed && ipLimit.allowed,
    retryAfter: Math.max(userLimit.retryAfter, ipLimit.retryAfter),
  };
}

// Process-local by design. Multiple replicas have independent limits.
export function reserveLoginAttempt(ip: string): { allowed: boolean; retryAfter: number } {
  const now = Date.now();
  for (const [key, value] of attempts) {
    if (value.expiresAt <= now) attempts.delete(key);
  }
  const current = attempts.get(ip) ?? { count: 0, expiresAt: now + WINDOW_MS };
  if (current.count >= MAX_FAILURES || (!attempts.has(ip) && attempts.size >= 10_000)) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((current.expiresAt - now) / 1000)) };
  }
  // Reserve synchronously so concurrent password checks cannot bypass the limit.
  current.count += 1;
  attempts.set(ip, current);
  return { allowed: true, retryAfter: 0 };
}

export function releaseLoginAttempt(ip: string) {
  const current = attempts.get(ip);
  if (current && --current.count <= 0) attempts.delete(ip);
}

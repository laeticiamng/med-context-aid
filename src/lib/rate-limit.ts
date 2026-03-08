/**
 * Simple client-side rate limiter using localStorage.
 * Returns true if the action is allowed, false if rate-limited.
 */
export function checkClientRateLimit(key: string, maxAttempts: number, windowMs: number): boolean {
  const storageKey = `rl_${key}`;
  const now = Date.now();

  try {
    const raw = localStorage.getItem(storageKey);
    const attempts: number[] = raw ? JSON.parse(raw) : [];
    const recent = attempts.filter(t => now - t < windowMs);

    if (recent.length >= maxAttempts) {
      return false;
    }

    recent.push(now);
    localStorage.setItem(storageKey, JSON.stringify(recent));
    return true;
  } catch {
    return true; // fail open
  }
}

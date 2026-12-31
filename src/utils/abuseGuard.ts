/**
 * Lightweight client-side abuse protection helpers (rate limiting + honeypot).
 * Complements server-side Cloud Auth rate limits and Firestore security rules.
 */

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
  remainingAttempts: number;
}

const attemptsMap = new Map<string, number[]>();

export function checkClientRateLimit(
  bucketKey: string,
  maxAttempts = 5,
  windowMs = 60_000,
  now = Date.now()
): RateLimitResult {
  const safeMax = Math.max(1, Math.floor(maxAttempts));
  const safeWindow = Math.max(1_000, Math.floor(windowMs));
  const recent = (attemptsMap.get(bucketKey) || []).filter((ts) => now - ts < safeWindow);

  if (recent.length >= safeMax) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((safeWindow - (now - oldest)) / 1000));
    attemptsMap.set(bucketKey, recent);
    return { allowed: false, retryAfterSec, remainingAttempts: 0 };
  }

  recent.push(now);
  attemptsMap.set(bucketKey, recent);
  return {
    allowed: true,
    retryAfterSec: 0,
    remainingAttempts: Math.max(0, safeMax - recent.length),
  };
}

export function resetClientRateLimit(bucketKey: string): void {
  attemptsMap.delete(bucketKey);
}

/**
 * Returns true if a hidden honeypot field was filled out by an automated bot.
 */
export function isHoneypotTriggered(value: string | undefined | null): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

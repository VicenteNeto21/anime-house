import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { env } from '@/env';

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  reset: number;
  headers: Record<string, string>;
}

const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

const redisClient =
  env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: env.UPSTASH_REDIS_REST_URL,
        token: env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null;

const limiterCache = new Map<string, Ratelimit>();

function getUpstashLimiter(limit: number, windowSeconds: number): Ratelimit | null {
  if (!redisClient) return null;
  const cacheKey = `${limit}:${windowSeconds}`;
  let limiter = limiterCache.get(cacheKey);
  if (!limiter) {
    limiter = new Ratelimit({
      redis: redisClient,
      limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
      prefix: 'ah:rl',
    });
    limiterCache.set(cacheKey, limiter);
  }
  return limiter;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'anonymous';
}

/**
 * Rate limit distribuído via Upstash Redis (produção Serverless)
 * com fallback automático em memória quando Upstash não está configurado.
 */
export async function checkRateLimit(
  request: Request,
  namespace: string,
  limit = 20,
  windowSeconds = 60
): Promise<RateLimitResult> {
  const ip = getClientIp(request);
  const key = `${namespace}:${ip}`;
  const upstash = getUpstashLimiter(limit, windowSeconds);

  if (upstash) {
    try {
      const res = await upstash.limit(key);
      return {
        allowed: res.success,
        remaining: res.remaining,
        reset: res.reset,
        headers: {
          'X-RateLimit-Limit': String(res.limit),
          'X-RateLimit-Remaining': String(res.remaining),
          'X-RateLimit-Reset': String(res.reset),
        },
      };
    } catch (err) {
      console.warn('Upstash ratelimit fallback to memory:', err);
    }
  }

  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const existing = memoryBuckets.get(key);

  if (!existing || now > existing.resetAt) {
    const resetAt = now + windowMs;
    memoryBuckets.set(key, { count: 1, resetAt });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      reset: resetAt,
      headers: {
        'X-RateLimit-Limit': String(limit),
        'X-RateLimit-Remaining': String(Math.max(0, limit - 1)),
        'X-RateLimit-Reset': String(resetAt),
      },
    };
  }

  existing.count += 1;
  const remaining = Math.max(0, limit - existing.count);
  return {
    allowed: existing.count <= limit,
    remaining,
    reset: existing.resetAt,
    headers: {
      'X-RateLimit-Limit': String(limit),
      'X-RateLimit-Remaining': String(remaining),
      'X-RateLimit-Reset': String(existing.resetAt),
    },
  };
}

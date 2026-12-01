import type { IncomingMessage, ServerResponse } from 'http';

export interface ServerlessRequestLike extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
}

export interface ServerlessResponseLike extends ServerResponse {
  status?: (code: number) => ServerlessResponseLike;
  json?: (body: unknown) => void;
}

export const ALLOWED_EVONIX_ORIGINS = new Set([
  'https://www.evonixtec.com',
  'https://evonixtec.com',
  'https://tools.evonixtec.com',
  'https://store.evonixtec.com',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
]);

// Local fallback sliding-window rate limiter when Upstash Redis is not configured
const localRateBuckets = new Map<string, { count: number; resetAt: number }>();

export function applyApiSecurityHeaders(
  req: ServerlessRequestLike,
  res: ServerlessResponseLike,
  methods = 'GET, POST, OPTIONS'
): void {
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
  if (ALLOWED_EVONIX_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

export function sendJsonResponse(
  res: ServerlessResponseLike,
  statusCode: number,
  payload: unknown
): void {
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

export function getClientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  if (Array.isArray(forwarded) && forwarded[0]) {
    return forwarded[0].split(',')[0].trim().slice(0, 64);
  }
  return (req.socket?.remoteAddress || 'unknown').slice(0, 64);
}

/**
 * Distributed sliding-window rate limiter.
 * Uses Upstash Redis REST API when UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN are set,
 * and falls back cleanly to per-instance memory buckets if unconfigured or unreachable.
 */
export async function checkDistributedRateLimit(
  req: IncomingMessage,
  bucketName: string,
  maxRequests = 40,
  windowMs = 60_000
): Promise<{ allowed: boolean; remaining: number }> {
  const ip = getClientIp(req);
  const key = `rl:${bucketName}:${ip}`;

  const redisUrl = (process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const redisToken = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();

  if (redisUrl && redisToken) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 800);
      const response = await fetch(`${redisUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', key],
          ['PEXPIRE', key, String(windowMs), 'NX'],
        ]),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (response.ok) {
        const results = (await response.json()) as Array<{ result?: number }>;
        const count = Number(results?.[0]?.result ?? 1);
        return {
          allowed: count <= maxRequests,
          remaining: Math.max(0, maxRequests - count),
        };
      }
    } catch {
      // Fall back to in-memory limiter if Upstash is temporarily unavailable
    }
  }

  const now = Date.now();
  const bucket = localRateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    if (localRateBuckets.size > 2000) localRateBuckets.clear();
    localRateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (bucket.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  bucket.count += 1;
  return { allowed: true, remaining: Math.max(0, maxRequests - bucket.count) };
}

export async function readSafeJsonBody(
  req: ServerlessRequestLike,
  maxBytes = 65_536
): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body) as Record<string, unknown>;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      throw new Error('Request payload too large.');
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw) as Record<string, unknown>;
}

import { rewriteEtsyListingSeo } from '../../server/etsyTrendService';
import {
  applyApiSecurityHeaders,
  checkDistributedRateLimit,
  readSafeJsonBody,
  sendJsonResponse,
  type ServerlessRequestLike,
  type ServerlessResponseLike,
} from '../../server/apiHttpUtils';

export default async function handler(
  req: ServerlessRequestLike,
  res: ServerlessResponseLike
): Promise<void> {
  applyApiSecurityHeaders(req, res, 'POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJsonResponse(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  const rate = await checkDistributedRateLimit(req, 'etsy-audit-rewrite', 30, 60_000);
  if (!rate.allowed) {
    sendJsonResponse(res, 429, {
      error: 'Too many requests. Please wait a moment and try again.',
    });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readSafeJsonBody(req);
  } catch {
    sendJsonResponse(res, 400, { error: 'Invalid JSON request body.' });
    return;
  }

  try {
    const currentTitle =
      typeof body?.currentTitle === 'string' ? body.currentTitle.slice(0, 300) : '';
    const currentTags = Array.isArray(body?.currentTags)
      ? body.currentTags
          .filter((t): t is string => typeof t === 'string')
          .map((t) => t.slice(0, 60))
          .slice(0, 25)
      : [];
    const targetKeyword =
      typeof body?.targetKeyword === 'string' ? body.targetKeyword.slice(0, 80) : undefined;
    const geo = typeof body?.geo === 'string' ? body.geo.slice(0, 10) : 'US';

    const rewritten = await rewriteEtsyListingSeo({
      currentTitle,
      currentTags,
      targetKeyword,
      geo,
    });
    sendJsonResponse(res, 200, rewritten);
  } catch (err) {
    const rawMessage = err instanceof Error ? err.message : 'Failed to rewrite Etsy listing SEO.';
    if (/paste an Etsy title/i.test(rawMessage)) {
      sendJsonResponse(res, 400, { error: rawMessage });
      return;
    }
    if (/GEMINI_API_KEY|API_KEY_INVALID|PERMISSION_DENIED|403/i.test(rawMessage)) {
      sendJsonResponse(res, 503, {
        error: 'AI Listing Rewrite is temporarily offline. Please try again shortly.',
      });
      return;
    }
    if (/RESOURCE_EXHAUSTED|429/i.test(rawMessage)) {
      sendJsonResponse(res, 429, {
        error: 'AI Listing Rewrite quota is temporarily busy. Please try again in a few seconds.',
      });
      return;
    }
    sendJsonResponse(res, 500, { error: 'Failed to rewrite Etsy listing SEO.' });
  }
}

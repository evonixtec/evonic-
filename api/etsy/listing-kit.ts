import { generateEtsyListingKit } from '../../server/etsyTrendService';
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

  const rate = await checkDistributedRateLimit(req, 'etsy-listing-kit', 30, 60_000);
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
    const keyword = typeof body?.keyword === 'string' ? body.keyword.slice(0, 120) : '';
    const geo = typeof body?.geo === 'string' ? body.geo.slice(0, 10) : 'US';
    const relatedQueries = Array.isArray(body?.relatedQueries)
      ? body.relatedQueries.filter((x): x is string => typeof x === 'string').slice(0, 10)
      : [];
    const avgPriceUsd =
      typeof body?.avgPriceUsd === 'number' && Number.isFinite(body.avgPriceUsd)
        ? body.avgPriceUsd
        : undefined;

    const kit = await generateEtsyListingKit({
      keyword,
      geo,
      relatedQueries,
      avgPriceUsd,
    });
    sendJsonResponse(res, 200, kit);
  } catch (err) {
    const rawMessage = err instanceof Error ? err.message : 'Failed to generate Etsy Listing Kit.';
    if (/valid Etsy niche keyword/i.test(rawMessage)) {
      sendJsonResponse(res, 400, { error: rawMessage });
      return;
    }
    if (/GEMINI_API_KEY|API_KEY_INVALID|PERMISSION_DENIED|403/i.test(rawMessage)) {
      sendJsonResponse(res, 503, {
        error: 'AI Listing Kit is temporarily offline. Please try again shortly.',
      });
      return;
    }
    if (/RESOURCE_EXHAUSTED|429/i.test(rawMessage)) {
      sendJsonResponse(res, 429, {
        error: 'AI Listing Kit quota is temporarily busy. Please try again in a few seconds.',
      });
      return;
    }
    sendJsonResponse(res, 500, { error: 'Failed to generate Etsy Listing Kit.' });
  }
}

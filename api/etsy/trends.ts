import { getEtsyTrendIntelligence } from '../../server/etsyTrendService';
import {
  applyApiSecurityHeaders,
  checkDistributedRateLimit,
  sendJsonResponse,
  type ServerlessRequestLike,
  type ServerlessResponseLike,
} from '../../server/apiHttpUtils';

export default async function handler(
  req: ServerlessRequestLike,
  res: ServerlessResponseLike
): Promise<void> {
  applyApiSecurityHeaders(req, res, 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    sendJsonResponse(res, 405, { error: 'Method not allowed. Use GET.' });
    return;
  }

  const rate = await checkDistributedRateLimit(req, 'etsy-trends', 45, 60_000);
  if (!rate.allowed) {
    sendJsonResponse(res, 429, {
      error: 'Too many requests. Please wait a moment and try again.',
    });
    return;
  }

  try {
    const parsedUrl = new URL(req.url || '/', 'https://tools.evonixtec.com');
    const q = (parsedUrl.searchParams.get('q') || '').slice(0, 120);
    const geo = (parsedUrl.searchParams.get('geo') || 'US').slice(0, 10);
    const timeframe = (parsedUrl.searchParams.get('timeframe') || '12m').slice(0, 10);

    const result = await getEtsyTrendIntelligence(q, geo, timeframe);
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    sendJsonResponse(res, 200, result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to fetch Etsy trend metrics right now.';
    const status = /at least 2 characters/i.test(message) ? 400 : 500;
    sendJsonResponse(res, status, { error: message });
  }
}

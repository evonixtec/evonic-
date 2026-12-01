import {
  generateEvonixSalesReply,
  type SalesChatHistoryTurn,
} from '../server/evonixSalesAdvisorService';
import {
  applyApiSecurityHeaders,
  checkDistributedRateLimit,
  readSafeJsonBody,
  sendJsonResponse,
  type ServerlessRequestLike,
  type ServerlessResponseLike,
} from '../server/apiHttpUtils';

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

  const rate = await checkDistributedRateLimit(req, 'sales-chat', 35, 60_000);
  if (!rate.allowed) {
    sendJsonResponse(res, 429, {
      error: 'Too many requests. Please wait a moment or connect directly on WhatsApp.',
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

  const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
  const messages: SalesChatHistoryTurn[] = rawMessages
    .filter(
      (item): item is { role: 'user' | 'assistant'; text: string } =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as { role?: unknown }).role === 'user' ||
          (item as { role?: unknown }).role === 'assistant') &&
        typeof (item as { text?: unknown }).text === 'string' &&
        (item as { text: string }).text.trim().length > 0
    )
    .slice(-16)
    .map((item) => ({
      role: item.role,
      text: item.text.trim().slice(0, 800),
    }));

  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    sendJsonResponse(res, 400, { error: 'Please enter a valid message to chat with Evonix AI.' });
    return;
  }

  const pagePath = typeof body?.pagePath === 'string' ? body.pagePath.slice(0, 160) : '/';
  const host =
    typeof body?.host === 'string'
      ? body.host.slice(0, 80)
      : (typeof req.headers.host === 'string' ? req.headers.host : 'www.evonixtec.com').split(':')[0];

  try {
    const result = await generateEvonixSalesReply({
      messages,
      pagePath,
      host,
    });
    sendJsonResponse(res, 200, result);
  } catch (err) {
    const rawMessage = err instanceof Error ? err.message : 'AI service error';
    if (/valid message|enter a message/i.test(rawMessage)) {
      sendJsonResponse(res, 400, { error: rawMessage });
      return;
    }
    if (/GEMINI_API_KEY|API_KEY_INVALID|PERMISSION_DENIED|403/i.test(rawMessage)) {
      sendJsonResponse(res, 503, { error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }
    if (/RESOURCE_EXHAUSTED|429/i.test(rawMessage)) {
      sendJsonResponse(res, 429, { error: 'AI advisor rate limit reached.' });
      return;
    }
    sendJsonResponse(res, 500, { error: 'AI advisor temporarily unavailable.' });
  }
}

import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import {
  getEtsyTrendIntelligence,
  generateEtsyListingKit,
  rewriteEtsyListingSeo,
} from './server/etsyTrendService';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Lightweight sliding-window rate limiter for public /api/* endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 45;

function apiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const ip =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(ip);

  if (!bucket || bucket.resetAt <= now) {
    if (rateBuckets.size > 2000) rateBuckets.clear();
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    next();
    return;
  }

  if (bucket.count >= RATE_MAX_REQUESTS) {
    res.status(429).json({
      error: 'Too many requests. Please wait a moment and try again.',
    });
    return;
  }

  bucket.count += 1;
  next();
}

async function startServer(): Promise<void> {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Baseline security headers & technical SEO middleware
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    // Prevent search engine indexation of JSON API endpoints
    if (req.path.startsWith('/api/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      next();
      return;
    }

    // Serve Google Search Console HTML verification files directly (200 OK) on all hosts without redirecting
    if (/^\/google[a-z0-9]+\.html$/i.test(req.path)) {
      const staticRoot = IS_PROD
        ? path.resolve(process.cwd(), 'dist')
        : path.resolve(process.cwd(), 'public');
      const verificationFile = path.resolve(staticRoot, req.path.slice(1));
      if (verificationFile.startsWith(staticRoot + path.sep) && fs.existsSync(verificationFile)) {
        res.status(200).type('text/html; charset=utf-8').sendFile(verificationFile);
        return;
      }
    }

    const host = (req.headers.host || '').split(':')[0].toLowerCase();
    const rawQueryIndex = req.originalUrl.indexOf('?');
    const querySuffix = rawQueryIndex >= 0 ? req.originalUrl.slice(rawQueryIndex) : '';

    // Trailing-slash 301 normalization for Etsy tools (preserves shareable query params)
    if (req.path === '/etsy-trend-finder/' || req.path === '/etsy-fee-calculator/') {
      const normalized = req.path.slice(0, -1);
      res.redirect(301, `${normalized}${querySuffix}`);
      return;
    }

    // Single Host Authority in production: consolidate Etsy tool URLs onto tools.evonixtec.com
    if (host === 'www.evonixtec.com' || host === 'evonixtec.com') {
      if (
        req.path === '/tools/etsy-trend-finder' ||
        req.path === '/tools/etsy-trend-finder/' ||
        req.path === '/etsy-trend-finder' ||
        req.path === '/etsy-trend-finder/'
      ) {
        res.redirect(301, `https://tools.evonixtec.com/etsy-trend-finder${querySuffix}`);
        return;
      }
      if (
        req.path === '/tools/etsy-fee-calculator' ||
        req.path === '/tools/etsy-fee-calculator/' ||
        req.path === '/etsy-fee-calculator' ||
        req.path === '/etsy-fee-calculator/'
      ) {
        res.redirect(301, `https://tools.evonixtec.com/etsy-fee-calculator${querySuffix}`);
        return;
      }
    }

    // 301 Permanent Redirects: Root calculator aliases -> canonical /tools/* URLs (eliminates cannibalization)
    const cleanReqPath = req.path.replace(/\/+$/, '').toLowerCase();
    const ROOT_TO_CANONICAL_301: Record<string, string> = {
      '/stripe-fee-calculator': '/tools/stripe-fee-calculator',
      '/amazon-fba-calculator': '/tools/amazon-fba-calculator',
      '/amazon-fba-fee-calculator': '/tools/amazon-fba-calculator',
      '/shopify-fee-calculator': '/tools/shopify-fee-calculator',
      '/temu-seller-calculator': '/tools/temu-seller-calculator',
      '/ebay-fee-calculator': '/tools/ebay-fee-calculator',
      '/invoice': '/tools/invoice-generator',
      '/ai-visibility-checker': '/tools/ai-visibility-checker',
      '/tools/sialkot-export-erp': '/sialkot-export-erp',
    };
    if (ROOT_TO_CANONICAL_301[cleanReqPath]) {
      const targetPath = ROOT_TO_CANONICAL_301[cleanReqPath];
      const targetUrl =
        host === 'www.evonixtec.com' || host === 'evonixtec.com' || host === 'tools.evonixtec.com'
          ? `https://www.evonixtec.com${targetPath}${querySuffix}`
          : `${targetPath}${querySuffix}`;
      res.redirect(301, targetUrl);
      return;
    }

    // Host-aware /sitemap.xml routing for subdomains
    if (req.path === '/sitemap.xml') {
      const baseDir = IS_PROD
        ? path.resolve(process.cwd(), 'dist')
        : path.resolve(process.cwd(), 'public');
      if (host === 'tools.evonixtec.com' || host.startsWith('tools.')) {
        const toolsSitemap = path.resolve(baseDir, 'sitemap-tools.xml');
        if (fs.existsSync(toolsSitemap)) {
          res.type('application/xml').sendFile(toolsSitemap);
          return;
        }
      } else if (host === 'store.evonixtec.com' || host.startsWith('store.')) {
        const storeSitemap = path.resolve(baseDir, 'sitemap-store.xml');
        if (fs.existsSync(storeSitemap)) {
          res.type('application/xml').sendFile(storeSitemap);
          return;
        }
      } else {
        const mainSitemap = path.resolve(baseDir, 'sitemap.xml');
        if (fs.existsSync(mainSitemap)) {
          res.type('application/xml').sendFile(mainSitemap);
          return;
        }
      }
    }

    next();
  });

  // 1. Health Endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'evonix-tools-api' });
  });

  // 2. Etsy Trend & Niche Finder Endpoint (Cached 8h TTL)
  app.get('/api/etsy/trends', apiRateLimiter, async (req: Request, res: Response) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q : '';
      const geo = typeof req.query.geo === 'string' ? req.query.geo : 'US';
      const timeframe = typeof req.query.timeframe === 'string' ? req.query.timeframe : '12m';

      const result = await getEtsyTrendIntelligence(q, geo, timeframe);
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.json(result);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to fetch Etsy trend metrics right now.';
      const status = /at least 2 characters/i.test(message) ? 400 : 500;
      res.status(status).json({ error: message });
    }
  });

  // 3. One-Click AI Etsy Listing & 13-Tag Kit Endpoint (Server-Side Gemini API)
  app.post('/api/etsy/listing-kit', apiRateLimiter, async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        keyword?: unknown;
        geo?: unknown;
        relatedQueries?: unknown;
        avgPriceUsd?: unknown;
      };

      const keyword = typeof body?.keyword === 'string' ? body.keyword : '';
      const geo = typeof body?.geo === 'string' ? body.geo : 'US';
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

      res.json(kit);
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : 'Failed to generate Etsy Listing Kit.';
      let status = 500;
      let userMessage = rawMessage;

      if (/valid Etsy niche keyword/i.test(rawMessage)) {
        status = 400;
      } else if (/GEMINI_API_KEY|API_KEY_INVALID|PERMISSION_DENIED|403/i.test(rawMessage)) {
        status = 503;
        userMessage =
          'AI Listing Kit could not authenticate with Gemini. Please check your GEMINI_API_KEY in Settings > Secrets.';
      } else if (/RESOURCE_EXHAUSTED|429/i.test(rawMessage)) {
        status = 429;
        userMessage =
          'AI Listing Kit quota is temporarily busy. Please try again in a few seconds.';
      }

      res.status(status).json({ error: userMessage });
    }
  });

  // 3B. Etsy Listing SEO Audit & 1-Click AI Rewrite Endpoint (Server-Side Gemini API)
  app.post('/api/etsy/audit-rewrite', apiRateLimiter, async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        currentTitle?: unknown;
        currentTags?: unknown;
        targetKeyword?: unknown;
        geo?: unknown;
      };

      const currentTitle = typeof body?.currentTitle === 'string' ? body.currentTitle.slice(0, 300) : '';
      const currentTags = Array.isArray(body?.currentTags)
        ? body.currentTags
            .filter((t): t is string => typeof t === 'string')
            .map((t) => t.slice(0, 60))
            .slice(0, 25)
        : [];
      const targetKeyword =
        typeof body?.targetKeyword === 'string' ? body.targetKeyword.slice(0, 80) : undefined;
      const geo = typeof body?.geo === 'string' ? body.geo : 'US';

      const rewritten = await rewriteEtsyListingSeo({
        currentTitle,
        currentTags,
        targetKeyword,
        geo,
      });

      res.json(rewritten);
    } catch (err) {
      const rawMessage =
        err instanceof Error ? err.message : 'Failed to rewrite Etsy listing SEO.';
      let status = 500;
      let userMessage = rawMessage;

      if (/paste an Etsy title/i.test(rawMessage)) {
        status = 400;
      } else if (/GEMINI_API_KEY|API_KEY_INVALID|PERMISSION_DENIED|403/i.test(rawMessage)) {
        status = 503;
        userMessage =
          'AI Listing Rewrite could not authenticate with Gemini. Please check your GEMINI_API_KEY in Settings > Secrets.';
      } else if (/RESOURCE_EXHAUSTED|429/i.test(rawMessage)) {
        status = 429;
        userMessage =
          'AI Listing Rewrite quota is temporarily busy. Please try again in a few seconds.';
      }

      res.status(status).json({ error: userMessage });
    }
  });

  // 4. Mount Vite Middleware in Development OR Serve Built Static Pages in Production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { extensions: ['html'] }));

    app.get('*', (req: Request, res: Response) => {
      const cleanPath = req.path.replace(/^\/+|\/+$/g, '');
      if (cleanPath) {
        const candidate = path.resolve(distDir, cleanPath, 'index.html');
        if (candidate.startsWith(distDir + path.sep) && fs.existsSync(candidate)) {
          res.sendFile(candidate);
          return;
        }
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Evonix full-stack server running at http://0.0.0.0:${PORT} (${IS_PROD ? 'prod' : 'dev'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Evonix server:', err);
  process.exit(1);
});

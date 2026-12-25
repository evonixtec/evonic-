import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import {
  getEtsyTrendIntelligence,
  generateEtsyListingKit,
  rewriteEtsyListingSeo,
} from './server/etsyTrendService';
import {
  generateEvonixSalesReply,
  type SalesChatHistoryTurn,
} from './server/evonixSalesAdvisorService';
import { checkDistributedRateLimit } from './server/apiHttpUtils';
import { HARDWARE_STORE_BLOGS } from './src/data/blogs';

const HARDWARE_STORE_BLOG_SLUGS = new Set(HARDWARE_STORE_BLOGS.map((b) => b.slug));

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function apiRateLimiter(req: Request, res: Response, next: NextFunction): Promise<void> {
  const bucket = req.path.replace(/^\/api\//, '').replace(/[^a-z0-9_-]/gi, '_') || 'api';
  const result = await checkDistributedRateLimit(req, bucket, 45, 60_000);
  if (!result.allowed) {
    res.status(429).json({
      error: 'Too many requests. Please wait a moment and try again.',
    });
    return;
  }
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

    // API routes: CORS for all 3 Evonix domains, noindex, no-store, and preflight handling
    if (req.path.startsWith('/api/')) {
      const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
      const allowedOrigins = new Set([
        'https://www.evonixtec.com',
        'https://evonixtec.com',
        'https://tools.evonixtec.com',
        'https://store.evonixtec.com',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
      ]);
      if (allowedOrigins.has(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
      }
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.setHeader('Cache-Control', 'no-store');
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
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
    const isStoreHost = host === 'store.evonixtec.com' || host.startsWith('store.');
    const isToolsHost = host === 'tools.evonixtec.com' || host.startsWith('tools.');
    const isMainHost = host === 'www.evonixtec.com' || host === 'evonixtec.com';

    // Redirect apex domain evonixtec.com -> https://www.evonixtec.com
    if (host === 'evonixtec.com' && !req.path.startsWith('/.well-known/')) {
      res.redirect(301, `https://www.evonixtec.com${req.originalUrl}`);
      return;
    }

    // Trailing-slash 301 normalization for Etsy Trend Finder
    if (req.path === '/etsy-trend-finder/') {
      res.redirect(301, `https://tools.evonixtec.com/etsy-trend-finder${querySuffix}`);
      return;
    }

    // Single Host Authority: Etsy Trend Finder -> tools.evonixtec.com, Etsy Fee Calculator -> www.evonixtec.com/tools/etsy-fee-calculator
    if (
      req.path === '/etsy-fee-calculator' ||
      req.path === '/etsy-fee-calculator/' ||
      req.path === '/tools/etsy-fee-calculator/' ||
      (isToolsHost && req.path === '/tools/etsy-fee-calculator')
    ) {
      res.redirect(301, `https://www.evonixtec.com/tools/etsy-fee-calculator${querySuffix}`);
      return;
    }

    if (
      isMainHost &&
      (req.path === '/tools/etsy-trend-finder' ||
        req.path === '/tools/etsy-trend-finder/' ||
        req.path === '/etsy-trend-finder' ||
        req.path === '/etsy-trend-finder/')
    ) {
      res.redirect(301, `https://tools.evonixtec.com/etsy-trend-finder${querySuffix}`);
      return;
    }

    // Storefront host-specific SEO rules: tool 301s, trailing-slash 301, deprecated slug 301s, and robots-store.txt
    if (isStoreHost) {
      if (req.path === '/robots.txt') {
        const baseDir = IS_PROD
          ? path.resolve(process.cwd(), 'dist')
          : path.resolve(process.cwd(), 'public');
        const storeRobots = path.resolve(baseDir, 'robots-store.txt');
        if (fs.existsSync(storeRobots)) {
          res.type('text/plain; charset=utf-8').sendFile(storeRobots);
          return;
        }
      }

      const storeCleanPath = req.path.replace(/\/+$/, '').toLowerCase() || '/';

      // Permanent 301 redirects for all /tools/* & legacy tool routes on store.evonixtec.com
      if (storeCleanPath === '/tools') {
        res.redirect(301, `https://www.evonixtec.com/tools${querySuffix}`);
        return;
      }
      if (storeCleanPath === '/tools/etsy-trend-finder') {
        res.redirect(301, `https://tools.evonixtec.com/etsy-trend-finder${querySuffix}`);
        return;
      }
      if (storeCleanPath.startsWith('/tools/')) {
        const toolSubSlug = req.path.replace(/\/+$/, '').slice('/tools/'.length);
        res.redirect(301, `https://www.evonixtec.com/tools/${toolSubSlug}${querySuffix}`);
        return;
      }
      if (storeCleanPath === '/ai-trip-planner') {
        res.redirect(301, `https://www.evonixtec.com/tools/ai-trip-planner${querySuffix}`);
        return;
      }
      if (storeCleanPath === '/export-barcode-studio') {
        res.redirect(301, `https://www.evonixtec.com/tools/barcode-label-studio${querySuffix}`);
        return;
      }

      // Redirect leaked root tool slugs off store.evonixtec.com to canonical www tools
      const STORE_TOOL_SLUG_301: Record<string, string> = {
        '/hs-code-lookup': '/tools/hs-code-lookup',
        '/hex-code-lookup': '/tools/hs-code-lookup',
        '/us-duty-nexus-estimator': '/tools/us-duty-nexus-estimator',
        '/uk-eu-vat-calculator': '/tools/uk-eu-vat-calculator',
        '/stripe-fee-calculator': '/tools/stripe-fee-calculator',
        '/amazon-fba-calculator': '/tools/amazon-fba-calculator',
        '/amazon-fba-fee-calculator': '/tools/amazon-fba-calculator',
        '/shopify-fee-calculator': '/tools/shopify-fee-calculator',
        '/temu-seller-calculator': '/tools/temu-seller-calculator',
        '/ebay-fee-calculator': '/tools/ebay-fee-calculator',
        '/schema-generator': '/tools/schema-generator',
      };
      if (STORE_TOOL_SLUG_301[storeCleanPath]) {
        res.redirect(301, `https://www.evonixtec.com${STORE_TOOL_SLUG_301[storeCleanPath]}${querySuffix}`);
        return;
      }

      // Normalize trailing slashes on store.evonixtec.com via 301 (except root '/')
      if (req.path.length > 1 && req.path.endsWith('/')) {
        const normalizedPath = req.path.replace(/\/+$/, '');
        res.redirect(301, `${normalizedPath}${querySuffix}`);
        return;
      }

      const STORE_DEPRECATED_301: Record<string, string> = {
        '/services/doorstep-support': '/hardware-repair',
        '/doorstep-support': '/hardware-repair',
        '/live-repair-tracker': '/hardware-repair',
        '/repair-tracker': '/hardware-repair',
        '/bench-intake-pass': '/hardware-repair',
        '/thermal-hotspot-inspector': '/hardware-repair',
        '/printer-diagnostics': '/printers',
        '/printer-troubleshooter': '/printers',
        '/pos-hardware': '/pos-terminals',
        '/shop': '/',
        '/store': '/',
        '/products': '/',
      };
      if (STORE_DEPRECATED_301[storeCleanPath]) {
        res.redirect(301, STORE_DEPRECATED_301[storeCleanPath]);
        return;
      }
      if (storeCleanPath.startsWith('/products/')) {
        res.redirect(301, `/product/${storeCleanPath.slice('/products/'.length)}`);
        return;
      }
      if (storeCleanPath === '/privacy-policy') {
        res.redirect(301, `https://www.evonixtec.com/privacy-policy${querySuffix}`);
        return;
      }
      if (storeCleanPath.startsWith('/category/')) {
        res.redirect(301, `/${storeCleanPath.slice('/category/'.length)}`);
        return;
      }
    }

    const cleanReqPath = req.path.replace(/\/+$/, '').toLowerCase() || '/';

    // Cleanup legacy /tools/blog/*, /tools/locations*, /tools/services/*, /tools/company* on both www & tools hosts
    if (!isStoreHost) {
      if (cleanReqPath.startsWith('/tools/blog/')) {
        const slug = cleanReqPath.slice('/tools/blog/'.length);
        const dest = HARDWARE_STORE_BLOG_SLUGS.has(slug)
          ? `https://store.evonixtec.com/blog/${slug}${querySuffix}`
          : `https://www.evonixtec.com/blog/${slug}${querySuffix}`;
        res.redirect(301, dest);
        return;
      }
      if (cleanReqPath === '/tools/locations') {
        res.redirect(301, `https://www.evonixtec.com/locations${querySuffix}`);
        return;
      }
      if (cleanReqPath.startsWith('/tools/locations/')) {
        const locRest = cleanReqPath.slice('/tools/locations/'.length);
        res.redirect(301, `https://www.evonixtec.com/locations/${locRest}${querySuffix}`);
        return;
      }
      const TOOLS_COMPANY_301: Record<string, string> = {
        '/tools/about': 'https://www.evonixtec.com/about',
        '/tools/contact': 'https://www.evonixtec.com/contact',
        '/tools/privacy-policy': 'https://www.evonixtec.com/privacy-policy',
        '/tools/terms-and-conditions': 'https://www.evonixtec.com/terms-and-conditions',
        '/tools/services/doorstep-support': 'https://store.evonixtec.com/hardware-repair',
        '/tools/services/web-development': 'https://www.evonixtec.com/services/web-ecommerce-development',
        '/tools/services/software-pos': 'https://www.evonixtec.com/services/erp-pos-software',
        '/tools/sialkot-export-erp': 'https://www.evonixtec.com/sialkot-industrial-export-erp',
      };
      if (TOOLS_COMPANY_301[cleanReqPath]) {
        res.redirect(301, `${TOOLS_COMPANY_301[cleanReqPath]}${querySuffix}`);
        return;
      }
      if (cleanReqPath.startsWith('/tools/services/')) {
        const svcRest = cleanReqPath.slice('/tools/services/'.length);
        res.redirect(301, `https://www.evonixtec.com/services/${svcRest}${querySuffix}`);
        return;
      }

      // Hardware-repair blogs & store-only hardware category pages belong strictly on store.evonixtec.com
      const STORE_ONLY_CATEGORIES = new Set([
        '/ssd-storage',
        '/ram-upgrades',
        '/pos-terminals',
        '/printers',
        '/laptops',
        '/desktops',
        '/hardware-repair',
        '/laptop-repairing-sialkot',
      ]);
      if (STORE_ONLY_CATEGORIES.has(cleanReqPath)) {
        res.redirect(301, `https://store.evonixtec.com${cleanReqPath}${querySuffix}`);
        return;
      }
      if (cleanReqPath === '/services/doorstep-support' || cleanReqPath.startsWith('/services/doorstep-support/')) {
        res.redirect(301, `https://store.evonixtec.com/hardware-repair${querySuffix}`);
        return;
      }
      if (cleanReqPath.startsWith('/blog/')) {
        const blogSlug = cleanReqPath.slice('/blog/'.length);
        if (HARDWARE_STORE_BLOG_SLUGS.has(blogSlug)) {
          res.redirect(301, `https://store.evonixtec.com/blog/${blogSlug}${querySuffix}`);
          return;
        }
      }
    }

    // tools.evonixtec.com host cleanup: only /etsy-trend-finder (+ robots/sitemap/api/assets) lives on tools subdomain
    if (isToolsHost) {
      if (cleanReqPath === '/') {
        res.redirect(301, `https://www.evonixtec.com/tools${querySuffix}`);
        return;
      }
      if (cleanReqPath === '/tools/etsy-trend-finder') {
        res.redirect(301, `https://tools.evonixtec.com/etsy-trend-finder${querySuffix}`);
        return;
      }
      if (cleanReqPath.startsWith('/tools/')) {
        const rest = cleanReqPath.slice('/tools/'.length);
        res.redirect(301, `https://www.evonixtec.com/tools/${rest}${querySuffix}`);
        return;
      }
      if (cleanReqPath === '/shop' || cleanReqPath.startsWith('/shop/')) {
        res.redirect(301, `https://store.evonixtec.com/${querySuffix}`);
        return;
      }
      if (cleanReqPath.startsWith('/blog/')) {
        const blogSlug = cleanReqPath.slice('/blog/'.length);
        const dest = HARDWARE_STORE_BLOG_SLUGS.has(blogSlug)
          ? `https://store.evonixtec.com/blog/${blogSlug}${querySuffix}`
          : `https://www.evonixtec.com/blog/${blogSlug}${querySuffix}`;
        res.redirect(301, dest);
        return;
      }
      if (cleanReqPath === '/locations' || cleanReqPath.startsWith('/locations/')) {
        res.redirect(301, `https://www.evonixtec.com${cleanReqPath}${querySuffix}`);
        return;
      }
      if (cleanReqPath === '/services/web-development') {
        res.redirect(301, `https://www.evonixtec.com/services/web-ecommerce-development${querySuffix}`);
        return;
      }
      if (cleanReqPath === '/services/software-pos') {
        res.redirect(301, `https://www.evonixtec.com/services/erp-pos-software${querySuffix}`);
        return;
      }
      if (cleanReqPath.startsWith('/services/')) {
        res.redirect(301, `https://www.evonixtec.com${cleanReqPath}${querySuffix}`);
        return;
      }
      const TOOLS_DIRECT_REDIRECTS: Record<string, string> = {
        '/about': 'https://www.evonixtec.com/about',
        '/contact': 'https://www.evonixtec.com/contact',
        '/privacy-policy': 'https://www.evonixtec.com/privacy-policy',
        '/terms-and-conditions': 'https://www.evonixtec.com/terms-and-conditions',
        '/warranty-policy': 'https://www.evonixtec.com/warranty-policy',
        '/mobile-policy': 'https://www.evonixtec.com/mobile-policy',
        '/data-safety': 'https://www.evonixtec.com/data-safety',
        '/disclaimer': 'https://www.evonixtec.com/disclaimer',
        '/guides': 'https://www.evonixtec.com/guides',
        '/products': 'https://www.evonixtec.com/products',
        '/portfolio': 'https://www.evonixtec.com/portfolio',
        '/installation-guide': 'https://www.evonixtec.com/installation-guide',
        '/sialkot-export-erp': 'https://www.evonixtec.com/sialkot-industrial-export-erp',
        '/sialkot-industrial-export-erp': 'https://www.evonixtec.com/sialkot-industrial-export-erp',
        '/evonix-hisaab-pro': 'https://www.evonixtec.com/evonix-hisaab-pro',
        '/leather-erp-sialkot': 'https://www.evonixtec.com/leather-erp-sialkot',
        '/software-house-in-sialkot': 'https://www.evonixtec.com/software-house-in-sialkot',
        '/hex-code-lookup': 'https://www.evonixtec.com/tools/hs-code-lookup',
        '/invoice-generator': 'https://www.evonixtec.com/tools/invoice-generator',
        '/export-cbm-calculator': 'https://www.evonixtec.com/tools/export-cbm-calculator',
        '/barcode-label-studio': 'https://www.evonixtec.com/tools/barcode-label-studio',
        '/ecommerce-margin-calculator': 'https://www.evonixtec.com/tools/ecommerce-margin-calculator',
        '/developer-cost-calculator': 'https://www.evonixtec.com/tools/developer-cost-calculator',
        '/ai-visibility-checker': 'https://www.evonixtec.com/tools/ai-visibility-checker',
        '/ebay-fee-calculator': 'https://www.evonixtec.com/tools/ebay-fee-calculator',
        '/tiktok-shop-fee-calculator': 'https://www.evonixtec.com/tools/tiktok-shop-fee-calculator',
        '/amazon-fba-calculator': 'https://www.evonixtec.com/tools/amazon-fba-calculator',
        '/amazon-fbm-calculator': 'https://www.evonixtec.com/tools/amazon-fbm-calculator',
        '/shopify-fee-calculator': 'https://www.evonixtec.com/tools/shopify-fee-calculator',
        '/stripe-fee-calculator': 'https://www.evonixtec.com/tools/stripe-fee-calculator',
        '/temu-seller-calculator': 'https://www.evonixtec.com/tools/temu-seller-calculator',
        '/uk-eu-vat-calculator': 'https://www.evonixtec.com/tools/uk-eu-vat-calculator',
        '/us-duty-nexus-estimator': 'https://www.evonixtec.com/tools/us-duty-nexus-estimator',
        '/ce-ukca-compliance-generator': 'https://www.evonixtec.com/tools/ce-ukca-compliance-generator',
        '/hs-code-lookup': 'https://www.evonixtec.com/tools/hs-code-lookup',
        '/schema-generator': 'https://www.evonixtec.com/tools/schema-generator',
        '/factory-network-tester': 'https://www.evonixtec.com/tools/factory-network-tester',
        '/live-repair-tracker': 'https://www.evonixtec.com/tools/live-repair-tracker',
        '/printer-diagnostics': 'https://www.evonixtec.com/tools/printer-diagnostics',
        '/trend-intelligence-suite': 'https://www.evonixtec.com/tools/trend-intelligence-suite',
        '/ai-trip-planner': 'https://www.evonixtec.com/tools/ai-trip-planner',
        '/uae-einvoicing-2027-checker': 'https://www.evonixtec.com/tools/uae-einvoicing-2027-checker',
        '/fbr-tier1-pos-checker': 'https://www.evonixtec.com/tools/fbr-tier1-pos-checker',
      };
      if (TOOLS_DIRECT_REDIRECTS[cleanReqPath]) {
        res.redirect(301, `${TOOLS_DIRECT_REDIRECTS[cleanReqPath]}${querySuffix}`);
        return;
      }
    }

    // 301 Permanent Redirects: Root calculator aliases & consolidated duplicates -> canonical URLs
    const ROOT_TO_CANONICAL_301: Record<string, string> = {
      '/stripe-fee-calculator': '/tools/stripe-fee-calculator',
      '/amazon-fba-calculator': '/tools/amazon-fba-calculator',
      '/amazon-fba-fee-calculator': '/tools/amazon-fba-calculator',
      '/shopify-fee-calculator': '/tools/shopify-fee-calculator',
      '/temu-seller-calculator': '/tools/temu-seller-calculator',
      '/ebay-fee-calculator': '/tools/ebay-fee-calculator',
      '/invoice': '/tools/invoice-generator',
      '/tools/invoice': '/tools/invoice-generator',
      '/tools/micro-invoice-generator': '/tools/invoice-generator',
      '/professional-freight-analyzer': '/tools/export-cbm-calculator',
      '/freight-analyzer': '/tools/export-cbm-calculator',
      '/cbm-calculator': '/tools/export-cbm-calculator',
      '/ai-visibility-checker': '/tools/ai-visibility-checker',
      '/sialkot-export-erp': '/sialkot-industrial-export-erp',
      '/tools/sialkot-export-erp': '/sialkot-industrial-export-erp',
      '/services/software-pos': '/services/erp-pos-software',
      '/pos-software-sialkot': '/services/erp-pos-software',
      '/services/software-pos/computer-it-printers': '/services/erp-pos-software/computer-it-printers',
      '/services/web-development': '/services/web-ecommerce-development',
    };
    if (cleanReqPath.startsWith('/professional-freight-analyzer/')) {
      res.redirect(301, `https://www.evonixtec.com/tools/export-cbm-calculator${querySuffix}`);
      return;
    }
    if (ROOT_TO_CANONICAL_301[cleanReqPath]) {
      const targetPath = ROOT_TO_CANONICAL_301[cleanReqPath];
      const targetUrl =
        isMainHost || isToolsHost
          ? `https://www.evonixtec.com${targetPath}${querySuffix}`
          : `${targetPath}${querySuffix}`;
      res.redirect(301, targetUrl);
      return;
    }

    // Host-aware /robots.txt & /sitemap.xml routing for subdomains and main site
    if (req.path === '/robots.txt') {
      const baseDir = IS_PROD
        ? path.resolve(process.cwd(), 'dist')
        : path.resolve(process.cwd(), 'public');
      if (isStoreHost) {
        const storeRobots = path.resolve(baseDir, 'robots-store.txt');
        if (fs.existsSync(storeRobots)) {
          res.type('text/plain; charset=utf-8').sendFile(storeRobots);
          return;
        }
      }
      if (isToolsHost) {
        const toolsRobots = path.resolve(baseDir, 'robots-tools.txt');
        if (fs.existsSync(toolsRobots)) {
          res.type('text/plain; charset=utf-8').sendFile(toolsRobots);
          return;
        }
      }
      const wwwRobots = ['robots-www.txt', 'robots.txt']
        .map((file) => path.resolve(baseDir, file))
        .find((p) => fs.existsSync(p));
      if (wwwRobots) {
        res.type('text/plain; charset=utf-8').sendFile(wwwRobots);
        return;
      }
    }

    if (req.path === '/sitemap.xml' || /^\/sitemap-[a-z0-9-]+\.xml$/i.test(req.path)) {
      res.setHeader('X-Robots-Tag', 'noindex, follow');
    }

    if (req.path === '/sitemap.xml') {
      const baseDir = IS_PROD
        ? path.resolve(process.cwd(), 'dist')
        : path.resolve(process.cwd(), 'public');
      if (isToolsHost) {
        const toolsSitemap = path.resolve(baseDir, 'sitemap-tools.xml');
        if (fs.existsSync(toolsSitemap)) {
          res.type('application/xml').sendFile(toolsSitemap);
          return;
        }
      } else if (isStoreHost) {
        const storeSitemap = path.resolve(baseDir, 'sitemap-store.xml');
        if (fs.existsSync(storeSitemap)) {
          res.type('application/xml').sendFile(storeSitemap);
          return;
        }
      } else {
        const mainSitemap = ['sitemap-www.xml', 'sitemap.xml']
          .map((file) => path.resolve(baseDir, file))
          .find((p) => fs.existsSync(p));
        if (mainSitemap) {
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

  // 3C. Evonix AI Website Sales Advisor & WhatsApp Handoff Endpoint (Server-Side Gemini API)
  app.post('/api/sales-chat', apiRateLimiter, async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        messages?: unknown;
        pagePath?: unknown;
        host?: unknown;
      };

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
        res.status(400).json({ error: 'Please enter a valid message to chat with Evonix AI.' });
        return;
      }

      const pagePath =
        typeof body?.pagePath === 'string' ? body.pagePath.slice(0, 160) : '/';
      const host =
        typeof body?.host === 'string'
          ? body.host.slice(0, 80)
          : (req.headers.host || 'www.evonixtec.com').split(':')[0];

      const result = await generateEvonixSalesReply({
        messages,
        pagePath,
        host,
      });

      res.json(result);
    } catch (err) {
      const rawMessage =
        err instanceof Error ? err.message : 'Evonix AI is temporarily unavailable.';
      let status = 500;
      let userMessage = rawMessage;

      if (/valid message|enter a message/i.test(rawMessage)) {
        status = 400;
      } else if (/GEMINI_API_KEY|API_KEY_INVALID|PERMISSION_DENIED|403/i.test(rawMessage)) {
        status = 503;
        userMessage =
          'Evonix AI chat is temporarily offline. You can tap "Chat Directly on WhatsApp" above for instant support.';
      } else if (/RESOURCE_EXHAUSTED|429/i.test(rawMessage)) {
        status = 429;
        userMessage =
          'Evonix AI is handling high traffic right now. Please retry in a few seconds or continue on WhatsApp.';
      }

      res.status(status).json({ error: userMessage });
    }
  });

  // Never let unmatched /api/* routes fall through to SPA HTML
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Return true HTTP 404 (in both dev and prod) for removed travel-spam routes such as /ai-travel-tools
  app.get(
    /^\/(ai-travel-tools|ai-tools-name-for-travel-itinerary|ai-tools-for-travel-itinerary|travel-itinerary-ai)(\/|$)/i,
    (_req: Request, res: Response) => {
      res.status(404);
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      const notFoundHtml = path.resolve(process.cwd(), 'dist', '404.html');
      if (fs.existsSync(notFoundHtml)) {
        res.sendFile(notFoundHtml);
        return;
      }
      res.type('html').send('<!doctype html><html><head><meta name="robots" content="noindex, nofollow"><title>404 Not Found</title></head><body><h1>404 Not Found</h1></body></html>');
    }
  );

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
      const host = (req.headers.host || '').split(':')[0].toLowerCase();
      const cleanPath = req.path.replace(/^\/+|\/+$/g, '');
      const notFoundHtml = path.resolve(distDir, '404.html');

      const wwwHomeHtml = ['www-home.html', 'index.html']
        .map((file) => path.resolve(distDir, file))
        .find((p) => fs.existsSync(p)) || path.resolve(distDir, 'index.html');

      const sendTrue404 = () => {
        res.status(404);
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        if (fs.existsSync(notFoundHtml)) {
          res.sendFile(notFoundHtml);
          return;
        }
        res.sendFile(wwwHomeHtml);
      };

      // Serve tools.evonixtec.com standalone Etsy Trend Finder only; unknown URLs return true 404
      if (host === 'tools.evonixtec.com' || host.startsWith('tools.')) {
        if (cleanPath === 'etsy-trend-finder') {
          const etsyHtml = path.resolve(distDir, 'etsy-trend-finder', 'index.html');
          if (fs.existsSync(etsyHtml)) {
            res.sendFile(etsyHtml);
            return;
          }
        }
        sendTrue404();
        return;
      }

      // Serve store.evonixtec.com self-canonical pre-rendered HTML files when hosted on store subdomain
      if (host === 'store.evonixtec.com' || host.startsWith('store.')) {
        const storeCandidate = cleanPath
          ? path.resolve(distDir, 'store-site', cleanPath, 'index.html')
          : path.resolve(distDir, 'store-site', 'index.html');
        if (storeCandidate.startsWith(distDir + path.sep) && fs.existsSync(storeCandidate)) {
          res.sendFile(storeCandidate);
          return;
        }
        if (/^(product|blog)\//i.test(cleanPath)) {
          sendTrue404();
          return;
        }
        const storeHomeFallback = path.resolve(distDir, 'store-site', 'index.html');
        if (fs.existsSync(storeHomeFallback)) {
          res.sendFile(storeHomeFallback);
          return;
        }
      }

      if (cleanPath) {
        const candidate = path.resolve(distDir, cleanPath, 'index.html');
        if (candidate.startsWith(distDir + path.sep) && fs.existsSync(candidate)) {
          res.sendFile(candidate);
          return;
        }
        // Return true HTTP 404 (not soft 200) for removed spam routes or invalid /product/*, /blog/*, /tools/* slugs
        if (
          /^(product|blog|tools)\//i.test(cleanPath) ||
          /^(ai-travel-tools|ai-tools-name-for-travel-itinerary|ai-tools-for-travel-itinerary|travel-itinerary-ai)(\/|$)/i.test(cleanPath)
        ) {
          sendTrue404();
          return;
        }
      }
      res.sendFile(wwwHomeHtml);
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

import fs from 'fs';
import path from 'path';
import { B2B_BLOGS, HARDWARE_STORE_BLOGS } from '../src/data/blogs';
import { LOCAL_CITIES } from '../src/data/localClusters';
import { toolsRegistry } from '../src/data/toolsRegistry';

const DOMAIN_MAIN = 'https://www.evonixtec.com';
const DOMAIN_TOOLS = 'https://tools.evonixtec.com';
const DOMAIN_STORE = 'https://store.evonixtec.com';

// Current standardized UTC ISO timestamp for search engines
const CURRENT_TIMESTAMP = new Date().toISOString();
const TODAY = CURRENT_TIMESTAMP.split('T')[0];
// Explicit 2026-12-01 lastmod for the 6 priority title-refreshed pages so Googlebot re-crawls immediately
const PRIORITY_REFRESH_LASTMOD = TODAY >= '2026-12-01' ? TODAY : '2026-12-01';
const PRIORITY_REFRESH_TOOL_SLUGS = new Set([
  'shopify-fee-calculator',
  'temu-seller-calculator',
  'ebay-fee-calculator',
  'invoice-generator',
]);
const PRIORITY_REFRESH_BLOG_SLUGS = new Set([
  'automated-audit-trails-preventing-employee-theft',
  'diagnosing-laptop-motherboard-short-circuits-chip-level',
]);

function buildSitemapXml(urls: { loc: string; lastmod?: string; changefreq: string; priority: string }[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${urls
  .map(
    (r) => `  <url>
    <loc>${r.loc}</loc>
    <lastmod>${r.lastmod || CURRENT_TIMESTAMP}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`.trim() + '\n';
}

// ==========================================
// 1. SITEMAP 1: www.evonixtec.com (Main Enterprise B2B Agency & Canonical Tools)
// 100% 200-OK canonical URLs. Strictly NO 301 redirect URLs.
// ==========================================
const mainCoreRoutes = [
  { loc: `${DOMAIN_MAIN}/`, changefreq: 'daily', priority: '1.0', lastmod: PRIORITY_REFRESH_LASTMOD },
  { loc: `${DOMAIN_MAIN}/tools`, changefreq: 'daily', priority: '1.0', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/services`, changefreq: 'daily', priority: '0.95', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/services/custom-software-development`, changefreq: 'weekly', priority: '0.95', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/services/erp-pos-software`, changefreq: 'weekly', priority: '0.95', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/services/erp-pos-software/computer-it-printers`, changefreq: 'weekly', priority: '0.95', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/services/web-ecommerce-development`, changefreq: 'weekly', priority: '0.95', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/software-development-company-uae`, changefreq: 'weekly', priority: '0.95', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/services/web-development`, changefreq: 'weekly', priority: '0.90', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/services/software-pos`, changefreq: 'weekly', priority: '0.90', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/portfolio`, changefreq: 'weekly', priority: '0.85', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/portfolio/websites`, changefreq: 'monthly', priority: '0.80', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/portfolio/software`, changefreq: 'monthly', priority: '0.80', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/sialkot-export-erp`, changefreq: 'weekly', priority: '0.90', lastmod: PRIORITY_REFRESH_LASTMOD },
  { loc: `${DOMAIN_MAIN}/guides`, changefreq: 'daily', priority: '0.90', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/about`, changefreq: 'weekly', priority: '0.85', lastmod: PRIORITY_REFRESH_LASTMOD },
  { loc: `${DOMAIN_MAIN}/contact`, changefreq: 'daily', priority: '0.90', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/locations`, changefreq: 'daily', priority: '0.95', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/locations/sialkot/pos-hardware`, changefreq: 'daily', priority: '0.95', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/installation-guide`, changefreq: 'weekly', priority: '0.85', lastmod: PRIORITY_REFRESH_LASTMOD },
  { loc: `${DOMAIN_MAIN}/tools/micro-invoice-generator`, changefreq: 'weekly', priority: '0.90', lastmod: CURRENT_TIMESTAMP },
  // All canonical tools hosted on www.evonixtec.com/tools/[slug]
  // (Excludes Etsy tools whose single canonical host is tools.evonixtec.com, and sialkot-export-erp whose canonical URL is /sialkot-export-erp)
  ...Object.values(toolsRegistry)
    .filter(
      (tool) =>
        tool.slug !== 'etsy-trend-finder' &&
        tool.slug !== 'etsy-fee-calculator' &&
        tool.slug !== 'sialkot-export-erp'
    )
    .map((tool) => ({
      loc: `${DOMAIN_MAIN}/tools/${tool.slug}`,
      changefreq: 'daily',
      priority: '0.95',
      lastmod: PRIORITY_REFRESH_TOOL_SLUGS.has(tool.slug)
        ? PRIORITY_REFRESH_LASTMOD
        : CURRENT_TIMESTAMP,
    })),
];

const citySlugs = Object.keys(LOCAL_CITIES) as (keyof typeof LOCAL_CITIES)[];
// Agency 200-OK location services only (hardware repair routes live on store.evonixtec.com)
const enterpriseLocationServices = ['it-consultancy', 'web-development', 'pos-systems'];

const mainLocationRoutes: { loc: string; changefreq: string; priority: string; lastmod: string }[] = [];

citySlugs.forEach((city) => {
  mainLocationRoutes.push({
    loc: `${DOMAIN_MAIN}/locations/${city}`,
    changefreq: 'weekly',
    priority: '0.90',
    lastmod: CURRENT_TIMESTAMP,
  });
});

citySlugs.forEach((city) => {
  enterpriseLocationServices.forEach((service) => {
    mainLocationRoutes.push({
      loc: `${DOMAIN_MAIN}/locations/${city}/${service}`,
      changefreq: 'weekly',
      priority: '0.85',
      lastmod: CURRENT_TIMESTAMP,
    });
  });
});

const policyRoutes = [
  { loc: `${DOMAIN_MAIN}/privacy-policy`, changefreq: 'monthly', priority: '0.6', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/terms-and-conditions`, changefreq: 'monthly', priority: '0.6', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/warranty-policy`, changefreq: 'monthly', priority: '0.6', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/mobile-policy`, changefreq: 'monthly', priority: '0.6', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_MAIN}/data-safety`, changefreq: 'monthly', priority: '0.6', lastmod: CURRENT_TIMESTAMP },
];

// All technical blogs and field guides
const mainBlogRoutes = B2B_BLOGS.map((blog) => ({
  loc: `${DOMAIN_MAIN}/blog/${blog.slug}`,
  lastmod: PRIORITY_REFRESH_BLOG_SLUGS.has(blog.slug)
    ? PRIORITY_REFRESH_LASTMOD
    : CURRENT_TIMESTAMP,
  changefreq: 'weekly',
  priority: '0.85',
}));

const allMainRoutes = [
  ...mainCoreRoutes,
  ...mainLocationRoutes,
  ...policyRoutes,
  ...mainBlogRoutes,
];

// ==========================================
// 2. SITEMAP 2: tools.evonixtec.com (Standalone 200-OK Self-Canonical Tools Only)
// Strictly NO 301-redirecting URLs — legacy tools live on www.evonixtec.com/tools/*
// ==========================================
const toolsRoutes = [
  { loc: `${DOMAIN_TOOLS}/etsy-trend-finder`, changefreq: 'daily', priority: '1.0', lastmod: PRIORITY_REFRESH_LASTMOD },
  { loc: `${DOMAIN_TOOLS}/etsy-fee-calculator`, changefreq: 'weekly', priority: '0.95', lastmod: PRIORITY_REFRESH_LASTMOD },
];

// ==========================================
// 3. SITEMAP 3: store.evonixtec.com (Hardware, POS Terminals, Printers, Repair)
// ==========================================
const storeRoutes = [
  { loc: `${DOMAIN_STORE}/`, changefreq: 'daily', priority: '1.0', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_STORE}/pos-terminals`, changefreq: 'weekly', priority: '0.90', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_STORE}/printers`, changefreq: 'weekly', priority: '0.90', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_STORE}/laptops`, changefreq: 'weekly', priority: '0.90', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_STORE}/hardware-repair`, changefreq: 'weekly', priority: '0.90', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_STORE}/services/doorstep-support`, changefreq: 'weekly', priority: '0.90', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_STORE}/laptop-repairing-sialkot`, changefreq: 'weekly', priority: '0.90', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_STORE}/live-repair-tracker`, changefreq: 'daily', priority: '0.85', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_STORE}/bench-intake-pass`, changefreq: 'weekly', priority: '0.85', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_STORE}/printer-troubleshooter`, changefreq: 'weekly', priority: '0.85', lastmod: CURRENT_TIMESTAMP },
  { loc: `${DOMAIN_STORE}/thermal-hotspot-inspector`, changefreq: 'weekly', priority: '0.85', lastmod: CURRENT_TIMESTAMP },
  ...HARDWARE_STORE_BLOGS.map((blog) => ({
    loc: `${DOMAIN_STORE}/blog/${blog.slug}`,
    lastmod: PRIORITY_REFRESH_BLOG_SLUGS.has(blog.slug)
      ? PRIORITY_REFRESH_LASTMOD
      : CURRENT_TIMESTAMP,
    changefreq: 'weekly',
    priority: '0.80',
  })),
];

// Write sitemaps directly into public/
const publicDir = path.resolve(process.cwd(), 'public');
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), buildSitemapXml(allMainRoutes));
fs.writeFileSync(path.join(publicDir, 'sitemap-tools.xml'), buildSitemapXml(toolsRoutes));
fs.writeFileSync(path.join(publicDir, 'sitemap-store.xml'), buildSitemapXml(storeRoutes));

console.log(`Generated:
  - public/sitemap.xml (${allMainRoutes.length} URLs for ${DOMAIN_MAIN})
  - public/sitemap-tools.xml (${toolsRoutes.length} URLs for ${DOMAIN_TOOLS})
  - public/sitemap-store.xml (${storeRoutes.length} URLs for ${DOMAIN_STORE})
Date: ${TODAY} (${CURRENT_TIMESTAMP})`);

import fs from 'fs';
import path from 'path';
import { ALL_BLOGS, B2B_BLOGS, HARDWARE_STORE_BLOGS } from '../src/data/blogs';
import { LOCAL_CITIES, CLUSTER_SERVICES, getClusterData } from '../src/data/localClusters';
import { COMPANY_INFO, SERVICES, PORTFOLIO_DATA, FAQ_ITEMS } from '../src/data/content';
import { toolsRegistry } from '../src/data/toolsRegistry';
import { STORE_CATEGORIES, getStoreCategorySlug } from '../src/data/storeCategories';
import { COMPREHENSIVE_STORE_PRODUCTS } from '../src/data/storeProducts';
import {
  PRODUCT_CATEGORIES,
  SOFTWARE_PRODUCTS,
  EXPANDED_SERVICE_PILLARS,
} from '../src/data/softwareProducts';
import { SERVICE_SHOWCASE_ITEMS } from '../src/data/serviceShowcase';
import {
  TOPICAL_CLUSTER_PAGES,
  TOPICAL_CLUSTER_BY_SLUG,
  PILLAR_CLUSTER_PAGES,
} from '../src/data/topicalClusters';

import {
  formatSiteLastUpdated,
  formatSiteLastUpdatedDate,
  getSiteCopyrightYear,
} from '../src/data/siteMeta';
import {
  SEO_TITLE_OVERRIDES,
  SEO_DESCRIPTION_OVERRIDES,
  CORE_PAGE_FAQS,
  buildBlogFallbackFaqs,
  renderFaqSectionHtml,
  buildFaqJsonLdNode,
  ensureTitleMax60,
  ensureDescMax160,
} from './seo-audit-overrides';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const DOMAIN = 'https://www.evonixtec.com';
const BUILD_TIMESTAMP_ISO = new Date().toISOString();
const BUILD_LAST_UPDATED_DATE = formatSiteLastUpdatedDate(BUILD_TIMESTAMP_ISO);
const BUILD_LAST_UPDATED_LABEL = formatSiteLastUpdated(BUILD_TIMESTAMP_ISO);
const BUILD_COPYRIGHT_YEAR = getSiteCopyrightYear(BUILD_TIMESTAMP_ISO);

interface StaticPageDef {
  route: string;
  title: string;
  description: string;
  canonical: string;
  schemaType?: string;
  schemaJson?: object;
  heading: string;
  subheading?: string;
  breadcrumb: { name: string; url: string }[];
  bodyHtml: string;
  isRedirect?: boolean;
  redirectTo?: string;
  ogImage?: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  ogTitle?: string;
  ogDescription?: string;
  ogSiteName?: string;
  ogLocale?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  robots?: string;
}

// Convert markdown-like content to clean semantic HTML
function formatMarkdownToHtml(content: string): string {
  if (!content) return '';

  const lines = content.split('\n');
  const htmlParts: string[] = [];
  let inList = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) {
        htmlParts.push('</ul>');
        inList = false;
      }
      continue;
    }

    if (line.startsWith('### ')) {
      if (inList) { htmlParts.push('</ul>'); inList = false; }
      htmlParts.push(`<h3 class="text-xl font-bold text-slate-100 mt-6 mb-3">${escapeHtml(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      if (inList) { htmlParts.push('</ul>'); inList = false; }
      htmlParts.push(`<h2 class="text-2xl font-bold text-slate-100 mt-8 mb-4">${escapeHtml(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      if (inList) { htmlParts.push('</ul>'); inList = false; }
      htmlParts.push(`<h2 class="text-2xl font-bold text-slate-900 mt-8 mb-4">${escapeHtml(line.slice(2))}</h2>`);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      if (!inList) {
        htmlParts.push('<ul class="list-disc list-inside space-y-2 my-4 text-slate-300">');
        inList = true;
      }
      const itemText = formatInlineStyles(line.slice(2));
      htmlParts.push(`<li class="leading-relaxed">${itemText}</li>`);
    } else {
      if (inList) { htmlParts.push('</ul>'); inList = false; }
      const pText = formatInlineStyles(line);
      htmlParts.push(`<p class="text-slate-300 leading-relaxed my-3">${pText}</p>`);
    }
  }

  if (inList) {
    htmlParts.push('</ul>');
  }

  return htmlParts.join('\n');
}

function formatInlineStyles(text: string): string {
  let res = escapeHtml(text);
  // Bold **text**
  res = res.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-100">$1</strong>');
  // Inline code `code`
  res = res.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-slate-800 text-teal-300 text-sm font-mono">$1</code>');
  return res;
}

function escapeHtml(str: string | undefined | null): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatConciseTitle(rawTitle: string, suffix = ' | Evonix', maxTotal = 58): string {
  const clean = (rawTitle || '').trim();
  const decodeSafeLen = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').length;
  if (clean.length <= maxTotal && decodeSafeLen(clean) <= 60) return clean;
  const budget = Math.max(16, maxTotal - suffix.length);
  let trimmed = clean.slice(0, budget).replace(/\s+\S*$/, '').trim() || clean.slice(0, budget);
  while ((trimmed.match(/\(/g)?.length || 0) > (trimmed.match(/\)/g)?.length || 0)) {
    const lastOpen = trimmed.lastIndexOf('(');
    if (lastOpen <= 0) break;
    trimmed = trimmed.slice(0, lastOpen).trim();
  }
  trimmed = trimmed.replace(/[&\-–—:,|/(\[]+$/, '').trim();
  while (decodeSafeLen(trimmed + suffix) > 60 && trimmed.length > 14) {
    trimmed = trimmed.replace(/\s+\S*$/, '').replace(/[&\-–—:,|/(\[]+$/, '').trim();
  }
  return `${trimmed}${suffix}`;
}

// Shared B2B Conversion CTA Banner HTML for /tools/* and /blog/* pre-rendered pages
function buildStaticB2BConversionBanner(): string {
  return `
    <section aria-label="Evonix Custom Software and ERP Solutions" class="my-8 rounded-xl border border-[#E5E7EB] bg-[#FAFAF9] p-6 sm:p-8 text-left">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div class="space-y-2 max-w-2xl">
          <p class="text-xs font-semibold text-[#C81E1E]">Evonix Technologies &middot; UAE, Saudi Arabia, UK, USA &amp; Pakistan</p>
          <h2 class="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
            Need Custom Software, a Web Platform, or an ERP/POS System?
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Evonix Technologies builds high-performance web applications, e-commerce stores, AI tools, and offline-first ERP/POS software for businesses in the UAE, Saudi Arabia, UK, USA &amp; Pakistan.
          </p>
        </div>
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <a href="/contact" class="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-[#C81E1E] text-white font-semibold text-xs sm:text-sm">
            Get a Free Consultation &rarr;
          </a>
          <a href="/services/erp-pos-software" class="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-white border border-[#E5E7EB] text-slate-900 font-semibold text-xs sm:text-sm">
            View Evonix Hisaab Pro
          </a>
        </div>
      </div>
    </section>
  `;
}

function buildStaticEtsyB2BBanner(): string {
  return `
    <section aria-label="Scaling Beyond Etsy with Evonix Technologies" class="my-8 rounded-xl border border-[#E5E7EB] bg-[#FAFAF9] p-6 sm:p-8 text-left">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div class="space-y-2 max-w-2xl">
          <p class="text-xs font-semibold text-[#C81E1E]">Evonix Technologies &middot; UAE, UK, USA &amp; Global E-Commerce</p>
          <h2 class="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
            Scaling Beyond Etsy? Launch Your Own Independent E-Commerce Store or Custom Automation
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Evonix Technologies builds high-converting custom web stores, B2B/B2C e-commerce platforms, and inventory/ERP software for brands across the UAE, UK, USA &amp; globally.
          </p>
        </div>
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <a href="https://www.evonixtec.com/services/web-ecommerce-development" class="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-[#C81E1E] text-white font-semibold text-xs sm:text-sm">
            View Web &amp; E-Commerce Services &rarr;
          </a>
          <a href="https://www.evonixtec.com/contact" class="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-white border border-[#E5E7EB] text-slate-900 font-semibold text-xs sm:text-sm">
            Book Free Consultation
          </a>
        </div>
      </div>
    </section>
  `;
}

// Generate shared header for pre-rendered pages (matches Option A Clean Editorial Sitelinks)
function buildSeoHeader(_currentRoute: string): string {
  return `
    <header class="border-b border-[#E5E7EB] bg-white text-slate-900 px-4 py-4 sm:px-8">
      <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <a href="/" class="flex items-center shrink-0" aria-label="Evonix Technologies Home">
          <img src="/assets/aistudio/final_logo-01-01_8adf8484.png" alt="Evonix Technologies logo" class="h-9 sm:h-10 w-auto object-contain" width="133" height="40" />
        </a>
        <nav aria-label="Primary Navigation" class="flex flex-wrap items-center gap-4 sm:gap-5 text-sm text-slate-700 font-medium">
          <a href="/products" class="hover:text-[#C81E1E]">Products (45)</a>
          <a href="/services" class="hover:text-[#C81E1E]">Services</a>
          <a href="/services/erp-pos-software" class="hover:text-[#C81E1E]">ERP &amp; POS</a>
          <a href="/software-development-company-uae" class="hover:text-[#C81E1E]">UAE Solutions</a>
          <a href="/tools" class="hover:text-[#C81E1E]">Business Tools</a>
          <a href="/guides" class="hover:text-[#C81E1E]">Retail Guides</a>
          <a href="/contact" class="px-3.5 py-1.5 rounded-lg bg-[#C81E1E] text-white font-semibold hover:bg-[#A6171E]">Get Quote</a>
        </nav>
      </div>
    </header>
  `;
}

// Generate shared footer with semantic <nav> blocks matching Google Sitelinks structure
function buildSeoFooter(): string {
  const topBlogs = B2B_BLOGS.slice(0, 6);
  const citySlugs = Object.keys(LOCAL_CITIES) as (keyof typeof LOCAL_CITIES)[];

  return `
    <footer class="border-t border-slate-800 bg-[#111827] text-slate-200 mt-20 pt-12 pb-16 px-4 sm:px-8">
      <div class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
        <div>
          <div class="inline-flex items-center bg-white rounded-xl px-3 py-2 mb-3 shadow-xs">
            <img src="/assets/aistudio/final_logo-01-01_8adf8484.png" alt="Evonix Technologies logo" class="h-9 w-auto object-contain" width="120" height="36" />
          </div>
          <h3 class="sr-only">Evonix Technologies</h3>
          <p class="text-xs text-slate-300 leading-relaxed mb-4">
            ${COMPANY_INFO.about.story}
          </p>
          <p class="text-xs text-[#F87171] font-bold">
            Got a question? Call or WhatsApp our desk during business hours.
          </p>
          <p class="text-xs text-slate-300 mt-1">
            Phone: ${COMPANY_INFO.contact.phoneDisplay}
          </p>
          <p class="text-xs text-slate-300 mt-1">
            <span class="font-semibold text-white">Sales/Info:</span>
            <a href="mailto:${COMPANY_INFO.contact.emails.info}" class="text-slate-200 hover:text-white underline underline-offset-2">${COMPANY_INFO.contact.emails.info}</a>
          </p>
          <p class="text-xs text-slate-300 mt-0.5">
            <span class="font-semibold text-white">Support:</span>
            <a href="mailto:${COMPANY_INFO.contact.emails.support}" class="text-slate-200 hover:text-white underline underline-offset-2">${COMPANY_INFO.contact.emails.support}</a>
          </p>
          <p class="text-xs text-slate-300 mt-1">
            Address: ${COMPANY_INFO.contact.address}
          </p>
        </div>

        <nav aria-label="Core Services Navigation">
          <h3 class="text-white font-bold text-base mb-3">Core Solutions</h3>
          <ul class="space-y-2 text-xs text-slate-200">
            <li><a href="/products" class="text-white font-semibold hover:text-red-300">Our Products (7 Editions / 45 Configs)</a></li>
            <li><a href="/services" class="text-slate-200 hover:text-white">Software Services</a></li>
            <li><a href="/services/custom-software-development" class="text-white font-medium hover:text-red-300">Custom Software Development</a></li>
            <li><a href="/services/erp-pos-software" class="text-white font-medium hover:text-red-300">ERP &amp; Offline POS Software</a></li>
            <li><a href="/services/web-ecommerce-development" class="text-white font-medium hover:text-red-300">Web &amp; E-Commerce Development</a></li>
            <li><a href="/software-development-company-uae" class="text-white font-medium hover:text-red-300">Software Development UAE</a></li>
            <li><a href="/sialkot-industrial-export-erp" class="text-slate-200 hover:text-white">Sialkot Industrial Export ERP</a></li>
            <li><a href="/evonix-hisaab-pro" class="text-slate-200 hover:text-white">Evonix Hisaab Pro POS</a></li>
            <li><a href="/accounting-software-pakistan" class="text-slate-200 hover:text-white">Accounting Software Pakistan</a></li>
            <li><a href="/uae-vat-pos-software" class="text-slate-200 hover:text-white">UAE VAT POS Software</a></li>
            <li><a href="/leather-erp-sialkot" class="text-slate-200 hover:text-white">Leather ERP Sialkot</a></li>
            <li><a href="/software-house-in-sialkot" class="text-slate-200 hover:text-white">Software House in Sialkot</a></li>
            <li><a href="/portfolio" class="text-slate-200 hover:text-white">Portfolio</a></li>
            <li><a href="https://store.evonixtec.com" class="text-slate-200 hover:text-white">Hardware Store</a></li>
          </ul>
        </nav>

        <nav aria-label="Regional Hubs and Tools Navigation">
          <h3 class="text-white font-bold text-base mb-3">Regional Hubs &amp; Tools</h3>
          <ul class="space-y-2 text-xs text-slate-200">
            ${citySlugs.map((city) => `
              <li><a href="/locations/${city}" class="text-slate-200 hover:text-white">${LOCAL_CITIES[city].name} IT Services</a></li>
            `).join('')}
            <li><a href="/locations" class="text-slate-200 hover:text-white">All Locations</a></li>
            <li><a href="/tools" class="text-slate-200 hover:text-white">Business Tools</a></li>
            <li><a href="/tools/shopify-fee-calculator" class="text-slate-200 hover:text-white">Shopify Fee &amp; Profit Calculator</a></li>
            <li><a href="/tools/temu-seller-calculator" class="text-slate-200 hover:text-white">Temu Seller Fee Calculator</a></li>
            <li><a href="/tools/ebay-fee-calculator" class="text-slate-200 hover:text-white">eBay Fee &amp; Profit Calculator</a></li>
            <li><a href="/tools/depop-fee-calculator" class="text-slate-200 hover:text-white">Depop Fee Calculator</a></li>
            <li><a href="/tools/poshmark-fee-calculator" class="text-slate-200 hover:text-white">Poshmark Fee Calculator</a></li>
            <li><a href="/tools/mercari-fee-calculator" class="text-slate-200 hover:text-white">Mercari Fee Calculator</a></li>
            <li><a href="/tools/uk-vat-calculator" class="text-slate-200 hover:text-white">UK VAT Calculator</a></li>
            <li><a href="/tools/ebay-uk-fee-calculator" class="text-slate-200 hover:text-white">eBay UK Fee Calculator</a></li>
            <li><a href="/tools/eu-ioss-vat-calculator" class="text-slate-200 hover:text-white">EU IOSS VAT Calculator</a></li>
            <li><a href="/installation-guide" class="text-slate-200 hover:text-white">Evonix Hisaab Pro Installation &amp; Setup Guide</a></li>
            <li><a href="/tools/invoice-generator" class="text-slate-200 hover:text-white">Free Online Invoice Generator</a></li>
            <li><a href="/tools/export-cbm-calculator" class="text-slate-200 hover:text-white">Export CBM Calculator</a></li>
          </ul>
        </nav>

        <nav aria-label="Technical Guides Navigation">
          <h3 class="text-white font-bold text-base mb-3">Retail &amp; Tech Guides</h3>
          <ul class="space-y-2 text-xs text-slate-200">
            <li><a href="/blog/high-performance-landing-pages-structure-speed-seo" class="text-slate-200 hover:text-white line-clamp-1">High-Performance Landing Pages: Speed &amp; SEO</a></li>
            <li><a href="/blog/essential-elements-high-converting-b2b-portfolio-website" class="text-slate-200 hover:text-white line-clamp-1">High-Converting B2B Portfolio Websites</a></li>
            <li><a href="/blog/export-seo-ranking-first-page-google-daska-road-sialkot" class="text-slate-200 hover:text-white line-clamp-1">Export SEO for Daska Road Sialkot Factories</a></li>
            <li><a href="https://store.evonixtec.com/blog/heavy-duty-laser-printer-repair-daska-road-sialkot-factories" class="text-slate-200 hover:text-white line-clamp-1">Laser Printer Fuser Repair in Sialkot Factories</a></li>
            <li><a href="https://store.evonixtec.com/blog/dell-latitude-hp-elitebook-type-c-charging-repair-sialkot" class="text-slate-200 hover:text-white line-clamp-1">Dell &amp; HP Type-C Charging IC Repair Sialkot</a></li>
            ${topBlogs.slice(0, 2).map((b) => `
              <li><a href="/blog/${b.slug}" class="text-slate-200 hover:text-white line-clamp-1">${escapeHtml(b.title)}</a></li>
            `).join('')}
            <li class="pt-2"><a href="/guides" class="text-white font-bold hover:underline">Retail Guides</a></li>
          </ul>
        </nav>
      </div>

      <div class="max-w-7xl mx-auto pt-8 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-300 gap-4">
        <div>
          &copy; ${BUILD_COPYRIGHT_YEAR} ${COMPANY_INFO.legalName} (${COMPANY_INFO.registration}). All rights reserved. <a href="${COMPANY_INFO.contact.googleMapsUrl}" target="_blank" rel="noopener noreferrer" class="hover:text-white underline">${COMPANY_INFO.contact.address}</a>
        </div>
        <nav aria-label="Policies Navigation" class="flex flex-wrap items-center gap-4">
          <a href="/privacy-policy" class="text-slate-300 hover:text-white">Privacy Policy</a>
          <a href="/terms-and-conditions" class="text-slate-300 hover:text-white">Terms of Service</a>
          <a href="/disclaimer" class="text-slate-300 hover:text-white">Disclaimer</a>
          <a href="/warranty-policy" class="text-slate-300 hover:text-white">Warranty Policy</a>
          <a href="/about" class="text-slate-300 hover:text-white">About Evonix Technologies</a>
          <a href="/contact" class="text-slate-300 hover:text-white">Contact Us</a>
        </nav>
      </div>
      <div class="max-w-7xl mx-auto mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>Verified Evonix Technologies build &middot; Sialkot, Pakistan</span>
        <span class="text-slate-300 tabular-nums">
          Last updated: <time datetime="${BUILD_TIMESTAMP_ISO}" class="font-medium text-white">${escapeHtml(BUILD_LAST_UPDATED_LABEL)}</time>
        </span>
      </div>
    </footer>
  `;
}

// Build standard clean breadcrumb HTML (JSON-LD BreadcrumbList lives strictly in <head>)
function buildBreadcrumbsHtml(crumbs: { name: string; url: string }[]): string {
  return `
    <nav aria-label="Breadcrumb" class="mb-6">
      <ol class="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        ${crumbs
          .filter((c) => c && c.name && c.name.trim().length > 0)
          .map((c, idx, arr) => {
            const isLast = idx === arr.length - 1;
            const rawUrl = (c.url || '/').trim() || '/';
            const fullUrl = rawUrl.startsWith('http')
              ? rawUrl
              : `${DOMAIN}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl === '/' ? '' : rawUrl}`;
            const cleanUrl = fullUrl.endsWith('/') && fullUrl !== `${DOMAIN}/` ? fullUrl.slice(0, -1) : fullUrl;
            if (isLast) {
              return `
                <li class="flex items-center">
                  <a href="${cleanUrl}" aria-current="page" class="text-[#C81E1E] font-semibold">
                    <span>${escapeHtml(c.name)}</span>
                  </a>
                </li>
              `;
            }
            return `
              <li class="flex items-center gap-2">
                <a href="${cleanUrl}" class="hover:text-slate-900 transition-colors">
                  <span>${escapeHtml(c.name)}</span>
                </a>
                <span class="mx-1 text-slate-400" aria-hidden="true">/</span>
              </li>
            `;
          })
          .join('')}
      </ol>
    </nav>
  `;
}

// Convert legacy dark static utility classes inside pre-rendered bodyHtml to Option A Clean Editorial Light
function normalizeOptionALightBody(html: string): string {
  return html.replace(/class="([^"]*)"/g, (_match, rawClasses: string) => {
    const isSolidDarkOrBrandBtn =
      rawClasses.includes('bg-[#C81E1E]') ||
      rawClasses.includes('bg-[#111827]') ||
      rawClasses.includes('bg-red-') ||
      rawClasses.includes('bg-emerald-') ||
      rawClasses.includes('bg-teal-600') ||
      rawClasses.includes('bg-teal-500');

    let updated = rawClasses
      .replace(/\bbg-slate-950(?:\/\d+)?\b/g, 'bg-white')
      .replace(/\bbg-slate-900(?:\/\d+)?\b/g, 'bg-[#FAFAF9]')
      .replace(/\bbg-slate-800(?:\/\d+)?\b/g, 'bg-white border border-[#E5E7EB]')
      .replace(/\bhover:bg-slate-700\b/g, 'hover:bg-slate-50')
      .replace(/\bhover:bg-slate-900(?:\/\d+)?\b/g, 'hover:bg-slate-50')
      .replace(/\bborder-slate-800(?:\/\d+)?\b/g, 'border-[#E5E7EB]')
      .replace(/\bborder-slate-700(?:\/\d+)?\b/g, 'border-[#E5E7EB]')
      .replace(/\bborder-teal-500(?:\/\d+)?\b/g, 'border-[#E5E7EB]')
      .replace(/\bhover:border-teal-500(?:\/\d+)?\b/g, 'hover:border-[#C81E1E]')
      .replace(/\bdivide-slate-800\b/g, 'divide-[#E5E7EB]')
      .replace(/\btext-teal-400\b/g, 'text-[#C81E1E]')
      .replace(/\btext-teal-300\b/g, 'text-[#C81E1E]')
      .replace(/\btext-slate-300\b/g, 'text-slate-700')
      .replace(/\btext-slate-400\b/g, 'text-slate-600')
      .replace(/\btext-slate-100\b/g, 'text-slate-900')
      .replace(/\btext-slate-200\b/g, 'text-slate-800');

    if (!isSolidDarkOrBrandBtn) {
      updated = updated.replace(/\btext-white\b/g, 'text-slate-900');
    }

    return `class="${updated}"`;
  });
}

// Collect pages to render
const pages: StaticPageDef[] = [];

// ==========================================
// 1. Core Primary Pages
// ==========================================
pages.push({
  route: 'about',
  title: 'About Evonix Technologies | Software House in Sialkot',
  description: 'Evonix Technologies delivers custom software, offline-first ERP/POS systems, and web development from Kotli Behram, Sialkot for Pakistan, UAE & UK businesses.',
  canonical: `${DOMAIN}/about`,
  heading: 'About Evonix Technologies',
  subheading: 'Software Engineering Hub in Sialkot Serving Pakistan, UAE, UK & USA',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'About Evonix Technologies', url: '/about' }],
  bodyHtml: `
    <div class="space-y-6 text-slate-300">
      <p class="text-base sm:text-lg leading-relaxed text-slate-200">
        ${COMPANY_INFO.about.story}
      </p>

      <h2 class="text-2xl font-bold text-white mt-8 mb-4">Our Heritage &amp; Technical Standards</h2>
      <p class="leading-relaxed">
        ${COMPANY_INFO.about.mission}
      </p>
      <p class="leading-relaxed">
        ${COMPANY_INFO.about.vision}
      </p>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
        <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800">
          <h3 class="text-lg font-bold text-teal-400 mb-2">20+ Years Enterprise Systems Experience</h3>
          <p class="text-sm text-slate-400">
            Two decades architecting enterprise business software, corporate point of sale deployments, and industrial ERP systems across Pakistan and the GCC.
          </p>
        </div>
        <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800">
          <h3 class="text-lg font-bold text-teal-400 mb-2">Sialkot Physical Lab</h3>
          <p class="text-sm text-slate-400">
            Dedicated engineering office, hardware testing bench, and quick on-site field dispatch from Kotli Behram, Sialkot.
          </p>
        </div>
      </div>

      <div class="p-6 rounded-2xl bg-slate-900/80 border border-teal-500/30">
        <h3 class="text-xl font-bold text-white mb-2">Got a question? Call us.</h3>
        <p class="text-sm text-slate-300 mb-4">Direct support from our Kotli Behram, Sialkot desk during business hours.</p>
        <a href="tel:${COMPANY_INFO.contact.phoneRaw}" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm">
          Call ${COMPANY_INFO.contact.phoneDisplay}
        </a>
      </div>
    </div>
  `
});

pages.push({
  route: 'contact',
  title: 'Contact Evonix Technologies | Sialkot IT Consultants',
  description: 'Got a question? Call us at +92 326 324 0002 for software demos and local IT support across Kotli Behram, Paris Road, and Sialkot.',
  canonical: `${DOMAIN}/contact`,
  heading: 'Contact Evonix Technologies',
  subheading: 'Got a question? Call or WhatsApp our desk during business hours.',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Contact', url: '/contact' }],
  bodyHtml: `
    <div class="space-y-6 text-slate-300">
      <div class="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-teal-500/40 text-center max-w-xl mx-auto my-6">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-2">Got a question? Call us.</h2>
        <p class="text-teal-400 font-bold text-lg mb-6">Replies during business hours.</p>
        <div class="space-y-3 text-left">
          <div class="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <span class="text-xs text-slate-400 block font-semibold uppercase">Direct Phone</span>
            <a href="tel:${COMPANY_INFO.contact.phoneRaw}" class="text-lg font-bold text-white hover:text-teal-400">${COMPANY_INFO.contact.phoneDisplay}</a>
          </div>
          <div class="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <span class="text-xs text-slate-400 block font-semibold uppercase">Sales/Info Email (New Inquiries &amp; Pricing)</span>
            <a href="mailto:${COMPANY_INFO.contact.emails.info}" class="text-lg font-bold text-white hover:text-teal-400 block">${COMPANY_INFO.contact.emails.info}</a>
            <div class="text-xs text-slate-400 pt-2 border-t border-slate-800 flex flex-wrap gap-x-4 gap-y-1">
              <span>Support: <a href="mailto:support@evonixtec.com" class="text-teal-400 hover:underline">support@evonixtec.com</a></span>
              <span>Privacy: <a href="mailto:privacy@evonixtec.com" class="text-teal-400 hover:underline">privacy@evonixtec.com</a></span>
              <span>Security: <a href="mailto:security@evonixtec.com" class="text-teal-400 hover:underline">security@evonixtec.com</a></span>
            </div>
          </div>
          <div class="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
            <span class="text-xs text-slate-400 block font-semibold uppercase">Official Office Address</span>
            <span class="text-sm font-medium text-slate-200 block">${COMPANY_INFO.contact.address}</span>
            <span class="text-xs text-slate-400 block">${COMPANY_INFO.legalName} &middot; ${COMPANY_INFO.registration}</span>
            <a href="${COMPANY_INFO.contact.googleMapsUrl}" target="_blank" rel="noopener noreferrer" class="inline-block text-xs font-semibold text-teal-400 hover:underline pt-1">Open on Google Maps &rarr;</a>
          </div>
        </div>
      </div>
    </div>
  `
});

pages.push({
  route: 'products',
  title: 'Our Products — 45 Offline ERP, POS & Business Systems | Evonix',
  description:
    'Browse 45 ready-to-deploy offline-first ERP, POS, healthcare, e-commerce, education, and business software systems by Evonix Technologies. Start a 15-day free trial.',
  canonical: `${DOMAIN}/products`,
  heading: 'Every Business, One Software Partner',
  subheading: '7 Dedicated Industry Editions — Available in 45 Ready-to-Deploy Configurations',
  breadcrumb: [
    { name: 'Home', url: '/' },
    { name: 'Our Products', url: '/products' },
  ],
  schemaType: 'ItemList',
  schemaJson: {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Evonix Technologies 45 Business Software, ERP & POS Systems',
    url: `${DOMAIN}/products`,
    numberOfItems: SOFTWARE_PRODUCTS.length,
    itemListElement: SOFTWARE_PRODUCTS.map((product, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'SoftwareApplication',
        name: product.name,
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: product.categoryLabel,
        operatingSystem: 'Windows 10, Windows 11, Web',
        description: product.description,
        url: `${DOMAIN}/products#${product.slug}`,
        publisher: {
          '@type': 'Organization',
          name: 'Evonix Technologies',
          url: `${DOMAIN}/`,
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          description: '100% Free 15-Day Evaluation Trial on Windows PC',
        },
      },
    })),
  },
  bodyHtml: `
    <div class="space-y-8 text-slate-700">
      <p class="text-base sm:text-lg leading-relaxed">
        From retail shops and pharmacies to export factories and e-commerce stores &mdash; explore 7 industry editions available in 45 configurations of ready-to-deploy offline-first ERP, POS, and management systems. Need factory-floor manufacturing and WeBOC workflows? Explore <a href="/sialkot-industrial-export-erp" class="text-[#C81E1E] font-semibold hover:underline">Sialkot Industrial Export ERP</a> or return to <a href="/" class="text-[#C81E1E] font-semibold hover:underline">Evonix Technologies</a>.
      </p>

      <div class="flex flex-wrap gap-2 text-xs font-semibold">
        ${PRODUCT_CATEGORIES.map((cat) => {
            const count = SOFTWARE_PRODUCTS.filter((p) => p.categoryId === cat.id).length;
            return `<span class="px-3 py-1.5 rounded-lg bg-[#FAFAF9] border border-[#E5E7EB] text-slate-800">${escapeHtml(cat.label)} (${count})</span>`;
          })
          .join('')}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        ${SOFTWARE_PRODUCTS.map(
          (prod) => `
          <article id="${escapeHtml(prod.slug)}" class="p-5 rounded-xl bg-white border border-[#E5E7EB] space-y-2.5">
            <div class="flex items-center justify-between text-xs text-slate-500">
              <span>${escapeHtml(prod.categoryLabel)}</span>
              <span>#${prod.id}</span>
            </div>
            <h2 class="text-base font-semibold text-slate-900">${escapeHtml(prod.name)}</h2>
            <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(prod.description)}</p>
            <div class="pt-2 border-t border-[#E5E7EB] flex items-center justify-between text-xs font-semibold">
              <span class="text-[#C81E1E]">Start 15-Day Free Trial</span>
              <a href="/contact" class="text-slate-700 hover:text-[#C81E1E]">Details &rarr;</a>
            </div>
          </article>
        `
        ).join('')}
      </div>
    </div>
  `,
});

pages.push({
  route: 'services',
  title: 'Software Development Services | Evonix',
  description: 'Full-service software & digital agency covering 7 core pillars: Software & ERP, Web & App Development, E-Commerce, AI Automation, Design & Branding, Technical SEO, and Cloud & POS Hardware.',
  canonical: `${DOMAIN}/services`,
  heading: 'Full-Spectrum Software & Digital Agency Services',
  subheading: '7 Core Pillars: Offline ERP/POS, Web & Apps, E-Commerce, AI Automation & Cloud',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Services', url: '/services' }],
  schemaType: 'WebPage',
  schemaJson: {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${DOMAIN}/services#webpage`,
        url: `${DOMAIN}/services`,
        name: 'Software Development Services | Evonix',
        description:
          'Full-service software & digital agency covering offline ERP/POS, custom software, e-commerce, AI WhatsApp automation, technical SEO, and POS hardware.',
        mainEntity: { '@id': `${DOMAIN}/services#catalog` },
      },
      {
        '@type': 'OfferCatalog',
        '@id': `${DOMAIN}/services#catalog`,
        name: 'Evonix Technologies Software, ERP, POS & Automation Services Catalog',
        itemListElement: SERVICE_SHOWCASE_ITEMS.map((item) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: item.title,
            serviceType: item.categoryLabel,
            url: `${DOMAIN}${item.targetHref}`,
            image: `${DOMAIN}${item.imageUrl}`,
            description: item.summary,
            provider: {
              '@type': 'Organization',
              name: 'Evonix Technologies',
              url: `${DOMAIN}/`,
            },
          },
        })),
      },
      ...EXPANDED_SERVICE_PILLARS.map((pillar) => ({
        '@type': 'Service',
        name: pillar.title,
        description: pillar.summary,
        url: `${DOMAIN}/services`,
        provider: {
          '@type': 'Organization',
          name: 'Evonix Technologies',
          url: `${DOMAIN}/`,
        },
      })),
    ],
  },
  bodyHtml: `
    <div class="space-y-8 text-slate-300">
      <p class="text-base sm:text-lg leading-relaxed">
        Evonix Technologies builds custom software, 45 ready-to-deploy ERP &amp; POS systems, e-commerce storefronts, WhatsApp AI chatbots, technical SEO funnels, and POS hardware infrastructure across the UAE, UK, USA, Saudi Arabia, and Pakistan.
      </p>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${SERVICE_SHOWCASE_ITEMS.map((item) => `
          <article class="rounded-xl bg-white border border-[#E5E7EB] overflow-hidden flex flex-col justify-between">
            <div>
              <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.imageAlt)}" class="w-full aspect-[16/10] object-contain bg-white border-b border-[#E5E7EB]" loading="lazy" />
              <div class="p-5 space-y-2.5">
                <p class="text-xs font-mono font-semibold text-[#C81E1E]">${escapeHtml(item.num)} &middot; ${escapeHtml(item.categoryLabel)}</p>
                <h2 class="text-lg font-semibold text-slate-900">${escapeHtml(item.title)}</h2>
                <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(item.summary)}</p>
                <ul class="space-y-1 text-xs text-slate-800 pt-2">
                  ${item.highlights.map((h) => `<li>&check; ${escapeHtml(h)}</li>`).join('')}
                </ul>
              </div>
            </div>
            <div class="px-5 py-3 bg-[#FAFAF9] border-t border-[#E5E7EB]">
              <a href="${escapeHtml(item.targetHref)}" class="text-xs font-semibold text-[#C81E1E] hover:underline">${escapeHtml(item.ctaLabel)} &rarr;</a>
            </div>
          </article>
        `).join('')}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${EXPANDED_SERVICE_PILLARS.map((pillar) => `
          <div class="p-6 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] space-y-3">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-bold text-slate-900">${escapeHtml(pillar.title)}</h2>
              <span class="text-xs font-mono font-bold text-[#C81E1E]">${escapeHtml(pillar.num)}</span>
            </div>
            <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(pillar.summary)}</p>
            <ul class="space-y-1 text-xs text-slate-800 pt-2">
              ${pillar.items.map((item) => `<li>&check; ${escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${SERVICES.map((s) => `
          <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 class="text-xl font-bold text-white">${escapeHtml(s.title)}</h2>
            <p class="text-sm text-slate-400 leading-relaxed">${escapeHtml(s.description)}</p>
            <ul class="space-y-1 text-xs text-teal-300 pt-2">
              ${(s.features || []).map((f: string) => `<li>&bull; ${escapeHtml(f)}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>

      <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 my-8">
        <h2 class="text-xl font-bold text-white mb-4">Direct Sub-Service Landings</h2>
        <div class="flex flex-wrap gap-3">
          <a href="/services/web-ecommerce-development" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-400 text-sm font-semibold">Web &amp; E-Commerce Development</a>
          <a href="/services/erp-pos-software" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-400 text-sm font-semibold">ERP &amp; Offline POS Software</a>
          <a href="/accounting-software-pakistan" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-400 text-sm font-semibold">Accounting Software in Pakistan</a>
          <a href="/uae-vat-pos-software" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-400 text-sm font-semibold">UAE VAT POS Software</a>
          <a href="/sialkot-industrial-export-erp" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-400 text-sm font-semibold">Sialkot Industrial Export ERP</a>
          <a href="/leather-erp-sialkot" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-400 text-sm font-semibold">Leather ERP Sialkot</a>
        </div>
      </div>

      <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 my-8 space-y-4">
        <h2 class="text-xl font-bold text-white">Engineering, Export SEO &amp; Hardware Repair Guides</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <a href="/blog/high-performance-landing-pages-structure-speed-seo" class="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-teal-500 text-teal-400 font-semibold block">
            High-Performance Landing Pages: Structure, Speed &amp; SEO &rarr;
          </a>
          <a href="/blog/essential-elements-high-converting-b2b-portfolio-website" class="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-teal-500 text-teal-400 font-semibold block">
            Essential Elements of a High-Converting B2B Portfolio Website &rarr;
          </a>
          <a href="/blog/export-seo-ranking-first-page-google-daska-road-sialkot" class="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-teal-500 text-teal-400 font-semibold block">
            Export SEO: Ranking #1 on Google for Daska Road Exporters &rarr;
          </a>
          <a href="https://store.evonixtec.com/blog/heavy-duty-laser-printer-repair-daska-road-sialkot-factories" class="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-teal-500 text-teal-400 font-semibold block">
            Heavy-Duty Laser Printer Fuser Repair on Daska Road, Sialkot &rarr;
          </a>
          <a href="https://store.evonixtec.com/blog/dell-latitude-hp-elitebook-type-c-charging-repair-sialkot" class="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-teal-500 text-teal-400 font-semibold block">
            Dell Latitude &amp; HP EliteBook Type-C Charging IC Repair &rarr;
          </a>
        </div>
      </div>
      <div class="p-6 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] my-8 space-y-3">
        <p class="text-xs font-semibold text-[#C81E1E]">UAE Ministry of Finance &amp; FTA E-Invoicing 2027 Readiness</p>
        <h2 class="text-xl font-bold text-slate-900">UAE E-Invoicing 2027 ERP &amp; PINT-AE XML Integration</h2>
        <p class="text-sm text-slate-600 leading-relaxed">
          Evonix Technologies engineers upgrade Dubai, Sharjah, and cross-border B2B ERPs for mandatory Peppol 5-corner PINT-AE structured XML e-invoicing: Phase 1 (AED 50M+, go-live Jan 1, 2027), Phase 2 SMEs (&lt;AED 50M, ASP by Mar 31, 2027, go-live Jul 1, 2027), and Government entities (Oct 1, 2027).
        </p>
      </div>
    </div>
  `
});

// Consolidated duplicate routes (/services/web-development -> /services/web-ecommerce-development and /services/software-pos -> /services/erp-pos-software) are handled via 301 redirects in vercel.json.

// ==========================================
// 1B. International & Enterprise Commercial Landing Pages (4 New High-Intent Routes)
// ==========================================
const internationalLandingPages = [
  {
    route: 'services/custom-software-development',
    title: 'Custom Software Development Company | UAE, UK, USA & Pakistan — Evonix Technologies',
    description:
      'Bespoke desktop, cloud, and AI-powered business software engineered by Evonix Technologies. Serving enterprises across Dubai, Sharjah, Saudi Arabia, UK, USA & Sialkot.',
    heading: 'Custom Software Development for Growing Businesses Worldwide',
    subheading: 'Bespoke Windows Desktop Apps, Cloud SaaS Platforms & AI Business Automation',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Services', url: '/services' },
      { name: 'Custom Software Development', url: '/services/custom-software-development' },
    ],
    serviceName: 'Custom Software Development',
    serviceType: 'Custom Software Engineering, Windows Desktop Apps & Cloud SaaS',
    areaServed: ['United Arab Emirates', 'Saudi Arabia', 'United Kingdom', 'United States', 'Pakistan'],
    highlights: [
      'Tailored business process automation replacing manual spreadsheets',
      'Offline-first Windows desktop applications with LAN multi-user sync',
      'Cloud SaaS platforms and B2B portals with clean REST APIs',
      'Timezone-aligned collaboration for UAE, Saudi Arabia, UK & USA teams',
    ],
    industries: ['Retail & Multi-Branch Stores', 'Healthcare & Clinics', 'Wholesale & Distribution', 'Surgical & Manufacturing', 'Logistics & Supply Chain'],
    faqs: [
      {
        q: 'Do we get full ownership of the custom software source code?',
        a: 'Yes. Once your project milestones are completed, you receive full intellectual property and source code ownership with zero ongoing license lock-in.',
      },
      {
        q: 'How do you handle timezone collaboration for UAE, Saudi Arabia, UK, and USA clients?',
        a: 'Our engineering team overlaps full UAE and Saudi business hours (UTC+4 / UTC+3), UK morning-to-afternoon hours, and US East Coast mornings for live sprint reviews.',
      },
      {
        q: 'Can you build software that works offline and syncs later?',
        a: 'Yes. Offline-first architecture is our specialty so your counters, clinics, or factory terminals keep running at full speed during internet drops.',
      },
    ],
  },
  {
    route: 'services/erp-pos-software',
    title: 'ERP & Offline POS Software | Evonix Hisaab Pro by Evonix Technologies',
    description:
      'Fast, offline-first ERP and POS software for pharmacies, mobile shops, garments, auto spare parts, and retail chains. Barcode billing, batch/expiry, and multi-ledger accounting.',
    heading: 'Evonix Hisaab Pro — Offline-First ERP & Point of Sale (POS) Software',
    subheading: '100% Offline Windows POS · 7 Dedicated Industry Editions · Instant Thermal Printing',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Services', url: '/services' },
      { name: 'ERP & Offline POS Software', url: '/services/erp-pos-software' },
    ],
    serviceName: 'Evonix Hisaab Pro — Offline-First ERP & POS Software',
    serviceType: 'Offline ERP & Point of Sale Software',
    areaServed: ['Pakistan', 'United Arab Emirates', 'Saudi Arabia', 'United Kingdom', 'United States'],
    highlights: [
      '100% offline Windows & local LAN operation with zero internet freeze',
      'Instant 80mm thermal receipt and 4x6 barcode sticker printing',
      'FEFO batch/expiry alerts for pharmacies & IMEI tracking for mobile shops',
      'Automated daily backups and multi-ledger customer/supplier accounting',
    ],
    industries: ['Pharmacy & Medical Stores', 'Mobile & Electronics', 'Garments & Footwear', 'Auto Spare Parts', 'Computer & IT', 'Crockery', 'Surgical & Trade Link'],
    faqs: [
      {
        q: 'Does Evonix Hisaab Pro require internet to bill customers?',
        a: 'No. Evonix Hisaab Pro is 100% offline-first. Barcode scanning, thermal receipt printing, inventory updates, and customer khata run locally without internet.',
      },
      {
        q: 'Can you import our existing product list from Excel or another POS?',
        a: 'Yes. Our onboarding team imports your existing Excel sheets, barcodes, stock quantities, and opening customer/supplier balances before go-live.',
      },
      {
        q: 'Can I use it as Kiryana store ka software with loose weights, dozens, and cartons?',
        a: 'Yes. You can purchase stock in cartons or sacks and sell in loose weight, pieces, or dozens with automatic unit conversion, customer udhaar limits, and bulk Excel product import.',
      },
      {
        q: 'How do Digital khata WhatsApp reminders work from a Windows PC?',
        a: 'Every udhaar invoice updates the customer account automatically and lets you send itemized balance reminders via WhatsApp Desktop or Web in one click.',
      },
      {
        q: 'What happens to my data if my Windows PC has an issue or power outage?',
        a: 'Your sales, inventory, and Khata database stay saved safely on your machine with silent automated daily backups to a secondary local drive or USB flash drive.',
      },
      {
        q: 'Is Evonix Hisaab Pro ready for FBR 2026 Digital Invoicing QR codes and POS integration?',
        a: 'Yes. Evonix Hisaab Pro supports NTN/STRN tax rules, itemized GST summaries, and FBR Tier-1 POS fiscalization QR codes when connected. Your billing stays 100% offline during internet drops and queues fiscal receipts cleanly once online.',
      },
      {
        q: 'Kya yeh dukaan ka hisaab software aur udhaar khata PC par bina internet chalta hai?',
        a: 'Ji haan. Evonix Hisaab Pro 100% offline Windows desktop software hai jo bina internet ke aap ke computer ya shop LAN par tez chalta hai. Aap barcode billing, loose/carton stock, galla hisaab aur customer udhaar khata baghair monthly cloud fees ke chala sakte hain.',
      },
      {
        q: 'Is there a free trial before purchasing a license?',
        a: 'Yes. We provide a live guided demo and a 15-day full evaluation trial on your shop computer before you commit to a yearly or lifetime license.',
      },
    ],
    extraHtml: `
      <section class="bg-white text-slate-900 rounded-xl border border-[#E5E7EB] p-6 sm:p-8 space-y-6">
        <div class="space-y-2">
          <p class="text-xs font-semibold text-[#C81E1E]">Transparent Offline Licensing Plans</p>
          <h2 class="text-2xl font-semibold text-slate-900">Evonix Hisaab Pro Pricing in Pakistan</h2>
          <p class="text-sm text-slate-600">Evaluate Evonix Hisaab Pro free for 15 days on your shop PC, or pick an annual or lifetime Windows license.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div class="space-y-2">
              <div class="font-mono text-xs text-slate-500">15-Day Full Evaluation</div>
              <h3 class="text-lg font-semibold text-slate-900">Free Trial</h3>
              <div class="py-2 border-y border-[#E5E7EB] font-mono">
                <span class="text-xl font-semibold text-slate-900">Rs 0</span>
                <span class="text-xs text-slate-500"> / For 15 Days</span>
              </div>
              <ul class="space-y-1.5 text-xs text-slate-700">
                <li>&check; 100% Offline Windows POS</li>
                <li>&check; Up to 500 Products</li>
                <li>&check; 1 PC / 1 User</li>
                <li>&check; Digital Khata &amp; Billing</li>
                <li>&check; Local Backup</li>
              </ul>
            </div>
            <a href="/contact" class="block text-center py-2 px-3 rounded-lg bg-white border border-[#E5E7EB] text-slate-900 font-semibold text-xs">Download Free Trial</a>
          </div>
          <div class="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div class="space-y-2">
              <div class="font-mono text-xs text-slate-500">For Small Retail Shops</div>
              <h3 class="text-lg font-semibold text-slate-900">Starter Yearly</h3>
              <div class="py-2 border-y border-[#E5E7EB] font-mono">
                <span class="text-xl font-semibold text-slate-900">Rs 15,000</span>
                <span class="text-xs text-slate-500"> / year</span>
              </div>
              <ul class="space-y-1.5 text-xs text-slate-700">
                <li>&check; 100% Offline Windows POS</li>
                <li>&check; Unlimited Products &amp; Bills</li>
                <li>&check; 1 PC / 2 Users</li>
                <li>&check; Digital Khata + WhatsApp</li>
                <li>&check; 1 Year Updates &amp; Support</li>
              </ul>
            </div>
            <a href="/contact" class="block text-center py-2 px-3 rounded-lg bg-white border border-[#E5E7EB] text-slate-900 font-semibold text-xs">Start Yearly Plan</a>
          </div>
          <div class="bg-white border-2 border-[#C81E1E] rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-xs text-slate-500">One-Time Payment, Forever Yours</span>
                <span class="px-2 py-0.5 bg-[#C81E1E] text-white font-mono text-[10px] font-semibold uppercase rounded">MOST POPULAR</span>
              </div>
              <h3 class="text-lg font-semibold text-slate-900">Business Lifetime</h3>
              <div class="py-2 border-y border-[#E5E7EB] font-mono">
                <span class="text-xl font-semibold text-slate-900">Rs 38,000</span>
                <span class="text-xs text-slate-500"> / One-Time Key</span>
              </div>
              <ul class="space-y-1.5 text-xs text-slate-700">
                <li>&check; 100% Offline Lifetime License</li>
                <li>&check; Unlimited Products &amp; Sales</li>
                <li>&check; 2 PCs (LAN) / 3 Users</li>
                <li>&check; Pharmacy, Garments &amp; Footwear</li>
                <li>&check; Free Excel Import + Auto Backup</li>
              </ul>
            </div>
            <a href="/contact" class="block text-center py-2 px-3 rounded-lg bg-[#C81E1E] text-white font-semibold text-xs">Get Lifetime Key</a>
          </div>
          <div class="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div class="space-y-2">
              <div class="font-mono text-xs text-slate-500">Wholesale, Chains &amp; Factories</div>
              <h3 class="text-lg font-semibold text-slate-900">Multi-Branch &amp; ERP</h3>
              <div class="py-2 border-y border-[#E5E7EB] font-mono">
                <span class="text-xl font-semibold text-slate-900">Custom</span>
                <span class="text-xs text-slate-500"> / Tailored Quote</span>
              </div>
              <ul class="space-y-1.5 text-xs text-slate-700">
                <li>&check; Offline + Local Branch Sync</li>
                <li>&check; Unlimited Counters &amp; Branches</li>
                <li>&check; Manufacturing BOM &amp; Export</li>
                <li>&check; FBR Tier-1 POS Integration</li>
                <li>&check; Dedicated On-Site Onboarding</li>
              </ul>
            </div>
            <a href="/contact" class="block text-center py-2 px-3 rounded-lg bg-white border border-[#E5E7EB] text-slate-900 font-semibold text-xs">Book Free Demo</a>
          </div>
        </div>
      </section>

      <div class="p-6 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] space-y-3">
        <h2 class="text-lg font-semibold text-slate-900">POS Hardware &amp; Printer Maintenance Guides</h2>
        <ul class="space-y-2 text-sm text-[#C81E1E]">
          <li>&bull; <a href="https://store.evonixtec.com/blog/heavy-duty-laser-printer-repair-daska-road-sialkot-factories" class="hover:underline">HP &amp; Canon Laser Printer Fuser Repair on Daska Road, Sialkot</a></li>
          <li>&bull; <a href="https://store.evonixtec.com/blog/dell-latitude-hp-elitebook-type-c-charging-repair-sialkot" class="hover:underline">Dell Latitude &amp; HP EliteBook Type-C Charging IC Repair in Sialkot</a></li>
        </ul>
      </div>
    `,
  },
  {
    route: 'services/erp-pos-software/computer-it-printers',
    title: 'Evonix Hisaab Pro — Computer & IT POS | Evonix',
    description:
      'Offline Windows POS & ERP for computer shops, laptop importers & printer repair centers. Serial/warranty tracking, container lot splitting, 80mm thermal billing & unified Khata.',
    heading: 'Evonix Hisaab Pro — Computer, IT & Printer Services',
    subheading: '100% Offline-First Windows Desktop POS & ERP · 15-Day Free Trial Available',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'ERP & Offline POS', url: '/services/erp-pos-software' },
      { name: 'Computer, IT & Printer Services', url: '/services/erp-pos-software/computer-it-printers' },
    ],
    serviceName: 'Evonix Hisaab Pro — Computer, IT & Printer Services',
    serviceType: 'Offline Windows Desktop POS & ERP Software',
    areaServed: ['Pakistan', 'United Arab Emirates', 'Saudi Arabia', 'United Kingdom', 'United States'],
    highlights: [
      '100% Offline-First Desktop Speed with zero internet dependency and automated daily local backups',
      'Serial Number & Warranty Lifecycle tracking across supplier purchases, customer sales, and repair jobs',
      'Bulk Container & Lot Disaggregation splitting imported laptop/printer lots with auto freight & unit-cost allocation',
      'Instant 80mm / 58mm Thermal POS receipts & 1-click WhatsApp PDF sharing with Unified Customer & Supplier Khata',
    ],
    industries: ['Computer & Laptop Retail Shops', 'Printer Sales & Repair Workshops', 'IT Hardware Importers & Container Wholesalers', 'Toner & Spare Parts Dealers'],
    faqs: [
      {
        q: 'Does Evonix Hisaab Pro Computer & IT edition work 100% offline?',
        a: 'Yes. It runs natively on Windows 10 and 11 desktops with zero internet dependency at the counter and automated daily local backups.',
      },
      {
        q: 'Can it track laptop and printer serial numbers with warranty status?',
        a: 'Yes. You can instantly look up supplier purchase history, customer sale invoice, repair job cards, and warranty expiry by serial number.',
      },
      {
        q: 'How do I get the 15-day free trial?',
        a: 'Submit the mandatory trial request form on this page via Email or WhatsApp. Our team verifies your shop details and sends the trial setup link with installation support.',
      },
    ],
  },
  {
    route: 'services/web-ecommerce-development',
    title: 'Custom Web & E-Commerce Development Agency | Evonix Technologies',
    description:
      'High-converting, SEO-optimized business websites and e-commerce stores built for speed and Google Search visibility across the UAE, UK, USA, and Pakistan.',
    heading: 'High-Converting Web & E-Commerce Development',
    subheading: 'Core Web Vitals Speed · Technical SEO Architecture · B2B & B2C Online Stores',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Services', url: '/services' },
      { name: 'Web & E-Commerce Development', url: '/services/web-ecommerce-development' },
    ],
    serviceName: 'Custom Web & E-Commerce Development',
    serviceType: 'Web Development, E-Commerce & Technical SEO',
    areaServed: ['United Arab Emirates', 'United Kingdom', 'United States', 'Saudi Arabia', 'Pakistan'],
    highlights: [
      'Custom corporate websites and B2B/B2C e-commerce platforms',
      'Technical SEO architecture with pre-rendered HTML and head-only Schema.org JSON-LD',
      'Core Web Vitals speed optimization (95+ performance target)',
      'Conversion-focused UI/UX with direct WhatsApp and ERP/POS inventory sync',
    ],
    industries: ['Export & Manufacturing Catalogs', 'D2C Online Stores', 'UAE & GCC Corporate Portals', 'Service Agencies & Clinics'],
    faqs: [
      {
        q: 'Will my website be ready for Google Search indexing on day one?',
        a: 'Yes. Every page ships with clean URLs, unique meta titles and descriptions, semantic headings, compressed images, XML sitemap support, and valid Schema.org JSON-LD.',
      },
      {
        q: 'Can you connect my online store with offline POS inventory?',
        a: 'Yes. We integrate your e-commerce store with Evonix Hisaab Pro or your existing ERP so stock levels and orders stay synced.',
      },
      {
        q: 'What is the turnaround time for a business website or e-commerce store?',
        a: 'Corporate websites typically launch in 2 to 3 weeks. Full custom e-commerce stores with payment gateways launch in 4 to 6 weeks.',
      },
    ],
  },
  {
    route: 'software-development-company-uae',
    title: 'Software & Web Development Company in Dubai & Sharjah, UAE | Evonix Technologies',
    description:
      'Looking for a reliable software, POS, or web development partner in Dubai, Sharjah, or Abu Dhabi? Evonix Technologies delivers custom ERP, e-commerce, and AI solutions.',
    heading: 'Custom Software, ERP & Web Development Solutions for UAE Businesses',
    subheading: 'Dedicated Support for Dubai, Sharjah, Ajman & Abu Dhabi · Full UTC+4 Business Hours',
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'UAE Software Development', url: '/software-development-company-uae' },
    ],
    serviceName: 'Software, ERP & Web Development in Dubai & Sharjah, UAE',
    serviceType: 'Custom Software, ERP, Offline POS & Web Development in UAE',
    areaServed: ['Dubai', 'Sharjah', 'Ajman', 'Abu Dhabi', 'United Arab Emirates'],
    highlights: [
      'Dedicated GST (UTC+4) timezone overlap for Dubai, Sharjah, Ajman & Abu Dhabi',
      'UAE VAT 5% bilingual invoicing and 2027 PINT-AE E-Invoicing readiness',
      'Industry software for UAE retail trading, auto spare parts, clinics & e-commerce',
      'Direct WhatsApp & consultation call booking with senior engineers',
    ],
    industries: ['UAE Retail & General Trading', 'Auto Maintenance & Spare Parts', 'Clinics & Healthcare', 'UAE E-Commerce Brands'],
    faqs: [
      {
        q: 'Do you support businesses in Dubai, Sharjah, Ajman, and Abu Dhabi directly?',
        a: 'Yes. Our engineering desk operates across full GCC (UTC+4) business hours with direct WhatsApp, phone, and Zoom consultations.',
      },
      {
        q: 'Are your ERP and POS systems ready for UAE VAT 5% and 2027 E-Invoicing?',
        a: 'Yes. Our billing engines generate UAE VAT 5% tax invoices with TRN fields and structured data exports engineered for the UAE Ministry of Finance 2027 PINT-AE rollout.',
      },
      {
        q: 'Can you migrate our existing data from Tally, QuickBooks, or Excel?',
        a: 'Yes. We handle structured data cleanup and migration for product catalogs, OEM part numbers, and opening balances before go-live.',
      },
    ],
  },
];

internationalLandingPages.forEach((lp: any) => {
  const canonicalUrl = `${DOMAIN}/${lp.route}`;
  pages.push({
    route: lp.route,
    title: lp.title,
    description: lp.description,
    canonical: canonicalUrl,
    heading: lp.heading,
    subheading: lp.subheading,
    breadcrumb: lp.breadcrumb,
    schemaType: 'Service',
    schemaJson: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${DOMAIN}/#organization`,
          name: 'Evonix Technologies',
          url: DOMAIN,
          logo: {
            '@type': 'ImageObject',
            url: `${DOMAIN}/icon-512.png`,
            width: 512,
            height: 512,
          },
          telephone: COMPANY_INFO.contact.phoneRaw,
          email: COMPANY_INFO.contact.email,
        },
        {
          '@type': 'Service',
          '@id': `${canonicalUrl}#service`,
          name: lp.serviceName,
          serviceType: lp.serviceType,
          provider: { '@id': `${DOMAIN}/#organization` },
          url: canonicalUrl,
          areaServed: lp.areaServed,
          description: lp.description,
        },
        {
          '@type': 'FAQPage',
          '@id': `${canonicalUrl}#faq`,
          mainEntity: lp.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.a,
            },
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: lp.breadcrumb.map((b, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: b.name,
            item: b.url === '/' ? `${DOMAIN}/` : `${DOMAIN}${b.url}`,
          })),
        },
      ],
    },
    bodyHtml: `
      <div class="space-y-8 text-slate-700">
        <p class="text-base sm:text-lg leading-relaxed text-slate-700">
          ${escapeHtml(lp.description)}
        </p>

        <section class="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-6 space-y-4">
          <h2 class="text-xl font-semibold text-slate-900">Core Deliverables &amp; Advantages</h2>
          <ul class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700">
            ${lp.highlights
              .map(
                (h) => `
              <li class="p-3.5 rounded-lg bg-white border border-[#E5E7EB] flex items-start gap-2.5">
                <span class="text-[#C81E1E] font-bold">&check;</span>
                <span>${escapeHtml(h)}</span>
              </li>
            `
              )
              .join('')}
          </ul>
        </section>

        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-slate-900">Industries &amp; Dedicated Tracks</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            ${lp.industries
              .map(
                (ind) => `
              <div class="p-4 rounded-xl bg-white border border-[#E5E7EB] text-sm font-semibold text-slate-900">
                ${escapeHtml(ind)}
              </div>
            `
              )
              .join('')}
          </div>
        </section>

        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-slate-900">4-Step Engineering Process</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]"><strong class="text-[#C81E1E] block">01. Scope &amp; Planning</strong><span class="text-xs text-slate-600">Clear specs, fixed milestones, and timeline.</span></div>
            <div class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]"><strong class="text-[#C81E1E] block">02. UI/UX Design</strong><span class="text-xs text-slate-600">Clean, mobile-ready screens built for daily speed.</span></div>
            <div class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]"><strong class="text-[#C81E1E] block">03. Agile Development</strong><span class="text-xs text-slate-600">Weekly working builds and QA in your timezone.</span></div>
            <div class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]"><strong class="text-[#C81E1E] block">04. Deployment &amp; Support</strong><span class="text-xs text-slate-600">Onboarding, data migration &amp; direct support desk.</span></div>
          </div>
        </section>

        ${lp.extraHtml || ''}

        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-slate-900">Frequently Asked Questions</h2>
          <div class="space-y-3">
            ${lp.faqs
              .map(
                (f) => `
              <div class="p-4 rounded-xl bg-white border border-[#E5E7EB] space-y-1.5">
                <h3 class="text-sm font-semibold text-slate-900">${escapeHtml(f.q)}</h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${escapeHtml(f.a)}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </section>

        <section class="p-6 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-lg font-semibold text-slate-900">Got a question? Call or WhatsApp our desk during business hours.</h2>
            <p class="text-xs sm:text-sm text-slate-600 mt-1">
              Direct WhatsApp &amp; consultation desk for UAE, Saudi Arabia, UK, USA &amp; Pakistan.
              <span class="block mt-1"><strong class="text-slate-800">Support:</strong> <a href="mailto:${COMPANY_INFO.contact.emails.support}" class="text-[#C81E1E] hover:underline font-medium">${COMPANY_INFO.contact.emails.support}</a></span>
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-3 shrink-0">
            <a href="/contact" class="px-5 py-2.5 rounded-lg bg-[#C81E1E] text-white font-semibold text-sm">Get a Free Consultation &rarr;</a>
            <a href="https://wa.me/${COMPANY_INFO.contact.whatsapp}" target="_blank" rel="noopener noreferrer" class="px-5 py-2.5 rounded-lg bg-white border border-[#E5E7EB] text-slate-900 font-semibold text-sm">WhatsApp Desk</a>
          </div>
        </section>

        <section class="space-y-3">
          <h2 class="text-lg font-semibold text-slate-900">Industry Topic Hubs &amp; Specialized ERP Guides</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
            ${PILLAR_CLUSTER_PAGES.map(
              (p) => `
              <a href="/${p.slug}" class="p-4 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1">
                <strong class="text-slate-900 block">${escapeHtml(p.breadcrumbLabel)}</strong>
                <span class="text-xs text-slate-500 block">${escapeHtml(p.primaryKeyword)}</span>
              </a>
            `
            ).join('')}
          </div>
        </section>
      </div>
    `,
  });
});

// Dedicated SEO Topical Cluster Pillar (4) & Cluster (18) Pages — 22 Static Routes
TOPICAL_CLUSTER_PAGES.forEach((tc) => {
  const canonicalUrl = `${DOMAIN}/${tc.slug}`;
  const parentPillar = TOPICAL_CLUSTER_BY_SLUG[tc.pillarSlug];
  const childClusters = (tc.clusterSlugs || [])
    .map((cs) => TOPICAL_CLUSTER_BY_SLUG[cs])
    .filter(Boolean);
  const relatedClusters = tc.relatedClusterSlugs
    .map((rs) => TOPICAL_CLUSTER_BY_SLUG[rs])
    .filter((entry) => Boolean(entry) && entry.slug !== tc.slug);
  const otherPillars = PILLAR_CLUSTER_PAGES.filter((p) => p.slug !== tc.pillarSlug);

  const breadcrumb = !tc.isPillar && parentPillar
    ? [
        { name: 'Home', url: '/' },
        { name: parentPillar.breadcrumbLabel, url: `/${parentPillar.slug}` },
        { name: tc.breadcrumbLabel, url: `/${tc.slug}` },
      ]
    : [
        { name: 'Home', url: '/' },
        { name: tc.breadcrumbLabel, url: `/${tc.slug}` },
      ];

  pages.push({
    route: tc.slug,
    title: tc.metaTitle,
    description: tc.metaDescription,
    canonical: canonicalUrl,
    heading: tc.h1,
    subheading: `${tc.kicker} · Evonix Technologies`,
    breadcrumb,
    schemaType: 'WebPage',
    schemaJson: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${DOMAIN}/#organization`,
          name: 'Evonix Technologies',
          url: DOMAIN,
          logo: {
            '@type': 'ImageObject',
            url: `${DOMAIN}/icon-512.png`,
            width: 512,
            height: 512,
          },
          telephone: COMPANY_INFO.contact.phoneRaw,
          email: COMPANY_INFO.contact.email,
        },
        {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: tc.metaTitle,
          description: tc.metaDescription,
          publisher: { '@id': `${DOMAIN}/#organization` },
        },
        ...(tc.slug === 'evonix-hisaab-pro'
          ? [
              {
                '@type': 'SoftwareApplication',
                '@id': `${canonicalUrl}#software`,
                name: 'Evonix Hisaab Pro',
                applicationCategory: 'BusinessApplication',
                operatingSystem: 'Windows',
                description: tc.metaDescription,
                url: canonicalUrl,
                provider: { '@id': `${DOMAIN}/#organization` },
              },
            ]
          : [
              {
                '@type': 'SoftwareApplication',
                '@id': `${canonicalUrl}#software`,
                name: tc.h1,
                applicationCategory: 'BusinessApplication',
                operatingSystem: 'Windows 10, Windows 11, Web',
                description: tc.metaDescription,
                url: canonicalUrl,
                provider: { '@id': `${DOMAIN}/#organization` },
                offers: {
                  '@type': 'Offer',
                  price: '0',
                  priceCurrency: 'USD',
                  description: 'Custom-Configured 15-Day Free Demo & Trial by Evonix Technologies',
                },
              },
            ]),
        {
          '@type': 'FAQPage',
          '@id': `${canonicalUrl}#faq`,
          mainEntity: tc.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.a,
            },
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumb.map((b, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: b.name,
            item: b.url === '/' ? `${DOMAIN}/` : `${DOMAIN}${b.url}`,
          })),
        },
      ],
    },
    bodyHtml: `
      <div class="space-y-10 text-slate-700">
        <section class="space-y-4">
          ${tc.introParagraphs
            .map(
              (p) => `<p class="text-base leading-relaxed text-slate-700">${escapeHtml(p)}</p>`
            )
            .join('')}
          <div class="pt-2 flex flex-wrap items-center gap-3">
            <a href="/contact" class="px-6 py-3 rounded-lg bg-[#C81E1E] text-white font-semibold text-sm">Get Free Demo - Evonix Technologies &rarr;</a>
            <a href="https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(
              tc.whatsappMessage
            )}" target="_blank" rel="noopener noreferrer" class="px-5 py-3 rounded-lg bg-[#FAFAF9] border border-[#E5E7EB] text-slate-900 font-semibold text-sm">WhatsApp Solutions Desk</a>
            ${
              tc.slug === 'sialkot-industrial-export-erp'
                ? `<a href="/products" class="px-5 py-3 rounded-lg bg-white border border-[#E5E7EB] text-slate-900 font-semibold text-sm">Browse 7 Editions / 45 Configs</a>
                   <a href="/" class="px-5 py-3 rounded-lg bg-white border border-[#E5E7EB] text-slate-900 font-semibold text-sm">Evonix Technologies Home</a>`
                : ''
            }
          </div>
        </section>

        <section class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          ${tc.keyMetrics
            .map(
              (m) => `
            <div class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
              <div class="text-lg font-semibold text-[#C81E1E] font-mono">${escapeHtml(m.value)}</div>
              <div class="text-xs text-slate-600 mt-1">${escapeHtml(m.label)}</div>
            </div>
          `
            )
            .join('')}
        </section>

        ${
          tc.slug === 'accounting-software-pakistan'
            ? `
        <section class="p-6 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] space-y-5">
          <div class="space-y-1.5">
            <p class="text-xs font-semibold text-[#C81E1E]">Transparent Pricing &amp; 15-Day Free Trial</p>
            <h2 class="text-2xl font-semibold text-slate-900">Simple PKR License Options &mdash; Try First Before Paying</h2>
            <p class="text-sm text-slate-600">Test invoicing, stock, customer balance (udhaar/khata), and profit/loss reports for 15 days before buying. Support: <a href="mailto:${COMPANY_INFO.contact.emails.support}" class="font-semibold text-[#C81E1E] hover:underline">${COMPANY_INFO.contact.emails.support}</a></p>
          </div>
          <div class="overflow-x-auto bg-white border border-[#E5E7EB] rounded-lg">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr class="bg-[#FAFAF9] border-b border-[#E5E7EB] font-semibold text-slate-700">
                  <th class="py-3 px-4">Plan</th>
                  <th class="py-3 px-4">Price Range (PKR)</th>
                  <th class="py-3 px-4">Best For</th>
                  <th class="py-3 px-4">Includes</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#E5E7EB]">
                <tr><td class="py-3 px-4 font-semibold text-slate-900">15-Day Free Trial</td><td class="py-3 px-4 font-mono text-[#15803D] font-semibold">Rs 0 (15 Days)</td><td class="py-3 px-4 text-slate-600">Any shop testing workflow</td><td class="py-3 px-4 text-slate-700">Invoice format, sample stock, khata ledger, daily reports</td></tr>
                <tr><td class="py-3 px-4 font-semibold text-slate-900">Starter Yearly</td><td class="py-3 px-4 font-mono text-slate-900 font-semibold">PKR 15,000 / year</td><td class="py-3 px-4 text-slate-600">Single retail shop or office</td><td class="py-3 px-4 text-slate-700">Invoicing, stock, customer balance, galla &amp; P&amp;L reports</td></tr>
                <tr><td class="py-3 px-4 font-semibold text-slate-900">Business Lifetime</td><td class="py-3 px-4 font-mono text-[#C81E1E] font-semibold">PKR 38,000 one-time</td><td class="py-3 px-4 text-slate-600">Growing store / wholesaler</td><td class="py-3 px-4 text-slate-700">Full offline license, barcode/thermal printing, Urdu khata, backups</td></tr>
                <tr><td class="py-3 px-4 font-semibold text-slate-900">Custom Multi-Branch / ERP</td><td class="py-3 px-4 font-mono text-slate-900 font-semibold">Up to PKR 1,500,000</td><td class="py-3 px-4 text-slate-600">Chains, distributors &amp; factories</td><td class="py-3 px-4 text-slate-700">Multi-branch sync, custom modules, export/factory workflows</td></tr>
              </tbody>
            </table>
          </div>
          <div class="flex flex-wrap gap-3">
            <a href="/contact" class="px-5 py-2.5 rounded-lg bg-[#C81E1E] text-white font-semibold text-xs sm:text-sm">Get Free Demo</a>
            <a href="https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(tc.whatsappMessage)}" target="_blank" rel="noopener noreferrer" class="px-5 py-2.5 rounded-lg bg-[#15803D] text-white font-semibold text-xs sm:text-sm">WhatsApp for 15-Day Trial</a>
          </div>
        </section>
            `
            : ''
        }

        ${
          tc.slug === 'uae-vat-pos-software'
            ? `
        <section class="p-6 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] space-y-5">
          <div class="space-y-1.5">
            <p class="text-xs font-semibold text-[#C81E1E]">Practical 5% UAE VAT Checklist</p>
            <h2 class="text-2xl font-semibold text-slate-900">What Every UAE Shop Receipt &amp; Sales Report Needs</h2>
            <p class="text-sm text-slate-600">Confirm final VAT 201 and e-invoicing obligations on <a href="https://tax.gov.ae/" target="_blank" rel="noopener noreferrer" class="underline font-semibold text-slate-900">tax.gov.ae</a> or with a licensed UAE tax advisor. Support: <a href="mailto:${COMPANY_INFO.contact.emails.support}" class="font-semibold text-[#C81E1E] hover:underline">${COMPANY_INFO.contact.emails.support}</a></p>
          </div>
          <ul class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700">
            <li class="p-4 rounded-lg bg-white border border-[#E5E7EB]"><strong>Tax Invoice Header &amp; TRN:</strong> Prints legal shop name, address, and 15-digit TRN on 80mm thermal or A4 PDF invoices.</li>
            <li class="p-4 rounded-lg bg-white border border-[#E5E7EB]"><strong>Unique Serial &amp; Issue Date:</strong> Sequential numbers, timestamp, and customer TRN field for B2B buyers.</li>
            <li class="p-4 rounded-lg bg-white border border-[#E5E7EB]"><strong>5% VAT Breakdown in AED:</strong> Line-item net price, taxable/zero-rated/exempt flag, 5% VAT amount, and gross total.</li>
            <li class="p-4 rounded-lg bg-white border border-[#E5E7EB]"><strong>Linked Credit Notes:</strong> Refunds reference the original tax invoice so stock and VAT adjustments stay accurate.</li>
            <li class="p-4 rounded-lg bg-white border border-[#E5E7EB]"><strong>Live Stock &amp; Reorder Control:</strong> Barcode sales deduct inventory instantly across sizes, colors, and multi-unit packs.</li>
            <li class="p-4 rounded-lg bg-white border border-[#E5E7EB]"><strong>Shift Z-Report &amp; VAT Worksheet:</strong> Daily cash/card split and exportable summaries for your bookkeeper.</li>
          </ul>
          <div class="flex flex-wrap gap-3">
            <a href="/contact" class="px-5 py-2.5 rounded-lg bg-[#C81E1E] text-white font-semibold text-xs sm:text-sm">Get Free Demo</a>
            <a href="https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(tc.whatsappMessage)}" target="_blank" rel="noopener noreferrer" class="px-5 py-2.5 rounded-lg bg-[#15803D] text-white font-semibold text-xs sm:text-sm">WhatsApp UAE Demo</a>
          </div>
        </section>
            `
            : ''
        }

        ${
          tc.isPillar && childClusters.length > 0
            ? `
        <section class="space-y-4">
          <h2 class="text-2xl font-semibold text-slate-900">Specialized Modules in ${escapeHtml(
            tc.topicName
          )}</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            ${childClusters
              .map(
                (child, idx) => `
              <a href="/${child.slug}" class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-2">
                <div class="text-xs font-mono text-[#C81E1E]">${String(idx + 1).padStart(2, '0')}. ${escapeHtml(
                  child.primaryKeyword
                )}</div>
                <h3 class="text-base font-semibold text-slate-900">${escapeHtml(child.breadcrumbLabel)}</h3>
                <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(child.metaDescription)}</p>
                <span class="text-xs font-semibold text-slate-900 inline-block pt-1">Read Module Guide &rarr;</span>
              </a>
            `
              )
              .join('')}
          </div>
        </section>
        `
            : ''
        }

        <section class="space-y-4">
          <h2 class="text-2xl font-semibold text-slate-900">${escapeHtml(tc.capabilitiesTitle)}</h2>
          <p class="text-sm text-slate-600">${escapeHtml(tc.capabilitiesLead)}</p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${tc.capabilities
              .map(
                (cap) => `
              <div class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] space-y-2.5">
                <h3 class="text-base font-semibold text-slate-900">${escapeHtml(cap.number)}. ${escapeHtml(
                  cap.title
                )}</h3>
                <p class="text-xs sm:text-sm text-slate-600">${escapeHtml(cap.description)}</p>
                <ul class="space-y-1 text-xs text-slate-700">
                  ${cap.points.map((pt) => `<li>&check; ${escapeHtml(pt)}</li>`).join('')}
                </ul>
              </div>
            `
              )
              .join('')}
          </div>
        </section>

        <section class="space-y-4">
          <h2 class="text-xl font-semibold text-slate-900">${escapeHtml(tc.comparisonTitle)}</h2>
          <div class="overflow-x-auto border border-[#E5E7EB] rounded-xl">
            <table class="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr class="bg-[#FAFAF9] border-b border-[#E5E7EB]">
                  <th class="py-3 px-4 font-semibold text-slate-700">Operational Area</th>
                  <th class="py-3 px-4 font-semibold text-slate-700">Legacy Method</th>
                  <th class="py-3 px-4 font-semibold text-[#C81E1E]">Evonix System</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#E5E7EB]">
                ${tc.comparisonRows
                  .map(
                    (row) => `
                  <tr>
                    <td class="py-3 px-4 font-semibold text-slate-900">${escapeHtml(row.area)}</td>
                    <td class="py-3 px-4 text-slate-600">${escapeHtml(row.legacyMethod)}</td>
                    <td class="py-3 px-4 font-medium text-slate-900">${escapeHtml(row.evonixSystem)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>

        <section class="space-y-4">
          ${
            !tc.isPillar && parentPillar
              ? `
          <div class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div class="text-xs font-semibold text-[#C81E1E]">Main Pillar Hub · ${escapeHtml(tc.topicName)}</div>
              <h2 class="text-lg font-semibold text-slate-900 mt-1">${escapeHtml(parentPillar.h1)}</h2>
            </div>
            <a href="/${parentPillar.slug}" class="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-xs sm:text-sm font-semibold whitespace-nowrap">View Full ${escapeHtml(
              parentPillar.breadcrumbLabel
            )} Hub &rarr;</a>
          </div>
          `
              : ''
          }

          ${
            relatedClusters.length > 0
              ? `
          <div class="space-y-3">
            <h2 class="text-lg font-semibold text-slate-900">Related Guides &amp; Connected Modules</h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              ${relatedClusters
                .map(
                  (rel) => `
                <a href="/${rel.slug}" class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1.5">
                  <div class="text-xs text-slate-500">${escapeHtml(rel.topicName)}</div>
                  <div class="text-sm font-semibold text-slate-900">${escapeHtml(rel.breadcrumbLabel)}</div>
                  <p class="text-xs text-slate-600">${escapeHtml(rel.metaDescription)}</p>
                </a>
              `
                )
                .join('')}
            </div>
          </div>
          `
              : ''
          }

          <div class="space-y-3">
            <h3 class="text-sm font-semibold text-slate-900">All Evonix Industry Pillar Hubs</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              ${otherPillars
                .map(
                  (op) => `
                <a href="/${op.slug}" class="p-4 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#C81E1E] block">
                  <div class="text-sm font-semibold text-slate-900">${escapeHtml(op.breadcrumbLabel)}</div>
                  <div class="text-xs text-slate-500">${escapeHtml(op.primaryKeyword)}</div>
                </a>
              `
                )
                .join('')}
            </div>
          </div>
        </section>

        <section class="space-y-3">
          <h2 class="text-lg font-semibold text-slate-900">Official Regulatory &amp; Trade References</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${tc.externalLinks
              .slice(0, 2)
              .map(
                (ext) => `
              <a href="${escapeHtml(ext.url)}" target="_blank" rel="noopener noreferrer" class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] block space-y-1">
                <div class="text-xs text-slate-500">${escapeHtml(ext.authority)}</div>
                <div class="text-sm font-semibold text-slate-900">${escapeHtml(ext.label)} &nearr;</div>
                <p class="text-xs text-slate-600">${escapeHtml(ext.note)}</p>
              </a>
            `
              )
              .join('')}
          </div>
        </section>

        <section class="space-y-3">
          <h2 class="text-xl font-semibold text-slate-900">Frequently Asked Questions</h2>
          <div class="space-y-3">
            ${tc.faqs
              .map(
                (f) => `
              <details class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
                <summary class="text-sm font-semibold text-slate-900 cursor-pointer">${escapeHtml(f.q)}</summary>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2">${escapeHtml(f.a)}</p>
              </details>
            `
              )
              .join('')}
          </div>
        </section>

        <section class="p-6 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-lg font-semibold text-slate-900">See ${escapeHtml(tc.breadcrumbLabel)} Configured for Your Workflow</h2>
            <p class="text-xs sm:text-sm text-slate-600 mt-1">Request a custom 15-day trial configured around your exact tax rules and operations.</p>
          </div>
          <a href="/contact" class="px-6 py-3 rounded-lg bg-[#C81E1E] text-white font-semibold text-sm whitespace-nowrap">Get Free Demo - Evonix Technologies &rarr;</a>
        </section>
      </div>
    `,
  });
});

// Sialkot IT Services Landing (Clean Redirect to /services)
pages.push({
  route: 'sialkot-it-services',
  title: 'IT Services in Sialkot | Enterprise Software, POS & Web Engineering | Evonix Technologies',
  description: 'Top IT services in Sialkot. Custom website engineering, retail POS systems, and factory software built for Pakistan and UAE businesses.',
  canonical: `${DOMAIN}/services`,
  isRedirect: true,
  redirectTo: 'services',
  heading: 'Redirecting to IT Services...',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Services', url: '/services' }],
  bodyHtml: `
    <div class="space-y-6 text-slate-300">
      <p class="text-base sm:text-lg leading-relaxed text-slate-200">
        Redirecting to our primary services directory...
      </p>
      <a href="/services" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 text-slate-950 font-bold text-sm">
        View All IT Services &rarr;
      </a>
    </div>
  `
});

// Shop Subcategories (301 Redirects to store.evonixtec.com via vercel.json)
const shopCategoryPages = [
  {
    route: 'shop/laptops',
    target: 'https://store.evonixtec.com/laptops',
    title: 'Business Laptops in Sialkot | Evonix Store',
    description: 'Certified Grade-A business laptops (Dell Latitude, Lenovo ThinkPad, HP EliteBook) tested with 90-day warranty in Sialkot.',
    heading: 'Business Laptops in Sialkot',
  },
  {
    route: 'shop/printers',
    target: 'https://store.evonixtec.com/printers',
    title: 'Thermal Receipt & Barcode Printers | Evonix Store',
    description: 'Heavy-duty 80mm ESC/POS thermal receipt printers and 4x6 direct thermal barcode label printers for retail and exporters in Sialkot.',
    heading: 'Thermal Receipt & Barcode Printers',
  },
  {
    route: 'shop/pos-terminals',
    target: 'https://store.evonixtec.com/pos-terminals',
    title: 'Touchscreen POS Billing Machines | Evonix Store',
    description: 'Commercial touchscreen POS terminals, heavy cash drawers, and high-speed barcode scanners with on-site setup in Sialkot.',
    heading: 'Touchscreen POS Terminals & Billing Machines',
  }
];

shopCategoryPages.forEach((sc) => {
  pages.push({
    route: sc.route,
    title: sc.title,
    description: sc.description,
    canonical: sc.target,
    isRedirect: true,
    redirectTo: sc.target,
    heading: sc.heading,
    breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Evonix Store', url: 'https://store.evonixtec.com/' }, { name: sc.heading, url: sc.target }],
    bodyHtml: `
      <div class="space-y-6 text-slate-300">
        <p class="text-base sm:text-lg text-slate-200">${escapeHtml(sc.description)}</p>
        <a href="${sc.target}" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 text-slate-950 font-bold text-sm">
          Open ${escapeHtml(sc.heading)} on store.evonixtec.com &rarr;
        </a>
      </div>
    `
  });
});

// ==========================================
// Hyperlocal Stack: Sialkot B2B Hardware Depot
// Route: /locations/sialkot/pos-hardware
// ==========================================
pages.push({
  route: 'locations/sialkot/pos-hardware',
  title: 'POS Hardware & Thermal Printers in Sialkot — Doorstep Setup | Evonix Store',
  description: 'Order 80mm thermal printers, barcode label printers, scanners, and complete shop POS setups in Sialkot with on-site installation and warranty.',
  canonical: `${DOMAIN}/locations/sialkot/pos-hardware`,
  schemaType: 'ComputerStore',
  schemaJson: {
    '@context': 'https://schema.org',
    '@type': ['ComputerStore', 'LocalBusiness'],
    name: 'Evonix Sialkot POS Hardware & Thermal Printer Depot',
    description: 'Order 80mm thermal printers, barcode label printers, scanners, and complete shop POS setups in Sialkot with on-site installation and warranty.',
    image: 'https://www.evonixtec.com/og-image-v2.jpg',
    url: `${DOMAIN}/locations/sialkot/pos-hardware`,
    telephone: '+923263240002',
    priceRange: 'PKR 8,500 - 68,000',
    currenciesAccepted: 'PKR',
    paymentAccepted: 'Cash on Delivery, Bank Transfer, JazzCash, EasyPaisa',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Kotli Behram, Khadim Ali Road, Street No. 3',
      addressLocality: 'Sialkot',
      addressRegion: 'Punjab',
      postalCode: '51310',
      addressCountry: 'PK',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 32.5037,
      longitude: 74.5239,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '20:00',
      },
    ],
    areaServed: [
      { '@type': 'City', name: 'Sialkot' },
      { '@type': 'City', name: 'Daska' },
      { '@type': 'City', name: 'Sambrial' },
      { '@type': 'City', name: 'Ugoki' },
      { '@type': 'City', name: 'Pasrur' },
      { '@type': 'City', name: 'Wazirabad' },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Sialkot POS Hardware Ready Stock',
      itemListElement: [
        {
          '@type': 'Offer',
          position: 1,
          itemOffered: {
            '@type': 'Product',
            '@id': 'https://www.evonixtec.com/locations/sialkot/pos-hardware#prn-80mm-usb-lan',
            name: '80mm Thermal Receipt Printer (Auto-Cutter, USB + LAN)',
            sku: 'EVX-PRN-80U',
            mpn: 'EVX-PRN-80U',
            gtin13: '8907452290001',
            gtin: '8907452290001',
            brand: {
              '@type': 'Brand',
              name: 'Evonix',
            },
            category: 'Thermal Printers',
            image: 'https://www.evonixtec.com/images/shop/printer_thermal_receipt.webp',
            description: 'Heavy-duty 80mm direct thermal POS receipt printer for retail pharmacies, supermarkets, and export billing counters. Ultra-fast 260mm/s print speed, 1.5M cut guillotine auto-cutter, dual USB and LAN Ethernet connectivity.',
            offers: {
              '@type': 'Offer',
              url: 'https://www.evonixtec.com/locations/sialkot/pos-hardware',
              price: '18500',
              priceCurrency: 'PKR',
              validFrom: '2025-01-01',
              priceValidUntil: '2027-12-31',
              itemCondition: 'https://schema.org/NewCondition',
              availability: 'https://schema.org/InStock',
              seller: {
                '@type': 'Organization',
                name: 'Evonix Technologies Sialkot',
                url: 'https://www.evonixtec.com',
              },
              hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                applicableCountry: 'PK',
                returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
                merchantReturnDays: 10,
                returnMethod: 'https://schema.org/ReturnInStore',
                returnFees: 'https://schema.org/FreeReturn',
              },
              shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingRate: {
                  '@type': 'MonetaryAmount',
                  value: 0,
                  currency: 'PKR',
                },
                shippingDestination: {
                  '@type': 'DefinedRegion',
                  addressCountry: 'PK',
                },
                deliveryTime: {
                  '@type': 'ShippingDeliveryTime',
                  handlingTime: {
                    '@type': 'QuantitativeValue',
                    minValue: 0,
                    maxValue: 1,
                    unitCode: 'DAY',
                  },
                  transitTime: {
                    '@type': 'QuantitativeValue',
                    minValue: 0,
                    maxValue: 1,
                    unitCode: 'DAY',
                  },
                },
              },
            },
          },
        },
        {
          '@type': 'Offer',
          position: 2,
          itemOffered: {
            '@type': 'Product',
            '@id': 'https://www.evonixtec.com/locations/sialkot/pos-hardware#scan-2d-wireless',
            name: 'Handheld 1D/2D Wireless Barcode Scanner',
            sku: 'EVX-SCN-2DW',
            mpn: 'EVX-SCN-2DW',
            gtin13: '8907452290002',
            gtin: '8907452290002',
            brand: {
              '@type': 'Brand',
              name: 'Evonix',
            },
            category: 'Barcode Scanners',
            image: 'https://www.evonixtec.com/images/shop/barcode_scanner_handheld.webp',
            description: 'Wireless dual-mode 2.4G + Bluetooth 5.0 industrial barcode scanner with 100-meter range. Decodes crumpled, smeared, faded, or smartphone screen 1D/2D barcodes.',
            offers: {
              '@type': 'Offer',
              url: 'https://www.evonixtec.com/locations/sialkot/pos-hardware',
              price: '9500',
              priceCurrency: 'PKR',
              validFrom: '2025-01-01',
              priceValidUntil: '2027-12-31',
              itemCondition: 'https://schema.org/NewCondition',
              availability: 'https://schema.org/InStock',
              seller: {
                '@type': 'Organization',
                name: 'Evonix Technologies Sialkot',
                url: 'https://www.evonixtec.com',
              },
              hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                applicableCountry: 'PK',
                returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
                merchantReturnDays: 10,
                returnMethod: 'https://schema.org/ReturnInStore',
                returnFees: 'https://schema.org/FreeReturn',
              },
              shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingRate: {
                  '@type': 'MonetaryAmount',
                  value: 0,
                  currency: 'PKR',
                },
                shippingDestination: {
                  '@type': 'DefinedRegion',
                  addressCountry: 'PK',
                },
                deliveryTime: {
                  '@type': 'ShippingDeliveryTime',
                  handlingTime: {
                    '@type': 'QuantitativeValue',
                    minValue: 0,
                    maxValue: 1,
                    unitCode: 'DAY',
                  },
                  transitTime: {
                    '@type': 'QuantitativeValue',
                    minValue: 0,
                    maxValue: 1,
                    unitCode: 'DAY',
                  },
                },
              },
            },
          },
        },
        {
          '@type': 'Offer',
          position: 3,
          itemOffered: {
            '@type': 'Product',
            '@id': 'https://www.evonixtec.com/locations/sialkot/pos-hardware#pos-touch-terminal-15',
            name: '15.6-inch Core i5 Capacitive Touch POS Terminal',
            sku: 'EVX-TRM-15I5',
            mpn: 'EVX-TRM-15I5',
            gtin13: '8907452290003',
            gtin: '8907452290003',
            brand: {
              '@type': 'Brand',
              name: 'Evonix',
            },
            category: 'Touch Terminals',
            image: 'https://www.evonixtec.com/images/shop/pos_touch_terminal.webp',
            description: 'Commercial 15.6-inch capacitive 10-point multi-touch billing terminal for supermarket checkout lanes, hospital pharmacies, and busy fast-food counters. Powered by Intel Core i5 with 8GB RAM and 128GB high-speed SSD.',
            offers: {
              '@type': 'Offer',
              url: 'https://www.evonixtec.com/locations/sialkot/pos-hardware',
              price: '68000',
              priceCurrency: 'PKR',
              validFrom: '2025-01-01',
              priceValidUntil: '2027-12-31',
              itemCondition: 'https://schema.org/NewCondition',
              availability: 'https://schema.org/InStock',
              seller: {
                '@type': 'Organization',
                name: 'Evonix Technologies Sialkot',
                url: 'https://www.evonixtec.com',
              },
              hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                applicableCountry: 'PK',
                returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
                merchantReturnDays: 10,
                returnMethod: 'https://schema.org/ReturnInStore',
                returnFees: 'https://schema.org/FreeReturn',
              },
              shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingRate: {
                  '@type': 'MonetaryAmount',
                  value: 0,
                  currency: 'PKR',
                },
                shippingDestination: {
                  '@type': 'DefinedRegion',
                  addressCountry: 'PK',
                },
                deliveryTime: {
                  '@type': 'ShippingDeliveryTime',
                  handlingTime: {
                    '@type': 'QuantitativeValue',
                    minValue: 0,
                    maxValue: 1,
                    unitCode: 'DAY',
                  },
                  transitTime: {
                    '@type': 'QuantitativeValue',
                    minValue: 0,
                    maxValue: 1,
                    unitCode: 'DAY',
                  },
                },
              },
            },
          },
        },
      ],
    },
  },
  heading: 'POS Hardware & Thermal Receipt Printers in Sialkot',
  subheading: 'Same-Day Doorstep Dispatch across Sialkot with 1-Year Local Replacement Warranty',
  breadcrumb: [
    { name: 'Home', url: '/' },
    { name: 'Locations', url: '/locations' },
    { name: 'Sialkot', url: '/locations/sialkot' },
    { name: 'POS Hardware Depot', url: '/locations/sialkot/pos-hardware' },
  ],
  bodyHtml: `
    <div class="space-y-8 text-slate-300">
      <div class="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/40">
        <span class="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1">Emergency Dispatch Active</span>
        <h2 class="text-2xl font-bold text-white mb-2">Same-Day COD Delivery Across Sialkot (2–4 Hours)</h2>
        <p class="text-slate-300 text-sm leading-relaxed">
          Order 80mm thermal receipt printers, wireless 2D barcode scanners, capacitive touch POS machines, and auto-kick cash drawers before 4 PM for doorstep arrival today. Test before you pay.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
        <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div class="aspect-4/3 rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
            <img src="/images/shop/printer_thermal_receipt.webp" alt="80mm Thermal Receipt Printer" class="w-full h-full object-cover" />
          </div>
          <span class="px-2.5 py-1 rounded bg-emerald-950 text-emerald-400 text-xs font-bold uppercase">In Stock Locally • Sialkot Depot</span>
          <h3 class="text-xl font-bold text-white">80mm Thermal Receipt Printer (Auto-Cutter, USB + LAN)</h3>
          <p class="text-emerald-400 font-extrabold text-2xl">Rs. 18,500</p>
          <p class="text-xs text-slate-300 leading-relaxed">
            Heavy-duty 80mm direct thermal POS receipt printer for retail pharmacies, supermarkets, and export billing counters. Ultra-fast 260mm/s print speed, 1.5M cut guillotine auto-cutter, dual USB and LAN Ethernet connectivity.
          </p>
          <div class="space-y-1.5 text-xs text-slate-300">
            <span class="font-bold text-white block">Medical Store &amp; Pharmacy Features:</span>
            <ul class="space-y-1 list-disc list-inside text-slate-400">
              <li>Prints clear drug formulas, batch numbers, manufacturing/expiry dates</li>
              <li>Built-in QR code &amp; barcode printing compliant with DRAP guidelines</li>
              <li>High-density 203 DPI resolution ensures tiny 6pt dosage text is razor sharp</li>
              <li>RJ11 24V port triggers auto-kick on cash drawer upon invoice completion</li>
            </ul>
          </div>
        </div>

        <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div class="aspect-4/3 rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
            <img src="/images/shop/pos_barcode_scanner.webp" alt="Handheld 1D/2D Wireless Barcode Scanner" class="w-full h-full object-cover" />
          </div>
          <span class="px-2.5 py-1 rounded bg-emerald-950 text-emerald-400 text-xs font-bold uppercase">In Stock Locally • Sialkot Depot</span>
          <h3 class="text-xl font-bold text-white">Handheld 1D/2D Wireless Barcode Scanner</h3>
          <p class="text-emerald-400 font-extrabold text-2xl">Rs. 9,500</p>
          <p class="text-xs text-slate-300 leading-relaxed">
            Professional commercial-grade 1D/2D wireless CMOS barcode imager scanner. Reads QR codes, DataMatrix, PDF417, and standard 1D barcodes from reflective medicine foil blister packs, curved syrup bottles, and mobile screens.
          </p>
          <div class="space-y-1.5 text-xs text-slate-300">
            <span class="font-bold text-white block">Ergonomics &amp; Pharmacy Benefits:</span>
            <ul class="space-y-1 list-disc list-inside text-slate-400">
              <li>Balanced ergonomic pistol grip (185g) prevents wrist fatigue</li>
              <li>Zero-glare illumination reads glossy medicine foil packaging</li>
              <li>Dual beep and LED confirmation feedback in busy pharmacy environments</li>
              <li>1.8m concrete drop resistance with shock-absorbent TPU rubber bumper</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h2 class="text-xl font-bold text-white">Physical Walk-In Depot in Sialkot</h2>
        <p class="text-sm text-slate-300">
          Visit our physical testing bench at <strong>Kotli Behram, Khadim Ali Road, Street No. 3, Sialkot, Pakistan</strong> to hold the hardware, feel the grip in your hand, test print speeds, and verify compatibility with your software before purchasing.
        </p>
        <div class="pt-2 flex flex-wrap gap-4 text-xs font-semibold text-teal-400">
          <span>Phone: +92 326 324 0002</span>
          <span>WhatsApp: +92 326 324 0002</span>
          <span>Hours: Mon–Sat 9:00 AM – 8:00 PM</span>
        </div>
      </div>

      <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 mt-6">
        <h2 class="text-lg font-bold text-white">Hardware &amp; Printer Repair Field Guides</h2>
        <ul class="space-y-2 text-sm text-teal-400">
          <li>&bull; <a href="https://store.evonixtec.com/blog/heavy-duty-laser-printer-repair-daska-road-sialkot-factories" class="hover:underline">HP &amp; Canon Laser Printer Fuser Repair on Daska Road, Sialkot</a></li>
          <li>&bull; <a href="https://store.evonixtec.com/blog/dell-latitude-hp-elitebook-type-c-charging-repair-sialkot" class="hover:underline">Dell Latitude &amp; HP EliteBook Type-C Charging IC Repair in Sialkot</a></li>
        </ul>
      </div>
    </div>
  `
});

// ==========================================
// Central Online Tools Directory Hub (/tools)
// ==========================================
const allRegisteredTools = Object.values(toolsRegistry).filter((t) => t.slug !== 'sialkot-export-erp');
const totalToolCount = allRegisteredTools.length;

pages.push({
  route: 'tools',
  title: `Free Business & Export Tools (${totalToolCount}) | Evonix`,
  description: `100% free enterprise workstation portal for online sellers, exporters, and manufacturers. ${totalToolCount} browser tools with zero signup and complete client privacy.`,
  canonical: `${DOMAIN}/tools`,
  heading: 'Free E-Commerce, Export & Trade Calculators',
  subheading: `${totalToolCount} Free Online Workstations for Global Sellers, Exporters & POS Retailers`,
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Free Tools', url: '/tools' }],
  bodyHtml: `
    <div class="space-y-6 text-slate-300">
      <p class="text-base sm:text-lg text-slate-200">
        Our dedicated workstation portal for sellers, exporters, and freelancers. ${totalToolCount} free browser tools with zero signup and complete client-side data privacy.
      </p>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 my-6">
        ${allRegisteredTools
          .map((t) => {
            const href =
              t.slug === 'etsy-trend-finder'
                ? 'https://tools.evonixtec.com/etsy-trend-finder'
                : t.slug === 'etsy-fee-calculator'
                ? '/tools/etsy-fee-calculator'
                : `/tools/${t.slug}`;
            return `
          <a href="${href}" class="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-teal-500 block space-y-1.5">
            <span class="text-[11px] font-mono font-semibold text-teal-400 uppercase block">${escapeHtml(t.category)}</span>
            <h2 class="text-white font-bold text-base">${escapeHtml(t.name)}</h2>
            <p class="text-xs text-slate-400">${escapeHtml(t.metaDescription)}</p>
          </a>
        `;
          })
          .join('')}
      </div>
    </div>
  `
});

// Alias: /tool -> /tools
pages.push({
  route: 'tool',
  title: 'Free Business & Export Tools | Evonix',
  description: '100% free enterprise workstation portal for online sellers, exporters, and manufacturers.',
  canonical: `${DOMAIN}/tools`,
  heading: 'Free E-Commerce, Export & Trade Calculators',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Free Tools', url: '/tools' }],
  isRedirect: true,
  redirectTo: 'tools',
  bodyHtml: `<p class="text-slate-300">Redirecting to Free Tools Hub...</p>`
});

// Consolidated Tools under /tools/[slug]
Object.values(toolsRegistry).forEach((tool) => {
  // /tools/sialkot-export-erp 301-redirects in vercel.json to /sialkot-industrial-export-erp
  if (tool.slug === 'sialkot-export-erp') {
    return;
  }
  const isEtsyTrend = tool.slug === 'etsy-trend-finder';
  const isEtsyFee = tool.slug === 'etsy-fee-calculator';
  const isEtsySubdomainTool = isEtsyTrend;
  const toolCanonical = isEtsyTrend
    ? 'https://tools.evonixtec.com/etsy-trend-finder'
    : `${DOMAIN}/tools/${tool.slug}`;

  const toolTitle = isEtsyTrend
    ? 'Free Etsy Trend & Keyword Finder (2026–2027) | Live Demand & 13-Tag Tool — Evonix Tools'
    : isEtsyFee
    ? 'Etsy Fee & Profit Calculator (USD, GBP, EUR) | Evonix Technologies'
    : tool.slug === 'depop-fee-calculator' ||
      tool.slug === 'poshmark-fee-calculator' ||
      tool.slug === 'mercari-fee-calculator' ||
      tool.slug === 'uk-vat-calculator' ||
      tool.slug === 'ebay-uk-fee-calculator' ||
      tool.slug === 'eu-ioss-vat-calculator'
    ? tool.metaTitle
    : tool.slug === 'invoice-generator'
    ? 'Free Online Invoice Generator (PDF Download, No Signup) — Evonix Technologies'
    : formatConciseTitle(tool.metaTitle || tool.name);

  const toolSchemaJson = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: isEtsyTrend
          ? 'Evonix Etsy Trend & Keyword Finder'
          : isEtsyFee
          ? 'Evonix Etsy Fee & Profit Calculator'
          : tool.name,
        applicationCategory: 'BusinessApplication',
        operatingSystem: isEtsySubdomainTool ? 'Web Browser' : 'All',
        url: toolCanonical,
        description: isEtsyTrend
          ? 'Free Etsy Trend and Keyword Finder combining live Google Trends momentum, Etsy buyer search autocomplete, Page-1 competition scores, and a 13-tag SEO generator.'
          : tool.metaDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        ...(isEtsySubdomainTool
          ? {
              publisher: {
                '@type': 'Organization',
                name: 'Evonix Technologies',
                url: 'https://www.evonixtec.com',
              },
            }
          : {
              browserRequirements: 'Requires JavaScript and modern web browser',
              provider: {
                '@type': 'Organization',
                name: 'Evonix Technologies',
                url: 'https://www.evonixtec.com',
              },
            }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${DOMAIN}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Web Tools',
            item: `${DOMAIN}/tools`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: isEtsyTrend
              ? 'Etsy Trend & Keyword Finder'
              : isEtsyFee
              ? 'Etsy Fee & Profit Calculator'
              : tool.name,
            item: toolCanonical,
          },
        ],
      },
      ...(tool.faqs && tool.faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: tool.faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: f.a,
                },
              })),
            },
          ]
        : []),
    ],
  };

  const toolPageDef: StaticPageDef = {
    route: `tools/${tool.slug}`,
    title: toolTitle,
    description: tool.metaDescription,
    canonical: toolCanonical,
    robots: isEtsySubdomainTool
      ? 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
      : undefined,
    ogSiteName: isEtsySubdomainTool ? 'Evonix Tools' : undefined,
    ogLocale: isEtsySubdomainTool ? 'en_US' : undefined,
    ogTitle: isEtsyTrend
      ? 'Free Etsy Trend & Keyword Finder (2026–2027) — Evonix Tools'
      : isEtsyFee
      ? toolTitle
      : undefined,
    ogDescription: isEtsyTrend
      ? 'Find high-demand, low-competition Etsy niches using live Google Trends momentum, Etsy buyer autocomplete, and instant 13-tag SEO generation.'
      : isEtsyFee
      ? tool.metaDescription
      : undefined,
    twitterTitle: isEtsyTrend
      ? 'Free Etsy Trend & Keyword Finder (2026–2027) | Evonix Tools'
      : isEtsyFee
      ? toolTitle
      : undefined,
    twitterDescription: isEtsyTrend
      ? 'Analyze Etsy search demand, Page-1 competition, and generate 13 SEO tags in seconds—no signup required.'
      : isEtsyFee
      ? tool.metaDescription
      : undefined,
    ogImage: isEtsyTrend
      ? 'https://tools.evonixtec.com/images/etsy-trend-finder-og.jpg'
      : undefined,
    ogImageWidth: isEtsyTrend ? 1200 : undefined,
    ogImageHeight: isEtsyTrend ? 675 : undefined,
    heading: tool.h1 || tool.name,
    subheading: `${tool.category} · ${tool.targetAudience}`,
    breadcrumb: isEtsyTrend
      ? [
          { name: 'Home', url: `${DOMAIN}/` },
          { name: 'Web Tools', url: `${DOMAIN}/tools` },
          { name: 'Etsy Trend & Keyword Finder', url: 'https://tools.evonixtec.com/etsy-trend-finder' },
        ]
      : isEtsyFee
      ? [
          { name: 'Home', url: '/' },
          { name: 'Web Tools', url: '/tools' },
          { name: 'Etsy Fee & Profit Calculator', url: '/tools/etsy-fee-calculator' },
        ]
      : [
          { name: 'Home', url: '/' },
          { name: 'Web Tools', url: '/tools' },
          { name: tool.name, url: `/tools/${tool.slug}` },
        ],
    schemaType: 'SoftwareApplication',
    schemaJson: toolSchemaJson,
    bodyHtml: `
      <div class="space-y-8 text-slate-300">
        <div class="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <h2 class="text-xl font-bold text-white">About ${escapeHtml(tool.name)}</h2>
          <p class="text-base text-slate-200 leading-relaxed">
            ${escapeHtml(tool.metaDescription)}
          </p>
          <p class="text-sm text-slate-400 leading-relaxed">
            This utility is built for ${escapeHtml(tool.targetAudience)}. ${
              isEtsyTrend
                ? 'Research rising Etsy niches with live Google Trends momentum, Etsy buyer search autocomplete mining, Page-1 competition pricing estimates, a 60–90 day Holiday Radar, and one-click 13-tag Etsy SEO generation with zero login required.'
                : 'All calculations run directly in your web browser with zero remote database storage. Your financial margins, customer lists, and private trade numbers stay on your machine.'
            }
          </p>
          ${
            isEtsyTrend
              ? `<div class="pt-2 flex flex-wrap gap-3 text-xs font-semibold">
                  <a href="https://www.evonixtec.com/tools/etsy-fee-calculator" class="px-3.5 py-2 rounded-lg bg-slate-800 text-white border border-slate-700 hover:border-red-500">Companion Tool: Etsy Fee &amp; Profit Calculator (USD, GBP, EUR, AED) &rarr;</a>
                </div>`
              : ''
          }
          <div class="flex flex-wrap gap-2 pt-2 text-xs font-semibold">
            <span class="px-3 py-1 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20">Category: ${escapeHtml(tool.category)}</span>
            <span class="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">100% Free &amp; No Login</span>
            <span class="px-3 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">Instant CSV Export</span>
          </div>
        </div>

        ${isEtsyTrend || isEtsyFee ? buildStaticEtsyB2BBanner() : buildStaticB2BConversionBanner()}

        ${
          tool.slug === 'temu-seller-calculator'
            ? `
          <section class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-left">
            <h2 class="text-xl font-bold text-white">2026–2027 Temu Seller Fee &amp; Margin Breakdown</h2>
            <p class="text-sm text-slate-300 leading-relaxed">
              Benchmark category referral commissions, local warehouse fulfillment allowances, and typical semi-managed vs. fully-managed profit margins for cross-border Temu sellers.
            </p>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs sm:text-sm text-slate-300">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-200">
                    <th class="py-2.5 pr-4">Temu Product Category</th>
                    <th class="py-2.5 px-3">Semi-Managed Commission</th>
                    <th class="py-2.5 px-3">Fully-Managed Margin Cut</th>
                    <th class="py-2.5 px-3">Monthly Fee</th>
                    <th class="py-2.5 pl-3">Target Pre-Ad Margin</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800">
                  <tr><td class="py-2.5 pr-4 font-semibold text-white">Apparel &amp; Fashion</td><td class="py-2.5 px-3">10.0%</td><td class="py-2.5 px-3">~7.0%</td><td class="py-2.5 px-3">$0</td><td class="py-2.5 pl-3">40%+</td></tr>
                  <tr><td class="py-2.5 pr-4 font-semibold text-white">Home &amp; Kitchen Essentials</td><td class="py-2.5 px-3">8.0%</td><td class="py-2.5 px-3">~5.0%</td><td class="py-2.5 px-3">$0</td><td class="py-2.5 pl-3">38%+</td></tr>
                  <tr><td class="py-2.5 pr-4 font-semibold text-white">Consumer Electronics</td><td class="py-2.5 px-3">6.0%</td><td class="py-2.5 px-3">~3.0%</td><td class="py-2.5 px-3">$0</td><td class="py-2.5 pl-3">35%+</td></tr>
                  <tr><td class="py-2.5 pr-4 font-semibold text-white">Beauty &amp; Personal Care</td><td class="py-2.5 px-3">10.0%</td><td class="py-2.5 px-3">~7.0%</td><td class="py-2.5 px-3">$0</td><td class="py-2.5 pl-3">45%+</td></tr>
                  <tr><td class="py-2.5 pr-4 font-semibold text-white">Toys &amp; Hobbies</td><td class="py-2.5 px-3">9.0%</td><td class="py-2.5 px-3">~6.0%</td><td class="py-2.5 px-3">$0</td><td class="py-2.5 pl-3">38%+</td></tr>
                  <tr><td class="py-2.5 pr-4 font-semibold text-white">Sports &amp; Outdoor Gear</td><td class="py-2.5 px-3">8.0%</td><td class="py-2.5 px-3">~5.0%</td><td class="py-2.5 px-3">$0</td><td class="py-2.5 pl-3">38%+</td></tr>
                  <tr><td class="py-2.5 pr-4 font-semibold text-white">Medical &amp; Dental Supplies</td><td class="py-2.5 px-3">5.0%</td><td class="py-2.5 px-3">~2.0%</td><td class="py-2.5 px-3">$0</td><td class="py-2.5 pl-3">35%+</td></tr>
                </tbody>
              </table>
            </div>
          </section>
        `
            : ''
        }

        ${
          tool.editorialSections
            ? `
          <div class="p-6 sm:p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-6 text-left">
            <div class="space-y-3">
              <h2 class="text-xl sm:text-2xl font-bold text-white">${escapeHtml(tool.editorialSections.introHeading)}</h2>
              ${tool.editorialSections.introParagraphs.map(p => `<p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(p)}</p>`).join('')}
            </div>

            <div class="space-y-3 pt-2">
              <h3 class="text-base font-bold text-white">${escapeHtml(tool.editorialSections.tableTitle)}</h3>
              <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60">
                <table class="w-full text-left text-xs sm:text-sm">
                  <thead class="bg-slate-900 border-b border-slate-800 text-teal-400 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      ${tool.editorialSections.tableHeaders.map(h => `<th class="px-4 py-3 sm:px-6">${escapeHtml(h)}</th>`).join('')}
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-800/60 font-mono text-xs text-slate-300">
                    ${tool.editorialSections.tableRows.map(row => `
                      <tr class="hover:bg-slate-900/40">
                        ${row.map((cell, cIdx) => `
                          <td class="px-4 py-3 sm:px-6 ${cIdx === 0 ? 'font-sans font-bold text-white' : cIdx === 1 ? 'text-teal-300 font-semibold' : ''}">
                            ${escapeHtml(cell)}
                          </td>
                        `).join('')}
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <div class="pt-6 border-t border-slate-800 space-y-4">
              <h2 class="text-lg sm:text-xl font-bold text-white">${escapeHtml(tool.editorialSections.scheduleHeading)}</h2>
              ${tool.editorialSections.scheduleParagraphs.map(p => `<p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(p)}</p>`).join('')}
              ${tool.editorialSections.scheduleBulletPoints ? `
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                  ${tool.editorialSections.scheduleBulletPoints.map(bp => `
                    <div class="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
                      <h4 class="text-xs font-bold text-teal-400 uppercase tracking-wide">${escapeHtml(bp.title)}</h4>
                      <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(bp.desc)}</p>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>

            <div class="pt-6 border-t border-slate-800 space-y-4">
              <h2 class="text-lg sm:text-xl font-bold text-white">${escapeHtml(tool.editorialSections.strategiesHeading)}</h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                ${tool.editorialSections.strategies.map((strat, sIdx) => `
                  <div class="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-start gap-3">
                    <span class="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-400 font-mono font-bold text-xs flex items-center justify-center shrink-0 border border-emerald-500/20">${sIdx + 1}</span>
                    <div class="space-y-1 text-left">
                      <h4 class="text-xs sm:text-sm font-bold text-white">${escapeHtml(strat.title)}</h4>
                      <p class="text-xs text-slate-400 leading-relaxed">${escapeHtml(strat.desc)}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `
            : tool.howItWorks
            ? `
          <div class="p-6 rounded-2xl bg-slate-900 border border-teal-500/30 space-y-4 text-left">
            <h2 class="text-xl font-bold text-white">${escapeHtml(tool.howItWorks.title)}</h2>
            <p class="text-sm text-slate-300 leading-relaxed">
              ${escapeHtml(tool.howItWorks.explanation)}
            </p>
            <div class="p-4 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-xs text-teal-300 overflow-x-auto">
              <span class="text-slate-400 font-sans block text-[11px] font-semibold mb-1 uppercase tracking-wider">Baseline Mathematical Formula:</span>
              ${escapeHtml(tool.howItWorks.formula)}
            </div>
            <div class="space-y-2 pt-2">
              <h3 class="text-xs uppercase font-bold tracking-wider text-slate-400">Standard Baseline Rates &amp; Thresholds:</h3>
              <ul class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-300">
                ${tool.howItWorks.rates
                  .map(
                    (rate) => `
                  <li class="flex items-start gap-2 bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/60">
                    <span class="w-1.5 h-1.5 rounded-full bg-teal-400 mt-1.5 shrink-0"></span>
                    <span>${escapeHtml(rate)}</span>
                  </li>
                `
                  )
                  .join('')}
              </ul>
            </div>
          </div>
        `
            : ''
        }

        <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 class="text-xl font-bold text-white">How To Use This Tool</h2>
          <ol class="list-decimal list-inside space-y-3 text-sm text-slate-300">
            ${(tool.howToSteps || []).map((step) => `<li class="leading-relaxed"><strong class="text-white">${escapeHtml(step)}</strong></li>`).join('')}
          </ol>
        </div>

        <div class="space-y-4">
          <h2 class="text-xl font-bold text-white">${escapeHtml(tool.name)} &mdash; Technical Scope &amp; Workflow</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <h3 class="text-base font-bold text-teal-400">Built for ${escapeHtml(tool.category)}</h3>
              <p class="text-xs text-slate-300 leading-relaxed">
                Designed specifically for ${escapeHtml(tool.targetAudience)} needing repeatable calculations without spreadsheets.
              </p>
            </div>
            <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <h3 class="text-base font-bold text-teal-400">${escapeHtml(tool.howItWorks?.title || `${tool.name} Ruleset`)}</h3>
              <p class="text-xs text-slate-300 leading-relaxed">
                ${escapeHtml(tool.howItWorks?.rates?.[0] || tool.howToSteps?.[0] || tool.metaDescription)}
              </p>
            </div>
            <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <h3 class="text-base font-bold text-teal-400">Margin &amp; Output Precision</h3>
              <p class="text-xs text-slate-300 leading-relaxed">
                ${escapeHtml(tool.howItWorks?.rates?.[1] || tool.howToSteps?.[1] || 'Processes every input locally in your browser with instant updates as figures change.')}
              </p>
            </div>
            <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <h3 class="text-base font-bold text-teal-400">${escapeHtml(tool.hardwareCta?.headline || 'Client-Side Browser Privacy')}</h3>
              <p class="text-xs text-slate-300 leading-relaxed">
                ${escapeHtml(tool.hardwareCta?.subtext || 'All calculations execute on your device with zero login required and zero remote data retention.')}
              </p>
            </div>
          </div>
        </div>

        ${
          ['stripe-fee-calculator', 'amazon-fba-calculator', 'ebay-fee-calculator', 'temu-seller-calculator'].includes(tool.slug)
            ? `
          <aside aria-label="Hardware & Equipment Recommendation" class="my-8 rounded-xl border border-teal-500/30 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 text-white shadow-xl">
            <div class="flex flex-col md:flex-row items-center justify-between gap-6">
              <div class="space-y-2 text-center md:text-left">
                <div class="inline-flex items-center gap-2 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-400 border border-teal-500/20">
                  Hardware for E-commerce Sellers
                </div>
                <h3 class="text-xl md:text-2xl font-bold tracking-tight text-white">
                  Selling on Amazon, eBay, or Local E-Commerce?
                </h3>
                <p class="text-sm md:text-base text-slate-300 max-w-xl">
                  Upgrade your order fulfillment with industrial thermal shipping label printers and wireless barcode scanners. Same-day dispatch across Pakistan.
                </p>
              </div>

              <div class="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
                <a
                  href="https://store.evonixtec.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="w-full sm:w-auto inline-flex items-center justify-center rounded-lg bg-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-slate-900"
                >
                  Visit Hardware Store &rarr;
                </a>
                <a
                  href="https://wa.me/923263240002?text=Hello%20Evonix,%20I%20am%20interested%20in%20Thermal%20Label%20Printers%20and%20Scanners."
                  target="_blank"
                  rel="noopener noreferrer"
                  class="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700 hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-500"
                >
                  WhatsApp Support
                </a>
              </div>
            </div>
          </aside>
        `
            : tool.hardwareCta
            ? `
          <div class="p-6 rounded-2xl bg-slate-900/90 border border-teal-500/30 space-y-3">
            <h3 class="text-xl font-bold text-white">${escapeHtml(tool.hardwareCta.headline)}</h3>
            <p class="text-sm text-slate-300 leading-relaxed">${escapeHtml(tool.hardwareCta.subtext)}</p>
            <div class="pt-2">
              <a href="${tool.hardwareCta.targetUrl}" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm transition-colors">
                ${escapeHtml(tool.hardwareCta.buttonText)} &rarr;
              </a>
            </div>
          </div>
        `
            : ''
        }

        ${
          tool.faqs && tool.faqs.length > 0
            ? `
          <div class="space-y-4 pt-4 border-t border-slate-800">
            <h2 class="text-xl font-bold text-white">Frequently Asked Questions</h2>
            <div class="space-y-3 text-sm text-slate-300">
              ${tool.faqs
                .map(
                  (f, idx) => `
                <details ${idx === 0 ? 'open' : ''} class="group p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <summary class="font-bold text-white cursor-pointer list-none flex items-center justify-between">
                    <span>${escapeHtml(f.q)}</span>
                    <span class="text-xs text-slate-500 group-open:rotate-180 transition-transform">▼</span>
                  </summary>
                  <p class="text-slate-400 leading-relaxed pt-2 border-t border-slate-800/50">${escapeHtml(f.a)}</p>
                </details>
              `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }

        <div class="pt-8 border-t border-slate-800 space-y-4 text-left">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-lg font-bold text-white">Related E-Commerce &amp; Seller Financial Tools</h2>
            <a href="/tools" class="text-xs font-semibold text-teal-400 hover:text-teal-300">View All ${totalToolCount} Business Tools &rarr;</a>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <a href="/tools/stripe-fee-calculator" class="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-teal-500/40 text-left block">
              <span class="text-[10px] font-mono font-bold text-teal-400 block uppercase">2.9% + $0.30 Rates</span>
              <strong class="text-xs text-white block mt-1">Stripe Fee Calculator</strong>
            </a>
            <a href="/tools/amazon-fba-calculator" class="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-teal-500/40 text-left block">
              <span class="text-[10px] font-mono font-bold text-teal-400 block uppercase">Pick &amp; Pack Profits</span>
              <strong class="text-xs text-white block mt-1">Amazon FBA Calculator</strong>
            </a>
            <a href="/tools/ebay-fee-calculator" class="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-teal-500/40 text-left block">
              <span class="text-[10px] font-mono font-bold text-teal-400 block uppercase">FVF &amp; Store Rates</span>
              <strong class="text-xs text-white block mt-1">eBay Fee &amp; Profit Calculator</strong>
            </a>
            <a href="/tools/temu-seller-calculator" class="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-teal-500/40 text-left block">
              <span class="text-[10px] font-mono font-bold text-teal-400 block uppercase">Cross-Border Margin</span>
              <strong class="text-xs text-white block mt-1">Temu Seller Fee Calculator</strong>
            </a>
          </div>
        </div>

        <div class="p-6 rounded-2xl bg-slate-900 border border-teal-500/30 space-y-2">
          <h3 class="text-lg font-bold text-white">Got a question? Call or WhatsApp our desk during business hours.</h3>
          <p class="text-sm text-slate-300">
            Need a customized software module, thermal printer, or industrial barcode system for your business?
          </p>
          <div class="pt-2 flex flex-wrap gap-4 items-center">
            <a href="tel:+923263240002" class="px-5 py-2.5 rounded-xl bg-teal-500 text-slate-950 font-bold text-sm hover:bg-teal-400">
              Call +92 326 324 0002
            </a>
            <a href="https://wa.me/923263240002" target="_blank" rel="noopener noreferrer" class="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-500">
              WhatsApp Us
            </a>
          </div>
        </div>
      </div>
    `,
  };

  pages.push(toolPageDef);

  if (isEtsyTrend) {
    pages.push({
      ...toolPageDef,
      route: 'etsy-trend-finder',
    });
  }
});

// Micro Invoice Generator Alias (Redirects cleanly to canonical /tools/invoice-generator)
pages.push({
  route: 'tools/micro-invoice-generator',
  title: 'Micro-Invoice & Barcode Generator | Evonix',
  description: 'Free client-side zero-database micro-invoice generator with Code128 vector barcode and multi-currency formatting for Pakistani exporters.',
  canonical: `${DOMAIN}/tools/invoice-generator`,
  isRedirect: true,
  redirectTo: 'tools/invoice-generator',
  heading: 'Global Micro-Invoice Generator & Code128 Studio',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Web Tools', url: '/tools' }, { name: 'Free Online Invoice Generator', url: '/tools/invoice-generator' }],
  bodyHtml: `
    <div class="space-y-6 text-slate-300">
      <p class="text-base sm:text-lg text-slate-200">
        Redirecting to our canonical Online Invoice &amp; Thermal Receipt Generator.
      </p>
      <a href="/tools/invoice-generator" class="inline-block px-6 py-3 rounded-xl bg-teal-500 text-slate-950 font-bold text-sm">
        Open Invoice Generator &rarr;
      </a>
    </div>
  `
});

// Portfolio
pages.push({
  route: 'portfolio',
  title: 'Client Portfolio & Case Studies | Evonix',
  description: 'Proven web development, industrial ERP, and multi-branch POS deployments delivered for exporters and retail brands across UAE and Pakistan.',
  canonical: `${DOMAIN}/portfolio`,
  heading: 'Enterprise Portfolio & Deployments',
  subheading: 'Proven Deployments in Sialkot, Pakistan & UAE',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Portfolio', url: '/portfolio' }],
  bodyHtml: `
    <div class="space-y-8 text-slate-300">
      <p class="text-base sm:text-lg leading-relaxed">
        Real software and web projects engineered with modern web standards and reliable data flows.
      </p>

      <h2 class="text-2xl font-bold text-white mt-8 mb-4">Web Platforms &amp; Export Portals</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${(PORTFOLIO_DATA.websiteClients || []).map(p => `
          <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <span class="text-xs font-bold text-teal-400 uppercase">${escapeHtml(p.industry)}</span>
            <h3 class="text-xl font-bold text-white">${escapeHtml(p.title)}</h3>
            <p class="text-sm text-slate-400">${escapeHtml(p.description)}</p>
            <div class="flex flex-wrap gap-1.5 pt-2">
              ${(p.tags || []).map((t: string) => `<span class="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <h2 class="text-2xl font-bold text-white mt-8 mb-4">Custom Software &amp; ERP Systems</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${(PORTFOLIO_DATA.softwareClients || []).map(p => `
          <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <span class="text-xs font-bold text-teal-400 uppercase">${escapeHtml(p.industry)}</span>
            <h3 class="text-xl font-bold text-white">${escapeHtml(p.title)}</h3>
            <p class="text-sm text-slate-400">${escapeHtml(p.description)}</p>
            <div class="flex flex-wrap gap-1.5 pt-2">
              ${(p.tags || []).map((t: string) => `<span class="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 mt-8">
        <h2 class="text-xl font-bold text-white">B2B Web Architecture &amp; Export SEO Guides</h2>
        <ul class="space-y-2 text-sm text-teal-400">
          <li>&bull; <a href="/blog/high-performance-landing-pages-structure-speed-seo" class="hover:underline">High-Performance Landing Pages: Structure, Speed &amp; SEO</a></li>
          <li>&bull; <a href="/blog/essential-elements-high-converting-b2b-portfolio-website" class="hover:underline">Essential Elements of a High-Converting B2B Portfolio Website</a></li>
          <li>&bull; <a href="/blog/export-seo-ranking-first-page-google-daska-road-sialkot" class="hover:underline">Export SEO Blueprint for Daska Road Sialkot Factories</a></li>
        </ul>
      </div>
    </div>
  `
});

pages.push({
  route: 'portfolio/websites',
  title: 'Export Website Case Studies | Evonix',
  description: 'Review our completed web development deployments for export manufacturers and multinational clients.',
  canonical: `${DOMAIN}/portfolio/websites`,
  heading: 'Corporate & Export Website Deployments',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Portfolio', url: '/portfolio' }, { name: 'Websites', url: '/portfolio/websites' }],
  bodyHtml: `
    <div class="space-y-6 text-slate-300">
      <p class="text-base sm:text-lg text-slate-200">
        Engineered for rapid loading, international search visibility, and mobile conversions.
      </p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${(PORTFOLIO_DATA.websiteClients || []).map(p => `
          <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <h3 class="text-lg font-bold text-white">${escapeHtml(p.title)}</h3>
            <p class="text-sm text-slate-400">${escapeHtml(p.description)}</p>
          </div>
        `).join('')}
      </div>
      <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h2 class="text-lg font-bold text-white">Recommended Web &amp; Export SEO Playbooks</h2>
        <ul class="space-y-2 text-sm text-teal-400">
          <li>&bull; <a href="/blog/high-performance-landing-pages-structure-speed-seo" class="hover:underline">High-Performance Landing Pages: Structure, Speed &amp; SEO</a></li>
          <li>&bull; <a href="/blog/essential-elements-high-converting-b2b-portfolio-website" class="hover:underline">Essential Elements of a High-Converting B2B Portfolio Website</a></li>
          <li>&bull; <a href="/blog/export-seo-ranking-first-page-google-daska-road-sialkot" class="hover:underline">Export SEO: Ranking #1 on Google for Daska Road Exporters</a></li>
        </ul>
      </div>
    </div>
  `
});

pages.push({
  route: 'portfolio/software',
  title: 'Custom POS & ERP Case Studies | Evonix',
  description: 'View live enterprise retail and factory ERP deployments engineered with offline-first synchronization.',
  canonical: `${DOMAIN}/portfolio/software`,
  heading: 'Custom POS & ERP Deployments',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Portfolio', url: '/portfolio' }, { name: 'Software', url: '/portfolio/software' }],
  bodyHtml: `
    <div class="space-y-6 text-slate-300">
      <p class="text-base sm:text-lg text-slate-200">
        Mission-critical retail point of sale and manufacturing software case studies.
      </p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${(PORTFOLIO_DATA.softwareClients || []).map(p => `
          <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <h3 class="text-lg font-bold text-white">${escapeHtml(p.title)}</h3>
            <p class="text-sm text-slate-400">${escapeHtml(p.description)}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `
});

// Legacy Flat Calculator Aliases -> Redirect strictly to Canonical /tools/[slug]
const flatCalculatorRedirects: { route: string; targetSlug: string; title: string; desc: string }[] = [
  { route: 'invoice', targetSlug: 'invoice-generator', title: 'Global Zero-Database Invoice Hub | Evonix Technologies', desc: 'Client-side invoice generator.' },
  { route: 'tiktok-shop-fee-calculator', targetSlug: 'tiktok-shop-fee-calculator', title: 'TikTok Shop Fee Calculator 2026 | Evonix Technologies', desc: 'Calculate TikTok Shop commission and net margins.' },
  { route: 'amazon-fba-fee-calculator', targetSlug: 'amazon-fba-calculator', title: 'Free Amazon FBA Calculator (Updated 2026) - Instant Profit & Fee Estimator', desc: 'Calculate accurate Amazon FBA fulfillment fees, referral rates, storage costs, and net profit margins instantly. 100% free tool for Amazon sellers.' },
  { route: 'amazon-fba-calculator', targetSlug: 'amazon-fba-calculator', title: 'Free Amazon FBA Calculator (Updated 2026) - Instant Profit & Fee Estimator', desc: 'Calculate accurate Amazon FBA fulfillment fees, referral rates, storage costs, and net profit margins instantly. 100% free tool for Amazon sellers.' },
  { route: 'ebay-fee-calculator', targetSlug: 'ebay-fee-calculator', title: 'eBay Fee & Profit Calculator 2026 | Evonix Technologies', desc: 'Calculate eBay final value fees and seller payout.' },
  { route: 'shopify-fee-calculator', targetSlug: 'shopify-fee-calculator', title: 'Shopify Fee Calculator 2026 | Evonix Technologies', desc: 'Calculate Shopify Payments processing and store margins.' },
  { route: 'amazon-fbm-calculator', targetSlug: 'amazon-fbm-calculator', title: 'Amazon FBM Fee Calculator 2026 | Evonix Technologies', desc: 'Calculate Amazon FBM merchant shipping and referral fees.' },
  { route: 'stripe-fee-calculator', targetSlug: 'stripe-fee-calculator', title: 'Free Stripe Fee Calculator (2026 Rates) - Domestic & International Payouts', desc: 'Instant Stripe processing fee calculator. Accurately calculate standard 2.9% + $0.30 rates, international card fees, and reverse payout deductions.' },
  { route: 'temu-seller-calculator', targetSlug: 'temu-seller-calculator', title: 'Temu Seller Fee Calculator 2026 | Evonix Technologies', desc: 'Calculate Temu seller margins and logistics costs.' },
  { route: 'ecommerce-calculator', targetSlug: 'ecommerce-margin-calculator', title: 'E-Commerce Margin Calculator | Evonix Technologies', desc: 'Calculate COD return buffers and net seller profit.' },
  { route: 'cbm-calculator', targetSlug: 'export-cbm-calculator', title: 'Export CBM Freight Calculator | Evonix Technologies', desc: 'Calculate ocean and air cargo CBM volume and container loading.' },
  { route: 'developer-cost-calculator', targetSlug: 'developer-cost-calculator', title: 'Developer Cost Calculator | Evonix Technologies', desc: 'Estimate custom software and app development costs.' },
  { route: 'ai-visibility-checker', targetSlug: 'ai-visibility-checker', title: 'AI Visibility & GEO Readiness Auditor | Evonix Technologies', desc: 'Check brand visibility in AI search engines and LLMs.' },
  { route: 'uk-eu-vat-calculator', targetSlug: 'uk-eu-vat-calculator', title: 'UK & EU VAT Reverse Charge Calculator | Evonix Technologies', desc: 'Calculate cross-border B2B export VAT exemptions.' },
  { route: 'us-duty-nexus-estimator', targetSlug: 'us-duty-nexus-estimator', title: 'US Customs Duty & Nexus Estimator | Evonix Technologies', desc: 'Estimate US sales tax nexus and import tariff duties.' },
  { route: 'ce-ukca-compliance-generator', targetSlug: 'ce-ukca-compliance-generator', title: 'CE & UKCA Compliance Generator | Evonix Technologies', desc: 'Generate export product compliance declarations.' },
  { route: 'export-barcode-studio', targetSlug: 'barcode-label-studio', title: 'Export Barcode & Carton Label Studio | Evonix Technologies', desc: 'Generate GS1 and Code 128 shipping labels.' },
  { route: 'printer-diagnostics', targetSlug: 'printer-diagnostics', title: 'Thermal Printer Diagnostic Engine | Evonix Technologies', desc: 'Troubleshoot 80mm ESC/POS receipt printers.' },
  { route: 'factory-network-tester', targetSlug: 'factory-network-tester', title: 'Factory Network Latency Tester | Evonix Technologies', desc: 'Benchmark premise ERP database latency and WeBOC stability.' },
  { route: 'live-repair-tracker', targetSlug: 'live-repair-tracker', title: 'Live RMA Bench Repair Tracker | Evonix Technologies', desc: 'Track hardware diagnostic lab repair progress in real time.' },
  { route: 'schema-generator', targetSlug: 'schema-generator', title: 'Advanced JSON-LD Schema Markup Generator | Evonix Technologies', desc: 'Generate valid JSON-LD structured data for BreadcrumbList, LocalBusiness, FAQs, and Products.' },
  { route: 'hs-code-lookup', targetSlug: 'hs-code-lookup', title: 'Global HS Code & Custom Duty Lookup Engine | Evonix Technologies', desc: 'Find export HS commodity codes and estimate customs tariffs for USA, EU, UK, and UAE.' },
  { route: 'trend-intelligence-suite', targetSlug: 'trend-intelligence-suite', title: 'Trend Intelligence Suite V15 | Evonix Technologies', desc: 'Multi-platform keyword trend intelligence across Google, Bing, eBay, YouTube, and Amazon.' },
  { route: 'hex-code-lookup', targetSlug: 'hs-code-lookup', title: 'Global HS Code & Custom Duty Lookup Engine | Evonix Technologies', desc: 'Find export HS commodity codes and estimate customs tariffs for USA, EU, UK, and UAE.' },
  { route: 'tools/hex-code-lookup', targetSlug: 'hs-code-lookup', title: 'Global HS Code & Custom Duty Lookup Engine | Evonix Technologies', desc: 'Find export HS commodity codes and estimate customs tariffs for USA, EU, UK, and UAE.' },
];

flatCalculatorRedirects.forEach((item) => {
  pages.push({
    route: item.route,
    title: item.title,
    description: item.desc,
    canonical: `${DOMAIN}/tools/${item.targetSlug}`,
    heading: item.title,
    breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Tools Hub', url: '/tools' }, { name: item.title, url: `/tools/${item.targetSlug}` }],
    isRedirect: true,
    redirectTo: `tools/${item.targetSlug}`,
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Web Tools', item: `${DOMAIN}/tools` },
        { '@type': 'ListItem', position: 3, name: item.title, item: `${DOMAIN}/tools/${item.targetSlug}` },
      ],
    },
    bodyHtml: `
      <div class="text-center py-12 space-y-4 text-slate-300">
        <h2 class="text-xl font-bold text-white">${escapeHtml(item.title)}</h2>
        <p class="text-slate-400">This tool has moved to our unified Tools Hub directory.</p>
        <a href="/tools/${item.targetSlug}" class="inline-block px-6 py-3 rounded-xl bg-teal-500 text-slate-950 font-bold text-sm hover:bg-teal-400">
          Open Official Tool Page &rarr;
        </a>
      </div>
    `
  });
});

pages.push({
  route: 'tools/ai-trip-planner',
  title: 'Free AI Trip Itinerary Planner | Evonix',
  description: 'Free AI travel itinerary generator. Enter your destination, budget, and days to generate an instant day-wise vacation schedule with food spots & costs.',
  canonical: `${DOMAIN}/tools/ai-trip-planner`,
  heading: 'Free AI Trip Planner & Travel Schedule Engine',
  subheading: 'Instant Day-by-Day Vacation Itinerary Generator with Cost Estimates',
  breadcrumb: [
    { name: 'Home', url: '/' },
    { name: 'Web Tools', url: '/tools' },
    { name: 'AI Trip Planner', url: '/tools/ai-trip-planner' }
  ],
  schemaType: 'SoftwareApplication',
  schemaJson: {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'AI Trip Planner',
        url: `${DOMAIN}/tools/ai-trip-planner`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'All',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        description: 'Free AI travel itinerary generator. Enter your destination, budget, and days to generate an instant day-wise vacation schedule with food spots & costs.',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: DOMAIN,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Web Tools',
            item: `${DOMAIN}/tools`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'AI Trip Planner',
            item: `${DOMAIN}/tools/ai-trip-planner`,
          },
        ],
      },
    ],
  },
  bodyHtml: `
    <div class="space-y-6 text-slate-300">
      <p class="text-base sm:text-lg text-white font-medium">
        Planning a vacation should be simple, not stressful. Our free AI trip planner generates an instant day-wise schedule in 30 seconds based on your destination, days, and budget.
      </p>
      <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3">
        <h3 class="text-xl font-bold text-white">Explore More Business &amp; Export Tools</h3>
        <p class="text-sm text-slate-300">Browse all ${totalToolCount} free browser calculators and export utilities built by Evonix Technologies.</p>
        <a href="/tools" class="inline-block px-6 py-2.5 rounded-lg bg-teal-500 text-slate-950 font-bold text-sm hover:bg-teal-400">
          Browse All Free Tools &rarr;
        </a>
      </div>
    </div>
  `
});

pages.push({
  route: 'installation-guide',
  title: 'Evonix Hisaab Pro Installation & Setup Guide (Windows Offline ERP & POS)',
  description: 'Step-by-step installation, license activation, and 80mm thermal printer setup guide for Evonix Hisaab Pro desktop ERP & POS software.',
  canonical: `${DOMAIN}/installation-guide`,
  heading: 'Evonix Hisaab Pro Installation & Setup Guide',
  subheading: 'Windows Offline ERP & POS Setup, License Key Activation & 80mm Thermal Printer Configuration',
  breadcrumb: [
    { name: 'Home', url: '/' },
    { name: 'Guides', url: '/guides' },
    { name: 'Evonix Hisaab Pro Installation & Setup Guide', url: '/installation-guide' }
  ],
  bodyHtml: `
    <article class="space-y-6 text-slate-300">
      <p class="text-base sm:text-lg leading-relaxed">
        Evonix Technologies web apps and POS utilities run as Progressive Web Applications (PWA). You can install them directly to your Windows desktop, macOS dock, Android home screen, or iPhone.
      </p>
      <h2 class="text-2xl font-bold text-white mt-8 mb-4">Installation Instructions</h2>
      <ul class="space-y-3">
        <li class="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <strong class="text-white block mb-1">Chrome or Edge on Windows / macOS:</strong>
          Click the install icon in your browser address bar or open the menu and choose &quot;Install App&quot;.
        </li>
        <li class="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <strong class="text-white block mb-1">Safari on iOS / iPhone:</strong>
          Tap the Share button at the bottom of the screen, scroll down, and select &quot;Add to Home Screen&quot;.
        </li>
        <li class="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <strong class="text-white block mb-1">Android Chrome:</strong>
          Tap the three dots in the top right corner and tap &quot;Add to Home screen&quot; or &quot;Install app&quot;.
        </li>
      </ul>
    </article>
  `
});

// Policies
pages.push({
  route: 'privacy-policy',
  title: 'Privacy Policy | Evonix Technologies',
  description: 'Official privacy policy and data governance practices of Evonix Technologies, including Google AdSense and third-party advertising disclosures.',
  canonical: `${DOMAIN}/privacy-policy`,
  heading: 'Privacy Policy & Data Safety Declaration',
  subheading: 'Effective Date: November 2026 • M/s. Evonix Technologies (Registered with Sialkot Chamber of Commerce)',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Privacy Policy', url: '/privacy-policy' }],
  bodyHtml: `
    <div class="prose prose-invert max-w-none space-y-6 text-slate-300">
      <p class="text-base leading-relaxed">
        At M/s. Evonix Technologies (Registered with Sialkot Chamber of Commerce, Kotli Behram, Khadim Ali Road, Street No. 3, Sialkot, Pakistan), we engineer software and business productivity utilities with a strict privacy-first architecture. This policy details how our web platforms, tools, and calculators handle user data in full alignment with Google AdSense, GDPR, and international data standards.
      </p>

      <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h2 class="text-xl font-bold text-white">1. Zero-Cloud Client-Side Privacy Guarantee</h2>
        <p class="text-sm leading-relaxed text-slate-300">
          All client-facing fee calculators, margin tools, and invoice generators execute 100% client-side inside your browser sandbox. Numerical inputs, product values, fee breakdowns, and export carton dimensions remain strictly on your device and are never transmitted to external databases without your explicit manual export command.
        </p>
      </div>

      <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h2 class="text-xl font-bold text-white">2. Google AdSense &amp; Third-Party Advertising Disclosures</h2>
        <p class="text-sm leading-relaxed text-slate-300">
          We may partner with third-party advertising networks, including Google AdSense, to serve advertisements when you visit our website.
        </p>
        <ul class="list-disc pl-5 space-y-2 text-sm text-slate-300">
          <li><strong>Cookies &amp; Ad Serving:</strong> Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites on the Internet.</li>
          <li><strong>DoubleClick DART Cookie:</strong> Google's use of advertising cookies enables it and its partners to serve ads to our users based on their visits to our sites and/or other sites on the Internet.</li>
          <li><strong>Personalized Advertising Opt-Out:</strong> Users may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" class="text-teal-400 font-bold hover:underline">Google Ads Settings (https://www.google.com/settings/ads)</a> or through the Network Advertising Initiative / Digital Advertising Alliance at <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" class="text-teal-400 font-bold hover:underline">www.aboutads.info</a>.</li>
        </ul>
      </div>

      <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h2 class="text-xl font-bold text-white">3. Analytics &amp; Performance Telemetry</h2>
        <p class="text-sm leading-relaxed text-slate-300">
          We use aggregated, anonymous telemetry solely to monitor server latency and tool uptime. We NEVER collect, monitor, or store sensitive personal financial information, credit card numbers, or banking credentials.
        </p>
      </div>

      <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h2 class="text-xl font-bold text-white">4. User Rights, Data Portability &amp; Inquiries</h2>
        <p class="text-sm leading-relaxed text-slate-300">
          Under applicable data protection laws, you hold the right to access, rectify, or request permanent deletion of any quotation service records. For inquiries, contact our Data Privacy Officer:
        </p>
        <div class="text-xs text-slate-400 font-mono space-y-1 pt-2 border-t border-slate-800">
          <p>Company: M/s. Evonix Technologies &middot; Registered with Sialkot Chamber of Commerce</p>
          <p>Operating Location: Kotli Behram, Khadim Ali Road, Street No. 3, Sialkot, Pakistan</p>
          <p>Privacy Email: privacy@evonixtec.com | Security Desk: security@evonixtec.com | Phone: +92 326 324 0002</p>
          <p class="text-teal-400 font-bold">Got a question? Call or WhatsApp our desk during business hours.</p>
        </div>
      </div>
    </div>
  `
});

pages.push({
  route: 'disclaimer',
  title: 'Financial & Fee Disclaimer | Evonix',
  description: 'Official financial and e-commerce calculator disclaimer for Evonix Technologies tools.',
  canonical: `${DOMAIN}/disclaimer`,
  heading: 'Financial & E-Commerce Fee Disclaimer',
  subheading: 'Effective Date: November 2026 • Informational & Educational Notice',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Disclaimer', url: '/disclaimer' }],
  bodyHtml: `
    <div class="prose prose-invert max-w-none space-y-6 text-slate-300">
      <p class="text-base leading-relaxed">
        This official disclaimer clarifies the informational nature of all fee calculators, margin estimators, and export tools published by Evonix Technologies. Please review this notice prior to making commercial business decisions based on automated calculations.
      </p>

      <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h2 class="text-xl font-bold text-white">1. Informational &amp; Educational Estimates Only</h2>
        <p class="text-sm leading-relaxed text-slate-300">
          All e-commerce profit, processing fee, and payout calculators provided across evonixtec.com and tools.evonixtec.com (including Stripe, Amazon FBA, Amazon FBM, eBay, Temu, Etsy, PayPal, and TikTok Shop tools) are offered exclusively for general informational, planning, and educational purposes. Calculations represent mathematical simulations based on publicly documented fee schedules and user-submitted inputs. They are not binding financial commitments.
        </p>
      </div>

      <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h2 class="text-xl font-bold text-white">2. Independent Company — Zero Third-Party Affiliation</h2>
        <p class="text-sm leading-relaxed text-slate-300">
          M/s. Evonix Technologies (Registered with Sialkot Chamber of Commerce) is an independent software development and IT company headquartered at Kotli Behram, Khadim Ali Road, Street No. 3, Sialkot, Pakistan. We are NOT affiliated, endorsed, sponsored, authorized, or in any way officially connected with Stripe, Inc., Amazon.com, Inc., eBay Inc., Temu (PDD Holdings), PayPal Holdings, Inc., Etsy, Inc., ByteDance / TikTok, or any of their subsidiaries or affiliates. All brand names and trademarks belong exclusively to their respective owners and are used strictly under nominative fair use to describe the platform for which the calculation formula applies.
        </p>
      </div>

      <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h2 class="text-xl font-bold text-white">3. Rate Adjustments &amp; Merchant Verification</h2>
        <p class="text-sm leading-relaxed text-slate-300">
          Payment processors and marketplaces regularly modify baseline interchange rates, cross-border settlement fees, dispute charges, and seasonal storage fees. Users must confirm actual transaction charges with their official merchant account dashboards. Evonix Technologies assumes no liability for variations between modeled estimates and actual platform debits.
        </p>
      </div>

      <div class="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h2 class="text-xl font-bold text-white">4. No Financial, Legal, or Tax Advice</h2>
        <p class="text-sm leading-relaxed text-slate-300">
          Calculations and commentary do not constitute financial, legal, tax, or investment advice. For formal tax compliance, nexus determinations, or VAT filings, consult a certified tax professional or licensed accountant.
        </p>
        <div class="text-xs text-slate-400 font-mono space-y-1 pt-2 border-t border-slate-800">
          <p>M/s. Evonix Technologies &bull; Registered with Sialkot Chamber of Commerce &bull; Kotli Behram, Khadim Ali Road, Street No. 3, Sialkot, Pakistan</p>
          <p>Official Email: info@evonixtec.com • Support: support@evonixtec.com • Direct Phone / WhatsApp: +92 326 324 0002</p>
          <p class="text-teal-400 font-bold">Got a question? Call or WhatsApp our desk during business hours.</p>
        </div>
      </div>
    </div>
  `
});

pages.push({
  route: 'terms-and-conditions',
  title: 'Terms and Conditions | Evonix',
  description: 'Standard terms of service, software delivery milestones, and repair agreements for Evonix Technologies.',
  canonical: `${DOMAIN}/terms-and-conditions`,
  heading: 'Terms and Conditions',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Terms and Conditions', url: '/terms-and-conditions' }],
  bodyHtml: `<p class="text-slate-300">Clear, fair commercial terms covering software deliverables, milestones, and bench repair diagnostics.</p>`
});

pages.push({
  route: 'warranty-policy',
  title: 'Hardware Warranty Policy | Evonix',
  description: 'Official warranty policy covering hardware repairs, POS terminal components, and on-site servicing by Evonix Technologies in Sialkot.',
  canonical: `${DOMAIN}/warranty-policy`,
  heading: 'Hardware & Service Warranty Policy',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Warranty Policy', url: '/warranty-policy' }],
  bodyHtml: `<div class="space-y-4 text-slate-300"><p>Comprehensive warranty coverage on motherboard repairs, thermal components, and touch POS terminals.</p><p class="text-sm">Warranty &amp; RMA Support Email: <a href="mailto:support@evonixtec.com" class="text-teal-400 font-bold hover:underline">support@evonixtec.com</a></p></div>`
});

pages.push({
  route: 'mobile-policy',
  title: 'Mobile & Play Store Policy | Evonix',
  description: 'Official mobile application usage, client-side processing, and Play Store compliance policy for Evonix Technologies tools.',
  canonical: `${DOMAIN}/mobile-policy`,
  heading: 'Mobile & App Store Compliance Policy',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Mobile Policy', url: '/mobile-policy' }],
  bodyHtml: `<div class="space-y-4 text-slate-300"><p>Evonix utility tools process calculations locally on your device without collecting personal files, contacts, or payment data.</p><p class="text-sm">Support Desk: <a href="mailto:support@evonixtec.com" class="text-teal-400 font-bold hover:underline">support@evonixtec.com</a></p></div>`
});

pages.push({
  route: 'data-safety',
  title: 'Data Safety Declaration | Evonix',
  description: 'Client-side zero-cloud data safety declaration for Evonix business tools, POS systems, and web utilities.',
  canonical: `${DOMAIN}/data-safety`,
  heading: 'Data Safety & Zero-Cloud Declaration',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Data Safety', url: '/data-safety' }],
  bodyHtml: `<div class="space-y-4 text-slate-300"><p>All calculators, invoice generators, and diagnostic checks run strictly on your device with zero external data transmission.</p><p class="text-sm">Privacy Inquiries: <a href="mailto:privacy@evonixtec.com" class="text-teal-400 font-bold hover:underline">privacy@evonixtec.com</a></p></div>`
});

// Locations
pages.push({
  route: 'locations',
  title: 'Regional Hubs: Daska & Wazirabad | Evonix',
  description: 'Direct on-site IT dispatch and hardware repair support across Daska, Sambrial Dry Port, and Wazirabad industrial zones.',
  canonical: `${DOMAIN}/locations`,
  heading: 'Regional Industrial Hubs & On-Site Support',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Locations', url: '/locations' }],
  bodyHtml: `
    <div class="space-y-6 text-slate-300">
      <p class="text-base sm:text-lg text-slate-200">
        Direct on-site corporate technician dispatch and diagnostic lab support across regional manufacturing centers.
      </p>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 my-6">
        ${(Object.keys(LOCAL_CITIES) as (keyof typeof LOCAL_CITIES)[]).map(c => `
          <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 class="text-xl font-bold text-white">${escapeHtml(LOCAL_CITIES[c].name)}</h2>
            <p class="text-xs text-slate-400">${escapeHtml(LOCAL_CITIES[c].tagline)}</p>
            <a href="/locations/${c}" class="text-teal-400 text-xs font-bold hover:underline inline-block mt-2">View ${LOCAL_CITIES[c].name} Support &rarr;</a>
          </div>
        `).join('')}
      </div>
    </div>
  `
});

// Matrix of City & Services (All Regional Hubs & Diagnostic Centers)
const citySlugs = Object.keys(LOCAL_CITIES) as (keyof typeof LOCAL_CITIES)[];
const enterpriseLocationServices: (keyof typeof CLUSTER_SERVICES)[] = Object.keys(CLUSTER_SERVICES) as (keyof typeof CLUSTER_SERVICES)[];

citySlugs.forEach((city) => {
  const cityData = LOCAL_CITIES[city];
  const cityCanonical = `${DOMAIN}/locations/${city}`;
  const cityFaqs = enterpriseLocationServices
    .map((svc) => getClusterData(city, svc).localFaqs?.[0])
    .filter((f): f is { q: string; a: string } => Boolean(f));
  pages.push({
    route: `locations/${city}`,
    title: formatConciseTitle(`${cityData.name} IT Services, ERP & POS | Evonix`, ' | Evonix', 58),
    description: `${cityData.tagline} Offline POS, custom software, and hardware support serving ${cityData.name} from our Sialkot engineering hub.`,
    canonical: cityCanonical,
    heading: `${cityData.name} IT Services & Industrial Support`,
    subheading: `${cityData.urduName} · Typical Dispatch ETA: ${cityData.dispatchEtaMinutes}`,
    breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Locations', url: '/locations' }, { name: cityData.name, url: `/locations/${city}` }],
    schemaType: 'WebPage',
    schemaJson: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          name: `${cityData.name} Industrial IT, ERP & POS Services`,
          provider: { '@id': `${DOMAIN}/#organization` },
          areaServed: { '@type': 'City', name: cityData.name },
          url: cityCanonical,
          description: `${cityData.tagline} ${cityData.localSolutionNote}`,
        },
        ...(cityFaqs.length > 0
          ? [
              {
                '@type': 'FAQPage',
                mainEntity: cityFaqs.map((f) => ({
                  '@type': 'Question',
                  name: f.q,
                  acceptedAnswer: { '@type': 'Answer', text: f.a },
                })),
              },
            ]
          : []),
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Locations', item: `${DOMAIN}/locations` },
            { '@type': 'ListItem', position: 3, name: cityData.name, item: cityCanonical },
          ],
        },
      ],
    },
    bodyHtml: `
      <div class="space-y-8 text-slate-300">
        <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <h2 class="text-xl font-bold text-white">Industrial IT Support in ${escapeHtml(cityData.name)}</h2>
          <p class="text-base text-slate-200 leading-relaxed">${escapeHtml(cityData.tagline)}</p>
          <p class="text-sm text-slate-400 leading-relaxed">
            Our field engineering team operates across the Sialkot&ndash;${escapeHtml(cityData.name)} industrial corridor (${escapeHtml(cityData.distanceFromHQLab)} from our Kotli Behram workshop, typical on-site arrival ${escapeHtml(cityData.dispatchEtaMinutes)}).
          </p>
          <div class="flex flex-wrap gap-2 pt-2 text-xs font-semibold">
            <span class="px-3 py-1 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20">Postal Code: ${escapeHtml(cityData.postalCode)}</span>
            <span class="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">Distance: ${escapeHtml(cityData.distanceFromHQLab)}</span>
            <span class="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Typical ETA: ${escapeHtml(cityData.dispatchEtaMinutes)}</span>
          </div>
        </div>

        <div class="space-y-4">
          <h2 class="text-xl font-bold text-white">Local Technical Challenges &amp; Engineering Focus</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <h3 class="text-base font-bold text-red-400">Common Operational Bottlenecks</h3>
              <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(cityData.infraChallenge)}</p>
            </div>
            <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <h3 class="text-base font-bold text-teal-400">How Evonix Solves This</h3>
              <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(cityData.localSolutionNote)}</p>
            </div>
          </div>
        </div>

        <div class="space-y-4">
          <h2 class="text-xl font-bold text-white">Key Commercial Hubs We Serve in ${escapeHtml(cityData.name)}</h2>
          <ul class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-300">
            ${cityData.keyCommercialHubs.map(hub => `
              <li class="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-teal-400"></span>
                <span>${escapeHtml(hub)}</span>
              </li>
            `).join('')}
          </ul>
        </div>

        <div class="space-y-4">
          <h2 class="text-xl font-bold text-white">5 Dedicated Services in ${escapeHtml(cityData.name)}</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${enterpriseLocationServices.map(svc => {
              const c = getClusterData(city, svc);
              return `
              <a href="/locations/${city}/${svc}" class="p-4 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 hover:text-teal-400 text-sm font-semibold transition-colors block space-y-1">
                <div class="text-teal-400 font-bold">${escapeHtml(CLUSTER_SERVICES[svc].shortName)} in ${escapeHtml(cityData.name)}</div>
                <div class="text-xs text-slate-400 line-clamp-2">${escapeHtml(c.headline)}</div>
              </a>
            `;
            }).join('')}
          </div>
        </div>

        ${cityData.industrialScenarios && cityData.industrialScenarios.length > 0 ? `
          <div class="space-y-4 pt-4 border-t border-slate-800">
            <h2 class="text-xl font-bold text-white">Core Sector Coverage in ${escapeHtml(cityData.name)}</h2>
            <div class="space-y-4">
              ${cityData.industrialScenarios.map(sc => `
                <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <h3 class="font-bold text-white text-base">${escapeHtml(sc.title)}</h3>
                    <span class="text-xs text-teal-400">${escapeHtml(sc.sector)}</span>
                  </div>
                  <p class="text-xs text-slate-400">${escapeHtml(sc.serviceScope)}</p>
                  <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(sc.workflowSummary)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${cityFaqs.length > 0 ? `
          <div class="space-y-4 pt-4 border-t border-slate-800">
            <h2 class="text-xl font-bold text-white">${escapeHtml(cityData.name)} Frequently Asked Questions</h2>
            <div class="space-y-3 text-sm text-slate-300">
              ${cityFaqs.map(f => `
                <div class="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1.5">
                  <h3 class="font-bold text-white">${escapeHtml(f.q)}</h3>
                  <p class="text-xs text-slate-400 leading-relaxed">${escapeHtml(f.a)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="p-6 rounded-2xl bg-slate-900 border border-teal-500/30 space-y-2">
          <h3 class="text-lg font-bold text-white">Got a question? Call or WhatsApp our desk during business hours.</h3>
          <p class="text-sm text-slate-300">
            Direct engineering consultation &amp; on-site deployment support in ${escapeHtml(cityData.name)}.
          </p>
          <div class="pt-2 flex flex-wrap gap-4 items-center">
            <a href="tel:+923263240002" class="px-5 py-2.5 rounded-xl bg-teal-500 text-slate-950 font-bold text-sm hover:bg-teal-400">
              Call +92 326 324 0002
            </a>
            <a href="https://wa.me/923263240002" target="_blank" rel="noopener noreferrer" class="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-500">
              WhatsApp Dispatch
            </a>
          </div>
        </div>
      </div>
    `
  });

  enterpriseLocationServices.forEach((svc) => {
    const serviceData = CLUSTER_SERVICES[svc];
    const cluster = getClusterData(city, svc);
    const subCanonical = `${DOMAIN}/locations/${city}/${svc}`;
    pages.push({
      route: `locations/${city}/${svc}`,
      title: cluster.metaTitle,
      description: cluster.metaDescription,
      canonical: subCanonical,
      heading: `${serviceData.name} in ${cityData.name}`,
      subheading: cluster.subheadline,
      breadcrumb: [
        { name: 'Home', url: '/' },
        { name: 'Locations', url: '/locations' },
        { name: cityData.name, url: `/locations/${city}` },
        { name: serviceData.name, url: `/locations/${city}/${svc}` }
      ],
      schemaType: 'WebPage',
      schemaJson: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Service',
            name: `${serviceData.name} in ${cityData.name}`,
            provider: { '@id': `${DOMAIN}/#organization` },
            areaServed: { '@type': 'City', name: cityData.name },
            url: subCanonical,
            description: cluster.metaDescription,
          },
          {
            '@type': 'FAQPage',
            mainEntity: cluster.localFaqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
              { '@type': 'ListItem', position: 2, name: 'Locations', item: `${DOMAIN}/locations` },
              { '@type': 'ListItem', position: 3, name: cityData.name, item: `${DOMAIN}/locations/${city}` },
              { '@type': 'ListItem', position: 4, name: serviceData.name, item: subCanonical },
            ],
          },
        ],
      },
      bodyHtml: `
        <div class="space-y-8 text-slate-300">
          <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 class="text-xl font-bold text-white">${escapeHtml(cluster.headline)}</h2>
            <p class="text-base text-slate-200 leading-relaxed">${escapeHtml(cluster.heroPitch)}</p>
            <p class="text-sm text-slate-400 leading-relaxed">${escapeHtml(cluster.industrialBenefit)}</p>
            <p class="text-xs text-slate-400 pt-2">
              Serving ${escapeHtml(cityData.name)} (Postal Code ${escapeHtml(cityData.postalCode)}, ${escapeHtml(cityData.distanceFromHQLab)} from our Sialkot engineering hub) &middot;
              <a href="/locations/${city}" class="text-teal-400 hover:underline font-semibold">All ${escapeHtml(cityData.name)} IT Services &rarr;</a>
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <h3 class="text-sm font-bold text-white">Key ${escapeHtml(cityData.name)} Commercial Zones Covered</h3>
              <ul class="space-y-1 text-slate-300">
                ${cityData.keyCommercialHubs.map((hub) => `<li>&bull; ${escapeHtml(hub)}</li>`).join('')}
              </ul>
            </div>
            <div class="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <h3 class="text-sm font-bold text-white">Local ${escapeHtml(cityData.name)} Deployment Context</h3>
              <p class="text-slate-300 leading-relaxed">${escapeHtml(cityData.infraChallenge)}</p>
              <p class="text-teal-300 leading-relaxed">${escapeHtml(cityData.localSolutionNote)}</p>
            </div>
          </div>

          <div class="space-y-4">
            <h2 class="text-xl font-bold text-white">Technical Service Specifications</h2>
            <ul class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-300">
              ${serviceData.detailedSpecs.map(spec => `
                <li class="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-2">
                  <span class="w-2 h-2 rounded-full bg-teal-400 mt-1.5 flex-shrink-0"></span>
                  <span class="text-xs leading-relaxed">${escapeHtml(spec)}</span>
                </li>
              `).join('')}
            </ul>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div class="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span class="text-slate-400 block font-semibold">Turnaround Time</span>
              <span class="text-white font-bold">${escapeHtml(serviceData.turnaroundTime)}</span>
            </div>
            <div class="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span class="text-slate-400 block font-semibold">Pricing Terms</span>
              <span class="text-white font-bold">${escapeHtml(serviceData.startingPrice)}</span>
            </div>
            <div class="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span class="text-slate-400 block font-semibold">Service Coverage</span>
              <span class="text-white font-bold">${escapeHtml(serviceData.warranty)}</span>
            </div>
          </div>

          ${cluster.localFaqs && cluster.localFaqs.length > 0 ? `
            <div class="space-y-4 pt-4 border-t border-slate-800">
              <h2 class="text-xl font-bold text-white">Frequently Asked Questions in ${escapeHtml(cityData.name)}</h2>
              <div class="space-y-4 text-sm text-slate-300">
                ${cluster.localFaqs.map(f => `
                  <div class="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                    <h3 class="font-bold text-white">${escapeHtml(f.q)}</h3>
                    <p class="text-slate-400 leading-relaxed">${escapeHtml(f.a)}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div class="p-6 rounded-2xl bg-slate-900 border border-teal-500/30 space-y-2">
            <h3 class="text-lg font-bold text-white">Got a question? Call or WhatsApp our desk during business hours.</h3>
            <p class="text-sm text-slate-300">
              Direct field engineering team serving ${escapeHtml(cityData.name)} (${escapeHtml(cityData.dispatchEtaMinutes)} typical dispatch ETA).
            </p>
            <div class="pt-2 flex flex-wrap gap-4 items-center">
              <a href="tel:+923263240002" class="px-5 py-2.5 rounded-xl bg-teal-500 text-slate-950 font-bold text-sm hover:bg-teal-400">
                Call +92 326 324 0002
              </a>
              <a href="https://wa.me/923263240002" target="_blank" rel="noopener noreferrer" class="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-500">
                WhatsApp Dispatch
              </a>
            </div>
          </div>
        </div>
      `
    });
  });
});

// Guides & Blogs Hub (70 B2B/Software Guides; Hardware Repair articles live on store.evonixtec.com)
pages.push({
  route: 'guides',
  title: 'Retail & Technical Guides | Evonix',
  description: 'Practical technical guides by Evonix engineers covering offline POS management, Sialkot factory ERPs, web architecture, and retail workflows.',
  canonical: `${DOMAIN}/guides`,
  heading: 'Tech Blogs, ERP Blueprints & Retail Guides',
  subheading: `${B2B_BLOGS.length} Software, ERP, POS & Export Articles by Evonix Engineers`,
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Guides & Blogs', url: '/guides' }],
  bodyHtml: `
    <div class="space-y-8 text-slate-300">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <p class="text-base sm:text-lg text-slate-200 max-w-2xl">
          Practical diagnostics, software blueprints, ERP workflows, and export SEO playbooks.
        </p>
        <a href="https://store.evonixtec.com/hardware-repair" class="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-teal-400 text-xs font-bold hover:border-teal-500">
          Hardware &amp; Printer Repair Guides (Evonix Store) &rarr;
        </a>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${B2B_BLOGS.map(b => `
          <article class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 flex flex-col justify-between">
            <div>
              <span class="text-xs font-bold text-teal-400 uppercase">${escapeHtml(b.categoryLabel || b.category)}</span>
              <h2 class="text-lg font-bold text-white mt-1 mb-2">
                <a href="/blog/${b.slug}" class="hover:text-teal-400">${escapeHtml(b.title)}</a>
              </h2>
              <p class="text-xs text-slate-400 line-clamp-3">${escapeHtml(b.excerpt || '')}</p>
            </div>
            <div class="pt-4 border-t border-slate-800 text-xs text-slate-500 flex items-center justify-between">
              <span>${escapeHtml(b.publishedDate || '2026-10')}</span>
              <a href="/blog/${b.slug}" class="text-teal-400 font-bold hover:underline">Read Guide &rarr;</a>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  `
});

// ==========================================
// 2. B2B Blogs on www (70) + Hardware Blog Redirects to store.evonixtec.com (34)
// ==========================================
ALL_BLOGS.forEach((blog) => {
  const isStoreBlog = blog.category === 'hardware-repair';
  if (isStoreBlog) {
    const storeBlogUrl = `https://store.evonixtec.com/blog/${blog.slug}`;
    pages.push({
      route: `blog/${blog.slug}`,
      title: formatConciseTitle(blog.title, ' | Evonix Store', 58),
      description: blog.metaDescription || blog.excerpt || blog.title,
      canonical: storeBlogUrl,
      isRedirect: true,
      redirectTo: storeBlogUrl,
      heading: blog.title,
      breadcrumb: [
        { name: 'Evonix Store', url: 'https://store.evonixtec.com/' },
        { name: 'Hardware Repair', url: 'https://store.evonixtec.com/hardware-repair' },
        { name: blog.title, url: storeBlogUrl }
      ],
      bodyHtml: `
        <div class="space-y-4 text-slate-300">
          <p class="text-base text-slate-200">This hardware repair guide is published on the Evonix Hardware Store portal.</p>
          <a href="${storeBlogUrl}" class="inline-block px-5 py-2.5 rounded-lg bg-teal-500 text-slate-950 font-bold text-sm">
            Read on store.evonixtec.com &rarr;
          </a>
        </div>
      `
    });
    return;
  }
  const contentHtml = formatMarkdownToHtml(blog.content);
  const blogCanonical = `${DOMAIN}/blog/${blog.slug}`;
  const blogImage = blog.imageUrl
    ? blog.imageUrl.startsWith('http')
      ? blog.imageUrl
      : `${DOMAIN}${blog.imageUrl.startsWith('/') ? '' : '/'}${blog.imageUrl}`
    : `${DOMAIN}/og-image-v2.jpg`;
  const blogPostingNode = {
    '@type': 'BlogPosting',
    '@id': `${blogCanonical}#article`,
    headline: blog.title,
    description: blog.excerpt || blog.title,
    image: blogImage,
    datePublished: blog.publishedDate || '2026-10-01',
    dateModified: BUILD_LAST_UPDATED_DATE,
    keywords: Array.isArray(blog.targetKeywords) ? blog.targetKeywords.join(', ') : '',
    author: {
      '@type': 'Person',
      name: blog.author?.name || 'Evonix Technologies Engineering Team'
    },
    publisher: {
      '@type': 'Organization',
      name: 'Evonix Technologies',
      url: DOMAIN
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': blogCanonical
    }
  };
  const effectiveBlogFaqs =
    blog.faqs && blog.faqs.length > 0 ? blog.faqs : buildBlogFallbackFaqs(blog);
  const blogSchemaJson = {
    '@context': 'https://schema.org',
    '@graph': [
      blogPostingNode,
      {
        '@type': 'FAQPage',
        '@id': `${blogCanonical}#faq`,
        mainEntity: effectiveBlogFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  const resolveBlogInternalHref = (target: string): string => {
    if (target === 'erp-pos-software') return '/services/erp-pos-software';
    if (target === 'custom-software-development') return '/services/custom-software-development';
    if (target === 'web-ecommerce-development') return '/services/web-ecommerce-development';
    if (target === 'software-pos') return '/services/erp-pos-software';
    if (target === 'sialkot-export-erp') return '/sialkot-industrial-export-erp';
    if (target === 'products') return '/products';
    if (target === 'portfolio') return '/portfolio';
    if (target.startsWith('/')) return target;
    return `/${target}`;
  };

  pages.push({
    route: `blog/${blog.slug}`,
    title: formatConciseTitle(blog.title),
    description: blog.metaDescription || blog.excerpt || blog.title,
    canonical: `${DOMAIN}/blog/${blog.slug}`,
    heading: blog.title,
    subheading: `${blog.categoryLabel || blog.category} &bull; ${blog.readTime || '6 min read'} &bull; Published ${blog.publishedDate || '2026-10-01'}`,
    breadcrumb: [
      { name: 'Home', url: '/' },
      { name: 'Guides', url: '/guides' },
      { name: blog.title, url: `/blog/${blog.slug}` }
    ],
    schemaType: 'BlogPosting',
    schemaJson: blogSchemaJson,
    bodyHtml: `
      <div class="space-y-6">
        <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-slate-300 text-sm leading-relaxed">
          <strong class="text-white block mb-1">Key Summary:</strong>
          ${escapeHtml(blog.excerpt || '')}
        </div>

        <div class="prose prose-invert max-w-none text-slate-300">
          ${contentHtml}
        </div>

        ${
          blog.diagnosticTable && blog.diagnosticTable.rows.length > 0
            ? `
          <section class="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-left">
            <h2 class="text-xl font-bold text-white">${escapeHtml(blog.diagnosticTable.title)}</h2>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs sm:text-sm text-slate-300">
                <thead>
                  <tr class="border-b border-slate-700 text-slate-200">
                    <th class="py-2.5 pr-4">Observed Symptom</th>
                    <th class="py-2.5 px-3">Likely Faulty Rail / Component</th>
                    <th class="py-2.5 px-3">Bench Diagnostic Check</th>
                    <th class="py-2.5 pl-3">Chip-Level Repair Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-800">
                  ${blog.diagnosticTable.rows
                    .map(
                      (row) => `
                    <tr class="align-top">
                      <td class="py-2.5 pr-4 font-semibold text-white">${escapeHtml(row.symptom)}</td>
                      <td class="py-2.5 px-3">${escapeHtml(row.likelyComponent)}</td>
                      <td class="py-2.5 px-3 font-mono text-xs">${escapeHtml(row.diagnosticCheck)}</td>
                      <td class="py-2.5 pl-3">${escapeHtml(row.repairAction)}</td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </section>
        `
            : ''
        }

        ${
          blog.highlightCta
            ? `
          <section class="p-6 rounded-2xl bg-[#FAFAF9] border border-[#E5E7EB] space-y-4 text-left">
            <p class="text-xs font-semibold text-[#C81E1E]">${escapeHtml(blog.highlightCta.badge)}</p>
            <h2 class="text-xl font-bold text-slate-900">${escapeHtml(blog.highlightCta.heading)}</h2>
            <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(blog.highlightCta.description)}</p>
            <div class="flex flex-wrap gap-3">
              <a href="${blog.highlightCta.primaryHref}" class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#C81E1E] text-white font-semibold text-xs sm:text-sm">
                ${escapeHtml(blog.highlightCta.primaryLabel)} &rarr;
              </a>
              <a href="${blog.highlightCta.secondaryHref}" class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-white border border-[#E5E7EB] text-slate-900 font-semibold text-xs sm:text-sm">
                ${escapeHtml(blog.highlightCta.secondaryLabel)} &rarr;
              </a>
            </div>
          </section>
        `
            : ''
        }

        ${
          effectiveBlogFaqs.length > 0
            ? `
          <section id="faq" class="space-y-4 pt-4 border-t border-slate-800 text-left">
            <h2 class="text-xl font-bold text-white">Frequently Asked Questions</h2>
            <div class="space-y-3 text-sm text-slate-300">
              ${effectiveBlogFaqs
                .map(
                  (faq, fIdx) => `
                <details ${fIdx === 0 ? 'open' : ''} class="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <summary class="font-bold text-white cursor-pointer">${escapeHtml(faq.question)}</summary>
                  <p class="text-slate-400 leading-relaxed pt-2">${escapeHtml(faq.answer)}</p>
                </details>
              `
                )
                .join('')}
            </div>
          </section>
        `
            : ''
        }

        ${buildStaticB2BConversionBanner()}

        ${(blog.internalLinks && blog.internalLinks.length > 0) ? `
          <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800 my-8">
            <h3 class="text-base font-bold text-white mb-3">Related Services &amp; Tools</h3>
            <ul class="space-y-2 text-sm text-teal-400">
              ${blog.internalLinks.map(link => `
                <li>&bull; <a href="${resolveBlogInternalHref((link as any).targetPage || (link as any).toolPage || link.targetSection)}" class="hover:underline">${escapeHtml(link.anchorText || link.label)}</a></li>
              `).join('')}
            </ul>
          </div>
        ` : ''}

        <div class="p-6 rounded-2xl bg-slate-900/80 border border-teal-500/30 my-8">
          <h3 class="text-xl font-bold text-white mb-2">Got a question? Call us.</h3>
          <p class="text-sm text-slate-300 mb-4">Direct support from our Kotli Behram, Sialkot desk during business hours.</p>
          <a href="/contact" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm">
            Contact Evonix Technologies Engineering Desk
          </a>
        </div>
      </div>
    `
  });
});

// Standalone Promotional Campaign (Strictly noindex, nofollow)
pages.push({
  route: 'starter',
  title: 'Business Web Starter Pack | Evonix',
  description: 'Limited November business web design offer for Pakistani businesses and exporters.',
  canonical: `${DOMAIN}/starter`,
  heading: 'November Business Web Starter Pack',
  subheading: 'Limited November Offer — Strictly Limited to 10 Slots',
  breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Starter Pack', url: '/starter' }],
  robots: 'noindex, nofollow',
  bodyHtml: `
    <div class="space-y-6 text-slate-300">
      <p class="text-base sm:text-lg text-slate-200">
        Upgrade from basic business cards and social pages to a high-speed, modern web presence tailored for Sialkot, Punjab businesses, and exporters.
      </p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
        <div class="p-6 rounded-2xl bg-slate-900 border border-slate-800">
          <h3 class="text-xl font-bold text-white mb-2">Starter Website — PKR 20,000</h3>
          <p class="text-xs text-slate-400 mb-4">1-3 Pages High-Converting Business Portfolio. Turnaround: 3-4 Days.</p>
        </div>
        <div class="p-6 rounded-2xl bg-slate-900 border border-blue-500/50">
          <h3 class="text-xl font-bold text-white mb-2">Full Business Suite — PKR 30,000</h3>
          <p class="text-xs text-emerald-400 mb-4">All-Inclusive: Free .com Domain + Cloud Hosting for 1 Year. Turnaround: 4-5 Days.</p>
        </div>
      </div>
    </div>
  `
});

// ==========================================
// 3. Non-Canonical Aliases (with Instant Meta Redirect)
// ==========================================
const aliasRedirects = [
  { route: 'guidelines', redirectTo: 'guides', canonical: `${DOMAIN}/guides`, title: 'Official Tech Guidelines | Evonix Technologies' },
  { route: 'guideline', redirectTo: 'guides', canonical: `${DOMAIN}/guides`, title: 'Tech Guidelines | Evonix Technologies' },
  { route: 'blogs', redirectTo: 'guides', canonical: `${DOMAIN}/guides`, title: 'Tech Blogs | Evonix Technologies' },
  { route: 'blog', redirectTo: 'guides', canonical: `${DOMAIN}/guides`, title: 'Tech Blog Archive | Evonix Technologies' },
  { route: 'guide', redirectTo: 'guides', canonical: `${DOMAIN}/guides`, title: 'Technical Guides | Evonix Technologies' },
  { route: 'invoice-generator', redirectTo: 'tools/invoice-generator', canonical: `${DOMAIN}/tools/invoice-generator`, title: 'Invoice Generator | Evonix Technologies' },
  { route: 'margin-calculator', redirectTo: 'tools/ecommerce-margin-calculator', canonical: `${DOMAIN}/tools/ecommerce-margin-calculator`, title: 'Margin Calculator | Evonix Technologies' },
  { route: 'professional-freight-analyzer', redirectTo: 'tools/export-cbm-calculator', canonical: `${DOMAIN}/tools/export-cbm-calculator`, title: 'Export CBM & Freight Calculator | Evonix Technologies' },
  { route: 'freight-analyzer', redirectTo: 'tools/export-cbm-calculator', canonical: `${DOMAIN}/tools/export-cbm-calculator`, title: 'Export CBM & Freight Calculator | Evonix Technologies' },
  { route: 'pos-software-in-sialkot', redirectTo: 'blog/pos-software-in-sialkot', canonical: `${DOMAIN}/blog/pos-software-in-sialkot`, title: 'POS Software in Sialkot Guide | Evonix Technologies' },
  { route: 'locations/paris-road', redirectTo: 'locations/sialkot/pos-hardware', canonical: `${DOMAIN}/locations/sialkot/pos-hardware`, title: 'Paris Road IT Support | Evonix Technologies' },
  { route: 'locations/khadim-ali-road', redirectTo: 'locations/sialkot/pos-hardware', canonical: `${DOMAIN}/locations/sialkot/pos-hardware`, title: 'Khadim Ali Road IT Support | Evonix Technologies' },
  { route: 'blog/structuring-entity-schema-node-mapping-generative-ai-visibility', redirectTo: 'guides', canonical: `${DOMAIN}/guides`, title: 'Technical Guides | Evonix Technologies' },
];

aliasRedirects.forEach((ar) => {
  pages.push({
    route: ar.route,
    title: ar.title,
    description: 'This page has moved. You are being redirected to the primary canonical URL.',
    canonical: ar.canonical,
    heading: 'Redirecting to Official Page...',
    breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Redirect', url: `/${ar.route}` }],
    isRedirect: true,
    redirectTo: ar.redirectTo,
    bodyHtml: `
      <div class="text-center py-12 space-y-4">
        <h2 class="text-xl font-bold text-white">This page has moved.</h2>
        <p class="text-slate-400">If you are not redirected automatically, please click below:</p>
        <a href="/${ar.redirectTo}" class="inline-block px-6 py-3 rounded-xl bg-teal-500 text-slate-950 font-bold text-sm hover:bg-teal-400">
          Continue to ${ar.redirectTo} &rarr;
        </a>
      </div>
    `
  });
});

// Also create aliases for all blogs (blogs/slug, guides/slug, guidelines/slug) pointing to primary canonical URL
ALL_BLOGS.forEach((b) => {
  const isStoreBlog = b.category === 'hardware-repair';
  const targetCanonical = isStoreBlog
    ? `https://store.evonixtec.com/blog/${b.slug}`
    : `${DOMAIN}/blog/${b.slug}`;
  const targetRedirect = isStoreBlog ? targetCanonical : `blog/${b.slug}`;
  ['blogs', 'guides', 'guidelines'].forEach((prefix) => {
    pages.push({
      route: `${prefix}/${b.slug}`,
      title: formatConciseTitle(b.title),
      description: b.excerpt || b.title,
      canonical: targetCanonical,
      heading: b.title,
      breadcrumb: [{ name: 'Home', url: '/' }, { name: 'Guides', url: '/guides' }, { name: b.title, url: targetCanonical }],
      isRedirect: true,
      redirectTo: targetRedirect,
      bodyHtml: `
        <div class="text-center py-12 space-y-4">
          <p class="text-slate-400">Redirecting to primary canonical article...</p>
          <a href="${targetCanonical}" class="text-teal-400 font-bold hover:underline">Click here if not redirected &rarr;</a>
        </div>
      `
    });
  });
});

// Main execution function
function generateStaticPages() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(templatePath)) {
    console.error(`Dist index.html not found at ${templatePath}. Run vite build first.`);
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(templatePath, 'utf-8');
  let createdCount = 0;

  for (const page of pages) {
    const targetDir = path.join(DIST_DIR, page.route);
    fs.mkdirSync(targetDir, { recursive: true });

    let modifiedHtml = baseHtml;

    const cleanPageRoute = page.route.replace(/^\/+|\/+$/g, '');
    const resolvedPageTitle = ensureTitleMax60(SEO_TITLE_OVERRIDES[cleanPageRoute] || page.title);
    const resolvedPageDescription = ensureDescMax160(
      SEO_DESCRIPTION_OVERRIDES[cleanPageRoute] || page.description
    );

    // Title
    modifiedHtml = modifiedHtml.replace(
      /<title>.*?<\/title>/i,
      `<title>${escapeHtml(resolvedPageTitle)}</title>`
    );

    // Meta Description
    modifiedHtml = modifiedHtml.replace(
      /<meta\s+name="description"\s+content=".*?"\s*\/?>/i,
      `<meta name="description" content="${resolvedPageDescription.replace(/"/g, '&quot;')}" />`
    );

    // Canonical
    if (/<link[^>]+rel="canonical"[^>]*\/?>/i.test(modifiedHtml)) {
      modifiedHtml = modifiedHtml.replace(
        /<link[^>]+rel="canonical"[^>]*\/?>/i,
        `<link rel="canonical" href="${page.canonical}" />`
      );
    } else {
      modifiedHtml = modifiedHtml.replace(
        '</head>',
        `  <link rel="canonical" href="${page.canonical}" />\n</head>`
      );
    }

    // Robots directive override (e.g. noindex for promotional pages)
    if (page.robots) {
      modifiedHtml = modifiedHtml.replace(
        /<meta\s+name="robots"\s+content=".*?"\s*\/?>/i,
        `<meta name="robots" content="${page.robots}" />`
      );
      modifiedHtml = modifiedHtml.replace(
        /<meta\s+name="googlebot"\s+content=".*?"\s*\/?>/i,
        `<meta name="googlebot" content="${page.robots}" />`
      );
      modifiedHtml = modifiedHtml.replace(
        /<meta\s+name="bingbot"\s+content=".*?"\s*\/?>/i,
        `<meta name="bingbot" content="${page.robots}" />`
      );
    }

    // OpenGraph & Twitter Card
    const resolvedOgTitle = (SEO_TITLE_OVERRIDES[cleanPageRoute] || page.ogTitle || resolvedPageTitle).replace(/"/g, '&quot;');
    const resolvedOgDesc = (SEO_DESCRIPTION_OVERRIDES[cleanPageRoute] || page.ogDescription || resolvedPageDescription).replace(/"/g, '&quot;');
    const resolvedTwitterTitle = (SEO_TITLE_OVERRIDES[cleanPageRoute] || page.twitterTitle || page.ogTitle || resolvedPageTitle).replace(/"/g, '&quot;');
    const resolvedTwitterDesc = (SEO_DESCRIPTION_OVERRIDES[cleanPageRoute] || page.twitterDescription || page.ogDescription || resolvedPageDescription).replace(/"/g, '&quot;');

    if (page.ogSiteName) {
      modifiedHtml = modifiedHtml.replace(
        /<meta\s+property="og:site_name"\s+content=".*?"\s*\/?>/i,
        `<meta property="og:site_name" content="${page.ogSiteName.replace(/"/g, '&quot;')}" />`
      );
    }
    if (page.ogLocale) {
      modifiedHtml = modifiedHtml.replace(
        /<meta\s+property="og:locale"\s+content=".*?"\s*\/?>/i,
        `<meta property="og:locale" content="${page.ogLocale.replace(/"/g, '&quot;')}" />`
      );
    }
    modifiedHtml = modifiedHtml.replace(
      /<meta\s+property="og:title"\s+content=".*?"\s*\/?>/i,
      `<meta property="og:title" content="${resolvedOgTitle}" />`
    );
    modifiedHtml = modifiedHtml.replace(
      /<meta\s+property="og:description"\s+content=".*?"\s*\/?>/i,
      `<meta property="og:description" content="${resolvedOgDesc}" />`
    );
    modifiedHtml = modifiedHtml.replace(
      /<meta\s+property="og:url"\s+content=".*?"\s*\/?>/i,
      `<meta property="og:url" content="${page.canonical}" />`
    );
    modifiedHtml = modifiedHtml.replace(
      /<meta\s+name="twitter:title"\s+content=".*?"\s*\/?>/i,
      `<meta name="twitter:title" content="${resolvedTwitterTitle}" />`
    );
    modifiedHtml = modifiedHtml.replace(
      /<meta\s+name="twitter:description"\s+content=".*?"\s*\/?>/i,
      `<meta name="twitter:description" content="${resolvedTwitterDesc}" />`
    );

    if (page.ogImage) {
      if (/<meta\s+property="og:image"\s+content=".*?"\s*\/?>/i.test(modifiedHtml)) {
        modifiedHtml = modifiedHtml.replace(
          /<meta\s+property="og:image"\s+content=".*?"\s*\/?>/i,
          `<meta property="og:image" content="${page.ogImage}" />`
        );
      } else {
        modifiedHtml = modifiedHtml.replace(
          '</head>',
          `  <meta property="og:image" content="${page.ogImage}" />\n</head>`
        );
      }
      if (/<meta\s+name="twitter:image"\s+content=".*?"\s*\/?>/i.test(modifiedHtml)) {
        modifiedHtml = modifiedHtml.replace(
          /<meta\s+name="twitter:image"\s+content=".*?"\s*\/?>/i,
          `<meta name="twitter:image" content="${page.ogImage}" />`
        );
      }
      if (page.ogImage.endsWith('.png')) {
        if (/<meta\s+property="og:image:type"\s+content=".*?"\s*\/?>/i.test(modifiedHtml)) {
          modifiedHtml = modifiedHtml.replace(
            /<meta\s+property="og:image:type"\s+content=".*?"\s*\/?>/i,
            `<meta property="og:image:type" content="image/png" />`
          );
        } else {
          modifiedHtml = modifiedHtml.replace(
            '</head>',
            `  <meta property="og:image:type" content="image/png" />\n</head>`
          );
        }
      }
    }

    if (page.ogImageWidth) {
      if (/<meta\s+property="og:image:width"\s+content=".*?"\s*\/?>/i.test(modifiedHtml)) {
        modifiedHtml = modifiedHtml.replace(
          /<meta\s+property="og:image:width"\s+content=".*?"\s*\/?>/i,
          `<meta property="og:image:width" content="${page.ogImageWidth}" />`
        );
      } else {
        modifiedHtml = modifiedHtml.replace(
          '</head>',
          `  <meta property="og:image:width" content="${page.ogImageWidth}" />\n</head>`
        );
      }
    }

    if (page.ogImageHeight) {
      if (/<meta\s+property="og:image:height"\s+content=".*?"\s*\/?>/i.test(modifiedHtml)) {
        modifiedHtml = modifiedHtml.replace(
          /<meta\s+property="og:image:height"\s+content=".*?"\s*\/?>/i,
          `<meta property="og:image:height" content="${page.ogImageHeight}" />`
        );
      } else {
        modifiedHtml = modifiedHtml.replace(
          '</head>',
          `  <meta property="og:image:height" content="${page.ogImageHeight}" />\n</head>`
        );
      }
    }

    // Meta refresh for redirects
    if (page.isRedirect && page.redirectTo) {
      const refreshTarget = page.redirectTo.startsWith('http') ? page.redirectTo : `/${page.redirectTo}`;
      modifiedHtml = modifiedHtml.replace(
        '</head>',
        `  <meta http-equiv="refresh" content="0; url=${refreshTarget}" />\n</head>`
      );
    }

    // Schema.org JSON-LD injection (+ automatic BreadcrumbList for every non-redirect page without one)
    const buildBreadcrumbJsonLdNode = (crumbs: { name: string; url: string }[]) => ({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs
        .filter((c) => c && c.name && c.name.trim().length > 0)
        .map((c, idx) => {
          const rawUrl = (c.url || '/').trim() || '/';
          const fullUrl = rawUrl.startsWith('http')
            ? rawUrl
            : `${DOMAIN}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl === '/' ? '' : rawUrl}`;
          return {
            '@type': 'ListItem',
            position: idx + 1,
            name: c.name,
            item: fullUrl,
          };
        }),
    });

    const hasBreadcrumbs = !page.isRedirect && page.breadcrumb && page.breadcrumb.length > 0;
    let finalSchema: any = page.schemaJson;
    if (hasBreadcrumbs) {
      const bcNode = buildBreadcrumbJsonLdNode(page.breadcrumb);
      if (!finalSchema) {
        finalSchema = { '@context': 'https://schema.org', ...bcNode };
      } else if (!JSON.stringify(finalSchema).includes('"BreadcrumbList"')) {
        if (Array.isArray(finalSchema['@graph'])) {
          finalSchema = { ...finalSchema, '@graph': [...finalSchema['@graph'], bcNode] };
        } else {
          const { '@context': _ctx, ...rest } = finalSchema;
          finalSchema = { '@context': 'https://schema.org', '@graph': [rest, bcNode] };
        }
      }
    }

    // Automatic visible FAQ section + FAQPage JSON-LD for core pages missing FAQs
    const coreFaqs = !page.isRedirect ? CORE_PAGE_FAQS[cleanPageRoute] : undefined;
    const alreadyHasFaqSchema = finalSchema && JSON.stringify(finalSchema).includes('"FAQPage"');
    let extraFaqHtml = '';
    if (coreFaqs && coreFaqs.length > 0 && !alreadyHasFaqSchema) {
      const faqNode = buildFaqJsonLdNode(coreFaqs, page.canonical);
      if (!finalSchema) {
        finalSchema = { '@context': 'https://schema.org', ...faqNode };
      } else if (Array.isArray(finalSchema['@graph'])) {
        finalSchema = { ...finalSchema, '@graph': [...finalSchema['@graph'], faqNode] };
      } else {
        const { '@context': _ctx, ...rest } = finalSchema;
        finalSchema = { '@context': 'https://schema.org', '@graph': [rest, faqNode] };
      }
      extraFaqHtml = renderFaqSectionHtml(coreFaqs);
    }

    if (finalSchema) {
      const schemaScript = `\n  <script type="application/ld+json">\n${JSON.stringify(finalSchema, null, 2)}\n  </script>\n</head>`;
      modifiedHtml = modifiedHtml.replace('</head>', schemaScript);
    }

    // Build rich pre-rendered body inside <div id="root">
    const headerHtml = buildSeoHeader(page.route);
    const breadcrumbHtml = buildBreadcrumbsHtml(page.breadcrumb);
    const footerHtml = buildSeoFooter();

    const normalizedBodyHtml = normalizeOptionALightBody(page.bodyHtml) + extraFaqHtml;

    const prerenderHtml = `
      <div id="root">
        <div class="min-h-screen bg-white text-slate-900 flex flex-col font-sans">
          ${headerHtml}
          <main class="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
            ${breadcrumbHtml}
            <header class="mb-8 border-b border-[#E5E7EB] pb-6">
              <h1 class="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
                ${escapeHtml(page.heading)}
              </h1>
              ${page.subheading ? `
                <p class="text-sm sm:text-base text-[#C81E1E] font-semibold mt-2">
                  ${escapeHtml(page.subheading)}
                </p>
              ` : ''}
            </header>
            <div class="seo-article-body text-slate-700">
              ${normalizedBodyHtml}
            </div>
          </main>
          ${footerHtml}
        </div>
      </div>
      <noscript>
        <div class="p-6 bg-[#FAFAF9] text-slate-800 border-b border-[#E5E7EB]">
          <p class="font-bold text-slate-900">JavaScript is disabled.</p>
          <p class="text-sm text-slate-600">This page was pre-rendered for search engines and accessibility. For interactive tools and live repair tracking, please enable JavaScript.</p>
        </div>
      </noscript>
    `.trim();

    modifiedHtml = modifiedHtml.replace(/<noscript>[\s\S]*?<\/noscript>/gi, '');
    modifiedHtml = modifiedHtml.replace('<div id="root"></div>', prerenderHtml);

    // Write file
    const targetFile = path.join(targetDir, 'index.html');
    fs.writeFileSync(targetFile, modifiedHtml, 'utf-8');
    createdCount++;
  }

  // =========================================================================
  // PRE-RENDER STORE.EVONIXTEC.COM PAGES INTO dist/store-site/
  // 100% self-referencing https://store.evonixtec.com/... canonicals + <head>-only Product JSON-LD
  // =========================================================================
  const STORE_DOMAIN = 'https://store.evonixtec.com';
  const storePages: StaticPageDef[] = [];

  // 1. Store Homepage
  storePages.push({
    route: '',
    title: 'Evonix Store | POS Hardware, Thermal Printers, Barcode Scanners & Billing Systems',
    description:
      'Buy reliable 80mm thermal receipt printers, barcode scanners, cash drawers, and offline-first POS systems in Sialkot & UAE. Fast delivery & WhatsApp support.',
    canonical: `${STORE_DOMAIN}/`,
    ogSiteName: 'Evonix Store',
    heading: 'Evonix Hardware, POS Terminals & Certified Laptops Store',
    subheading: 'Bench-Tested Business Hardware · Written Sialkot Lab Warranty · Transparent Market Rates',
    breadcrumb: [{ name: 'Evonix Store', url: `${STORE_DOMAIN}/` }],
    bodyHtml: `
      <div class="space-y-8">
        <p class="text-base text-slate-700 leading-relaxed">
          Order bench-tested business laptops, 80mm thermal receipt printers, dual-screen POS terminals, and NVMe SSD upgrades directly from Evonix Technologies.
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          ${STORE_CATEGORIES.map(
            (cat) => `
            <a href="/${cat.slug}" class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block">
              <h2 class="text-sm font-bold text-slate-900">${escapeHtml(cat.label)}</h2>
              <p class="text-xs text-slate-600 mt-1">${escapeHtml(cat.description)}</p>
            </a>
          `
          ).join('')}
        </div>
        <h2 class="text-xl font-bold text-slate-900">Featured Hardware Units</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${COMPREHENSIVE_STORE_PRODUCTS.slice(0, 18)
            .map(
              (prod) => `
            <a href="/product/${prod.id}" class="p-4 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#C81E1E] block">
              <h3 class="text-sm font-bold text-slate-900">${escapeHtml(prod.name)}</h3>
              <p class="text-xs text-[#C81E1E] font-bold mt-1">PKR ${(prod.discountedPrice || 50000).toLocaleString()}</p>
              <p class="text-xs text-slate-600 mt-1">${escapeHtml(prod.description)}</p>
            </a>
          `
            )
            .join('')}
        </div>
      </div>
    `,
  });

  // 2. Store Category Pages (8 clean self-canonical category URLs)
  for (const cat of STORE_CATEGORIES) {
    const catProducts = COMPREHENSIVE_STORE_PRODUCTS.filter(
      (p) => p.category === cat.categoryName || getStoreCategorySlug(p.category) === cat.slug
    );
    storePages.push({
      route: cat.slug,
      title: cat.title,
      description: cat.description,
      canonical: `${STORE_DOMAIN}/${cat.slug}`,
      ogSiteName: 'Evonix Store',
      heading: cat.heading,
      subheading: cat.subheading,
      breadcrumb: [
        { name: 'Evonix Store', url: `${STORE_DOMAIN}/` },
        { name: cat.label, url: `${STORE_DOMAIN}/${cat.slug}` },
      ],
      bodyHtml: `
        <div class="space-y-6">
          <p class="text-base text-slate-700 leading-relaxed">${escapeHtml(cat.description)}</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            ${catProducts
              .map(
                (prod) => `
              <a href="/product/${prod.id}" class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block">
                <h2 class="text-sm font-bold text-slate-900">${escapeHtml(prod.name)}</h2>
                <p class="text-xs text-[#C81E1E] font-bold mt-1">PKR ${(prod.discountedPrice || 50000).toLocaleString()}</p>
                <p class="text-xs text-slate-600 mt-1">${escapeHtml(prod.description)}</p>
              </a>
            `
              )
              .join('')}
          </div>
        </div>
      `,
    });
  }

  // 3. Individual Product Pages (/product/<id>) with <head>-only Product JSON-LD
  for (const prod of COMPREHENSIVE_STORE_PRODUCTS) {
    const prodPrice = prod.discountedPrice || 50000;
    const prodCanonical = `${STORE_DOMAIN}/product/${prod.id}`;
    const prodImage = prod.imageUrl
      ? prod.imageUrl.startsWith('http')
        ? prod.imageUrl
        : `${STORE_DOMAIN}${prod.imageUrl}`
      : `${STORE_DOMAIN}/og-image-v2.jpg`;
    const prodCondition = prod.condition.toLowerCase().includes('new')
      ? 'https://schema.org/NewCondition'
      : 'https://schema.org/RefurbishedCondition';
    const catSlug = getStoreCategorySlug(prod.category);

    storePages.push({
      route: `product/${prod.id}`,
      title: formatConciseTitle(prod.name, ' | Evonix Store', 58),
      description: `${prod.description} Price: PKR ${prodPrice.toLocaleString()}. ${prod.warranty}.`,
      canonical: prodCanonical,
      ogSiteName: 'Evonix Store',
      ogImage: prodImage,
      heading: prod.name,
      subheading: `PKR ${prodPrice.toLocaleString()} · ${prod.condition} · ${prod.warranty}`,
      breadcrumb: [
        { name: 'Evonix Store', url: `${STORE_DOMAIN}/` },
        { name: prod.category, url: `${STORE_DOMAIN}/${catSlug}` },
        { name: prod.name, url: prodCanonical },
      ],
      schemaType: 'Product',
      schemaJson: {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: prod.name,
        image: [prodImage],
        description: prod.description,
        sku: prod.id,
        brand: {
          '@type': 'Brand',
          name: 'Evonix Technologies',
        },
        offers: {
          '@type': 'Offer',
          url: prodCanonical,
          priceCurrency: 'PKR',
          price: String(prodPrice),
          priceValidUntil: '2027-12-31',
          itemCondition: prodCondition,
          availability: 'https://schema.org/InStock',
          seller: {
            '@type': 'Organization',
            name: 'Evonix Technologies',
            url: DOMAIN,
          },
        },
      },
      bodyHtml: `
        <div class="space-y-6">
          <p class="text-base text-slate-700 leading-relaxed">${escapeHtml(prod.description)}</p>
          <div class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
            <p class="text-2xl font-bold text-[#C81E1E]">PKR ${prodPrice.toLocaleString()}</p>
            <p class="text-xs text-slate-600 mt-1">Warranty: ${escapeHtml(prod.warranty)} · Status: ${escapeHtml(prod.availability)}</p>
          </div>
          <h2 class="text-lg font-bold text-slate-900">Technical Specifications</h2>
          <ul class="list-disc list-inside space-y-1.5 text-sm text-slate-700">
            ${prod.specs.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ul>
          <div class="flex flex-wrap gap-3 pt-2">
            <a href="/${catSlug}" class="px-4 py-2 rounded-lg border border-[#E5E7EB] text-slate-900 font-semibold text-sm">More ${escapeHtml(prod.category)}</a>
            <a href="/" class="px-4 py-2 rounded-lg bg-[#C81E1E] text-white font-semibold text-sm">Browse All Store Hardware</a>
          </div>
        </div>
      `,
    });
  }

  // 4. Store Hardware Repair & Maintenance Blogs (/blog/<slug>)
  for (const blog of HARDWARE_STORE_BLOGS) {
    const blogCanonical = `${STORE_DOMAIN}/blog/${blog.slug}`;
    const storeBlogImage = blog.imageUrl
      ? blog.imageUrl.startsWith('http')
        ? blog.imageUrl
        : `${STORE_DOMAIN}${blog.imageUrl.startsWith('/') ? '' : '/'}${blog.imageUrl}`
      : `${STORE_DOMAIN}/og-image-v2.jpg`;
    const storeBlogPosting = {
      '@type': 'BlogPosting',
      '@id': `${blogCanonical}#article`,
      headline: blog.title,
      description: blog.excerpt || blog.title,
      image: storeBlogImage,
      datePublished: blog.publishedDate || '2026-10-01',
      dateModified: BUILD_LAST_UPDATED_DATE,
      keywords: Array.isArray(blog.targetKeywords) ? blog.targetKeywords.join(', ') : '',
      author: {
        '@type': 'Person',
        name: blog.author?.name || 'Evonix Hardware Diagnostics Lab',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Evonix Technologies',
        url: DOMAIN,
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': blogCanonical,
      },
    };
    const storeBlogSchema =
      blog.faqs && blog.faqs.length > 0
        ? {
            '@context': 'https://schema.org',
            '@graph': [
              storeBlogPosting,
              {
                '@type': 'FAQPage',
                mainEntity: blog.faqs.map((faq) => ({
                  '@type': 'Question',
                  name: faq.question,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.answer,
                  },
                })),
              },
            ],
          }
        : {
            '@context': 'https://schema.org',
            ...storeBlogPosting,
          };

    storePages.push({
      route: `blog/${blog.slug}`,
      title: formatConciseTitle(blog.title, ' | Evonix Store', 58),
      description: blog.excerpt || blog.title,
      canonical: blogCanonical,
      ogSiteName: 'Evonix Store',
      ogImage: storeBlogImage,
      heading: blog.title,
      subheading: `${blog.category} · ${blog.readTime}`,
      breadcrumb: [
        { name: 'Evonix Store', url: `${STORE_DOMAIN}/` },
        { name: 'Hardware Repair', url: `${STORE_DOMAIN}/hardware-repair` },
        { name: blog.title, url: blogCanonical },
      ],
      schemaType: 'BlogPosting',
      schemaJson: storeBlogSchema,
      bodyHtml: formatMarkdownToHtml(blog.content || blog.excerpt || ''),
    });
  }

  // 5. Store Sialkot POS Hardware Depot (/locations/sialkot/pos-hardware)
  storePages.push({
    route: 'locations/sialkot/pos-hardware',
    title: 'POS Hardware & Thermal Printers in Sialkot — Doorstep Setup | Evonix Store',
    description:
      'Order 80mm thermal printers, barcode label printers, scanners, and complete shop POS setups in Sialkot with on-site installation and warranty.',
    canonical: `${STORE_DOMAIN}/locations/sialkot/pos-hardware`,
    ogSiteName: 'Evonix Store',
    heading: 'POS Hardware & Thermal Printers in Sialkot',
    subheading: '80mm Thermal Printers · Barcode Scanners · Doorstep POS Setup & Warranty',
    breadcrumb: [
      { name: 'Evonix Store', url: `${STORE_DOMAIN}/` },
      { name: 'Sialkot POS Hardware', url: `${STORE_DOMAIN}/locations/sialkot/pos-hardware` },
    ],
    bodyHtml: `
      <div class="space-y-6">
        <p class="text-base text-slate-700 leading-relaxed">
          Order 80mm thermal printers, barcode label printers, scanners, and complete shop POS setups in Sialkot with on-site installation and warranty.
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <a href="/printers" class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block">
            <h2 class="text-sm font-bold text-slate-900">80mm Thermal Printers</h2>
            <p class="text-xs text-slate-600 mt-1">Auto-cutter USB &amp; LAN receipt and barcode label printers.</p>
          </a>
          <a href="/pos-terminals" class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block">
            <h2 class="text-sm font-bold text-slate-900">Touch POS Terminals</h2>
            <p class="text-xs text-slate-600 mt-1">Complete retail billing setups, cash drawers &amp; scanners.</p>
          </a>
          <a href="/" class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block">
            <h2 class="text-sm font-bold text-slate-900">Browse All Store Hardware</h2>
            <p class="text-xs text-slate-600 mt-1">Laptops, SSD upgrades, RAM &amp; certified hardware units.</p>
          </a>
        </div>
      </div>
    `,
  });

  const storeSiteRoot = path.join(DIST_DIR, 'store-site');
  let storeCreatedCount = 0;
  for (const sp of storePages) {
    const targetDir = sp.route ? path.join(storeSiteRoot, sp.route) : storeSiteRoot;
    fs.mkdirSync(targetDir, { recursive: true });

    let storeHtml = baseHtml;
    storeHtml = storeHtml.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(sp.title)}</title>`);
    storeHtml = storeHtml.replace(
      /<meta\s+name="description"\s+content=".*?"\s*\/?>/i,
      `<meta name="description" content="${sp.description.replace(/"/g, '&quot;')}" />`
    );
    if (/<link[^>]+rel="canonical"[^>]*\/?>/i.test(storeHtml)) {
      storeHtml = storeHtml.replace(
        /<link[^>]+rel="canonical"[^>]*\/?>/i,
        `<link rel="canonical" href="${sp.canonical}" />`
      );
    } else {
      storeHtml = storeHtml.replace('</head>', `  <link rel="canonical" href="${sp.canonical}" />\n</head>`);
    }
    storeHtml = storeHtml.replace(
      /<meta\s+property="og:title"\s+content=".*?"\s*\/?>/i,
      `<meta property="og:title" content="${sp.title.replace(/"/g, '&quot;')}" />`
    );
    storeHtml = storeHtml.replace(
      /<meta\s+property="og:description"\s+content=".*?"\s*\/?>/i,
      `<meta property="og:description" content="${sp.description.replace(/"/g, '&quot;')}" />`
    );
    storeHtml = storeHtml.replace(
      /<meta\s+property="og:url"\s+content=".*?"\s*\/?>/i,
      `<meta property="og:url" content="${sp.canonical}" />`
    );
    storeHtml = storeHtml.replace(
      /<meta\s+property="og:site_name"\s+content=".*?"\s*\/?>/i,
      `<meta property="og:site_name" content="Evonix Store" />`
    );
    storeHtml = storeHtml.replace(
      /<meta\s+name="twitter:title"\s+content=".*?"\s*\/?>/i,
      `<meta name="twitter:title" content="${sp.title.replace(/"/g, '&quot;')}" />`
    );
    storeHtml = storeHtml.replace(
      /<meta\s+name="twitter:description"\s+content=".*?"\s*\/?>/i,
      `<meta name="twitter:description" content="${sp.description.replace(/"/g, '&quot;')}" />`
    );
    if (sp.ogImage) {
      storeHtml = storeHtml.replace(
        /<meta\s+property="og:image"\s+content=".*?"\s*\/?>/i,
        `<meta property="og:image" content="${sp.ogImage}" />`
      );
      storeHtml = storeHtml.replace(
        /<meta\s+name="twitter:image"\s+content=".*?"\s*\/?>/i,
        `<meta name="twitter:image" content="${sp.ogImage}" />`
      );
    }
    let finalStoreSchema: any = sp.schemaJson;
    if (sp.breadcrumb && sp.breadcrumb.length > 0) {
      const storeBcNode = {
        '@type': 'BreadcrumbList',
        itemListElement: sp.breadcrumb
          .filter((c) => c && c.name && c.name.trim().length > 0)
          .map((c, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: c.name,
            item: c.url.startsWith('http') ? c.url : `${STORE_DOMAIN}${c.url.startsWith('/') ? '' : '/'}${c.url}`,
          })),
      };
      if (!finalStoreSchema) {
        finalStoreSchema = { '@context': 'https://schema.org', ...storeBcNode };
      } else if (!JSON.stringify(finalStoreSchema).includes('"BreadcrumbList"')) {
        if (Array.isArray(finalStoreSchema['@graph'])) {
          finalStoreSchema = { ...finalStoreSchema, '@graph': [...finalStoreSchema['@graph'], storeBcNode] };
        } else {
          const { '@context': _ctx, ...rest } = finalStoreSchema;
          finalStoreSchema = { '@context': 'https://schema.org', '@graph': [rest, storeBcNode] };
        }
      }
    }
    if (finalStoreSchema) {
      storeHtml = storeHtml.replace(
        '</head>',
        `\n  <script type="application/ld+json">\n${JSON.stringify(finalStoreSchema, null, 2)}\n  </script>\n</head>`
      );
    }

    const storeBreadcrumb = buildBreadcrumbsHtml(sp.breadcrumb);
    const storeBody = normalizeOptionALightBody(sp.bodyHtml);
    const storePrerender = `
      <div id="root">
        <div class="min-h-screen bg-white text-slate-900 flex flex-col font-sans">
          <header class="border-b border-[#E5E7EB] bg-white text-slate-900 px-4 py-4 sm:px-8">
            <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
              <a href="/" class="flex items-center gap-2.5 shrink-0" aria-label="Evonix Hardware Store Home">
                <img src="/assets/aistudio/final_logo-01-01_8adf8484.png" alt="Evonix Technologies logo" class="h-9 w-auto object-contain" width="120" height="36" />
                <span class="hidden sm:inline-block text-xs font-semibold text-slate-500 border-l border-slate-200 pl-2.5">Hardware Store</span>
              </a>
              <nav aria-label="Store Navigation" class="flex flex-wrap items-center gap-4 text-sm text-slate-700 font-medium">
                <a href="/pos-terminals">POS Terminals</a>
                <a href="/printers">Printers</a>
                <a href="/laptops">Laptops</a>
                <a href="/desktops">Desktops</a>
                <a href="/ssd-storage">SSDs</a>
                <a href="/hardware-repair">Repair Lab</a>
                <a href="https://www.evonixtec.com/">Main Agency</a>
              </nav>
            </div>
          </header>
          <main class="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
            ${storeBreadcrumb}
            <header class="mb-8 border-b border-[#E5E7EB] pb-6">
              <h1 class="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">${escapeHtml(sp.heading)}</h1>
              ${sp.subheading ? `<p class="text-sm sm:text-base text-[#C81E1E] font-semibold mt-2">${escapeHtml(sp.subheading)}</p>` : ''}
            </header>
            <div class="seo-article-body text-slate-700">${storeBody}</div>
          </main>
        </div>
      </div>
    `.trim();

    storeHtml = storeHtml.replace(/<noscript>[\s\S]*?<\/noscript>/gi, '');
    storeHtml = storeHtml.replace('<div id="root"></div>', storePrerender);
    fs.writeFileSync(path.join(targetDir, 'index.html'), storeHtml, 'utf-8');
    storeCreatedCount++;
  }

  // Generate branded static 404.html (with noindex, nofollow) for true HTTP 404 responses on Vercel & Express
  let notFoundHtml = baseHtml;
  notFoundHtml = notFoundHtml.replace(
    /<title>.*?<\/title>/i,
    '<title>Page Not Found (404) | Evonix Technologies</title>'
  );
  notFoundHtml = notFoundHtml.replace(
    /<meta\s+name="description"\s+content=".*?"\s*\/?>/i,
    '<meta name="description" content="The requested page could not be found on Evonix Technologies." />'
  );
  if (/<meta\s+name="robots"[^>]*\/?>/i.test(notFoundHtml)) {
    notFoundHtml = notFoundHtml.replace(
      /<meta\s+name="robots"[^>]*\/?>/i,
      '<meta name="robots" content="noindex, nofollow" />'
    );
  } else {
    notFoundHtml = notFoundHtml.replace(
      '</head>',
      '  <meta name="robots" content="noindex, nofollow" />\n</head>'
    );
  }
  notFoundHtml = notFoundHtml.replace(/<noscript>[\s\S]*?<\/noscript>/gi, '');
  notFoundHtml = notFoundHtml.replace(
    '<div id="root"></div>',
    `<div id="root">
      <div class="min-h-screen bg-white text-slate-900 flex flex-col font-sans">
        ${buildSeoHeader('404')}
        <main class="flex-1 max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
          <p class="font-mono text-xs font-semibold text-[#C81E1E]">HTTP 404 · Page Not Found</p>
          <h1 class="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">We could not find that page.</h1>
          <p class="text-sm sm:text-base text-slate-600 leading-relaxed">
            The product, article, or tool link you opened may have moved or no longer exists.
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a href="/" class="px-5 py-2.5 rounded-lg bg-[#C81E1E] text-white text-sm font-semibold">Go to Homepage</a>
            <a href="/products" class="px-5 py-2.5 rounded-lg bg-[#FAFAF9] border border-[#E5E7EB] text-slate-900 text-sm font-semibold">Browse 45 Products</a>
            <a href="/services" class="px-5 py-2.5 rounded-lg bg-[#FAFAF9] border border-[#E5E7EB] text-slate-900 text-sm font-semibold">Our Services</a>
            <a href="/tools" class="px-5 py-2.5 rounded-lg bg-[#FAFAF9] border border-[#E5E7EB] text-slate-900 text-sm font-semibold">Free Tools</a>
          </div>
        </main>
        ${buildSeoFooter()}
      </div>
    </div>`
  );
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf-8');

  // Pre-render semantic Option-A editorial homepage HTML inside root dist/index.html
  let homeHtml = baseHtml;
  const homeBody = `
    <div id="root">
      <div class="min-h-screen bg-white text-slate-900 flex flex-col font-sans">
        ${buildSeoHeader('')}
        <main class="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-14">
          <section class="space-y-5 max-w-4xl">
            <p class="font-mono text-xs font-semibold uppercase tracking-wider text-[#C81E1E]">Evonix Technologies &middot; Sialkot, Pakistan &middot; Serving Pakistan, UAE, UK &amp; USA</p>
            <h1 class="text-3xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
              Software House in Sialkot: Custom Software, POS &amp; ERP Systems
            </h1>
            <p class="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
              Headquartered at Kotli Behram, Khadim Ali Road, Street No. 3, Sialkot (Registered with Sialkot Chamber of Commerce), serving businesses across Pakistan, UAE, UK &amp; USA. We build custom software, Evonix Hisaab Pro ERP &amp; POS (7 industry editions, available in 45 configurations), Leather ERP, and high-speed business websites.
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-2">
              <a href="/contact" class="px-6 py-3 rounded-lg bg-[#C81E1E] text-white font-semibold text-sm">Get Free Demo &rarr;</a>
              <a href="https://wa.me/923263240002?text=Hello%20Evonix%20Technologies%2C%20I%20want%20a%20free%20demo%20of%20your%20ERP%20%2F%20POS%20software." target="_blank" rel="noopener noreferrer" class="px-6 py-3 rounded-lg bg-[#15803D] text-white font-semibold text-sm">WhatsApp Demo</a>
              <a href="/leather-erp-sialkot" class="px-5 py-3 rounded-lg bg-white border border-[#E5E7EB] text-slate-900 font-semibold text-sm">Leather ERP Sialkot</a>
            </div>
            <p class="text-xs text-slate-600 pt-1">
              <strong class="text-slate-900">Sales/Info:</strong>
              <a href="mailto:info@evonixtec.com" class="text-[#C81E1E] hover:underline font-medium">info@evonixtec.com</a>
            </p>
          </section>

          <section aria-label="Core Metrics" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
              <div class="text-2xl font-bold text-[#C81E1E] font-mono">Sialkot HQ</div>
              <div class="text-xs text-slate-600 mt-1">Kotli Behram, Serving PK, UAE &amp; UK</div>
            </div>
            <div class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
              <div class="text-2xl font-bold text-[#C81E1E] font-mono">7 Editions / 45 Configs</div>
              <div class="text-xs text-slate-600 mt-1">Evonix Hisaab Pro Offline POS &amp; ERP Suites</div>
            </div>
            <div class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
              <div class="text-2xl font-bold text-[#C81E1E] font-mono">${totalToolCount} Tools</div>
              <div class="text-xs text-slate-600 mt-1">Free Browser Calculators &amp; Export Utilities</div>
            </div>
            <div class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
              <div class="text-2xl font-bold text-[#C81E1E] font-mono">100% Offline</div>
              <div class="text-xs text-slate-600 mt-1">Native Windows SQL Desktop Architecture</div>
            </div>
          </section>

          <section class="space-y-4">
            <h2 class="text-2xl font-bold text-slate-900">Core Software &amp; ERP Engineering Services</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <a href="/services/custom-software-development" class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1.5">
                <h3 class="text-base font-bold text-slate-900">Custom Software Development</h3>
                <p class="text-xs text-slate-600">Bespoke Windows desktop applications, cloud SaaS, and business automation with full source code ownership.</p>
              </a>
              <a href="/services/erp-pos-software" class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1.5">
                <h3 class="text-base font-bold text-slate-900">Evonix Hisaab Pro &mdash; ERP &amp; Offline POS</h3>
                <p class="text-xs text-slate-600">7 dedicated industry editions (45 configurations) with FBR digital invoicing support and transparent licensing.</p>
              </a>
              <a href="/services/web-ecommerce-development" class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1.5">
                <h3 class="text-base font-bold text-slate-900">Web &amp; E-Commerce Development</h3>
                <p class="text-xs text-slate-600">High-converting B2B portals, technical SEO storefronts, and ERP inventory integration.</p>
              </a>
              <a href="/software-development-company-uae" class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1.5">
                <h3 class="text-base font-bold text-slate-900">UAE Software &amp; VAT 5% Solutions</h3>
                <p class="text-xs text-slate-600">Dedicated UTC+4 support for Dubai, Sharjah, and Abu Dhabi including 2027 PINT-AE E-Invoicing readiness.</p>
              </a>
              <a href="/sialkot-industrial-export-erp" class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1.5">
                <h3 class="text-base font-bold text-slate-900">Sialkot Export Manufacturing ERP</h3>
                <p class="text-xs text-slate-600">Surgical batch traceability, WeBOC packing lists, hide square-footage BOMs, and piece-rate payroll.</p>
              </a>
              <a href="/evonix-hisaab-pro" class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1.5">
                <h3 class="text-base font-bold text-slate-900">Evonix Hisaab Pro Desktop POS</h3>
                <p class="text-xs text-slate-600">Brand overview, Windows offline SQL synchronization, and multi-branch retail &amp; pharmacy modules.</p>
              </a>
              <a href="/accounting-software-pakistan" class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1.5">
                <h3 class="text-base font-bold text-slate-900">Accounting Software in Pakistan</h3>
                <p class="text-xs text-slate-600">Invoicing, stock tracking, customer balance (udhaar/khata), reports, 15-day free trial, and PKR pricing.</p>
              </a>
              <a href="/uae-vat-pos-software" class="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1.5">
                <h3 class="text-base font-bold text-slate-900">UAE VAT POS Software</h3>
                <p class="text-xs text-slate-600">5% UAE VAT tax invoices, live stock, shift Z-reports, offline checkout, and live demo for Dubai &amp; Sharjah shops.</p>
              </a>
            </div>
          </section>

          <section class="space-y-4">
            <h2 class="text-2xl font-bold text-slate-900">Industry Topic Hubs &amp; Export Architecture</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              ${PILLAR_CLUSTER_PAGES.map(
                (p) => `
                <a href="/${p.slug}" class="p-4 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1">
                  <div class="text-sm font-bold text-slate-900">${escapeHtml(p.breadcrumbLabel)}</div>
                  <div class="text-xs text-slate-600">${escapeHtml(p.primaryKeyword)}</div>
                </a>
              `
              ).join('')}
            </div>
          </section>

          <section class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="text-2xl font-bold text-slate-900">Free Online Seller &amp; Export Tools (${totalToolCount})</h2>
              <a href="/tools" class="text-sm font-semibold text-[#C81E1E] hover:underline">Explore All ${totalToolCount} Tools &rarr;</a>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <a href="/tools/etsy-fee-calculator" class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1">
                <div class="text-sm font-bold text-slate-900">Etsy Fee &amp; Profit Calculator</div>
                <div class="text-xs text-slate-600">USD, GBP, EUR, Offsite Ads &amp; Payoneer payouts.</div>
              </a>
              <a href="/tools/amazon-fba-calculator" class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1">
                <div class="text-sm font-bold text-slate-900">Amazon FBA Calculator</div>
                <div class="text-xs text-slate-600">Referral rates, pick &amp; pack fees &amp; net ROI.</div>
              </a>
              <a href="/tools/stripe-fee-calculator" class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1">
                <div class="text-sm font-bold text-slate-900">Stripe Fee Calculator</div>
                <div class="text-xs text-slate-600">Domestic 2.9% + $0.30 &amp; cross-border rates.</div>
              </a>
              <a href="/tools/invoice-generator" class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1">
                <div class="text-sm font-bold text-slate-900">Online Invoice Generator</div>
                <div class="text-xs text-slate-600">Instant A4 PDF &amp; 80mm thermal receipts.</div>
              </a>
            </div>
          </section>

          <section class="space-y-4">
            <h2 class="text-2xl font-bold text-slate-900">Regional Sialkot, Daska, Sambrial &amp; Wazirabad Coverage</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <a href="/locations/sialkot/pos-hardware" class="p-4 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1">
                <div class="text-sm font-bold text-slate-900">Sialkot POS Hardware Depot</div>
                <div class="text-xs text-slate-600">Kotli Behram lab, 80mm thermal printers &amp; scanners.</div>
              </a>
              <a href="/locations/daska" class="p-4 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1">
                <div class="text-sm font-bold text-slate-900">Daska IT &amp; Industrial Support</div>
                <div class="text-xs text-slate-600">Foundry ERP, surgical automation &amp; POS billing.</div>
              </a>
              <a href="/locations/sambrial" class="p-4 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1">
                <div class="text-sm font-bold text-slate-900">Sambrial Dry Port IT Support</div>
                <div class="text-xs text-slate-600">Export cargo software, WeBOC prep &amp; label printing.</div>
              </a>
              <a href="/locations/wazirabad" class="p-4 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#C81E1E] block space-y-1">
                <div class="text-sm font-bold text-slate-900">Wazirabad Cutlery ERP &amp; POS</div>
                <div class="text-xs text-slate-600">Export cutlery manufacturing &amp; retail store software.</div>
              </a>
            </div>
          </section>
          <section class="space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <h2 class="text-2xl font-bold text-slate-900">Frequently Asked Questions (${FAQ_ITEMS.length})</h2>
              <a href="/tools/ai-visibility-checker" class="text-xs font-semibold text-[#C81E1E] hover:underline">Open Google Query Fan-Out Explorer &rarr;</a>
            </div>
            <div class="space-y-2.5">
              ${FAQ_ITEMS.map((item) => `
              <details class="p-4 rounded-xl bg-white border border-[#E5E7EB]">
                <summary class="text-sm font-bold text-slate-900 cursor-pointer">${escapeHtml(item.question)}</summary>
                <p class="text-xs text-slate-600 mt-2 leading-relaxed">${escapeHtml(item.answer)}</p>
              </details>`).join('')}
            </div>
          </section>
        </main>
        ${buildSeoFooter()}
      </div>
    </div>
  `.trim();
  const homeFaqSchemaNode = {
    '@type': 'FAQPage',
    '@id': `${DOMAIN}/#faq`,
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
  homeHtml = homeHtml.replace(
    /(<script\s+type="application\/ld\+json">)([\s\S]*?)(<\/script>)/i,
    (fullMatch, openTag, jsonText, closeTag) => {
      try {
        const parsed = JSON.parse(jsonText);
        if (Array.isArray(parsed?.['@graph'])) {
          const alreadyHasFaq = parsed['@graph'].some((n: any) => n?.['@type'] === 'FAQPage');
          if (!alreadyHasFaq) {
            parsed['@graph'].push(homeFaqSchemaNode);
          }
          return `${openTag}\n    ${JSON.stringify(parsed, null, 2)}\n    ${closeTag}`;
        }
      } catch {
        // leave untouched on unexpected parse error
      }
      return fullMatch;
    }
  );
  homeHtml = homeHtml.replace(/<noscript>[\s\S]*?<\/noscript>/gi, '');
  homeHtml = homeHtml.replace('<div id="root"></div>', homeBody);
  const rootIndexPath = path.join(DIST_DIR, 'index.html');
  const wwwHomePath = path.join(DIST_DIR, 'www-home.html');
  fs.writeFileSync(wwwHomePath, homeHtml, 'utf-8');
  if (fs.existsSync(rootIndexPath)) {
    fs.rmSync(rootIndexPath, { force: true });
  }

  // Move root robots.txt and sitemap.xml out of static root filenames so Vercel evaluates
  // host-specific rewrites (store.evonixtec.com / tools.evonixtec.com) before static file lookup.
  const rootRobotsPath = path.join(DIST_DIR, 'robots.txt');
  const wwwRobotsPath = path.join(DIST_DIR, 'robots-www.txt');
  if (fs.existsSync(rootRobotsPath)) {
    fs.renameSync(rootRobotsPath, wwwRobotsPath);
  }

  const rootSitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  const wwwSitemapPath = path.join(DIST_DIR, 'sitemap-www.xml');
  if (fs.existsSync(rootSitemapPath)) {
    fs.renameSync(rootSitemapPath, wwwSitemapPath);
  }

  // Auto-sync EVERY non-redirect pre-rendered route (www + store) into vercel.json rewrites before the SPA fallback
  const distRoot = path.resolve(process.cwd(), 'dist');
  const vercelPath = path.resolve(process.cwd(), 'vercel.json');
  if (fs.existsSync(vercelPath)) {
    const vercelConfig = JSON.parse(fs.readFileSync(vercelPath, 'utf-8'));
    const redirectedSources = new Set<string>(
      (vercelConfig.redirects || [])
        .filter((r: { source: string; has?: unknown[] }) => (!r.has || r.has.length === 0) && !r.source.endsWith('/'))
        .map((r: { source: string }) => r.source.replace(/^\/+/, ''))
    );

    const prerenderedRoutes = Array.from(
      new Set(
        pages
          .filter((p) => !p.isRedirect && p.route)
          .map((p) => p.route.replace(/^\/+|\/+$/g, ''))
          .filter((route) => {
            if (!route) return false;
            if (redirectedSources.has(route)) return false;
            if (route.startsWith('shop/') || route.startsWith('store/')) return false;
            return fs.existsSync(path.join(distRoot, route, 'index.html'));
          })
      )
    ).sort();

    const hostStaticRewrites = [
      {
        source: '/sitemap.xml',
        has: [{ type: 'host', value: 'tools.evonixtec.com' }],
        destination: '/sitemap-tools.xml',
      },
      {
        source: '/sitemap.xml',
        has: [{ type: 'host', value: 'store.evonixtec.com' }],
        destination: '/sitemap-store.xml',
      },
      {
        source: '/sitemap.xml',
        destination: '/sitemap-www.xml',
      },
      {
        source: '/robots.txt',
        has: [{ type: 'host', value: 'store.evonixtec.com' }],
        destination: '/robots-store.txt',
      },
      {
        source: '/robots.txt',
        has: [{ type: 'host', value: 'tools.evonixtec.com' }],
        destination: '/robots-tools.txt',
      },
      {
        source: '/robots.txt',
        destination: '/robots-www.txt',
      },
      {
        source: '/etsy-trend-finder',
        has: [{ type: 'host', value: 'tools.evonixtec.com' }],
        destination: '/etsy-trend-finder/index.html',
      },
      {
        source: '/depop-fee-calculator',
        has: [{ type: 'host', value: 'tools.evonixtec.com' }],
        destination: '/tools/depop-fee-calculator/index.html',
      },
      {
        source: '/poshmark-fee-calculator',
        has: [{ type: 'host', value: 'tools.evonixtec.com' }],
        destination: '/tools/poshmark-fee-calculator/index.html',
      },
      {
        source: '/mercari-fee-calculator',
        has: [{ type: 'host', value: 'tools.evonixtec.com' }],
        destination: '/tools/mercari-fee-calculator/index.html',
      },
      {
        source: '/uk-vat-calculator',
        destination: '/tools/uk-vat-calculator/index.html',
      },
      {
        source: '/ebay-uk-fee-calculator',
        destination: '/tools/ebay-uk-fee-calculator/index.html',
      },
      {
        source: '/eu-ioss-vat-calculator',
        destination: '/tools/eu-ioss-vat-calculator/index.html',
      },
    ];

    const storeHostRewrites = [
      {
        source: '/',
        has: [{ type: 'host', value: 'store.evonixtec.com' }],
        destination: '/store-site/index.html',
      },
      {
        source: '/index.html',
        has: [{ type: 'host', value: 'store.evonixtec.com' }],
        destination: '/store-site/index.html',
      },
      ...storePages
        .filter((sp) => Boolean(sp.route))
        .map((sp) => ({
          source: `/${sp.route}`,
          has: [{ type: 'host', value: 'store.evonixtec.com' }],
          destination: `/store-site/${sp.route}/index.html`,
        })),
    ];

    const routeRewrites = prerenderedRoutes.map((route) => ({
      source: `/${route}`,
      destination: `/${route}/index.html`,
    }));

    const wwwRootRewrite = {
      source: '/',
      destination: '/www-home.html',
    };

    // Exclude /api/*, removed travel-spam routes, and unmatched /product/* or /blog/* slugs so they return true HTTP 404 via 404.html
    const spaFallbackRewrite = {
      source:
        '/((?!api(?:/|$)|ai-tools-name-for-travel-itinerary(?:/|$)|ai-travel-tools(?:/|$)|ai-tools-for-travel-itinerary(?:/|$)|travel-itinerary-ai(?:/|$)|product/|blog/|assets/|images/|favicon|logo-|apple-touch-icon|manifest\\.json|sitemap|robots\\.txt|robots-store\\.txt|robots-tools\\.txt|robots-www\\.txt|llms|og-image(?:-v2)?\\.jpg|404\\.html|www-home\\.html|google[a-z0-9]+\\.html|BingSiteAuth\\.xml|pinterest-[a-z0-9_]+\\.html).*)',
      destination: '/www-home.html',
    };

    vercelConfig.rewrites = [
      ...hostStaticRewrites,
      ...storeHostRewrites,
      wwwRootRewrite,
      ...routeRewrites,
      spaFallbackRewrite,
    ];
    fs.writeFileSync(vercelPath, JSON.stringify(vercelConfig, null, 2) + '\n', 'utf-8');
    console.log(
      `Synced ${storeHostRewrites.length} store.evonixtec.com + ${routeRewrites.length} www route rewrites (${vercelConfig.rewrites.length} total) into vercel.json!`
    );
  }

  console.log(
    `Successfully generated ${createdCount} main static HTML routes + ${storeCreatedCount} store.evonixtec.com self-canonical routes in dist/!`
  );
}

generateStaticPages();

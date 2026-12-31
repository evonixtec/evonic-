import React, { useState, useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageId, SectionId } from './types';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { Navbar, NavPageId } from './components/Navbar';
import { Hero } from './components/Hero';
import { Footer } from './components/Footer';
import { type PolicyType } from './components/PolicyModal';
import { SecurityAlertToast } from './components/SecurityAlertToast';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PageHeaderBanner } from './components/common/PageHeaderBanner';
import { VideoBackground } from './components/common/VideoBackground';
import { COMPANY_INFO } from './data/content';
import { getStoreCategoryBySlug } from './data/storeCategories';
import { initAntiCopyShield, initializeConsoleShield } from './lib/security';
import { applyPageSEO } from './lib/seo';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { LocalCity, ClusterService, LOCAL_CITIES, CLUSTER_SERVICES } from './data/localClusters';
import { MessageSquare, Phone, ArrowUp, ArrowRight, Search, Sparkles, MapPin, Wrench, ShieldCheck, CheckCircle2, FileText, Barcode, Printer, Boxes, SlidersHorizontal, Calculator, Clock, Wifi, Globe, Code, FileCheck } from 'lucide-react';
import { isToolPage } from './lib/toolUtils';
import { isToolsSubdomain, isStoreSubdomain, getMainAgencyDomainUrl, getToolsDomainUrl, getStoreDomainUrl } from './lib/domainUtils';
import { resolveToolSlug, ToolMetadata } from './data/toolsRegistry';
import { getTopicalClusterBySlug, PILLAR_CLUSTER_PAGES } from './data/topicalClusters';

// Statically imported above-the-fold home sections for instant LCP
import { HomeServicesPreview } from './components/home/HomeServicesPreview';
import { HomeJourneyGateway } from './components/home/HomeJourneyGateway';
// Below-the-fold home sections lazy-loaded to keep main entry bundle lean
const HomePortfolioPreview = lazy(() => import('./components/home/HomePortfolioPreview').then(m => ({ default: m.HomePortfolioPreview })));
const HomeToolsStoreSection = lazy(() => import('./components/home/HomeToolsStoreSection').then(m => ({ default: m.HomeToolsStoreSection })));
const FAQ = lazy(() => import('./components/FAQ'));
const ToolDynamicPage = lazy(() => import('./components/tools/ToolDynamicPage').then(m => ({ default: m.ToolDynamicPage })));
const EvonixHisaabProSection = lazy(() => import('./components/EvonixHisaabProSection').then(m => ({ default: m.EvonixHisaabProSection })));
const SoftwareLoginShowcase = lazy(() => import('./components/common/SoftwareLoginShowcase').then(m => ({ default: m.SoftwareLoginShowcase })));
const CorePageFaqSection = lazy(() => import('./components/common/CorePageFaqSection').then(m => ({ default: m.CorePageFaqSection })));
import { RtlLocaleBanner } from './components/common/LanguageSwitcher';
import { useLanguage } from './contexts/LanguageContext';
const PricingTiersSection = lazy(() => import('./components/common/PricingTiersSection').then(m => ({ default: m.PricingTiersSection })));
const NotFoundPage = lazy(() => import('./components/NotFoundPage').then(m => ({ default: m.NotFoundPage })));
const GoogleReviewsSection = lazy(() => import('./components/GoogleReviewsSection').then(m => ({ default: m.GoogleReviewsSection })));
const WhyChooseUs = lazy(() => import('./components/WhyChooseUs').then(m => ({ default: m.WhyChooseUs })));
const Testimonials = lazy(() => import('./components/Testimonials').then(m => ({ default: m.Testimonials })));

// Lazy-loaded dedicated subpages & utility panels
const AboutUs = lazy(() => import('./components/AboutUs').then(m => ({ default: m.AboutUs })));
const Services = lazy(() => import('./components/Services').then(m => ({ default: m.Services })));
const ProductsHub = lazy(() => import('./components/ProductsHub').then(m => ({ default: m.ProductsHub })));
const Technologies = lazy(() => import('./components/Technologies').then(m => ({ default: m.Technologies })));
const GlobalReach = lazy(() => import('./components/GlobalReach').then(m => ({ default: m.GlobalReach })));
const Portfolio = lazy(() => import('./components/Portfolio').then(m => ({ default: m.Portfolio })));
const ContactSection = lazy(() => import('./components/ContactSection').then(m => ({ default: m.ContactSection })));
const ToolsHub = lazy(() => import('./components/ToolsHub').then(m => ({ default: m.ToolsHub })));
const FooterLinks = lazy(() => import('./components/FooterLinks'));
const PolicyModal = lazy(() => import('./components/PolicyModal'));

// Lazy-loaded heavy tools, calculators and modals to reduce main bundle and speed up initial page render
const GlobalInvoiceHub = lazy(() => import('./components/GlobalInvoiceHub').then(m => ({ default: m.GlobalInvoiceHub })));
const EcommerceCalculator = lazy(() => import('./components/EcommerceCalculator'));
const CbmCalculator = lazy(() => import('./components/CbmCalculator'));
const DeveloperCostCalculator = lazy(() => import('./components/DeveloperCostCalculator').then(m => ({ default: m.DeveloperCostCalculator })));
const AiVisibilityChecker = lazy(() => import('./components/AiVisibilityChecker').then(m => ({ default: m.AiVisibilityChecker })));
const UkEuVatCalculator = lazy(() => import('./components/UkEuVatCalculator'));
const UsDutyNexusEstimator = lazy(() => import('./components/UsDutyNexusEstimator'));
const CeUkcaComplianceGenerator = lazy(() => import('./components/CeUkcaComplianceGenerator'));
const SialkotAreaCoverage = lazy(() => import('./components/SialkotAreaCoverage').then(m => ({ default: m.SialkotAreaCoverage })));
const SialkotSeoKeywordsHub = lazy(() => import('./components/SialkotSeoKeywordsHub').then(m => ({ default: m.SialkotSeoKeywordsHub })));
const KeywordMappingHub = lazy(() => import('./components/KeywordMappingHub').then(m => ({ default: m.KeywordMappingHub })));
const CentralizedSeoDashboard = lazy(() => import('./components/CentralizedSeoDashboard').then(m => ({ default: m.CentralizedSeoDashboard })));
const LiveRepairTracker = lazy(() => import('./components/LiveRepairTracker').then(m => ({ default: m.LiveRepairTracker })));
const SialkotIndustrialSolutions = lazy(() => import('./components/SialkotIndustrialSolutions').then(m => ({ default: m.SialkotIndustrialSolutions })));
const FactoryNetworkLatencyTester = lazy(() => import('./components/FactoryNetworkLatencyTester').then(m => ({ default: m.FactoryNetworkLatencyTester })));
const ExportBarcodeLabelGenerator = lazy(() => import('./components/ExportBarcodeLabelGenerator').then(m => ({ default: m.ExportBarcodeLabelGenerator })));
const PrinterDiagnosticTroubleshooter = lazy(() => import('./components/PrinterDiagnosticTroubleshooter').then(m => ({ default: m.PrinterDiagnosticTroubleshooter })));
const LocalClusterLandingPage = lazy(() => import('./components/LocalClusterLandingPage').then(m => ({ default: m.LocalClusterLandingPage })));
const Shop = lazy(() => import('./components/Shop').then(m => ({ default: m.Shop })));
const BlogHub = lazy(() => import('./components/BlogHub').then(m => ({ default: m.BlogHub })));
const QuoteModal = lazy(() => import('./components/QuoteModal').then(m => ({ default: m.QuoteModal })));
const SearchModal = lazy(() => import('./components/SearchModal').then(m => ({ default: m.SearchModal })));
const LiveSupportChat = lazy(() => import('./components/LiveSupportChat').then(m => ({ default: m.LiveSupportChat })));
const AiTripPlannerStandalonePage = lazy(() => import('./components/AiTripPlannerStandalonePage').then(m => ({ default: m.AiTripPlannerStandalonePage })));
const AdminPortal = lazy(() => import('./components/AdminPortal').then(m => ({ default: m.AdminPortal })));
const DoorstepSupportPage = lazy(() => import('./components/DoorstepSupportPage').then(m => ({ default: m.DoorstepSupportPage })));
const GuidelinesPage = lazy(() => import('./components/GuidelinesPage').then(m => ({ default: m.GuidelinesPage })));
const StarterPromoPage = lazy(() => import('./pages/StarterPromoPage').then(m => ({ default: m.StarterPromoPage })));
const HyperlocalLandingPage = lazy(() => import('./components/hyperlocal/HyperlocalLandingPage').then(m => ({ default: m.HyperlocalLandingPage })));
const InternationalServiceLandingPage = lazy(() =>
  import('./components/landing/InternationalServiceLandingPage').then(m => ({
    default: m.InternationalServiceLandingPage,
  }))
);
const HisaabEditionShowcasePage = lazy(() =>
  import('./components/landing/HisaabEditionShowcasePage').then(m => ({
    default: m.HisaabEditionShowcasePage,
  }))
);
const TopicalClusterPage = lazy(() =>
  import('./components/landing/TopicalClusterPage').then(m => ({
    default: m.TopicalClusterPage,
  }))
);
// Resilient dynamic import helper with automatic retry and graceful fallback for lazy chunks
const lazyWithRetry = <T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T } | any>
): React.LazyExoticComponent<T> =>
  lazy<T>(async () => {
    try {
      const module = await factory();
      return { default: (module.default || module.TikTokShopCalculator || Object.values(module)[0]) as T };
    } catch (error) {
      console.warn('Initial chunk load failed, retrying...', error);
      try {
        await new Promise((r) => setTimeout(r, 400));
        const retryModule = await factory();
        return { default: (retryModule.default || retryModule.TikTokShopCalculator || Object.values(retryModule)[0]) as T };
      } catch (retryErr) {
        console.error('Dynamic module load failed after retry:', retryErr);
        const FallbackView: React.FC = () => (
          <div className="py-20 px-4 text-center max-w-md mx-auto space-y-4">
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl shadow-xs space-y-3">
              <h3 className="text-base font-bold text-slate-800">Module Update In Progress</h3>
              <p className="text-xs text-slate-600">This tool was updated. Please refresh to load the latest release.</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 cursor-pointer shadow-xs"
              >
                Reload Component
              </button>
            </div>
          </div>
        );
        return { default: FallbackView as unknown as T };
      }
    }
  });

const EbaySaleCalculator = lazyWithRetry(() => import('./components/EbaySaleCalculator'));
const TikTokShopCalculator = lazyWithRetry(() => import('./components/TikTokShopCalculator'));
const AmazonFbaCalculator = lazyWithRetry(() => import('./components/AmazonFbaCalculator'));
const ShopifyFeeCalculator = lazyWithRetry(() => import('./components/ShopifyFeeCalculator'));
const StripeFeeCalculator = lazyWithRetry(() => import('./components/StripeFeeCalculator'));
const TemuSellerCalculator = lazyWithRetry(() => import('./components/TemuSellerCalculator'));
const EtsyTrendFinder = lazyWithRetry(() => import('./components/EtsyTrendFinder'));
const EtsyFeeCalculator = lazyWithRetry(() => import('./components/EtsyFeeCalculator'));
const DepopFeeCalculator = lazyWithRetry(() => import('./components/DepopFeeCalculator'));
const PoshmarkFeeCalculator = lazyWithRetry(() => import('./components/PoshmarkFeeCalculator'));
const MercariFeeCalculator = lazyWithRetry(() => import('./components/MercariFeeCalculator'));
const UkVatCalculator = lazyWithRetry(() => import('./components/UkVatCalculator'));
const EbayUkFeeCalculator = lazyWithRetry(() => import('./components/EbayUkFeeCalculator'));
const EuIossVatCalculator = lazyWithRetry(() => import('./components/EuIossVatCalculator'));
const AmazonFbmCalculator = lazyWithRetry(() => import('./components/AmazonFbmCalculator'));
const InstallationGuidePage = lazyWithRetry<React.FC<{ onNavigatePage?: (page: any) => void }>>(() => import('./components/InstallationGuidePage').then(m => ({ default: m.InstallationGuidePage })));
const TrendIntelligenceSuite = lazyWithRetry(() => import('./components/TrendIntelligenceSuite'));
const SchemaGenerator = lazyWithRetry(() => import('./components/SchemaGenerator'));
const HsCodeLookup = lazyWithRetry(() => import('./components/HsCodeLookup'));
const UaeEinvoicingChecker = lazyWithRetry(() => import('./components/UaeEinvoicingChecker'));
const FbrTier1PosChecker = lazyWithRetry(() => import('./components/FbrTier1PosChecker'));

// Loading spinner fallback for lazy chunks with reserved height to eliminate CLS
const LazyLoaderFallback: React.FC = () => (
  <div className="py-24 flex flex-col items-center justify-center space-y-3 min-h-[550px]">
    <div className="w-9 h-9 rounded-full border-3 border-slate-200 border-t-red-600 animate-spin" />
    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Loading Evonix Engine...</span>
  </div>
);

export const PAGE_TO_TOOL_SLUG: Partial<Record<NavPageId, string>> = {
  invoice: 'invoice-generator',
  'export-barcode-studio': 'barcode-label-studio',
  'cbm-calculator': 'export-cbm-calculator',
  'ecommerce-calculator': 'ecommerce-margin-calculator',
  'etsy-trend-finder': 'etsy-trend-finder',
  'etsy-fee-calculator': 'etsy-fee-calculator',
  'depop-fee-calculator': 'depop-fee-calculator',
  'poshmark-fee-calculator': 'poshmark-fee-calculator',
  'mercari-fee-calculator': 'mercari-fee-calculator',
  'uk-vat-calculator': 'uk-vat-calculator',
  'ebay-uk-fee-calculator': 'ebay-uk-fee-calculator',
  'eu-ioss-vat-calculator': 'eu-ioss-vat-calculator',
  'ebay-fee-calculator': 'ebay-fee-calculator',
  'tiktok-shop-fee-calculator': 'tiktok-shop-fee-calculator',
  'amazon-fba-calculator': 'amazon-fba-calculator',
  'amazon-fbm-calculator': 'amazon-fbm-calculator',
  'shopify-fee-calculator': 'shopify-fee-calculator',
  'stripe-fee-calculator': 'stripe-fee-calculator',
  'temu-seller-calculator': 'temu-seller-calculator',
  'uk-eu-vat-calculator': 'uk-eu-vat-calculator',
  'us-duty-nexus-estimator': 'us-duty-nexus-estimator',
  'ce-ukca-compliance-generator': 'ce-ukca-compliance-generator',
  'hs-code-lookup': 'hs-code-lookup',
  'schema-generator': 'schema-generator',
  'developer-cost-calculator': 'developer-cost-calculator',
  'factory-network-tester': 'factory-network-tester',
  'printer-diagnostics': 'printer-diagnostics',
  'live-repair-tracker': 'live-repair-tracker',
  'ai-visibility-checker': 'ai-visibility-checker',
  'trend-intelligence-suite': 'trend-intelligence-suite',
  'ai-trip-planner': 'ai-trip-planner',
  'uae-einvoicing-2027-checker': 'uae-einvoicing-2027-checker',
  'fbr-tier1-pos-checker': 'fbr-tier1-pos-checker',
};

export default function App() {
  const { copy: langCopy } = useLanguage();
  // Helper to extract city and service cluster from URL path
  const parseLocationFromPath = (): { city: LocalCity['slug']; service: ClusterService['slug'] } => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.replace(/\/index\.html$/i, '').replace(/^index\.html$/i, '').replace(/^\/+|\/+$/g, '').toLowerCase();
      const parts = path.split('/');
      if (parts[0] === 'location' || parts[0] === 'locations') {
        const cityCandidate = parts[1] as LocalCity['slug'];
        const serviceCandidate = parts[2] as ClusterService['slug'];
        const validCity = cityCandidate && LOCAL_CITIES[cityCandidate] ? cityCandidate : 'daska';
        const validService = serviceCandidate && CLUSTER_SERVICES[serviceCandidate] ? serviceCandidate : 'it-consultancy';
        return { city: validCity, service: validService };
      }
    }
    return { city: 'daska', service: 'it-consultancy' };
  };

  // Universal page resolver for clean URLs, aliases, and legacy hashes
  const resolvePageFromPath = (rawPath: string): NavPageId => {
    if (!rawPath) return 'home';
    const path = rawPath
      .split('?')[0]
      .split('#')[0]
      .replace(/\/index\.html$/i, '')
      .replace(/^index\.html$/i, '')
      .replace(/^\/+|\/+$/g, '')
      .toLowerCase();
    if (!path) return 'home';

    // 0. Dynamic /tools/[slug] resolution, /tool fallback & tools hub aliases
    if (
      path === 'tools' ||
      path === 'tool' ||
      path === 'all-tools' ||
      path === 'web-tools' ||
      path === 'tools-hub' ||
      path === 'online-tools' ||
      path === 'tool-portfolio' ||
      path === 'portfolio-tools'
    ) {
      return 'tools';
    }

    if (path.startsWith('tools/') || path.startsWith('tool/')) {
      const toolSlugCandidate = path.replace(/^(tools|tool)\//, '').replace(/\/+$/, '').trim();
      if (!toolSlugCandidate) {
        return 'tools';
      }
      const resolvedMeta = resolveToolSlug(toolSlugCandidate);
      if (resolvedMeta) {
        const matched = Object.entries(PAGE_TO_TOOL_SLUG).find(([, s]) => s === resolvedMeta.slug);
        if (matched) {
          return matched[0] as NavPageId;
        }
      }
      // Direct NavPageId lookup (e.g. /tools/invoice or /tool/cbm-calculator)
      if (PAGE_TO_TOOL_SLUG[toolSlugCandidate as NavPageId]) {
        return toolSlugCandidate as NavPageId;
      }
      // Unknown /tools/* subpaths return 404 NotFoundPage rather than soft-redirecting to tools hub
      return 'not-found';
    }

    if (path === 'starter' || path === 'starter-pack' || path.startsWith('starter/')) {
      return 'starter';
    }

    if (
      path === 'services/doorstep-support' ||
      path === 'doorstep-support' ||
      path === 'doorstep-it-support' ||
      path.startsWith('services/doorstep-support') ||
      path.startsWith('doorstep-support')
    ) {
      return 'doorstep-support';
    }

    if (
      path === 'sialkot-export-erp' ||
      path === 'export-erp' ||
      path === 'export-erp-software' ||
      path.startsWith('sialkot-export-erp')
    ) {
      return 'topical-cluster';
    }

    if (
      path === 'guidelines' ||
      path === 'guideline' ||
      path === 'it-guidelines' ||
      path.startsWith('guidelines/') ||
      path.startsWith('guideline/')
    ) {
      return 'guidelines';
    }

    if (
      path === 'guides' ||
      path === 'guide' ||
      path === 'blogs' ||
      path === 'blog' ||
      path === 'tech-guides' ||
      path === 'articles' ||
      path.startsWith('blog/') ||
      path.startsWith('blogs/') ||
      path.startsWith('guide/') ||
      path.startsWith('guides/') ||
      path === 'pos-software-in-sialkot' ||
      path.startsWith('pos-software-in-sialkot') ||
      path === 'wholesale-leather-hardware-pos-barcode-system-rangpura-sialkot' ||
      path.startsWith('wholesale-leather-hardware') ||
      path === 'mobile-shop-pos-software-sialkot' ||
      path === 'sports-goods-shop-pos-software-sialkot' ||
      path === 'surgical-instruments-pos-software-sialkot'
    ) {
      return 'guides';
    }

    // Dedicated International & Enterprise Service Landing Routes (MUST match before generic 'services/')
    if (
      path === 'services/custom-software-development' ||
      path === 'custom-software-development'
    ) {
      return 'custom-software-development';
    }

    if (
      path === 'services/erp-pos-software/computer-it-printers' ||
      path === 'services/software-pos/computer-it-printers' ||
      path === 'hisaab-pro-computer-it' ||
      path === 'computer-it-pos'
    ) {
      return 'hisaab-pro-computer-it';
    }

    if (
      path === 'services/erp-pos-software' ||
      path === 'erp-pos-software' ||
      path === 'services/software-pos' ||
      path === 'pos-software-sialkot'
    ) {
      return 'erp-pos-software';
    }

    if (
      path === 'services/web-ecommerce-development' ||
      path === 'web-ecommerce-development' ||
      path === 'services/web-development'
    ) {
      return 'web-ecommerce-development';
    }

    if (
      path === 'software-development-company-uae' ||
      path === 'uae-software-development'
    ) {
      return 'software-development-company-uae';
    }

    if (
      path === 'sialkot-it-services' ||
      path.startsWith('sialkot-it-services') ||
      path === 'services' ||
      path.startsWith('services/') ||
      path === 'service'
    ) {
      return 'services';
    }

    if (path === 'portfolio' || path.startsWith('portfolio/') || path === 'projects' || path === 'case-studies') {
      return 'portfolio';
    }

    if (!isStoreSubdomain() && (path === 'products' || path.startsWith('products/'))) {
      return 'products';
    }

    if (
      path === 'shop' ||
      path.startsWith('shop/') ||
      path === 'store' ||
      path === 'products' ||
      path === 'hardware' ||
      path.startsWith('product/') ||
      Boolean(getStoreCategoryBySlug(path))
    ) {
      return 'shop';
    }

    if (path === 'about' || path.startsWith('about/') || path === 'about-us' || path === 'company') {
      return 'about';
    }

    if (path === 'contact' || path.startsWith('contact/') || path === 'contact-us' || path === 'support') {
      return 'contact';
    }

    if (
      path === 'locations/sialkot/pos-hardware' ||
      path === 'location/sialkot/pos-hardware' ||
      path === 'sialkot/pos-hardware' ||
      path === 'pos-hardware-sialkot' ||
      path === 'sialkot-pos-hardware' ||
      path.startsWith('locations/sialkot/pos-hardware') ||
      path.startsWith('location/sialkot/pos-hardware')
    ) {
      return 'sialkot-pos-hardware';
    }

    if (path === 'locations' || path === 'location' || path.startsWith('location/') || path.startsWith('locations/')) {
      return 'locations';
    }

    // Specific tool routes MUST be matched before generic 'tools'
    if (
      path === 'tools/ai-trip-planner' ||
      path === 'ai-trip-planner' ||
      path === 'trip-planner' ||
      path === 'ai-travel-planner' ||
      path.startsWith('tools/ai-trip-planner') ||
      path.startsWith('ai-trip-planner')
    ) {
      return 'ai-trip-planner';
    }

    if (
      path === 'ai-tools-name-for-travel-itinerary' ||
      path === 'ai-travel-tools' ||
      path === 'ai-tools-for-travel-itinerary' ||
      path === 'travel-itinerary-ai' ||
      path === 'blog/ai-tools-name-for-travel-itinerary' ||
      path === 'blogs/ai-tools-name-for-travel-itinerary' ||
      path.startsWith('ai-tools-name-for-travel-itinerary')
    ) {
      return 'not-found';
    }

    if (
      path === 'export-barcode-studio' ||
      path === 'barcode-studio' ||
      path === 'barcode-generator' ||
      path === 'barcode-label-studio' ||
      path === 'barcode-label-generator' ||
      path.startsWith('export-barcode-studio/') ||
      path.startsWith('barcode-studio/')
    ) {
      return 'export-barcode-studio';
    }

    if (
      path === 'live-repair-tracker' ||
      path === 'repair-tracker' ||
      path === 'rma-tracker' ||
      path === 'track-repair' ||
      path.startsWith('live-repair-tracker/')
    ) {
      return 'live-repair-tracker';
    }

    if (
      path === 'printer-diagnostics' ||
      path === 'printer-troubleshooter' ||
      path === 'printer-repair' ||
      path.startsWith('printer-diagnostics/')
    ) {
      return 'printer-diagnostics';
    }

    if (
      path === 'factory-network-tester' ||
      path === 'network-tester' ||
      path === 'latency-tester' ||
      path.startsWith('factory-network-tester/')
    ) {
      return 'factory-network-tester';
    }

    if (
      path === 'tools/micro-invoice-generator' ||
      path === 'micro-invoice-generator' ||
      path === 'tools/invoice' ||
      path === 'invoice' ||
      path === 'invoice-generator' ||
      path === 'invoice-hub' ||
      path === 'invoicing' ||
      path === 'invoices' ||
      path.startsWith('tools/micro-invoice-generator') ||
      path.startsWith('micro-invoice-generator') ||
      path.startsWith('tools/invoice') ||
      path.startsWith('invoice/') ||
      path.startsWith('invoice-generator/')
    ) {
      return 'invoice';
    }

    if (
      path === 'ebay-fee-calculator' ||
      path === 'ebay-calculator' ||
      path === 'ebay-fee-profit-builder' ||
      path === 'ebay-fee' ||
      path === 'ebay-fees' ||
      path.startsWith('ebay-fee-calculator') ||
      path.startsWith('ebay-calculator')
    ) {
      return 'ebay-fee-calculator';
    }

    if (
      path === 'tiktok-shop-fee-calculator' ||
      path === 'tiktok-shop' ||
      path === 'tiktok-calculator' ||
      path === 'tiktok-fee' ||
      path.startsWith('tiktok-shop') ||
      path.startsWith('tiktok-fee')
    ) {
      return 'tiktok-shop-fee-calculator';
    }

    if (
      path === 'amazon-fba-calculator' ||
      path === 'amazon-fba' ||
      path === 'amazon-calculator' ||
      path === 'fba-calculator' ||
      path.startsWith('amazon-fba') ||
      path.startsWith('amazon-calculator')
    ) {
      return 'amazon-fba-calculator';
    }

    if (
      path === 'shopify-fee-calculator' ||
      path === 'shopify-calculator' ||
      path === 'shopify-fee' ||
      path.startsWith('shopify-fee') ||
      path.startsWith('shopify-calculator')
    ) {
      return 'shopify-fee-calculator';
    }

    if (
      path === 'stripe-fee-calculator' ||
      path === 'stripe-calculator' ||
      path === 'stripe-fee' ||
      path.startsWith('stripe-fee') ||
      path.startsWith('stripe-calculator')
    ) {
      return 'stripe-fee-calculator';
    }

    if (
      path === 'temu-seller-calculator' ||
      path === 'temu-calculator' ||
      path === 'temu-seller' ||
      path === 'temu-fee' ||
      path.startsWith('temu-seller') ||
      path.startsWith('temu-calculator')
    ) {
      return 'temu-seller-calculator';
    }

    if (
      path === 'etsy-trend-finder' ||
      path === 'etsy-trends' ||
      path === 'etsy-trend' ||
      path === 'etsy-keyword-finder' ||
      path === 'etsy-niche-finder' ||
      path === 'etsy-tag-generator' ||
      path.startsWith('etsy-trend')
    ) {
      return 'etsy-trend-finder';
    }

    if (
      path === 'etsy-fee-calculator' ||
      path === 'etsy-calculator' ||
      path === 'etsy-fee' ||
      path === 'etsyfeepro' ||
      path === 'etsy-fee-pro' ||
      path.startsWith('etsy-fee') ||
      path.startsWith('etsy-calculator') ||
      path.startsWith('etsyfeepro')
    ) {
      return 'etsy-fee-calculator';
    }

    if (
      path === 'depop-fee-calculator' ||
      path === 'depop-calculator' ||
      path === 'depop-fee' ||
      path.startsWith('depop-fee') ||
      path.startsWith('depop-calculator')
    ) {
      return 'depop-fee-calculator';
    }

    if (
      path === 'poshmark-fee-calculator' ||
      path === 'poshmark-calculator' ||
      path === 'poshmark-fee' ||
      path.startsWith('poshmark-fee') ||
      path.startsWith('poshmark-calculator')
    ) {
      return 'poshmark-fee-calculator';
    }

    if (
      path === 'mercari-fee-calculator' ||
      path === 'mercari-calculator' ||
      path === 'mercari-fee' ||
      path.startsWith('mercari-fee') ||
      path.startsWith('mercari-calculator')
    ) {
      return 'mercari-fee-calculator';
    }

    if (
      path === 'uk-vat-calculator' ||
      path === 'uk-vat' ||
      path === 'vat-calculator-uk' ||
      path === 'add-vat-calculator'
    ) {
      return 'uk-vat-calculator';
    }

    if (
      path === 'ebay-uk-fee-calculator' ||
      path === 'ebay-uk-calculator' ||
      path === 'ebay-seller-fees-uk' ||
      path === 'ebay-profit-calculator-uk'
    ) {
      return 'ebay-uk-fee-calculator';
    }

    if (
      path === 'eu-ioss-vat-calculator' ||
      path === 'ioss-vat-calculator' ||
      path === 'eu-import-vat-calculator' ||
      path === 'ioss-calculator'
    ) {
      return 'eu-ioss-vat-calculator';
    }

    if (
      path === 'amazon-fbm-calculator' ||
      path === 'amazon-fbm' ||
      path === 'fbm-calculator' ||
      path === 'fbm-fee-calculator' ||
      path.startsWith('amazon-fbm') ||
      path.startsWith('fbm-')
    ) {
      return 'amazon-fbm-calculator';
    }

    if (
      path === 'installation-guide' ||
      path === 'setup-guide' ||
      path === 'hwid-guide' ||
      path === 'desktop-guide' ||
      path.startsWith('installation-guide')
    ) {
      return 'installation-guide';
    }

    if (
      path === 'schema-generator' ||
      path === 'json-ld-generator' ||
      path === 'schema' ||
      path === 'jsonld' ||
      path === 'json-ld-schema-generator' ||
      path === 'advanced-json-ld-schema-markup-generator' ||
      path.startsWith('schema-generator') ||
      path.startsWith('json-ld')
    ) {
      return 'schema-generator';
    }

    if (
      path === 'uae-einvoicing-2027-checker' ||
      path === 'uae-einvoicing-checker' ||
      path === 'uae-einvoicing' ||
      path === 'pint-ae-checker'
    ) {
      return 'uae-einvoicing-2027-checker';
    }

    if (
      path === 'fbr-tier1-pos-checker' ||
      path === 'fbr-pos-checker' ||
      path === 'fbr-tier1-checker' ||
      path === 'fbr-tier1'
    ) {
      return 'fbr-tier1-pos-checker';
    }

    if (
      path === 'hs-code-lookup' ||
      path === 'hs-code' ||
      path === 'hex-code-lookup' ||
      path === 'hex-code' ||
      path === 'custom-duty-lookup' ||
      path === 'duty-lookup' ||
      path === 'hscode' ||
      path === 'global-hs-code-custom-duty-lookup-engine' ||
      path.startsWith('hs-code') ||
      path.startsWith('hex-code') ||
      path.startsWith('custom-duty')
    ) {
      return 'hs-code-lookup';
    }

    if (
      path === 'ecommerce-calculator' ||
      path === 'ecom-calculator' ||
      path === 'margin-calculator' ||
      path === 'calculator' ||
      path === 'shipping-calculator' ||
      path === 'courier-calculator' ||
      path.startsWith('ecommerce-calculator/') ||
      path.startsWith('margin-calculator/')
    ) {
      return 'ecommerce-calculator';
    }

    if (
      path === 'cbm-calculator' ||
      path === 'cbm' ||
      path === 'cbm-engine' ||
      path === 'professional-freight-analyzer' ||
      path === 'freight-analyzer' ||
      path === 'export-cbm-calculator' ||
      path === 'volumetric-calculator' ||
      path.startsWith('cbm-calculator/') ||
      path.startsWith('cbm/') ||
      path.startsWith('professional-freight-analyzer')
    ) {
      return 'cbm-calculator';
    }

    if (
      path === 'hire-dedicated-developer-cost-calculator-pune-india' ||
      path === 'hire-dedicated-developer-cost-calculator' ||
      path === 'developer-cost-calculator' ||
      path === 'developer-cost' ||
      path === 'hire-developer-cost-calculator' ||
      path === 'developer-calculator' ||
      path === 'hire-developer' ||
      path.startsWith('hire-dedicated-developer-cost-calculator') ||
      path.startsWith('developer-cost-calculator')
    ) {
      return 'developer-cost-calculator';
    }

    if (
      path === 'ai-visibility-checker' ||
      path === 'ai-visibility' ||
      path === 'geo-checker' ||
      path === 'eeat-checker' ||
      path === 'website-eeat-ai-visibility-checker' ||
      path.startsWith('ai-visibility')
    ) {
      return 'ai-visibility-checker';
    }

    if (
      path === 'trend-intelligence-suite' ||
      path === 'trend-intelligence' ||
      path === 'trend-suite' ||
      path === 'trends' ||
      path.startsWith('trend-intelligence')
    ) {
      return 'trend-intelligence-suite';
    }

    if (
      path === 'admin' ||
      path === 'dashboard' ||
      path === 'portal' ||
      path === 'admin-portal' ||
      path === 'evonix-admin' ||
      path === 'management' ||
      path.startsWith('admin/') ||
      path.startsWith('portal/')
    ) {
      return 'admin';
    }

    if (
      path === 'home' ||
      path === 'index' ||
      path === 'privacy-policy' ||
      path === 'privacy' ||
      path === 'app-privacy-policy' ||
      path === 'google-privacy' ||
      path === 'privacy-policy-tools' ||
      path === 'terms-and-conditions' ||
      path === 'terms' ||
      path === 'terms-of-service' ||
      path === 'eula' ||
      path === 'app-terms' ||
      path === 'warranty-policy' ||
      path === 'warranty' ||
      path === 'refund' ||
      path === 'refund-policy' ||
      path === 'returns' ||
      path === 'cancellation-policy' ||
      path === 'mobile-policy' ||
      path === 'play-store-policy' ||
      path === 'google-play-policy' ||
      path === 'app-policy' ||
      path === 'android-policy' ||
      path === 'data-safety' ||
      path === 'safety-matrix' ||
      path === 'tools-safety' ||
      path === 'tool-data-safety' ||
      path === 'disclaimer' ||
      path === 'fee-disclaimer' ||
      path === 'financial-disclaimer' ||
      path === 'calculator-disclaimer'
    ) {
      return 'home';
    }

    if (!isStoreSubdomain() && !isToolsSubdomain() && getTopicalClusterBySlug(path)) {
      return 'topical-cluster';
    }

    return 'not-found';
  };

  // Read initial page from clean URL pathname (with hash backward compatibility)
  const getInitialPage = (): NavPageId => {
    const isToolsHost = isToolsSubdomain();
    const isStoreHost = isStoreSubdomain();
    if (typeof window !== 'undefined') {
      const path = window.location.pathname
        .split('?')[0]
        .split('#')[0]
        .replace(/\/index\.html$/i, '')
        .replace(/^index\.html$/i, '')
        .replace(/^\/+|\/+$/g, '')
        .toLowerCase();
      if (path) {
        const resolved = resolvePageFromPath(path);
        if (isToolsHost && resolved === 'home') {
          return 'tools';
        }
        if (isStoreHost && resolved === 'home') {
          return 'shop';
        }
        return resolved;
      }
      const hash = window.location.hash.replace('#', '').split('?')[0].replace(/^\/+|\/+$/g, '').toLowerCase();
      if (hash) {
        const resolved = resolvePageFromPath(hash);
        if (isToolsHost && resolved === 'home') {
          return 'tools';
        }
        if (isStoreHost && resolved === 'home') {
          return 'shop';
        }
        return resolved;
      }
    }
    if (isToolsHost) return 'tools';
    if (isStoreHost) return 'shop';
    return 'home';
  };

  if (typeof window !== 'undefined') {
    console.log('CURRENT PATHNAME:', window.location.pathname);
    console.log('INITIAL RESOLVED PAGE:', getInitialPage());
  }

  const [currentPage, setCurrentPage] = useState<NavPageId>(getInitialPage);
  const [activeTopicalClusterSlug, setActiveTopicalClusterSlug] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const matched = getTopicalClusterBySlug(window.location.pathname);
      if (matched) return matched.slug;
    }
    return 'sialkot-industrial-export-erp';
  });
  const [isToolsMode, setIsToolsMode] = useState<boolean>(isToolsSubdomain);
  const [isStoreMode, setIsStoreMode] = useState<boolean>(isStoreSubdomain);
  const [clusterParams, setClusterParams] = useState(parseLocationFromPath);
  const [isQuoteOpen, setIsQuoteOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [activePolicyModal, setActivePolicyModal] = useState<PolicyType>(null);
  const [isBlogModalOpen, setIsBlogModalOpen] = useState<boolean>(false);
  const [selectedServiceForQuote, setSelectedServiceForQuote] = useState<string>('Website Development');
  const [productsInitialCategory, setProductsInitialCategory] = useState<string>('all');
  const [securityAlert, setSecurityAlert] = useState<string | null>(null);

  // Initialize Anti-Copy, Anti-Scrape, and Console Security Shield
  useEffect(() => {
    initializeConsoleShield();
    const cleanupShield = initAntiCopyShield((msg) => {
      setSecurityAlert(msg);
    });
    return () => cleanupShield();
  }, []);

  // Synchronize Page Title, Meta Description, Open Graph & Sialkot SEO tags per sub-page
  useEffect(() => {
    applyPageSEO(currentPage);
  }, [currentPage, activeTopicalClusterSlug]);

  // Clean URL synchronization: listen to browser back/forward buttons (popstate) and legacy hash
  useEffect(() => {
    const syncRouteFromLocation = () => {
      const path = window.location.pathname
        .split('?')[0]
        .split('#')[0]
        .replace(/\/index\.html$/i, '')
        .replace(/^index\.html$/i, '')
        .replace(/^\/+|\/+$/g, '')
        .toLowerCase();
      const hash = window.location.hash.replace('#', '').split('?')[0].replace(/^\/+|\/+$/g, '').toLowerCase();

      // Check direct policy modal routes (Web & Google Play Store Compliance)
      if (
        path === 'privacy-policy' ||
        path === 'privacy' ||
        path === 'app-privacy-policy' ||
        path === 'google-privacy' ||
        path === 'privacy-policy-tools'
      ) {
        setActivePolicyModal('privacy');
      } else if (
        path === 'terms-and-conditions' ||
        path === 'terms' ||
        path === 'terms-of-service' ||
        path === 'eula' ||
        path === 'app-terms'
      ) {
        setActivePolicyModal('terms');
      } else if (
        path === 'warranty-policy' ||
        path === 'warranty' ||
        path === 'refund' ||
        path === 'refund-policy' ||
        path === 'returns' ||
        path === 'cancellation-policy'
      ) {
        setActivePolicyModal('refund');
      } else if (
        path === 'mobile-policy' ||
        path === 'play-store-policy' ||
        path === 'google-play-policy' ||
        path === 'app-policy' ||
        path === 'android-policy'
      ) {
        setActivePolicyModal('mobile');
      } else if (
        path === 'data-safety' ||
        path === 'safety-matrix' ||
        path === 'tools-safety' ||
        path === 'tool-data-safety'
      ) {
        setActivePolicyModal('matrix');
      } else if (
        path === 'disclaimer' ||
        path === 'fee-disclaimer' ||
        path === 'financial-disclaimer' ||
        path === 'calculator-disclaimer'
      ) {
        setActivePolicyModal('disclaimer');
      }

      // Check specialized industrial home sections
      const SPECIALIZED_SECTION_MAP: Record<string, string> = {
        'sialkot-it-services': 'our-services-section',
      };

      if (SPECIALIZED_SECTION_MAP[path]) {
        setCurrentPage('home');
        setTimeout(() => {
          const el = document.getElementById(SPECIALIZED_SECTION_MAP[path]);
          if (el) {
            const navOffset = 80;
            const elementPosition = el.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - navOffset;
            window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
          }
        }, 150);
        return;
      }

      if (path) {
        if ((path === 'locations' || path.startsWith('location')) && !path.includes('pos-hardware')) {
          setClusterParams(parseLocationFromPath());
        }
        const matchedCluster = getTopicalClusterBySlug(path);
        if (matchedCluster) {
          setActiveTopicalClusterSlug(matchedCluster.slug);
        }
        const resolved = resolvePageFromPath(path);
        console.log('SYNC ROUTE FROM LOCATION:', { path, resolved });
        if (isToolsSubdomain() && resolved === 'home') {
          setCurrentPage('tools');
        } else {
          setCurrentPage(resolved);
        }
      } else if (hash) {
        const resolved = resolvePageFromPath(hash);
        if (resolved !== 'home') {
          setCurrentPage(resolved);
        } else if (isToolsSubdomain()) {
          setCurrentPage('tools');
        } else {
          // If hash points to an element id on home page, scroll to it
          setCurrentPage('home');
          setTimeout(() => {
            const el = document.getElementById(hash);
            if (el) {
              const navOffset = 80;
              const elementPosition = el.getBoundingClientRect().top;
              const offsetPosition = elementPosition + window.pageYOffset - navOffset;
              window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
            }
          }, 150);
        }
      } else {
        setCurrentPage(isToolsSubdomain() ? 'tools' : 'home');
      }
    };

    // Run on initial load
    syncRouteFromLocation();

    const handlePolicyEvent = (e: Event) => {
      const customEvent = e as CustomEvent<PolicyType>;
      if (customEvent.detail) {
        setActivePolicyModal(customEvent.detail);
      } else {
        setActivePolicyModal('privacy');
      }
    };

    window.addEventListener('popstate', syncRouteFromLocation);
    window.addEventListener('hashchange', syncRouteFromLocation);
    window.addEventListener('evonix-open-policy', handlePolicyEvent);

    return () => {
      window.removeEventListener('popstate', syncRouteFromLocation);
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('evonix-open-policy', handlePolicyEvent);
    };
  }, []);

  // Global keyboard shortcut to open search modal (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Navigate to dedicated page with clean URL path (e.g. /services, /portfolio, /shop, /tools/[slug])
  const navigateToPage = (page: NavPageId | string, subTarget?: string) => {
    // If on main domain and user clicks hardware/shop/doorstep-support, redirect strictly to store.evonixtec.com
    if (!isStoreMode && (page === 'doorstep-support' || page === 'shop')) {
      window.location.href = getStoreDomainUrl(page === 'doorstep-support' ? '/hardware-repair' : '/shop');
      return;
    }

    // If on store.evonixtec.com and a tool route is triggered, redirect externally (never push /tools/* onto store host)
    const targetToolSlug = PAGE_TO_TOOL_SLUG[page as NavPageId];
    if (isStoreMode && (targetToolSlug || page === 'tools')) {
      if (targetToolSlug === 'etsy-trend-finder') {
        window.location.href = 'https://tools.evonixtec.com/etsy-trend-finder';
      } else if (page === 'tools') {
        window.location.href = getMainAgencyDomainUrl('/tools');
      } else if (targetToolSlug) {
        window.location.href = getMainAgencyDomainUrl(`/tools/${targetToolSlug}`);
      }
      return;
    }

    const SPECIALIZED_SECTION_MAP: Record<string, string> = {
      'sialkot-it-services': 'our-services-section',
    };

    if (SPECIALIZED_SECTION_MAP[page as string]) {
      setCurrentPage('home');
      setTimeout(() => {
        const targetId = SPECIALIZED_SECTION_MAP[page as string];
        const el = document.getElementById(targetId);
        if (el) {
          const navOffset = 80;
          const elementPosition = el.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - navOffset;
          window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }
      }, 200);
      return;
    }

    setCurrentPage(page as NavPageId);

    // Clean Path Format: /services, /portfolio, /shop, /about, /guides, /contact, /tools, or /tools/[slug]
    let cleanPath = page === 'home' || (isStoreMode && page === 'shop') ? '/' : `/${page}`;
    let querySuffix = '';
    const toolSlug = targetToolSlug;
    if (toolSlug) {
      const isToolsHost =
        typeof window !== 'undefined' &&
        (window.location.hostname.toLowerCase() === 'tools.evonixtec.com' ||
          window.location.hostname.toLowerCase().startsWith('tools.'));
      if (isToolsHost && toolSlug === 'etsy-trend-finder') {
        cleanPath = `/${toolSlug}`;
      } else if (isToolsHost && toolSlug !== 'etsy-trend-finder') {
        window.location.href = getMainAgencyDomainUrl(`/tools/${toolSlug}`);
        return;
      } else {
        cleanPath = `/tools/${toolSlug}`;
      }
      if (subTarget && subTarget.startsWith('?')) {
        querySuffix = subTarget;
      }
    } else if (page === 'custom-software-development') {
      cleanPath = '/services/custom-software-development';
    } else if (page === 'erp-pos-software') {
      cleanPath = '/services/erp-pos-software';
    } else if (page === 'hisaab-pro-computer-it') {
      cleanPath = '/services/erp-pos-software/computer-it-printers';
    } else if (page === 'web-ecommerce-development') {
      cleanPath = '/services/web-ecommerce-development';
    } else if (page === 'software-development-company-uae') {
      cleanPath = '/software-development-company-uae';
    } else if (page === 'products') {
      cleanPath = '/products';
      setProductsInitialCategory(subTarget || 'all');
    } else if (page === 'tools') {
      cleanPath = '/tools';
    } else if (page === 'doorstep-support') {
      cleanPath = '/hardware-repair';
    } else if (page === 'sialkot-industrial-export-erp' || (page as string) === 'sialkot-export-erp') {
      setCurrentPage('topical-cluster');
      setActiveTopicalClusterSlug('sialkot-industrial-export-erp');
      cleanPath = '/sialkot-industrial-export-erp';
    } else if (page === 'sialkot-pos-hardware') {
      cleanPath = '/locations/sialkot/pos-hardware';
    } else if (page === 'guidelines') {
      cleanPath = '/guidelines';
    } else if (page === 'guides' && subTarget && subTarget.startsWith('blog/')) {
      cleanPath = `/${subTarget}`;
    } else if (page === 'topical-cluster') {
      const targetClusterSlug = (subTarget || activeTopicalClusterSlug || 'sialkot-industrial-export-erp').replace(/^\/+|\/+$/g, '');
      setActiveTopicalClusterSlug(targetClusterSlug);
      cleanPath = `/${targetClusterSlug}`;
    } else if (page === 'locations' && subTarget) {
      cleanPath = `/locations/${subTarget}`;
      setClusterParams({ city: subTarget as any, service: 'it-consultancy' });
    }

    const fullTargetUrl = `${cleanPath}${querySuffix}`;

    // Update browser URL bar cleanly using HTML5 pushState (no hash '#')
    if (window.location.pathname + window.location.search !== fullTargetUrl) {
      window.history.pushState({ page, subTarget }, '', fullTargetUrl);
    } else if (window.location.hash) {
      // Clear out outdated hash if present
      window.history.replaceState({ page, subTarget }, '', cleanPath);
    }

    if (page === 'guides' && subTarget && subTarget.startsWith('blog/')) {
      window.dispatchEvent(new Event('evonix-blog-route'));
    }

    // Ensure sub-route SEO updates even when page id stays 'services'
    applyPageSEO(
      page === 'sialkot-industrial-export-erp' || (page as string) === 'sialkot-export-erp'
        ? 'topical-cluster'
        : (page as NavPageId)
    );

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (subTarget && !subTarget.startsWith('blog/')) {
      setTimeout(() => {
        const el = document.getElementById(subTarget);
        if (el) {
          const navOffset = 80;
          const elementPosition = el.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - navOffset;
          window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }
      }, 250);
    }
  };

  const handleNavigateFromSearch = (sectionId: SectionId, elementId?: string) => {
    if (elementId === 'ebay-fee-calculator' || elementId === 'ebay-calculator') {
      navigateToPage('ebay-fee-calculator');
      return;
    }
    if (elementId === 'ecommerce-calculator') {
      navigateToPage('ecommerce-calculator');
      return;
    }
    if (elementId === 'cbm-calculator' || elementId === 'export-cbm-calculator') {
      navigateToPage('cbm-calculator');
      return;
    }
    if (elementId === 'developer-cost-calculator' || elementId === 'developer-calculator') {
      navigateToPage('developer-cost-calculator');
      return;
    }
    if (elementId === 'invoice-hub') {
      navigateToPage('invoice');
      return;
    }
    if (elementId === 'ai-trip-planner') {
      navigateToPage('ai-trip-planner');
      return;
    }
    if (elementId === 'tiktok-shop-fee-calculator' || elementId === 'tiktok-shop') {
      navigateToPage('tiktok-shop-fee-calculator');
      return;
    }
    if (elementId === 'amazon-fba-calculator' || elementId === 'amazon-fba') {
      navigateToPage('amazon-fba-calculator');
      return;
    }
    if (elementId === 'shopify-fee-calculator' || elementId === 'shopify-fee') {
      navigateToPage('shopify-fee-calculator');
      return;
    }
    if (elementId === 'stripe-fee-calculator' || elementId === 'stripe-fee') {
      navigateToPage('stripe-fee-calculator');
      return;
    }
    if (elementId === 'temu-seller-calculator' || elementId === 'temu-seller') {
      navigateToPage('temu-seller-calculator');
      return;
    }
    if (elementId === 'etsy-trend-finder' || elementId === 'etsy-trends' || elementId === 'etsy-niche-finder') {
      navigateToPage('etsy-trend-finder');
      return;
    }
    if (elementId === 'etsy-fee-calculator' || elementId === 'etsy-fee') {
      navigateToPage('etsy-fee-calculator');
      return;
    }
    if (elementId === 'trend-intelligence-suite' || elementId === 'trend-intelligence') {
      navigateToPage('trend-intelligence-suite');
      return;
    }
    if (elementId === 'sialkot-industrial-export-erp' || elementId === 'sialkot-export-erp' || elementId === 'sialkot-export-erp-suite') {
      navigateToPage('topical-cluster', 'sialkot-industrial-export-erp');
      return;
    }
    if (elementId === 'installation-guide' || elementId === 'setup-guide' || elementId === 'desktop-installation-guide') {
      navigateToPage('installation-guide');
      return;
    }

    // Map sectionId to PageId
    let targetPage: NavPageId = 'home';
    if (sectionId === 'services') targetPage = 'services';
    else if (sectionId === 'portfolio') targetPage = 'portfolio';
    else if (sectionId === 'shop') targetPage = 'shop';
    else if (sectionId === 'about' || sectionId === 'reach') targetPage = 'about';
    else if (sectionId === 'blogs' || sectionId === 'faq') targetPage = 'guides';
    else if (sectionId === 'contact') targetPage = 'contact';

    navigateToPage(targetPage, elementId);
  };

  const handleOpenQuote = (serviceType: string = 'Website Development') => {
    setSelectedServiceForQuote(serviceType);
    setIsQuoteOpen(true);
  };

  const renderActiveToolComponent = (page: NavPageId) => {
    switch (page) {
      case 'invoice':
        return <GlobalInvoiceHub />;
      case 'export-barcode-studio':
        return <ExportBarcodeLabelGenerator onOpenQuote={handleOpenQuote} />;
      case 'cbm-calculator':
        return <CbmCalculator />;
      case 'ecommerce-calculator':
        return <EcommerceCalculator />;
      case 'ebay-fee-calculator':
        return <EbaySaleCalculator />;
      case 'tiktok-shop-fee-calculator':
        return <TikTokShopCalculator />;
      case 'amazon-fba-calculator':
        return <AmazonFbaCalculator />;
      case 'shopify-fee-calculator':
        return <ShopifyFeeCalculator />;
      case 'stripe-fee-calculator':
        return <StripeFeeCalculator />;
      case 'temu-seller-calculator':
        return <TemuSellerCalculator />;
      case 'etsy-trend-finder':
        return <EtsyTrendFinder onNavigatePage={(p: NavPageId, sub?: string) => navigateToPage(p, sub)} />;
      case 'etsy-fee-calculator':
        return <EtsyFeeCalculator onNavigatePage={(p: NavPageId, sub?: string) => navigateToPage(p, sub)} />;
      case 'depop-fee-calculator':
        return <DepopFeeCalculator />;
      case 'poshmark-fee-calculator':
        return <PoshmarkFeeCalculator />;
      case 'mercari-fee-calculator':
        return <MercariFeeCalculator />;
      case 'uk-vat-calculator':
        return <UkVatCalculator />;
      case 'ebay-uk-fee-calculator':
        return <EbayUkFeeCalculator />;
      case 'eu-ioss-vat-calculator':
        return <EuIossVatCalculator />;
      case 'amazon-fbm-calculator':
        return <AmazonFbmCalculator />;
      case 'schema-generator':
        return <SchemaGenerator />;
      case 'hs-code-lookup':
        return <HsCodeLookup />;
      case 'developer-cost-calculator':
        return (
          <DeveloperCostCalculator
            onOpenQuote={handleOpenQuote}
            onNavigatePage={(p) => navigateToPage(p as NavPageId)}
          />
        );
      case 'ai-visibility-checker':
        return <AiVisibilityChecker onOpenQuote={handleOpenQuote} />;
      case 'uk-eu-vat-calculator':
        return <UkEuVatCalculator />;
      case 'us-duty-nexus-estimator':
        return <UsDutyNexusEstimator />;
      case 'ce-ukca-compliance-generator':
        return <CeUkcaComplianceGenerator />;
      case 'live-repair-tracker':
        return <LiveRepairTracker onOpenQuote={handleOpenQuote} />;
      case 'printer-diagnostics':
        return <PrinterDiagnosticTroubleshooter onOpenQuote={handleOpenQuote} />;
      case 'factory-network-tester':
        return <FactoryNetworkLatencyTester onOpenQuote={handleOpenQuote} />;
      case 'trend-intelligence-suite':
        return <TrendIntelligenceSuite />;
      case 'ai-trip-planner':
        return (
          <AiTripPlannerStandalonePage
            onOpenQuote={() => handleOpenQuote('AI Travel Planner Custom Solution')}
            onNavigatePage={(p) => navigateToPage(p as NavPageId)}
          />
        );
      case 'uae-einvoicing-2027-checker':
        return (
          <UaeEinvoicingChecker
            onOpenQuote={handleOpenQuote}
            onNavigatePage={(p: NavPageId, sub?: string) => navigateToPage(p, sub)}
          />
        );
      case 'fbr-tier1-pos-checker':
        return (
          <FbrTier1PosChecker
            onOpenQuote={handleOpenQuote}
            onNavigatePage={(p: NavPageId, sub?: string) => navigateToPage(p, sub)}
          />
        );
      default:
        return null;
    }
  };

  if (currentPage === 'starter') {
    return (
      <Suspense fallback={<LazyLoaderFallback />}>
        <StarterPromoPage />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col selection:bg-red-500/20 selection:text-red-700 font-sans">
      {/* Dynamic Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* Mobile App Install Notification Banner */}
      <PWAInstallBanner />

      {/* Tools Subdomain Workstation Notice */}
      {isToolsMode && (
        <aside aria-label="Tools Workstation Notice" className="bg-slate-950 text-slate-100 text-xs py-2 px-4 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2 relative z-50 print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold text-white tracking-wide">tools.evonixtec.com</span>
            <span className="text-slate-400 hidden sm:inline">— Free Enterprise Calculators &amp; Export Workstations (No Signup)</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={getMainAgencyDomainUrl()}
              className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
            >
              <span>← Back to evonixtec.com (Main Agency)</span>
            </a>
          </div>
        </aside>
      )}

      {/* Store Subdomain Notice */}
      {isStoreMode && (
        <aside aria-label="Store Subdomain Notice" className="bg-slate-950 text-slate-100 text-xs py-2 px-4 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2 relative z-50 print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-bold text-white tracking-wide">store.evonixtec.com</span>
            <span className="text-slate-400 hidden sm:inline">— Certified IT Hardware, POS Terminals, Thermal Printers &amp; Imported Laptops</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={getMainAgencyDomainUrl()}
              className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
            >
              <span>← Back to evonixtec.com (Main Agency)</span>
            </a>
          </div>
        </aside>
      )}

      {/* 1. Header Menu & Navigation (Compact, Customized with Sub-Categories) */}
      <Navbar
        currentPage={currentPage}
        onNavigatePage={navigateToPage}
        onOpenQuote={() => handleOpenQuote('General Inquiry')}
        onOpenSearch={() => setIsSearchOpen(true)}
        isToolsSubdomain={isToolsMode}
        isStoreSubdomain={isStoreMode}
      />

      {/* Main Content Area: Renders Dedicated Page View (with mobile dock clearance & Framer Motion entrance) */}
      <main className="flex-1 pb-16 lg:pb-0 overflow-hidden">
        <RtlLocaleBanner
          onNavigatePage={(page) => navigateToPage(page)}
          onOpenQuote={(svc) => handleOpenQuote(svc || 'General Inquiry')}
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{
              duration: 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="w-full pb-16 lg:pb-0"
          >
            <ErrorBoundary>
              <Suspense fallback={<LazyLoaderFallback />}>
              {/* ========================================================
                  PAGE 0: STORE SUBDOMAIN (store.evonixtec.com)
                 ======================================================== */}
              {isStoreMode && (currentPage === 'home' || currentPage === 'shop') && (() => {
                const rawStorePath =
                  typeof window !== 'undefined'
                    ? window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase()
                    : '';
                const storeProductSlug = rawStorePath.startsWith('product/')
                  ? rawStorePath.slice('product/'.length)
                  : null;
                const storeCategorySlug = getStoreCategoryBySlug(rawStorePath)?.slug || null;
                return (
                  <div className="space-y-0">
                    {!storeProductSlug && (
                      <VideoBackground theme="hardware-circuit" overlayOpacity="medium">
                        <PageHeaderBanner
                          transparentBg
                          currentPage="shop"
                          breadcrumbCurrent="Hardware & Shop"
                          badgeText="Original & Tested Commercial Hardware"
                          title="IT Hardware, POS Systems & Equipment Shop"
                          subtitle="Imported Dell/HP/Lenovo business laptops, heavy-duty 80mm thermal receipt printers, 2D barcode scanners, and all-in-one capacitive touch POS terminals with localized Sialkot warranties."
                          onNavigateHome={() => navigateToPage('home')}
                          onOpenQuote={() => handleOpenQuote('Hardware Bulk Procurement Inquiry')}
                          ctaText="Inquire Bulk Hardware"
                        />
                      </VideoBackground>
                    )}
                    <Shop
                      initialCategorySlug={storeCategorySlug}
                      initialProductSlug={storeProductSlug}
                      onNavigateStorePath={(targetPath) => {
                        if (typeof window !== 'undefined') {
                          const clean = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
                          window.history.pushState({}, '', clean);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                          window.dispatchEvent(new PopStateEvent('popstate'));
                        }
                      }}
                      onInquireProduct={(prod) => handleOpenQuote(`Inquiry: ${prod}`)}
                    />
                  </div>
                );
              })()}

              {/* ========================================================
                  PAGE 1: TOOLS SUBDOMAIN WORKSTATION (tools.evonixtec.com)
                 ======================================================== */}
              {isToolsMode && (currentPage === 'home' || currentPage === 'tools') && (
                <div className="space-y-0">
                  <ToolsHub
                    onLaunchTool={(target) => navigateToPage(target as NavPageId)}
                    onNavigateHome={() => {
                      window.location.href = getMainAgencyDomainUrl();
                    }}
                  />
                </div>
              )}

              {/* ========================================================
                  PAGE 2: MAIN DOMAIN B2B SOFTWARE HOUSE (evonixtec.com)
                  6-Section Option A Clean Editorial Architecture
                 ======================================================== */}
              {!isToolsMode && !isStoreMode && currentPage === 'home' && (
                <div className="space-y-0">
                  {/* Section 1 (#FFFFFF): Static Editorial Hero + Live Sialkot Export ERP / Calculator UI Card */}
                  <Hero
                    onOpenQuote={(service) =>
                      handleOpenQuote(service || 'Enterprise Software Architecture Consultation')
                    }
                    onNavigate={(target) => {
                      if ((target as string) === 'sialkot-export-erp' || target === 'sialkot-industrial-export-erp') {
                        navigateToPage('sialkot-industrial-export-erp');
                      } else if (target === 'services' || target === 'portfolio' || target === 'tools' || target === 'etsy-fee-calculator' || target === 'contact' || target === 'about') {
                        navigateToPage(target as NavPageId);
                      } else {
                        navigateToPage('home');
                      }
                    }}
                    onOpenSearch={() => setIsSearchOpen(true)}
                  />

                  {/* Section 2 (#FAFAF9): Specialized Engineering Divisions */}
                  <HomeJourneyGateway
                    onNavigatePage={navigateToPage}
                    onOpenQuote={handleOpenQuote}
                  />

                  {/* Section 3 (#FFFFFF): Core B2B Software Capabilities */}
                  <HomeServicesPreview
                    onNavigateToServices={() => navigateToPage('services')}
                    onNavigatePage={navigateToPage}
                    onOpenQuote={handleOpenQuote}
                  />

                  {/* Below-the-fold sections wrapped in local Suspense so Hero never suspends */}
                  <Suspense fallback={<div className="min-h-[320px] bg-[#FAFAF9]" />}>
                    {/* Section 3B (#FAFAF9): Transparent Pricing & Engagement Tiers */}
                    <PricingTiersSection onOpenQuote={handleOpenQuote} />

                    {/* Section 4 (#FAFAF9): Featured UAE & Sialkot Client Deployments */}
                    <HomePortfolioPreview
                      onNavigateToPortfolio={() => navigateToPage('portfolio')}
                      onOpenQuote={handleOpenQuote}
                    />

                    {/* Section 5 (#FFFFFF): Streamlined Tools & Hardware Store with Direct Internal SEO Links */}
                    <HomeToolsStoreSection onNavigatePage={navigateToPage} />

                    {/* Section 5B: Interactive Software Login UI Preview */}
                    <SoftwareLoginShowcase />

                    {/* Section 6 (#FAFAF9): FAQ & Direct Engineering Desk */}
                    <FAQ
                      onOpenQuote={handleOpenQuote}
                      onNavigateSection={(sec) => navigateToPage(sec as NavPageId)}
                    />
                  </Suspense>
                </div>
              )}

        {/* ========================================================
            DEDICATED INTERNATIONAL & ENTERPRISE LANDING PAGES
           ======================================================== */}
        {(currentPage === 'custom-software-development' ||
          currentPage === 'erp-pos-software' ||
          currentPage === 'web-ecommerce-development' ||
          currentPage === 'software-development-company-uae') && (
          <InternationalServiceLandingPage
            pageId={currentPage}
            onNavigatePage={navigateToPage}
            onOpenQuote={handleOpenQuote}
          />
        )}

        {currentPage === 'hisaab-pro-computer-it' && (
          <HisaabEditionShowcasePage
            editionSlug="computer-it-printers"
            onNavigatePage={navigateToPage}
            onOpenQuote={handleOpenQuote}
          />
        )}

        {/* ========================================================
            PAGE 2: DEDICATED SERVICES PAGE
           ======================================================== */}
        {currentPage === 'services' && (() => {
          return (
            <div className="space-y-0">
              <PageHeaderBanner
                transparentBg={false}
                currentPage="services"
                breadcrumbCurrent="Software Services"
                badgeText={langCopy.servicesPage.bannerBadge}
                title={langCopy.servicesPage.bannerTitle}
                subtitle={langCopy.servicesPage.bannerSubtitle}
                onNavigateHome={() => navigateToPage('home')}
                onOpenQuote={() => handleOpenQuote('Enterprise Software Architecture Inquiry')}
              />

              {/* Full Detailed Services Section */}
              <Services
                onSelectServiceForQuote={handleOpenQuote}
                onNavigatePage={(page, subTarget) => navigateToPage(page as NavPageId, subTarget)}
              />

              {/* Transparent Engagement Tiers */}
              <PricingTiersSection onOpenQuote={handleOpenQuote} />

              {/* Complete Offline Retail & Business POS / Evonix Hisaab Pro Landing Section */}
              <EvonixHisaabProSection
                id="software-pos"
                asMainPage={false}
                onOpenQuote={handleOpenQuote}
                onNavigatePage={(page, subTarget) => navigateToPage(page as NavPageId, subTarget)}
              />

              {/* Interactive Software Login UI Preview */}
              <SoftwareLoginShowcase />

              {/* Sialkot Export Industry ERP & Custom Software Suite */}
              <SialkotIndustrialSolutions onOpenQuote={handleOpenQuote} />

            {/* Technologies We Use (Tech Stack Badges) */}
            <Technologies onExploreService={(svc) => handleOpenQuote(svc || 'Enterprise Software Development')} />

            {/* Centralized SEO Dashboard: Keyword Mapping & Health Tracking */}
            <CentralizedSeoDashboard onNavigatePage={navigateToPage} />

            {/* Featured Seller Tool Spotlight: eBay Fee & Profit Builder (Internal Linking) */}
            <div className="bg-white py-12 px-4 border-y border-[#E5E7EB]">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-2 text-center md:text-left">
                  <p className="text-xs font-semibold text-[#C81E1E]">
                    Free Seller Utility · 10 Global Markets
                  </p>
                  <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
                    eBay Fee &amp; Profit Calculator
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
                    Calculate exact Final Value Fees (FVF), promoted listings, international tariffs, and 100x bulk order margins across USA, UK, Germany, and 7 other global hubs.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
                  <a
                    href="/tools/ebay-fee-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToPage('ebay-fee-calculator');
                    }}
                    className="px-5 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span>eBay Fee &amp; Profit Calculator</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="/tools"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToPage('tools');
                    }}
                    className="px-5 py-2.5 rounded-lg bg-white hover:bg-[#FAFAF9] text-slate-800 font-semibold text-xs sm:text-sm border border-[#E5E7EB] transition-colors cursor-pointer"
                  >
                    View All Tools
                  </a>
                </div>
              </div>
            </div>

            {/* Industry Topic Pillar Hubs (Internal Linking to 4 Topical Clusters) */}
            <div className="bg-white py-12 px-4 sm:px-6 lg:px-8 border-b border-[#E5E7EB]">
              <div className="max-w-7xl mx-auto space-y-5 text-left">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#C81E1E]">
                    Industry Software Topic Hubs
                  </p>
                  <h3 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
                    Explore Dedicated ERP, POS, Leather &amp; Custom Software Pillar Guides
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {PILLAR_CLUSTER_PAGES.map((pillar) => (
                    <a
                      key={pillar.slug}
                      href={`/${pillar.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateToPage('topical-cluster', pillar.slug);
                      }}
                      className="group bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-slate-900 group-hover:text-[#C81E1E] transition-colors">
                          {pillar.breadcrumbLabel}
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {pillar.metaDescription}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 group-hover:text-[#C81E1E]">
                        <span>Open Pillar Hub</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Doorstep On-Site Callout */}
            <div className="bg-[#FAFAF9] py-14 border-b border-[#E5E7EB]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
                <h3 className="text-2xl font-semibold text-slate-900">
                  Got a question? Call or WhatsApp our desk during business hours.
                </h3>
                <p className="text-sm text-slate-600 max-w-xl mx-auto">
                  Get a technical consultation and formal quote tailored to your Sialkot or UAE operations.
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <button
                    onClick={() => handleOpenQuote('Custom Architecture Inquiry')}
                    className="px-5 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm cursor-pointer transition-colors"
                  >
                    Request Free Consultation
                  </button>
                  <button
                    onClick={() => navigateToPage('contact')}
                    className="px-5 py-2.5 rounded-lg bg-white hover:bg-[#FAFAF9] text-slate-800 font-semibold text-xs sm:text-sm border border-[#E5E7EB] cursor-pointer transition-colors"
                  >
                    Contact Sialkot Office
                  </button>
                </div>
              </div>
            </div>

            <CorePageFaqSection pageKey="services" heading="Services — Frequently Asked Questions" />
          </div>
          );
        })()}

        {/* ========================================================
            PAGE 2B: DEDICATED 45-PRODUCT SOFTWARE & ERP CATALOG (/products)
           ======================================================== */}
        {!isStoreMode && currentPage === 'products' && (
          <div className="space-y-0">
            <ProductsHub
              initialCategory={productsInitialCategory as any}
              onNavigatePage={(page, subTarget) => navigateToPage(page as NavPageId, subTarget)}
            />
            <CorePageFaqSection pageKey="products" heading="Products — Frequently Asked Questions" />
          </div>
        )}

        {/* ========================================================
            PAGE 3: DEDICATED PORTFOLIO PAGE
           ======================================================== */}
        {currentPage === 'portfolio' && (
          <div className="space-y-0">
            <VideoBackground theme="corporate-blue" overlayOpacity="medium">
              <PageHeaderBanner
                transparentBg
                currentPage="portfolio"
                breadcrumbCurrent="Portfolio"
                badgeText="Enterprise Software & ERP Track Record"
                title="Client Deployments & Software Case Studies"
                subtitle="Review high-volume e-commerce platforms, multi-currency export portals, and enterprise retail POS systems delivered by Evonix Technologies across Sialkot, Pakistan, UAE, and the UK."
                onNavigateHome={() => navigateToPage('home')}
                onOpenQuote={() => handleOpenQuote('Confidential NDA Case Study Presentation')}
                ctaText="Request NDA Case Studies"
              />
            </VideoBackground>

            {/* Full Portfolio Component */}
            <Portfolio
              onRequestPrivateMeeting={() =>
                handleOpenQuote('Confidential NDA Case Study Presentation')
              }
              onNavigatePage={(page, subTarget) => navigateToPage(page as NavPageId, subTarget)}
            />

            {/* Testimonials */}
            <Testimonials
              onOpenQuote={handleOpenQuote}
              onNavigateSection={(sec) => navigateToPage(sec as NavPageId)}
            />

            <CorePageFaqSection pageKey="portfolio" heading="Portfolio — Frequently Asked Questions" />
          </div>
        )}

        {/* ========================================================
            PAGE 4: DEDICATED HARDWARE & SHOP PAGE (/shop on main domain)
           ======================================================== */}
        {!isStoreMode && currentPage === 'shop' && (
          <div className="space-y-0">
            <VideoBackground theme="hardware-circuit" overlayOpacity="medium">
              <PageHeaderBanner
                transparentBg
                currentPage="shop"
                breadcrumbCurrent="Hardware & Shop"
                badgeText="Original & Tested Commercial Hardware"
                title="IT Hardware, POS Systems & Equipment Shop"
                subtitle="Imported Dell/HP/Lenovo business laptops, heavy-duty 80mm thermal receipt printers, 2D barcode scanners, and all-in-one capacitive touch POS terminals with localized Sialkot warranties."
                onNavigateHome={() => navigateToPage('home')}
                onOpenQuote={() => handleOpenQuote('Hardware Bulk Procurement Inquiry')}
                ctaText="Inquire Bulk Hardware"
              />
            </VideoBackground>

            {/* Full Shop Catalog Component */}
            <Shop
              onInquireProduct={(productName) =>
                handleOpenQuote(`Hardware / Shop Inquiry: ${productName}`)
              }
            />
          </div>
        )}

        {/* ========================================================
            PAGE 5: DEDICATED ABOUT US PAGE
           ======================================================== */}
        {currentPage === 'about' && (
          <div className="space-y-0">
            <VideoBackground theme="corporate-blue" overlayOpacity="medium">
              <PageHeaderBanner
                transparentBg
                currentPage="about"
                breadcrumbCurrent="About Evonix Technologies"
                badgeText="Enterprise Engineering HQ · Sialkot"
                title="About Evonix Technologies"
                subtitle="Evonix Technologies is a Sialkot-based software house and IT engineering center building custom software, offline ERP/POS systems, and web platforms for Pakistan, the UAE, and the UK."
                onNavigateHome={() => navigateToPage('home')}
                onOpenQuote={() => handleOpenQuote('Corporate Partnership')}
                ctaText="Partner With Us"
              />
            </VideoBackground>

            {/* Full About Us Details */}
            <AboutUs />

            {/* Global Reach - Interactive D3 Geo-Bridge Sialkot to UAE & UK */}
            <GlobalReach
              onOpenQuote={handleOpenQuote}
              onNavigateSection={(sec) => navigateToPage(sec as NavPageId)}
            />

            {/* Why Choose Us */}
            <WhyChooseUs />

            <CorePageFaqSection pageKey="about" heading="About Evonix — Frequently Asked Questions" />
          </div>
        )}

        {/* ========================================================
            PAGE 6: DEDICATED TECHNICAL GUIDES & FAQ PAGE
           ======================================================== */}
        {currentPage === 'guides' && (
          <div className="space-y-0">
            <VideoBackground theme="tech-network" overlayOpacity="medium">
              <PageHeaderBanner
                transparentBg
                currentPage="guides"
                breadcrumbCurrent="Retail & Tech Guides"
                badgeText="Evonix Technologies Engineering Blogs & Knowledge Hub"
                title="Retail & Technical Guides"
                headingTag={isBlogModalOpen ? 'div' : 'h1'}
                subtitle="Practical, ground-level engineering blogs written by Evonix Technologies engineers. Covers POS software, SQL migrations, export ERP workflows, and web performance in Sialkot."
                onNavigateHome={() => navigateToPage('home')}
                onOpenQuote={() => handleOpenQuote('Technical Consultation')}
                ctaText="Ask An Engineer"
              />
            </VideoBackground>

            {/* Blog Hub with SEO Guides */}
            <BlogHub
              onNavigateSection={(sec, subTarget) => navigateToPage(sec as NavPageId, subTarget)}
              onOpenQuoteModal={handleOpenQuote}
              onReadingStateChange={setIsBlogModalOpen}
            />

            {/* Sialkot Citywide Direct On-Site Coverage Hub */}
            <SialkotAreaCoverage
              onOpenQuote={handleOpenQuote}
              onNavigatePage={navigateToPage}
            />

            {/* High-Value Sialkot Ranking Keywords & Local SEO Strategy Hub */}
            <SialkotSeoKeywordsHub onNavigatePage={navigateToPage} />

            {/* Google Per-Page Keyword Mapping & Search Intent Matrix */}
            <KeywordMappingHub onNavigatePage={navigateToPage} />

            {/* Centralized SEO Dashboard: Keyword Mapping & Intent Health */}
            <CentralizedSeoDashboard onNavigatePage={navigateToPage} />

            {/* Full FAQ Accordion */}
            <FAQ
              onOpenQuote={handleOpenQuote}
              onNavigateSection={(sec) => navigateToPage(sec as NavPageId)}
            />
          </div>
        )}

        {/* ========================================================
            PAGE 7: DEDICATED CONTACT US PAGE
           ======================================================== */}
        {currentPage === 'contact' && (
          <div className="space-y-0">
            <VideoBackground theme="cyber-data" overlayOpacity="medium">
              <PageHeaderBanner
                transparentBg
                currentPage="contact"
                breadcrumbCurrent="Contact & Support"
                badgeText="Sialkot Engineering HQ · Kotli Behram"
                title="Contact Evonix Technologies in Sialkot"
                subtitle="Reach out to our software house at Kotli Behram, Sialkot or call +92 326 324 0002 to schedule a live ERP, POS, or custom software demo."
                onNavigateHome={() => navigateToPage('home')}
                onOpenQuote={() => handleOpenQuote('Direct Sialkot Inquiry')}
                ctaText="Get Free Quote"
              />
            </VideoBackground>

            {/* Full Contact Section with GPS Sensor & Reference Code */}
            <ContactSection onOpenQuote={handleOpenQuote} />

            <CorePageFaqSection pageKey="contact" heading="Contact & Support — Frequently Asked Questions" />
          </div>
        )}

        {/* ========================================================
            PAGE 8: DEDICATED LOCAL SEO SERVICE CLUSTER LANDING PAGES
            (Daska, Sambrial, Wazirabad Service Matrices)
           ======================================================== */}
        {currentPage === 'locations' && (
          <div className="space-y-0">
            <LocalClusterLandingPage
              initialCity={clusterParams.city}
              initialService={clusterParams.service}
              onOpenQuote={handleOpenQuote}
              onNavigatePage={navigateToPage}
            />
          </div>
        )}

        {/* ========================================================
            HYPERLOCAL STACK: SIALKOT B2B HARDWARE DEPOT
            Target: /locations/sialkot/pos-hardware
           ======================================================== */}
        {currentPage === 'sialkot-pos-hardware' && (
          <div className="space-y-0">
            <HyperlocalLandingPage
              onNavigatePage={navigateToPage}
              onOpenQuote={handleOpenQuote}
            />
          </div>
        )}

        {/* ========================================================
            PAGE 9: DEDICATED ONLINE WEB TOOLS PORTFOLIO HUB
           ======================================================== */}
        {currentPage === 'tools' && (
          <div className="space-y-0">
            <ToolsHub
              onLaunchTool={(target) => navigateToPage(target as NavPageId)}
              onNavigateHome={() => navigateToPage('home')}
            />
            <CorePageFaqSection pageKey="tools" heading="Free Business Tools — Frequently Asked Questions" />
          </div>
        )}

        {/* ========================================================
            DYNAMIC TOOL ROUTE WRAPPER: /tools/[slug]
            Consolidated 24 Enterprise Business Tools with JSON-LD,
            Verified Hardware Store CTA, Breadcrumbs & FAQs
           ======================================================== */}
        {PAGE_TO_TOOL_SLUG[currentPage] && (
          <ToolDynamicPage
            toolSlug={PAGE_TO_TOOL_SLUG[currentPage]!}
            onNavigateHome={() => navigateToPage('home')}
            onNavigateToolsHub={() => navigateToPage('tools')}
            onNavigatePage={navigateToPage}
            onOpenQuote={handleOpenQuote}
          >
            {renderActiveToolComponent(currentPage)}
          </ToolDynamicPage>
        )}

        {/* ========================================================
            PAGE: DESKTOP SETUP & HARDWARE KEY ACTIVATION GUIDE
           ======================================================== */}
        {currentPage === 'installation-guide' && (
          <InstallationGuidePage
            onNavigatePage={(page) => navigateToPage(page as NavPageId)}
          />
        )}

        {/* ========================================================
            PAGE 21: PROTECTED ADMIN PORTAL & AUDIT HUB
           ======================================================== */}
        {currentPage === 'admin' && (
          <AdminPortal onNavigateHome={() => navigateToPage('home')} />
        )}

        {/* ========================================================
            PAGE 22: DOORSTEP SUPPORT & EMERGENCY DISPATCH HUB (store.evonixtec.com)
           ======================================================== */}
        {currentPage === 'doorstep-support' && isStoreMode && (
          <DoorstepSupportPage
            onNavigatePage={(page, subTarget) => navigateToPage(page as NavPageId, subTarget)}
            onOpenQuote={handleOpenQuote}
          />
        )}

        {/* ========================================================
            PAGE 24: IT INFRASTRUCTURE & HARDWARE GUIDELINES
           ======================================================== */}
        {currentPage === 'guidelines' && (
          <GuidelinesPage
            onNavigatePage={(page, subTarget) => navigateToPage(page as NavPageId, subTarget)}
            onOpenQuote={handleOpenQuote}
          />
        )}

        {/* ========================================================
            PAGE 25: SEO TOPICAL CLUSTER PILLAR & CLUSTER PAGES (22 ROUTES)
           ======================================================== */}
        {currentPage === 'topical-cluster' && (
          <TopicalClusterPage
            slug={activeTopicalClusterSlug}
            onOpenQuote={handleOpenQuote}
            onNavigatePage={(page, subTarget) => navigateToPage(page as NavPageId, subTarget)}
          />
        )}

        {/* ========================================================
            PAGE 404: DEDICATED NOT FOUND VIEW (NO SOFT-404 HOMEPAGE)
           ======================================================== */}
        {currentPage === 'not-found' && (
          <NotFoundPage
            onNavigatePage={navigateToPage}
            onOpenQuote={handleOpenQuote}
            onOpenSearch={() => setIsSearchOpen(true)}
          />
        )}

            </Suspense>
          </ErrorBoundary>
        </motion.div>
        </AnimatePresence>
      </main>

      {/* 7. Footer Tagline, Policies & Navigation */}
      {currentPage !== 'admin' && (
        <>
          <Footer
            onNavigate={(sec, subTarget) => navigateToPage(sec as NavPageId, subTarget)}
            onOpenQuote={() => handleOpenQuote('General Inquiry')}
            onOpenPolicy={(type) => setActivePolicyModal(type)}
          />
          {/* Main Template Shell Bottom Layer: 146 Interconnected Internal URLs */}
          <Suspense fallback={null}>
            <FooterLinks />
          </Suspense>
        </>
      )}

      {/* Corporate Policy Modal (Privacy, Terms & Refund) - On-demand lazy load */}
      {activePolicyModal && (
        <Suspense fallback={null}>
          <PolicyModal
            policyType={activePolicyModal}
            onClose={() => setActivePolicyModal(null)}
          />
        </Suspense>
      )}

      {/* Anti-Copy and Security Alert Notification Toast */}
      <SecurityAlertToast
        message={securityAlert}
        onClose={() => setSecurityAlert(null)}
      />

      {/* Interactive Quick Search Modal (Command Palette across Services, Portfolio & Shop) */}
      {isSearchOpen && (
        <Suspense fallback={null}>
          <SearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onNavigateToSection={handleNavigateFromSearch}
            onSelectForQuote={handleOpenQuote}
          />
        </Suspense>
      )}

      {/* Interactive Free Quote Dialog with Sialkot GPS Sensor & Reference Code */}
      {isQuoteOpen && (
        <Suspense fallback={null}>
          <QuoteModal
            isOpen={isQuoteOpen}
            onClose={() => setIsQuoteOpen(false)}
            initialService={selectedServiceForQuote}
            onNavigatePage={(page) => navigateToPage(page as NavPageId)}
          />
        </Suspense>
      )}

      {/* Evonix AI Sales Chat & WhatsApp Handoff Widget — Live across www, tools & store subdomains */}
      <Suspense fallback={null}>
        <LiveSupportChat onOpenQuote={handleOpenQuote} currentPage={currentPage} />
      </Suspense>


      {/* Native App-Style Mobile Bottom Navigation Dock (Thumb Reach) */}
      <MobileBottomNav
        currentPage={currentPage}
        onNavigate={navigateToPage}
        onOpenChat={() => window.dispatchEvent(new CustomEvent('open-evonix-chat'))}
        onOpenQuote={() => handleOpenQuote('Mobile General Inquiry')}
      />

      {/* Desktop Floating Action Buttons (Hidden on all Tool Pages to keep workspace 100% focused) */}
      {!isToolPage(currentPage) && (
        <div className="hidden lg:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-2.5 print:hidden">

          {/* Quick Search Floating Trigger */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="p-3 rounded-full bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-xl shadow-black/10 hover:scale-105 transition-all cursor-pointer flex items-center justify-center"
            title="Search Services, Portfolio & Hardware (Ctrl+K)"
          >
            <Search className="w-5 h-5 text-red-500" />
          </button>

          {/* WhatsApp in Sialkot */}
          <a
            href={`https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent('Hello Evonix Technologies, I would like to get a free quote for IT services in Sialkot.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-xl shadow-emerald-600/30 hover:shadow-emerald-600/50 hover:scale-105 transition-all cursor-pointer"
            title="Direct WhatsApp Support in Sialkot"
          >
            <MessageSquare className="w-5 h-5 fill-white/20" />
            <span className="hidden sm:inline">WhatsApp Fast Support</span>
          </a>

          {/* Quick Back to Top */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="p-2.5 rounded-full bg-white hover:bg-slate-100 text-slate-600 hover:text-red-600 border border-slate-200 shadow-lg transition-all cursor-pointer"
            title="Back to Top"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Discrete Mobile-Only Back to Top Floating Button (Hidden on all Tool Pages) */}
      {!isToolPage(currentPage) && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="lg:hidden fixed bottom-18 right-3 z-30 p-2 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 hover:text-red-600 border border-slate-200 shadow-md transition-all active:scale-95 cursor-pointer print:hidden"
          title="Back to Top"
          aria-label="Scroll back to top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

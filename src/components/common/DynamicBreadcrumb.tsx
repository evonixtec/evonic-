import React from 'react';
import { Home, ChevronRight } from 'lucide-react';
import { NavPageId } from '../../types';
import { resolveToolSlug } from '../../data/toolsRegistry';

export interface BreadcrumbSegment {
  label: string;
  page?: NavPageId | 'home';
  path?: string;
  onClick?: () => void;
  isCurrent?: boolean;
  icon?: React.ReactNode;
}

export interface DynamicBreadcrumbProps {
  currentPage?: NavPageId | string;
  currentToolId?: string;
  category?: string;
  currentTitle?: string;
  segments?: BreadcrumbSegment[];
  onNavigatePage?: (page: NavPageId | 'home') => void;
  variant?: 'light' | 'dark' | 'glass';
  className?: string;
  showHomeIcon?: boolean;
  includeSchema?: boolean;
}

// Map known pages to user-friendly names
const PAGE_TITLES: Record<string, string> = {
  home: 'Home',
  services: 'Services',
  portfolio: 'Portfolio',
  shop: 'Hardware & Shop',
  about: 'About Us',
  guides: 'Tech Guides & Blogs',
  contact: 'Contact & Support',
  locations: 'Sialkot Regional Hubs',
  'sialkot-pos-hardware': 'Sialkot POS Hardware',
  tools: 'Online Tools Hub',
  invoice: 'Micro-Invoice Generator',
  'ecommerce-calculator': 'E-Commerce Margin Calc',
  'cbm-calculator': 'CBM Cargo Engine',
  'developer-cost-calculator': 'Developer Cost Calc',
  'ai-visibility-checker': 'AI Visibility Checker',
  'export-barcode-studio': 'Barcode Studio',
  'live-repair-tracker': 'Live RMA Tracker',
  'printer-diagnostics': 'Printer Diagnostics',
  'factory-network-tester': 'Network Latency Test',
  'uk-eu-vat-calculator': 'UK/EU VAT Calc',
  'us-duty-nexus-estimator': 'US Duty Estimator',
  'ce-ukca-compliance-generator': 'Compliance Generator',
  'schema-generator': 'Schema Generator',
  'hs-code-lookup': 'HS Code & Duty Lookup',
  'hex-code-lookup': 'HS Code & Duty Lookup',
  'ai-trip-planner': 'AI Trip Planner',
  'ebay-fee-calculator': 'eBay Fee Calculator',
  'tiktok-shop-fee-calculator': 'TikTok Shop Calc',
  'amazon-fba-calculator': 'Amazon FBA Calc',
  'amazon-fbm-calculator': 'Amazon FBM Calc',
  'shopify-fee-calculator': 'Shopify Fee Calc',
  'stripe-fee-calculator': 'Stripe Fee Calc',
  'temu-seller-calculator': 'Temu Seller Calc',
  'etsy-trend-finder': 'Etsy Trend & Niche Finder',
  'etsy-fee-calculator': 'Etsy Fee Calc',
  'depop-fee-calculator': 'Depop Fee Calc',
  'poshmark-fee-calculator': 'Poshmark Fee Calc',
  'mercari-fee-calculator': 'Mercari Fee Calc',
  'uk-vat-calculator': 'UK VAT Calculator',
  'ebay-uk-fee-calculator': 'eBay UK Fee Calc',
  'eu-ioss-vat-calculator': 'EU IOSS VAT Calc',
  'installation-guide': 'Installation Manual',
  admin: 'Admin Portal',
  'doorstep-support': 'Hardware Repair & Lab Support',
  'sialkot-industrial-export-erp': 'Sialkot Industrial Export ERP',
  'erp-pos-software': 'ERP & POS Software',
  'custom-software-development': 'Custom Software Development',
  'web-ecommerce-development': 'Web & E-Commerce Development',
  'software-development-company-uae': 'Software Development Company UAE',
  products: 'Software Products',
  guidelines: 'IT Guidelines',
  'trend-intelligence-suite': 'Trend Intelligence',
  'uae-einvoicing-2027-checker': 'UAE E-Invoicing 2027 Checker',
  'fbr-tier1-pos-checker': 'FBR Tier-1 POS Checker',
};

// Map tool IDs to categories
const TOOL_CATEGORIES: Record<string, string> = {
  invoice: 'Business & Export',
  'cbm-calculator': 'Business & Export',
  'developer-cost-calculator': 'Business & Export',
  'export-barcode-studio': 'Business & Export',
  'uk-eu-vat-calculator': 'Global Trade',
  'us-duty-nexus-estimator': 'Global Trade',
  'ce-ukca-compliance-generator': 'Global Trade',
  'hs-code-lookup': 'Business & Export',
  'hex-code-lookup': 'Business & Export',
  'schema-generator': 'AEO SEO & Development',
  'ecommerce-calculator': 'E-Commerce & Ads',
  'ebay-fee-calculator': 'E-Commerce & Export',
  'tiktok-shop-fee-calculator': 'E-Commerce & Ads',
  'amazon-fba-calculator': 'E-Commerce & Export',
  'amazon-fbm-calculator': 'E-Commerce & Export',
  'etsy-trend-finder': 'E-Commerce & Export',
  'etsy-fee-calculator': 'E-Commerce & Export',
  'depop-fee-calculator': 'E-Commerce & Export',
  'poshmark-fee-calculator': 'E-Commerce & Export',
  'mercari-fee-calculator': 'E-Commerce & Export',
  'uk-vat-calculator': 'Global Trade & Tax',
  'ebay-uk-fee-calculator': 'E-Commerce & Export',
  'eu-ioss-vat-calculator': 'Global Trade & Tax',
  'shopify-fee-calculator': 'E-Commerce Platforms',
  'stripe-fee-calculator': 'Finance & Gateways',
  'temu-seller-calculator': 'E-Commerce & Export',
  'ai-visibility-checker': 'Growth & Search',
  'trend-intelligence-suite': 'Market Intelligence',
  'live-repair-tracker': 'Diagnostics Lab',
  'printer-diagnostics': 'Diagnostics Lab',
  'factory-network-tester': 'Diagnostics Lab',
  'ai-trip-planner': 'Travel Tech',
  'doorstep-support': 'Hardware Care',
  'installation-guide': 'Documentation',
  'uae-einvoicing-2027-checker': 'UAE Compliance & Tax',
  'fbr-tier1-pos-checker': 'Pakistan Retail POS',
};

function getCanonicalOrigin(): string {
  if (typeof window !== 'undefined') {
    const h = window.location.hostname.toLowerCase();
    if (h === 'tools.evonixtec.com' || h.startsWith('tools.')) {
      return 'https://tools.evonixtec.com';
    }
    if (h === 'store.evonixtec.com' || h.startsWith('store.')) {
      return 'https://store.evonixtec.com';
    }
  }
  return 'https://www.evonixtec.com';
}

function getToolBreadcrumbPath(toolIdOrSlug: string, origin: string): string {
  const resolved = resolveToolSlug(toolIdOrSlug);
  const canonicalSlug = resolved ? resolved.slug : toolIdOrSlug.replace(/^\/+|\/+$/g, '');
  if (origin === 'https://tools.evonixtec.com' && canonicalSlug === 'etsy-trend-finder') {
    return `/${canonicalSlug}`;
  }
  return `/tools/${canonicalSlug}`;
}

export const DynamicBreadcrumb: React.FC<DynamicBreadcrumbProps> = ({
  currentPage,
  currentToolId,
  category,
  currentTitle,
  segments: customSegments,
  onNavigatePage,
  variant = 'light',
  className = '',
  showHomeIcon = true,
  includeSchema = false,
}) => {
  // Resolve navigation items automatically if not provided custom
  const items: BreadcrumbSegment[] = React.useMemo(() => {
    if (customSegments && customSegments.length > 0) {
      return customSegments.filter((seg) => seg && seg.label && seg.label.trim().length > 0);
    }

    const origin = getCanonicalOrigin();
    const list: BreadcrumbSegment[] = [
      {
        label: 'Home',
        page: 'home',
        path: '/',
        icon: showHomeIcon ? <Home className="w-3.5 h-3.5" /> : undefined,
      },
    ];

    const activePage = currentToolId || currentPage;

    if (!activePage || activePage === 'home') {
      if (currentTitle && currentTitle.trim() && currentTitle.trim().toLowerCase() !== 'home') {
        const fallbackPath =
          typeof window !== 'undefined' && window.location.pathname && window.location.pathname !== '/'
            ? window.location.pathname
            : '/';
        list.push({
          label: currentTitle.trim(),
          path: fallbackPath,
          isCurrent: true,
        });
      }
      return list;
    }

    // Is it a tool page?
    const resolvedTool = resolveToolSlug(activePage);
    const isTool =
      activePage === 'tools' ||
      TOOL_CATEGORIES[activePage] !== undefined ||
      Boolean(resolvedTool) ||
      activePage.includes('calculator') ||
      activePage.includes('generator') ||
      activePage.includes('tracker') ||
      activePage.includes('diagnostics') ||
      activePage.includes('tester') ||
      activePage.includes('lookup') ||
      activePage.includes('finder') ||
      activePage.includes('schema') ||
      activePage === 'invoice';

    if (isTool && activePage !== 'tools') {
      list.push({
        label: 'Web Tools',
        page: 'tools',
        path: '/tools',
      });

      const toolLabel = currentTitle || PAGE_TITLES[activePage] || resolvedTool?.name || activePage;
      list.push({
        label: toolLabel,
        path: getToolBreadcrumbPath(activePage, origin),
        isCurrent: true,
      });
      return list;
    }

    // Sub-service pages (e.g. hardware repair, sialkot ERP, canonical services)
    if (
      activePage === 'doorstep-support' ||
      activePage === 'sialkot-industrial-export-erp'
    ) {
      list.push({
        label: 'Services',
        page: 'services',
        path: '/services',
      });
      const canonicalPath =
        activePage === 'doorstep-support' ? '/hardware-repair' : '/sialkot-industrial-export-erp';
      list.push({
        label: currentTitle || PAGE_TITLES[activePage] || activePage,
        path: canonicalPath,
        isCurrent: true,
      });
      return list;
    }

    if (
      activePage === 'erp-pos-software' ||
      activePage === 'custom-software-development' ||
      activePage === 'web-ecommerce-development'
    ) {
      list.push({
        label: 'Services',
        page: 'services',
        path: '/services',
      });
      list.push({
        label: currentTitle || PAGE_TITLES[activePage] || activePage,
        path: `/services/${activePage}`,
        isCurrent: true,
      });
      return list;
    }

    // Location hub pages
    if (activePage === 'locations') {
      list.push({
        label: 'Sialkot Coverage',
        page: 'locations',
        path: '/locations',
        isCurrent: !currentTitle,
      });
      if (currentTitle) {
        list.push({
          label: currentTitle,
          path:
            typeof window !== 'undefined' && window.location.pathname && window.location.pathname.startsWith('/location')
              ? window.location.pathname
              : '/locations',
          isCurrent: true,
        });
      }
      return list;
    }

    if (activePage === 'sialkot-pos-hardware') {
      list.push({
        label: 'Locations',
        page: 'locations',
        path: '/locations',
      });
      list.push({
        label: currentTitle || PAGE_TITLES[activePage] || 'Sialkot POS Hardware',
        path: '/locations/sialkot/pos-hardware',
        isCurrent: true,
      });
      return list;
    }

    // Regular section pages
    const pageLabel = currentTitle || PAGE_TITLES[activePage] || activePage;
    list.push({
      label: pageLabel,
      path: `/${activePage}`,
      isCurrent: true,
    });

    return list;
  }, [customSegments, currentToolId, currentPage, currentTitle, showHomeIcon]);

  // Resolve absolute canonical item URL for schema and semantic crawling (ALWAYS returns valid non-empty https URL)
  const resolveItemUrl = React.useCallback(
    (item: BreadcrumbSegment, isLast: boolean): string => {
      const origin = getCanonicalOrigin();
      const rawPath = item.path?.trim();
      if (rawPath) {
        if (rawPath.startsWith('http://') || rawPath.startsWith('https://')) {
          return rawPath;
        }
        const cleanPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
        return cleanPath === '/' ? `${origin}/` : `${origin}${cleanPath}`;
      }
      if (item.page === 'home') {
        return `${origin}/`;
      }
      if (item.page) {
        const resolved = resolveToolSlug(item.page);
        if (resolved) {
          return `${origin}${getToolBreadcrumbPath(resolved.slug, origin)}`;
        }
        return `${origin}/${item.page}`;
      }
      if (isLast) {
        if (currentToolId) {
          return `${origin}${getToolBreadcrumbPath(currentToolId, origin)}`;
        }
        if (currentPage && currentPage !== 'home') {
          const resolved = resolveToolSlug(currentPage);
          if (resolved) {
            return `${origin}${getToolBreadcrumbPath(resolved.slug, origin)}`;
          }
          return `${origin}/${currentPage}`;
        }
        if (typeof window !== 'undefined' && window.location.pathname && window.location.pathname !== '/') {
          const cleanWinPath = window.location.pathname.replace(/\/+$/, '');
          return cleanWinPath ? `${origin}${cleanWinPath}` : `${origin}/`;
        }
      }
      if (typeof window !== 'undefined' && window.location.pathname && window.location.pathname !== '/') {
        const cleanWinPath = window.location.pathname.replace(/\/+$/, '');
        if (cleanWinPath) return `${origin}${cleanWinPath}`;
      }
      return `${origin}/`;
    },
    [currentToolId, currentPage]
  );

  // Color variants
  const isDark = variant === 'dark';
  const isGlass = variant === 'glass';

  const linkColor = isDark
    ? 'text-slate-400 hover:text-white'
    : isGlass
    ? 'text-slate-200 hover:text-white'
    : 'text-slate-500 hover:text-red-600';

  const currentColor = isDark
    ? 'text-white font-bold'
    : isGlass
    ? 'text-white font-bold'
    : 'text-slate-900 font-bold';

  const separatorColor = isDark
    ? 'text-slate-600'
    : isGlass
    ? 'text-white/40'
    : 'text-slate-400';

  const handleItemClick = (item: BreadcrumbSegment) => {
    if (item.isCurrent) return;
    if (item.onClick) {
      item.onClick();
      return;
    }
    if (item.page && onNavigatePage) {
      onNavigatePage(item.page);
    }
  };

  // Schema.org BreadcrumbList JSON-LD
  const schemaBreadcrumbs = React.useMemo(() => {
    if (!includeSchema || items.length === 0) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, index) => {
        const isLast = index === items.length - 1 || item.isCurrent;
        const resolvedUrl = resolveItemUrl(item, Boolean(isLast)) || 'https://www.evonixtec.com/';
        return {
          '@type': 'ListItem',
          position: index + 1,
          name: item.label.trim() || 'Page',
          item: resolvedUrl,
        };
      }),
    };
  }, [items, includeSchema, resolveItemUrl]);

  return (
    <>
      {schemaBreadcrumbs && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaBreadcrumbs) }}
        />
      )}
      <nav
        aria-label="Breadcrumb"
        className={`flex items-center overflow-x-auto no-scrollbar py-1 max-w-full text-xs ${className}`}
      >
        <ol className="flex items-center gap-1.5 sm:gap-2 flex-nowrap">
          {items.map((item, index) => {
            const isLast = index === items.length - 1 || item.isCurrent;
            const itemUrl = resolveItemUrl(item, Boolean(isLast));
            return (
              <li
                key={`${item.label}-${index}`}
                className="flex items-center gap-1.5 sm:gap-2 shrink-0"
              >
                {index > 0 && (
                  <ChevronRight
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 shrink-0 ${separatorColor}`}
                  />
                )}
                {isLast ? (
                  <a
                    href={itemUrl}
                    aria-current="page"
                    onClick={(e) => e.preventDefault()}
                    title={item.label}
                    className={`max-w-[150px] sm:max-w-[240px] md:max-w-none truncate ${currentColor} cursor-default`}
                  >
                    <span>{item.label}</span>
                  </a>
                ) : (
                  <a
                    href={itemUrl}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        handleItemClick(item);
                      }
                    }}
                    title={item.label}
                    className={`inline-flex items-center gap-1 transition-colors cursor-pointer max-w-[120px] sm:max-w-[180px] md:max-w-none truncate ${linkColor}`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </a>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { COMPANY_INFO } from '../data/content';
import { EvonixLogo } from './EvonixLogo';
import {
  ChevronDown,
  Sparkles,
  MessageSquare,
  Globe,
  Monitor,
  Wrench,
  Clock,
  ShoppingBag,
  HelpCircle,
  FileText,
  Users,
  ShieldCheck,
  Phone,
  ArrowRight,
  Printer,
  Laptop,
  Cpu,
  Barcode,
  MapPin,
  Calculator,
  Boxes,
  Landmark,
} from 'lucide-react';
import { ThemeSwitcher } from './ThemeSwitcher';
import { isToolPage } from '../lib/toolUtils';
import { isToolsSubdomain, isStoreSubdomain, getMainAgencyDomainUrl, getToolsDomainUrl, getStoreDomainUrl } from '../lib/domainUtils';
import { PRODUCT_CATEGORIES, SOFTWARE_PRODUCTS, EXPANDED_SERVICE_PILLARS } from '../data/softwareProducts';

import { NavPageId } from '../types';
export type { NavPageId };

interface NavbarProps {
  currentPage: NavPageId;
  onNavigatePage: (page: NavPageId, subTarget?: string) => void;
  onOpenQuote: (serviceType?: string) => void;
  onOpenSearch?: () => void;
  isToolsSubdomain?: boolean;
  isStoreSubdomain?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigatePage,
  onOpenQuote,
  onOpenSearch,
  isToolsSubdomain: isToolsSubdomainProp,
  isStoreSubdomain: isStoreSubdomainProp,
}) => {
  const isSubTools = isToolsSubdomainProp !== undefined ? isToolsSubdomainProp : isToolsSubdomain();
  const isSubStore = isStoreSubdomainProp !== undefined ? isStoreSubdomainProp : isStoreSubdomain();
  const isSub = isSubTools;
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileExpandedSection, setMobileExpandedSection] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setActiveDropdown(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handlePageSelect = (page: NavPageId, subTarget?: string) => {
    onNavigatePage(page, subTarget);
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  };

  const isToolsActive =
    currentPage === 'tools' ||
    currentPage === 'invoice' ||
    currentPage === 'export-barcode-studio' ||
    currentPage === 'ecommerce-calculator' ||
    currentPage === 'ebay-fee-calculator' ||
    currentPage === 'cbm-calculator' ||
    currentPage === 'developer-cost-calculator' ||
    currentPage === 'ai-visibility-checker' ||
    currentPage === 'live-repair-tracker' ||
    currentPage === 'printer-diagnostics' ||
    currentPage === 'factory-network-tester' ||
    currentPage === 'ai-trip-planner' ||
    currentPage === 'ai-travel-tools';

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300 print:hidden max-w-full overflow-x-clip ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-[12px] shadow-[0_12px_32px_-4px_rgba(0,0,0,0.08),0_4px_6px_-2px_rgba(0,0,0,0.03)] border-b border-slate-200/80 py-2'
          : 'bg-white/90 backdrop-blur-[12px] shadow-[0_8px_24px_-4px_rgba(0,0,0,0.05)] border-b border-slate-200/60 py-2.5'
      }`}
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 lg:gap-8 w-full min-w-0">
          {/* Zone 1: Clean Single Brand Mark */}
          <a
            href={isSub ? '/tools' : '/'}
            onClick={(e) => {
              e.preventDefault();
              if (isSub) {
                handlePageSelect('tools');
              } else {
                handlePageSelect('home');
              }
            }}
            className="flex items-center group cursor-pointer transition-opacity hover:opacity-90 flex-shrink-0 whitespace-nowrap"
            aria-label={isSub ? "Evonix Tools Workstation" : "Evonix Technologies Home"}
          >
            <EvonixLogo size="md" forceTheme="light" />
          </a>

          {/* Desktop Navigation Links with Semantic Sitelink Anchor Text */}
          <nav
            ref={dropdownRef}
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0"
            aria-label="Main Navigation"
          >
            {/* 1. Products (45 Systems) + Services (7 Pillars) Mega-Menus */}
            {!isSubTools && !isSubStore && (() => {
              const isPosRoute =
                currentPage === 'services' &&
                typeof window !== 'undefined' &&
                window.location.pathname.toLowerCase().replace(/\/+$/, '') === '/services/software-pos';

              return (
                <>
                  {/* 1. Products Mega-Menu (45 ERP/POS Systems across 8 Categories) */}
                  <div
                    className="relative"
                    onMouseEnter={() => setActiveDropdown('products')}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <a
                      href="/products"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('products', 'all');
                      }}
                      className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                        currentPage === 'products'
                          ? 'text-[#C81E1E] font-semibold bg-slate-100/80'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                      aria-expanded={activeDropdown === 'products'}
                    >
                      <span>Products</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          activeDropdown === 'products' ? 'rotate-180 text-[#C81E1E]' : 'text-slate-400'
                        }`}
                      />
                    </a>

                    {activeDropdown === 'products' && (
                      <div className="absolute top-full left-0 w-[540px] pt-1.5 z-50">
                        <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-4 space-y-3">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                            <div>
                              <div className="text-xs font-semibold text-slate-900">
                                Evonix Software Catalog (45 Ready Systems)
                              </div>
                              <div className="text-[11px] text-slate-500">
                                100% Offline-First Windows ERP, POS &amp; Business Platforms
                              </div>
                            </div>
                            <span className="text-[11px] font-semibold text-[#C81E1E]">
                              15-Day Free Trial
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5">
                            {PRODUCT_CATEGORIES.map((cat) => {
                              const count = SOFTWARE_PRODUCTS.filter((p) => p.categoryId === cat.id).length;
                              return (
                                <a
                                  key={cat.id}
                                  href="/products"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handlePageSelect('products', cat.id);
                                  }}
                                  className="p-2.5 rounded-lg hover:bg-[#FAFAF9] border border-transparent hover:border-slate-200 transition-colors flex items-center justify-between gap-2 group cursor-pointer"
                                >
                                  <span className="text-xs font-medium text-slate-800 group-hover:text-[#C81E1E] transition-colors">
                                    {cat.label}
                                  </span>
                                  <span className="font-mono text-[11px] text-slate-400 group-hover:text-slate-700 tabular-nums">
                                    {count}
                                  </span>
                                </a>
                              );
                            })}
                          </div>

                          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
                            <a
                              href="/sialkot-export-erp"
                              onClick={(e) => {
                                e.preventDefault();
                                handlePageSelect('sialkot-export-erp');
                              }}
                              className="text-xs font-medium text-slate-600 hover:text-[#C81E1E] transition-colors"
                            >
                              Flagship: Sialkot Export ERP &rarr;
                            </a>
                            <a
                              href="/products"
                              onClick={(e) => {
                                e.preventDefault();
                                handlePageSelect('products', 'all');
                              }}
                              className="py-1.5 px-3.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <span>View All 45 Products</span>
                              <ArrowRight className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 2. Services Mega-Menu (All 7 Agency Service Pillars) */}
                  <div
                    className="relative"
                    onMouseEnter={() => setActiveDropdown('services')}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <a
                      href="/services"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('services');
                      }}
                      className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                        (currentPage === 'services' && !isPosRoute) ||
                        currentPage === 'custom-software-development' ||
                        currentPage === 'erp-pos-software' ||
                        currentPage === 'web-ecommerce-development' ||
                        currentPage === 'software-development-company-uae'
                          ? 'text-[#C81E1E] font-semibold bg-slate-100/80'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                      aria-expanded={activeDropdown === 'services'}
                    >
                      <span>Services</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          activeDropdown === 'services' ? 'rotate-180 text-[#C81E1E]' : 'text-slate-400'
                        }`}
                      />
                    </a>

                    {activeDropdown === 'services' && (
                      <div className="absolute top-full -left-24 w-[760px] pt-1.5 z-50">
                        <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-4 space-y-3">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <span className="text-xs font-semibold text-slate-900">
                              7 Full-Stack Agency Service Pillars
                            </span>
                            <span className="text-[11px] font-semibold text-[#C81E1E]">
                              UAE · UK · USA · KSA · Pakistan
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-3">
                            {EXPANDED_SERVICE_PILLARS.map((pillar) => (
                              <div
                                key={pillar.id}
                                className="p-2.5 rounded-lg bg-[#FAFAF9] border border-slate-100 space-y-1.5"
                              >
                                <div className="text-xs font-semibold text-slate-900 flex items-center justify-between">
                                  <span>{pillar.title}</span>
                                  <span className="font-mono text-[10px] text-[#C81E1E]">
                                    {pillar.num}
                                  </span>
                                </div>
                                <ul className="space-y-1 text-[11px] text-slate-600">
                                  {pillar.items.map((item) => (
                                    <li key={item} className="leading-snug">
                                      {pillar.externalUrl ? (
                                        <a
                                          href={pillar.externalUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="hover:text-[#C81E1E] transition-colors"
                                        >
                                          {item}
                                        </a>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handlePageSelect(
                                              (pillar.targetPage || 'services') as NavPageId
                                            )
                                          }
                                          className="text-left hover:text-[#C81E1E] transition-colors cursor-pointer"
                                        >
                                          {item}
                                        </button>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}

                            <div className="p-2.5 rounded-lg bg-slate-900 text-white flex flex-col justify-between space-y-2 col-span-2">
                              <div>
                                <div className="text-[11px] font-semibold text-red-300">
                                  Regional Desk
                                </div>
                                <div className="text-xs font-semibold text-white mt-0.5">
                                  UAE Software, VAT 201 &amp; 2027 PINT-AE Desk
                                </div>
                                <p className="text-[11px] text-slate-300 mt-1">
                                  Dedicated Dubai, Sharjah, Ajman &amp; Abu Dhabi custom software and ERP onboarding.
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <a
                                  href="/software-development-company-uae"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handlePageSelect('software-development-company-uae');
                                  }}
                                  className="px-3 py-1.5 rounded-md bg-[#C81E1E] hover:bg-[#A6171E] text-white text-[11px] font-semibold transition-colors"
                                >
                                  UAE Solutions &rarr;
                                </a>
                                <a
                                  href="/services"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handlePageSelect('services');
                                  }}
                                  className="px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold transition-colors"
                                >
                                  All Services
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 3. Sialkot Export ERP */}
                  <a
                    href="/sialkot-export-erp"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('sialkot-export-erp');
                    }}
                    className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentPage === 'sialkot-export-erp'
                        ? 'text-[#C81E1E] font-semibold bg-slate-100/80'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Export ERP
                  </a>

                  {/* 4. Free Business Tools */}
                  <a
                    href="/tools"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('tools');
                    }}
                    className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isToolsActive
                        ? 'text-[#C81E1E] font-semibold bg-slate-100/80'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                    title="Free Business Tools and Calculators"
                  >
                    Business Tools
                  </a>

                  {/* 5. Retail & Tech Guides */}
                  <a
                    href="/guides"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('guides');
                    }}
                    className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      currentPage === 'guides'
                        ? 'text-[#C81E1E] font-semibold bg-slate-100/80'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Retail Guides
                  </a>

                  {/* 6. Client Portfolio */}
                  <a
                    href="/portfolio"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('portfolio');
                    }}
                    className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      currentPage === 'portfolio'
                        ? 'text-[#C81E1E] font-semibold bg-slate-100/80'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    Portfolio
                  </a>
                </>
              );
            })()}

            {/* Tools Subdomain Header Controls */}
            {isSubTools && (
              <>
                <a
                  href={getMainAgencyDomainUrl()}
                  className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 transition-colors shadow-2xs mr-1"
                >
                  <span>← Agency Home</span>
                </a>

                <button
                  onClick={() => handlePageSelect('tools')}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    currentPage === 'tools'
                      ? 'text-blue-700 bg-blue-50 font-bold border border-blue-200'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  All Tools (22+)
                </button>

                <a
                  href={getStoreDomainUrl()}
                  className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-100/80 group"
                >
                  <span>Hardware Store</span>
                  <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">Store</span>
                </a>
              </>
            )}

            {/* Store Subdomain Header Controls */}
            {isSubStore && (
              <>
                <a
                  href={getMainAgencyDomainUrl()}
                  className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 transition-colors shadow-2xs mr-1"
                >
                  <span>← Agency Home</span>
                </a>

                <button
                  onClick={() => handlePageSelect('home')}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    currentPage === 'shop' || currentPage === 'home'
                      ? 'text-amber-800 bg-amber-50 font-bold border border-amber-200'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  Hardware Catalog
                </button>

                <a
                  href="/locations/sialkot/pos-hardware"
                  onClick={(e) => {
                    e.preventDefault();
                    handlePageSelect('sialkot-pos-hardware');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    currentPage === 'sialkot-pos-hardware'
                      ? 'text-amber-800 bg-amber-50 font-bold border border-amber-200'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  Sialkot POS Depot
                </a>

                <a
                  href={getToolsDomainUrl()}
                  className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-100/80 group"
                >
                  <span>Free Tools (22+)</span>
                  <span className="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold">Tools</span>
                </a>
              </>
            )}

            {/* 4. UNIFIED DYNAMIC DROPDOWN MENU ENGINE: WEB TOOLS PORTFOLIO */}
            {isSub && (
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown('tools')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveDropdown(activeDropdown === 'tools' ? null : 'tools');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isToolsActive
                    ? 'text-blue-700 bg-gradient-to-b from-blue-50 to-indigo-50/50 font-bold shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_1px_3px_rgba(37,99,235,0.12)] border border-blue-200/80'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
                aria-expanded={activeDropdown === 'tools'}
              >
                <span>⚙️ Online Tools</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeDropdown === 'tools' ? 'rotate-180 text-blue-600' : 'text-slate-400'
                  }`}
                />
              </button>

              {activeDropdown === 'tools' && (
                <div className="absolute top-full left-0 w-88 pt-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-200">
                  <div className="bg-white/98 backdrop-blur-2xl rounded-2xl shadow-[0_20px_45px_-10px_rgba(0,0,0,0.14),0_0_0_1px_rgba(0,0,0,0.06)] border border-slate-200 p-2 space-y-1 max-h-[85vh] overflow-y-auto">
                    {/* Top Hub Launch Banner */}
                    <button
                      onClick={() => handlePageSelect('tools')}
                      className="w-full text-left p-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white flex items-center justify-between cursor-pointer shadow-xs hover:opacity-95 transition-all mb-1"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">🛠️</span>
                        <div>
                          <div className="text-xs font-bold leading-tight">Web Tools Portfolio Hub</div>
                          <div className="text-[10px] text-red-100">Browse all 9+ browser utilities</div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-white" />
                    </button>

                    {/* TOP FEATURED SPOTLIGHT: eBay Fee & Profit Calculator */}
                    <div className="bg-gradient-to-r from-blue-50/90 to-indigo-50/70 border border-blue-200/90 rounded-xl p-1 mb-1">
                      <a
                        href="/tools/ebay-fee-calculator"
                        onClick={(e) => {
                          e.preventDefault();
                          handlePageSelect('ebay-fee-calculator');
                        }}
                        className={`w-full text-left p-2 rounded-lg transition-all flex items-center gap-2.5 cursor-pointer group ${
                          currentPage === 'ebay-fee-calculator' ? 'bg-blue-600 text-white font-bold shadow-xs' : 'hover:bg-white/90'
                        }`}
                      >
                        <span className="text-base flex items-center justify-center flex-shrink-0">🏷️</span>
                        <div className="flex-1 min-w-0">
                          <div className={`text-xs font-bold truncate flex items-center gap-1.5 ${
                            currentPage === 'ebay-fee-calculator' ? 'text-white' : 'text-blue-900 group-hover:text-blue-700'
                          }`}>
                            <span>eBay Fee &amp; Profit Calculator</span>
                            <span className={`text-[8px] px-1 py-0.2 rounded font-bold ${
                              currentPage === 'ebay-fee-calculator' ? 'bg-white text-blue-700' : 'bg-blue-600 text-white'
                            }`}>
                              10 MARKETS
                            </span>
                          </div>
                          <div className={`text-[10px] truncate ${
                            currentPage === 'ebay-fee-calculator' ? 'text-blue-100' : 'text-slate-600'
                          }`}>
                            FVF, Promoted Ads &amp; Real-Time FX
                          </div>
                        </div>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          currentPage === 'ebay-fee-calculator' ? 'bg-blue-800 text-white' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          HOT · Pro
                        </span>
                      </a>
                    </div>

                    <span className="block px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-1 mb-1">
                      Business &amp; Export Tools
                    </span>

                    <button
                      onClick={() => handlePageSelect('invoice')}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'invoice' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">🗂️</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          Global Micro-Invoice Generator
                        </div>
                        <div className="text-[10px] text-slate-500">100+ countries tax engine & barcode</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">Free</span>
                    </button>

                    <button
                      onClick={() => handlePageSelect('export-barcode-studio')}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'export-barcode-studio' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">🏷️</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          Export Barcode Label Studio
                        </div>
                        <div className="text-[10px] text-slate-500">GS1-128 & outer carton 4×6 labels</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700">Export</span>
                    </button>

                    <button
                      onClick={() => handlePageSelect('cbm-calculator')}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'cbm-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">📦</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          B2B Industrial CBM Engine
                        </div>
                        <div className="text-[10px] text-slate-500">Volumetric mass & container capacity</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">Cargo</span>
                    </button>

                    <button
                      onClick={() => handlePageSelect('developer-cost-calculator')}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'developer-cost-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">💻</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          Developer Cost Calculator
                        </div>
                        <div className="text-[10px] text-slate-500">Compare USA vs Offshore rates & savings</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">Save 72%</span>
                    </button>

                    <a
                      href="/sialkot-export-erp"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('sialkot-export-erp');
                      }}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'sialkot-export-erp' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">🏭</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          Sialkot Export ERP Software
                        </div>
                        <div className="text-[10px] text-slate-500">WeBOC, export invoices & batch tracking</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">ERP</span>
                    </a>

                    <span className="block px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-t border-slate-100 mt-2 pt-2 pb-1 mb-1">
                      E-Commerce &amp; Growth
                    </span>

                    <button
                      onClick={() => handlePageSelect('ecommerce-calculator')}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'ecommerce-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">📊</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          E-Commerce Margin Calculator
                        </div>
                        <div className="text-[10px] text-slate-500">Multi-courier COD & RTO simulator</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">Live</span>
                    </button>

                    <a
                      href="/tools/ebay-fee-calculator"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('ebay-fee-calculator');
                      }}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'ebay-fee-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">🏷️</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate flex items-center gap-1.5">
                          <span>eBay Fee &amp; Profit Calculator</span>
                          <span className="text-[8px] bg-blue-100 text-blue-800 px-1 py-0.2 rounded font-bold">10 Markets</span>
                        </div>
                        <div className="text-[10px] text-slate-500">FVF, Promoted Ads &amp; Real-Time FX</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">Pro</span>
                    </a>

                    <a
                      href="/tools/tiktok-shop-fee-calculator"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('tiktok-shop-fee-calculator');
                      }}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'tiktok-shop-fee-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">🎵</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          TikTok Shop Fee Calculator
                        </div>
                        <div className="text-[10px] text-slate-500">Commission, margin &amp; affiliate ROI</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-black text-white">New</span>
                    </a>

                    <a
                      href="/tools/amazon-fba-calculator"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('amazon-fba-calculator');
                      }}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'amazon-fba-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">📦</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          Amazon FBA Fee Calculator
                        </div>
                        <div className="text-[10px] text-slate-500">Fulfillment, storage &amp; profit margin</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">FBA</span>
                    </a>

                    <a
                      href="/tools/shopify-fee-calculator"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('shopify-fee-calculator');
                      }}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'shopify-fee-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">🛍️</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          Shopify Fee &amp; Profit Calculator
                        </div>
                        <div className="text-[10px] text-slate-500">Plan tiers, gateway &amp; 3P transaction fees</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">Shopify</span>
                    </a>

                    <a
                      href="/tools/stripe-fee-calculator"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('stripe-fee-calculator');
                      }}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'stripe-fee-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">💳</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          Stripe Fee Calculator
                        </div>
                        <div className="text-[10px] text-slate-500">Forward &amp; reverse payout fees</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">Stripe</span>
                    </a>

                    <a
                      href="/tools/temu-seller-calculator"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('temu-seller-calculator');
                      }}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'temu-seller-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">🏷️</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          Temu Seller Fee Calculator
                        </div>
                        <div className="text-[10px] text-slate-500">Temu margins, warehouse &amp; payouts</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-orange-100 text-orange-800">Temu</span>
                    </a>

                    <a
                      href="/installation-guide"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('installation-guide');
                      }}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'installation-guide' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">💻</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          Evonix Hisaab Pro Installation &amp; Setup Guide
                        </div>
                        <div className="text-[10px] text-slate-500">Windows offline ERP/POS &amp; 80mm printer setup</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-800">Guide</span>
                    </a>

                    <a
                      href="/tools/trend-intelligence-suite"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('trend-intelligence-suite');
                      }}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'trend-intelligence-suite' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">🚀</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate flex items-center gap-1.5">
                          <span>Trend Intelligence Suite</span>
                          <span className="text-[8px] bg-red-100 text-red-700 px-1 py-0.2 rounded font-bold">V15</span>
                        </div>
                        <div className="text-[10px] text-slate-500">Multi-platform keyword trend scoring &amp; failover</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">Pro</span>
                    </a>

                    <button
                      onClick={() => handlePageSelect('ai-visibility-checker')}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'ai-visibility-checker' ? 'bg-purple-50 text-purple-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">🔍</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-purple-600 truncate">
                          AI Visibility & E-E-A-T Checker
                        </div>
                        <div className="text-[10px] text-slate-500">ChatGPT & Google AI Overview Audit</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-100 text-purple-700">GEO</span>
                    </button>

                    <span className="block px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-t border-slate-100 mt-2 pt-2 pb-1 mb-1">
                      AI &amp; Travel Solutions
                    </span>

                    <button
                      onClick={() => handlePageSelect('ai-trip-planner')}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'ai-trip-planner' ? 'bg-teal-50 text-teal-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">✈️</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-teal-600 truncate flex items-center gap-1.5">
                          <span>AI Trip Planner</span>
                          <span className="text-[8px] bg-teal-100 text-teal-800 px-1 py-0.2 rounded font-bold">New</span>
                        </div>
                        <div className="text-[10px] text-slate-500">Day-by-day vacation itinerary generator</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-teal-100 text-teal-700">Free AI</span>
                    </button>

                    <button
                      onClick={() => handlePageSelect('ai-travel-tools')}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'ai-travel-tools' ? 'bg-teal-50 text-teal-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">🧭</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-teal-600 truncate">
                          10 Best AI Travel Tools Guide
                        </div>
                        <div className="text-[10px] text-slate-500">Curated AI travel itinerary tools (2026)</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">Guide</span>
                    </button>

                    <span className="block px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-t border-slate-100 mt-2 pt-2 pb-1 mb-1">
                      Enterprise Dev &amp; Customs
                    </span>

                    <button
                      onClick={() => handlePageSelect('schema-generator')}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'schema-generator' ? 'bg-red-50 text-red-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">⚡</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-red-600 truncate">
                          JSON-LD Schema Generator
                        </div>
                        <div className="text-[10px] text-slate-500">AEO structured data &amp; Rich Snippets</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">AEO</span>
                    </button>

                    <button
                      onClick={() => handlePageSelect('hs-code-lookup')}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'hs-code-lookup' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">📦</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          Export HS Code Finder
                        </div>
                        <div className="text-[10px] text-slate-500">Customs tariff mapping for Sialkot</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">HS</span>
                    </button>

                    <button
                      onClick={() => handlePageSelect('factory-network-tester')}
                      className={`w-full text-left p-2 rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer group ${
                        currentPage === 'factory-network-tester' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base flex items-center justify-center flex-shrink-0">📶</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 truncate">
                          Factory Latency Benchmark
                        </div>
                        <div className="text-[10px] text-slate-500">WeBOC customs & dual-WAN ping test</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-teal-100 text-teal-700">Ping</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
            )}

            {/* Company Dropdown (Agency & Tools Subdomains only) */}
            {!isSubStore && (
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown('company')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  handlePageSelect('about');
                }}
                className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                  currentPage === 'about' || currentPage === 'locations' || currentPage === 'contact'
                    ? 'text-[#C81E1E] font-semibold bg-slate-100/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
                aria-expanded={activeDropdown === 'company'}
              >
                <span>Company</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeDropdown === 'company' ? 'rotate-180 text-[#C81E1E]' : 'text-slate-400'
                  }`}
                />
              </a>

              {activeDropdown === 'company' && (
                <div className="absolute top-full right-0 lg:left-0 w-72 pt-1.5 z-50">
                  <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-2 space-y-1">
                    <div className="px-2.5 py-1.5 border-b border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                      <span>Evonix Heritage &amp; Store</span>
                      <span className="text-[#C81E1E]">20+ Yrs UAE</span>
                    </div>

                    <a
                      href={getStoreDomainUrl()}
                      className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2.5 cursor-pointer group"
                    >
                      <div className="p-1.5 rounded-md bg-slate-100 text-slate-700 group-hover:bg-[#C81E1E] group-hover:text-white transition-colors">
                        <ShoppingBag className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-900 group-hover:text-[#C81E1E]">
                          Hardware Store
                        </div>
                        <div className="text-[11px] text-slate-500">POS Terminals &amp; Laptops</div>
                      </div>
                    </a>

                    <a
                      href="/about"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('about');
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2.5 cursor-pointer group"
                    >
                      <div className="p-1.5 rounded-md bg-slate-100 text-slate-700 group-hover:bg-[#C81E1E] group-hover:text-white transition-colors">
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-900 group-hover:text-[#C81E1E]">
                          About Evonix Technologies
                        </div>
                        <div className="text-[11px] text-slate-500">20+ Years UAE Engineering</div>
                      </div>
                    </a>

                    <a
                      href="/locations"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('locations');
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2.5 cursor-pointer group"
                    >
                      <div className="p-1.5 rounded-md bg-slate-100 text-slate-700 group-hover:bg-[#C81E1E] group-hover:text-white transition-colors">
                        <MapPin className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-900 group-hover:text-[#C81E1E]">
                          Regional Hubs
                        </div>
                        <div className="text-[11px] text-slate-500">Sialkot, Daska, Sambrial &amp; Wazirabad</div>
                      </div>
                    </a>

                    <a
                      href="/contact"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageSelect('contact');
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2.5 cursor-pointer group"
                    >
                      <div className="p-1.5 rounded-md bg-slate-100 text-slate-700 group-hover:bg-[#C81E1E] group-hover:text-white transition-colors">
                        <Users className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-900 group-hover:text-[#C81E1E]">
                          Contact Desk
                        </div>
                        <div className="text-[11px] text-slate-500">Kotli Behram, Sialkot Office</div>
                      </div>
                    </a>
                  </div>
                </div>
              )}
            </div>
            )}

          </nav>

          {/* Right Action CTAs */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Light / Dark Mode Theme Switcher */}
            <div className="shrink-0">
              <ThemeSwitcher variant="icon" />
            </div>

            {/* Primary Solid CTA Button */}
            <button
              onClick={() => onOpenQuote()}
              aria-label="Request a Free Technical Quote"
              className="px-4 py-2 min-h-[38px] sm:min-h-[40px] rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs xl:text-sm transition-colors cursor-pointer flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap"
            >
              <span>Request Quote</span>
            </button>

            {/* Mobile Hamburger Toggle Button */}
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 cursor-pointer transition-colors"
              aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              aria-expanded={mobileMenuOpen}
            >
              <div className="w-4 h-3.5 flex flex-col justify-between items-center">
                <span
                  className={`w-4 h-[1.75px] bg-slate-800 rounded-full transition-all duration-200 ${
                    mobileMenuOpen ? 'translate-y-[6px] rotate-45 !bg-red-600' : ''
                  }`}
                />
                <span
                  className={`w-4 h-[1.75px] bg-slate-800 rounded-full transition-all duration-200 ${
                    mobileMenuOpen ? 'opacity-0' : ''
                  }`}
                />
                <span
                  className={`w-4 h-[1.75px] bg-slate-800 rounded-full transition-all duration-200 ${
                    mobileMenuOpen ? '-translate-y-[6px] -rotate-45 !bg-red-600' : ''
                  }`}
                />
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Accordion Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-2 pt-2 pb-4 border-t border-slate-200 max-h-[80vh] overflow-y-auto space-y-1.5 animate-fadeIn">
            {/* Tools Subdomain Mobile Return Link */}
            {isSub && (
              <a
                href={getMainAgencyDomainUrl()}
                className="w-full text-center p-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 mb-2 shadow-xs"
              >
                <span>← Back to evonixtec.com (Main Agency)</span>
              </a>
            )}

            {/* Home (Agency Domain) or Tools Hub (Tools Subdomain) or Store Root (Store Subdomain) */}
            <button
              onClick={() => handlePageSelect(isSub ? 'tools' : 'home')}
              className={`w-full text-left px-3.5 py-2 rounded-xl text-sm font-bold flex items-center justify-between ${
                (isSub ? currentPage === 'tools' : currentPage === 'home' || (isSubStore && currentPage === 'shop')) ? 'bg-red-50 text-red-600' : 'text-slate-800 hover:bg-slate-100'
              }`}
            >
              <span>{isSub ? 'All Tools Hub' : isSubStore ? 'Hardware Catalog' : 'Home'}</span>
            </button>

            {isSubStore && (
              <a
                href="/locations/sialkot/pos-hardware"
                onClick={(e) => {
                  e.preventDefault();
                  handlePageSelect('sialkot-pos-hardware');
                }}
                className={`w-full text-left px-3.5 py-2 rounded-xl text-sm font-bold flex items-center justify-between ${
                  currentPage === 'sialkot-pos-hardware' ? 'bg-red-50 text-red-600' : 'text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span>Sialkot POS Hardware Depot</span>
              </a>
            )}

            {/* Products (45 Software Systems) Mobile Link */}
            {!isSubTools && !isSubStore && (
              <a
                href="/products"
                onClick={(e) => {
                  e.preventDefault();
                  handlePageSelect('products', 'all');
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between ${
                  currentPage === 'products' ? 'bg-red-50 text-[#C81E1E]' : 'text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span>Our Products (45 ERP &amp; POS Systems)</span>
                <span className="font-mono text-[11px] font-semibold text-[#C81E1E]">45</span>
              </a>
            )}

            {/* Services with expandable sub-items (Agency & Tools only) */}
            {!isSubStore && (
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
              <button
                onClick={() =>
                  setMobileExpandedSection(mobileExpandedSection === 'services' ? null : 'services')
                }
                className="w-full text-left px-3.5 py-2.5 text-sm font-bold text-slate-800 flex items-center justify-between bg-slate-50"
              >
                <span>Services (7 Pillars)</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    mobileExpandedSection === 'services' ? 'rotate-180 text-red-600' : ''
                  }`}
                />
              </button>

              {mobileExpandedSection === 'services' && (
                <div className="p-2 space-y-1 bg-white border-t border-slate-100 text-xs">
                  <a
                    href="/services/custom-software-development"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('custom-software-development');
                    }}
                    className="block w-full text-left p-2 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                  >
                    • Custom Software Development
                  </a>
                  <a
                    href="/services/erp-pos-software"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('erp-pos-software');
                    }}
                    className="block w-full text-left p-2 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                  >
                    • ERP &amp; Offline POS Software (Hisaab Pro)
                  </a>
                  <a
                    href="/services/web-ecommerce-development"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('web-ecommerce-development');
                    }}
                    className="block w-full text-left p-2 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                  >
                    • Web &amp; E-Commerce Development
                  </a>
                  <a
                    href="/software-development-company-uae"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('software-development-company-uae');
                    }}
                    className="block w-full text-left p-2 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                  >
                    • Software Development Company UAE
                  </a>
                  <a
                    href="/services"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('services');
                    }}
                    className="block w-full text-left p-2 text-red-600 font-bold hover:underline"
                  >
                    → Open Full Services Page
                  </a>
                </div>
              )}
            </div>
            )}

            {/* Portfolio Link for Agency Domain */}
            {!isSub && !isSubStore && (
              <>
                <a
                  href="/services/software-pos"
                  onClick={(e) => {
                    e.preventDefault();
                    handlePageSelect('services', 'software-pos');
                  }}
                  className="w-full text-left px-3.5 py-2 rounded-xl text-sm font-bold flex items-center justify-between text-slate-800 hover:bg-slate-100"
                >
                  <span>POS Software Pricing</span>
                </a>

                <a
                  href="/sialkot-export-erp"
                  onClick={(e) => {
                    e.preventDefault();
                    handlePageSelect('sialkot-export-erp');
                  }}
                  className={`w-full text-left px-3.5 py-2 rounded-xl text-sm font-bold flex items-center justify-between ${
                    currentPage === 'sialkot-export-erp' ? 'bg-red-50 text-red-600' : 'text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <span>Sialkot Export ERP Software</span>
                </a>

                <a
                  href="/guides"
                  onClick={(e) => {
                    e.preventDefault();
                    handlePageSelect('guides');
                  }}
                  className={`w-full text-left px-3.5 py-2 rounded-xl text-sm font-bold flex items-center justify-between ${
                    currentPage === 'guides' ? 'bg-red-50 text-red-600' : 'text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <span>Retail &amp; Tech Guides</span>
                </a>

                <a
                  href="/portfolio"
                  onClick={(e) => {
                    e.preventDefault();
                    handlePageSelect('portfolio');
                  }}
                  className={`w-full text-left px-3.5 py-2 rounded-xl text-sm font-bold flex items-center justify-between ${
                    currentPage === 'portfolio' ? 'bg-red-50 text-red-600' : 'text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <span>Client Portfolio</span>
                </a>
              </>
            )}

            {/* About Evonix Technologies */}
            {!isSubStore && (
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  handlePageSelect('about');
                }}
                className={`w-full text-left px-3.5 py-2 rounded-xl text-sm font-bold flex items-center justify-between ${
                  currentPage === 'about' ? 'bg-red-50 text-red-600' : 'text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span>About Evonix Technologies</span>
              </a>
            )}

            {/* Subdomain Bridges for Mobile (Agency Domain) */}
            {!isSubTools && !isSubStore && (
              <>
                <button
                  type="button"
                  onClick={() => handlePageSelect('tools')}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    isToolsActive
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'text-slate-800 hover:bg-slate-100 bg-blue-50/50 border border-blue-100'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span>🛠️ 26 Free Business Tools</span>
                  </div>
                  <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] rounded-full font-bold flex items-center gap-1">
                    <span>Open 26 Tools →</span>
                  </span>
                </button>

                <a
                  href={getStoreDomainUrl()}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between text-slate-800 hover:bg-slate-100 bg-amber-50/50 border border-amber-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span>🛒 Hardware &amp; POS Store</span>
                  </div>
                  <span className="px-2 py-0.5 bg-amber-600 text-white text-[10px] rounded-full font-bold flex items-center gap-1">
                    <span>store.evonixtec.com ↗</span>
                  </span>
                </a>
              </>
            )}

            {isSubTools && (
              <a
                href={getStoreDomainUrl()}
                className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between text-slate-800 hover:bg-slate-100 bg-amber-50/50 border border-amber-100 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span>🛒 Hardware &amp; POS Store</span>
                </div>
                <span className="px-2 py-0.5 bg-amber-600 text-white text-[10px] rounded-full font-bold">
                  <span>store.evonixtec.com ↗</span>
                </span>
              </a>
            )}

            {isSubStore && (
              <a
                href={getToolsDomainUrl()}
                className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between text-slate-800 hover:bg-slate-100 bg-blue-50/50 border border-blue-100 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span>🛠️ Free Tools Workstation</span>
                </div>
                <span className="px-2 py-0.5 bg-blue-600 text-white text-[10px] rounded-full font-bold">
                  <span>tools.evonixtec.com ↗</span>
                </span>
              </a>
            )}

            {/* UNIFIED WEB TOOLS PORTFOLIO ACCORDION FOR MOBILE (Tools Subdomain Only) */}
            {isSub && (
            <div className="border border-slate-200/80 rounded-2xl overflow-hidden bg-slate-50/50">
              <button
                onClick={() => setMobileExpandedSection(mobileExpandedSection === 'tools' ? null : 'tools')}
                className={`w-full text-left px-3.5 py-2.5 text-sm font-bold flex items-center justify-between cursor-pointer ${
                  isToolsActive ? 'bg-blue-50 text-blue-700' : 'text-slate-800 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>⚙️ Online Tools</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.2 bg-blue-100 text-blue-700 text-[10px] rounded font-bold">9+ TOOLS</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      mobileExpandedSection === 'tools' ? 'rotate-180 text-blue-600' : 'text-slate-400'
                    }`}
                  />
                </div>
              </button>

              {mobileExpandedSection === 'tools' && (
                <div className="p-2 space-y-1 bg-white border-t border-slate-200/80 text-xs">
                  {/* Top Hub Link */}
                  <button
                    onClick={() => handlePageSelect('tools')}
                    className="w-full text-left p-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold flex items-center justify-between mb-1"
                  >
                    <span>🛠️ Open Web Tools Portfolio Hub</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {/* 1. TOP HIGHLIGHT: eBay Fee & Profit Builder */}
                  <a
                    href="/tools/ebay-fee-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('ebay-fee-calculator');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between border ${
                      currentPage === 'ebay-fee-calculator'
                        ? 'bg-blue-600 text-white font-bold border-blue-600 shadow-xs'
                        : 'bg-blue-50/90 hover:bg-blue-100/90 text-blue-900 border-blue-200/90'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">🏷️</span>
                      <span className="font-bold">eBay Fee &amp; Profit Calculator</span>
                    </div>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      currentPage === 'ebay-fee-calculator' ? 'bg-blue-800 text-white' : 'bg-blue-600 text-white'
                    }`}>
                      10 Markets · Pro
                    </span>
                  </a>

                  <button
                    onClick={() => handlePageSelect('invoice')}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'invoice' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>🗂️ Global Micro-Invoice Generator</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">Free</span>
                  </button>

                  <button
                    onClick={() => handlePageSelect('export-barcode-studio')}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'export-barcode-studio' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>🏷️ Export Barcode Label Studio</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700">Export</span>
                  </button>

                  <button
                    onClick={() => handlePageSelect('cbm-calculator')}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'cbm-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>📦 B2B Industrial CBM Engine</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">Cargo</span>
                  </button>

                  <a
                    href="/sialkot-export-erp"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('sialkot-export-erp');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'sialkot-export-erp' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>🏭 Sialkot Export ERP Software</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">ERP</span>
                  </a>

                  <button
                    onClick={() => handlePageSelect('ecommerce-calculator')}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'ecommerce-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>📊 E-Commerce Margin Calculator</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">Live</span>
                  </button>

                  <a
                    href="/tiktok-shop-fee-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('tiktok-shop-fee-calculator');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'tiktok-shop-fee-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>🎵 TikTok Shop Fee Calculator</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-black text-white">New</span>
                  </a>

                  <a
                    href="/amazon-fba-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('amazon-fba-calculator');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'amazon-fba-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>📦 Amazon FBA Calculator</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">FBA</span>
                  </a>

                  <a
                    href="/tools/shopify-fee-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('shopify-fee-calculator');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'shopify-fee-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>🛍️ Shopify Fee &amp; Profit Calculator</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">Shopify</span>
                  </a>

                  <a
                    href="/tools/stripe-fee-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('stripe-fee-calculator');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'stripe-fee-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>💳 Stripe Fee Calculator</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800">Stripe</span>
                  </a>

                  <a
                    href="/tools/temu-seller-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('temu-seller-calculator');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'temu-seller-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>🏷️ Temu Seller Fee Calculator</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-orange-100 text-orange-800">Temu</span>
                  </a>

                  <a
                    href="/installation-guide"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('installation-guide');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'installation-guide' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>💻 Evonix Hisaab Pro Installation &amp; Setup Guide</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-800">Guide</span>
                  </a>

                  <a
                    href="/tools/trend-intelligence-suite"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageSelect('trend-intelligence-suite');
                    }}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'trend-intelligence-suite' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>🚀 Trend Intelligence Suite</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">V15</span>
                  </a>

                  <button
                    onClick={() => handlePageSelect('developer-cost-calculator')}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'developer-cost-calculator' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>💻 Dedicated Developer Cost Calculator</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">72% Save</span>
                  </button>

                  <button
                    onClick={() => handlePageSelect('ai-visibility-checker')}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'ai-visibility-checker' ? 'bg-purple-50 text-purple-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>🔍 AI Visibility & E-E-A-T Checker</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-100 text-purple-700">GEO</span>
                  </button>

                  <button
                    onClick={() => handlePageSelect('ai-trip-planner')}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'ai-trip-planner' ? 'bg-teal-50 text-teal-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>✈️ AI Trip Planner (Vacation Generator)</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-teal-100 text-teal-700">Free AI</span>
                  </button>

                  <button
                    onClick={() => handlePageSelect('ai-travel-tools')}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'ai-travel-tools' ? 'bg-teal-50 text-teal-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>🧭 10 Best AI Travel Tools Guide</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">Guide</span>
                  </button>

                  <button
                    onClick={() => handlePageSelect('schema-generator')}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'schema-generator' ? 'bg-red-50 text-red-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>⚡ JSON-LD Schema Generator</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">AEO</span>
                  </button>

                  <button
                    onClick={() => handlePageSelect('hs-code-lookup')}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'hs-code-lookup' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>📦 Export HS Code Finder</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">HS</span>
                  </button>

                  <button
                    onClick={() => handlePageSelect('factory-network-tester')}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between ${
                      currentPage === 'factory-network-tester' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>📶 Factory Latency Benchmark</span>
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-teal-100 text-teal-700">Ping</span>
                  </button>
                </div>
              )}
            </div>
            )}


            {/* Mobile Theme Switcher */}
            <div className="pt-2">
              <ThemeSwitcher variant="expanded" />
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

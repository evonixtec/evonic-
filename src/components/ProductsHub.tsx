import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  X,
  Check,
  ArrowRight,
  HardDrive,
  Printer,
  Globe,
  ShieldCheck,
  MessageSquare,
  SlidersHorizontal,
  Layers,
} from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  SOFTWARE_PRODUCTS,
  type ProductCategoryId,
  type SoftwareProduct,
} from '../data/softwareProducts';
import { COMPANY_INFO } from '../data/content';

interface ProductsHubProps {
  initialCategory?: ProductCategoryId;
  onNavigatePage?: (page: any, subTarget?: string) => void;
}

const WHATSAPP_NUMBER =
  (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(/[^0-9]/g, '') ||
  COMPANY_INFO.contact.whatsapp;

function buildTrialWhatsAppHref(params: {
  software: string;
  fullName: string;
  businessName: string;
  cityCountry: string;
}): string {
  const businessPart = params.businessName.trim() || 'Not specified';
  const text = `Hi Evonix Technologies, I'd like a custom-configured 15-Day Free Trial for ${params.software}. Name: ${params.fullName.trim()} | Business: ${businessPart} | City/Country: ${params.cityCountry.trim()}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function trackTrialWhatsAppEvent(software: string): void {
  if (typeof window === 'undefined') return;
  try {
    const win = window as unknown as {
      gtag?: (...args: unknown[]) => void;
      dataLayer?: Record<string, unknown>[];
    };
    if (typeof win.gtag === 'function') {
      win.gtag('event', 'evonix_whatsapp_handoff', {
        handoff_source: 'products_trial_modal',
        sales_funnel: 'hisaab_trial',
        selected_software: software,
        page_path: window.location.pathname,
      });
    }
    if (Array.isArray(win.dataLayer)) {
      win.dataLayer.push({
        event: 'evonix_whatsapp_handoff',
        handoff_source: 'products_trial_modal',
        sales_funnel: 'hisaab_trial',
        selected_software: software,
        page_path: window.location.pathname,
      });
    }
  } catch {
    // Ignore analytics errors
  }
}

export const ProductsHub: React.FC<ProductsHubProps> = ({
  initialCategory = 'all',
  onNavigatePage,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategoryId>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerProduct, setDrawerProduct] = useState<SoftwareProduct | null>(null);
  const [trialModalOpen, setTrialModalOpen] = useState(false);

  // Quick Trial Modal form state
  const [selectedSoftware, setSelectedSoftware] = useState('');
  const [fullName, setFullName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [cityCountry, setCityCountry] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedHref, setSubmittedHref] = useState<string | null>(null);
  const hiddenLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  // Close drawer / modal on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerProduct(null);
        setTrialModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: SOFTWARE_PRODUCTS.length };
    for (const cat of PRODUCT_CATEGORIES) {
      counts[cat.id] = SOFTWARE_PRODUCTS.filter((p) => p.categoryId === cat.id).length;
    }
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SOFTWARE_PRODUCTS.filter((product) => {
      const matchesCat = selectedCategory === 'all' || product.categoryId === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q) ||
        product.modules.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  const openTrialModal = (softwareName: string) => {
    setDrawerProduct(null);
    setSelectedSoftware(softwareName);
    setFormError('');
    setSubmittedHref(null);
    setTrialModalOpen(true);
  };

  const handleTrialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !whatsappNumber.trim() || !cityCountry.trim()) {
      setFormError('Please fill in your Full Name, WhatsApp Number, and City & Country.');
      return;
    }
    setFormError('');
    const softwareLabel = selectedSoftware.trim() || 'Evonix Hisaab Pro ERP';
    const waHref = buildTrialWhatsAppHref({
      software: softwareLabel,
      fullName,
      businessName,
      cityCountry,
    });
    trackTrialWhatsAppEvent(softwareLabel);
    setSubmittedHref(waHref);

    // Trigger real anchor navigation without using window.open
    requestAnimationFrame(() => {
      hiddenLinkRef.current?.click();
    });
  };

  return (
    <div className="bg-white text-slate-900">
      {/* ========================================================
          1. HERO HEADER
         ======================================================== */}
      <section className="pt-28 pb-12 sm:pt-32 sm:pb-16 bg-[#FAFAF9] border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl text-left space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C81E1E]">
              Our Products · 7 Industry Editions · 45 Configurations
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
              Every Business, One Software Partner
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Evonix Hisaab Pro spans 7 dedicated industry editions configured into 45 ready-to-deploy offline-first ERP, POS, and management systems for retail shops, pharmacies, factories, and exporters.
            </p>

            {/* Flagship Sialkot Export ERP Cross-Link */}
            <div className="pt-1">
              <a
                href="/sialkot-industrial-export-erp"
                onClick={(e) => {
                  if (onNavigatePage && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigatePage('sialkot-industrial-export-erp');
                  }
                }}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#C81E1E] hover:text-[#A6171E] underline-offset-4 hover:underline"
              >
                <span>Need factory-floor Surgical, Leather &amp; WeBOC Export ERP? Explore Sialkot Industrial Export ERP</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Trust Metadata Line (Clean unboxed typography) */}
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-[#C81E1E]" />
                100% Offline-First Windows &amp; LAN
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Printer className="w-3.5 h-3.5 text-[#C81E1E]" />
                80mm Thermal &amp; A4/A5 Printing
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#C81E1E]" />
                PKR · AED · USD · GBP · SAR
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                15-Day Free Trial, Zero Upfront Cost
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. SEARCH & CATEGORY FILTER BAR
         ======================================================== */}
      <section className="sticky top-[56px] z-30 bg-white border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Live Search Input */}
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by industry, software, or feature..."
                aria-label="Search 45 software configurations across 7 industry editions"
                className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-[#FAFAF9] border border-[#E5E7EB] text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#C81E1E] focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Dynamic Result Counter */}
            <div className="flex items-center justify-between md:justify-end gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                <span className="tabular-nums">
                  Showing <strong className="text-slate-900">{filteredProducts.length}</strong> of{' '}
                  {SOFTWARE_PRODUCTS.length}
                </span>
              </span>
              {(selectedCategory !== 'all' || searchQuery.trim()) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="text-xs font-semibold text-[#C81E1E] hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* Interactive Category Filter Controls */}
          <div
            role="tablist"
            aria-label="Filter software products by category"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 tabular-nums ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-[#FAFAF9] text-slate-700 border border-[#E5E7EB] hover:bg-slate-100'
              }`}
            >
              All ({categoryCounts.all})
            </button>

            {PRODUCT_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 tabular-nums ${
                    active
                      ? 'bg-[#C81E1E] text-white'
                      : 'bg-[#FAFAF9] text-slate-700 border border-[#E5E7EB] hover:bg-slate-100'
                  }`}
                >
                  {cat.label} ({categoryCounts[cat.id] || 0})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================
          3. 45-PRODUCT CATALOG GRID
         ======================================================== */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <article
                  key={product.slug}
                  className="bg-white border border-[#E5E7EB] hover:border-slate-300 rounded-xl p-6 flex flex-col justify-between gap-5 text-left transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#C81E1E] truncate">
                        {product.categoryLabel}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                        #{String(product.id).padStart(2, '0')}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-slate-900 leading-snug">
                      {product.name}
                    </h2>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  {/* Two Clean Action Buttons (Zero Upfront Pricing) */}
                  <div className="pt-4 border-t border-slate-100 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openTrialModal(product.name)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <span>Start 15-Day Free Trial</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDrawerProduct(product)}
                      className="px-3.5 py-2.5 rounded-lg bg-white hover:bg-[#FAFAF9] text-slate-800 border border-[#E5E7EB] text-xs font-semibold transition-colors cursor-pointer shrink-0"
                    >
                      Details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            /* Empty Search Fallback */
            <div className="max-w-xl mx-auto text-center py-16 px-6 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] space-y-4">
              <Layers className="w-9 h-9 text-slate-400 mx-auto" />
              <h2 className="text-xl font-bold text-slate-900">
                Looking for something custom?
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                We build tailor-made software for any workflow — from custom factory ERPs to private cloud portals and WhatsApp automation.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openTrialModal('Custom Software Development')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Request Custom Software</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="px-4 py-2.5 rounded-lg bg-white border border-[#E5E7EB] text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Show All 45 Configurations
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================
          4. BOTTOM CONVERSION CTA
         ======================================================== */}
      <section className="py-14 sm:py-16 bg-[#FAFAF9] border-t border-[#E5E7EB]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <p className="text-xs font-semibold text-[#C81E1E] uppercase tracking-wider">
            Zero-Risk 15-Day Evaluation
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
            Ready to automate your business?
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            We configure your 15-day free trial specifically around your business type, tax rules, and billing/invoice format—not a generic one-size-fits-all file. Share your business type and city on WhatsApp so our solutions team can confirm your workflow (or schedule a quick call/visit) and prepare your personalized 15-day trial.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openTrialModal('Evonix Hisaab Pro')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Request Custom 15-Day Trial on WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => openTrialModal('Custom Software Development')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white hover:bg-slate-50 text-slate-900 border border-[#E5E7EB] font-semibold text-sm transition-colors cursor-pointer"
            >
              <span>Request Custom Workflow</span>
            </button>
            <a
              href="/sialkot-industrial-export-erp"
              onClick={(e) => {
                if (onNavigatePage && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigatePage('sialkot-industrial-export-erp');
                }
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors"
            >
              <span>Sialkot Export ERP Suite</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================
          5. SLIDE-OVER PRODUCT DETAILS DRAWER (Solid Opaque #FFFFFF)
         ======================================================== */}
      {drawerProduct && (
        <div
          className="fixed inset-0 z-[70] flex justify-end bg-slate-950/60"
          onClick={() => setDrawerProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${drawerProduct.name} details`}
        >
          <div
            className="w-full max-w-lg h-full bg-[#ffffff] opacity-100 border-l border-[#E5E7EB] shadow-2xl flex flex-col overflow-hidden text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-[#E5E7EB] flex items-start justify-between gap-4 bg-[#ffffff]">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#C81E1E]">
                  {drawerProduct.categoryLabel} · Edition #{String(drawerProduct.id).padStart(2, '0')}
                </p>
                <h2 className="text-xl font-bold text-slate-900 leading-snug">
                  {drawerProduct.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerProduct(null)}
                aria-label="Close product details"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-[#ffffff]">
              <p className="text-sm text-slate-600 leading-relaxed">
                {drawerProduct.description}
              </p>

              {/* Key Modules */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Core Included Modules
                </h3>
                <ul className="space-y-2.5">
                  {drawerProduct.modules.map((mod, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{mod}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Architecture & Compatibility Specs */}
              <div className="pt-5 border-t border-[#E5E7EB] space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Deployment &amp; Hardware Compatibility
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <HardDrive className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-900">100% Offline-First + Automated Daily Backup</p>
                      <p className="text-xs text-slate-600 mt-0.5">{drawerProduct.deployment}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Printer className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-900">80mm Thermal &amp; A4/A5 Printing</p>
                      <p className="text-xs text-slate-600 mt-0.5">{drawerProduct.printing}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Globe className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-900">Multi-Currency &amp; Tax Ready</p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Supports {drawerProduct.currencies} plus UAE FTA VAT 201 / PINT AE and Pakistan FBR invoicing.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#FAFAF9] border border-[#E5E7EB] text-xs text-slate-600 leading-relaxed">
                <strong className="text-slate-900 block mb-1">Custom-Configured 15-Day Free Trial</strong>
                We configure your 15-day free trial specifically around your business type, tax rules, and billing/invoice format—not a generic one-size-fits-all file. Share your details on WhatsApp so our solutions team can confirm your workflow (or schedule a quick call/visit) and prepare your personalized trial.
              </div>
            </div>

            {/* Drawer Footer CTA */}
            <div className="px-6 py-4 border-t border-[#E5E7EB] bg-[#ffffff] flex items-center gap-3">
              <button
                type="button"
                onClick={() => openTrialModal(drawerProduct.name)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Get 15-Day Trial on WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          6. QUICK TRIAL MODAL (Pre-Filled WhatsApp Handoff)
         ======================================================== */}
      {trialModalOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/65"
          onClick={() => setTrialModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Start 15-Day Free Trial"
        >
          <div
            className="w-full max-w-md bg-[#ffffff] opacity-100 rounded-2xl border border-[#E5E7EB] shadow-2xl overflow-hidden text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-[#E5E7EB] flex items-start justify-between gap-3 bg-[#ffffff]">
              <div>
                <p className="text-xs font-semibold text-emerald-700">
                  Tailored 15-Day Free Trial
                </p>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  Request Your Custom-Configured Trial
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setTrialModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleTrialSubmit} className="p-6 space-y-4 bg-[#ffffff]">
              <div className="p-3.5 rounded-lg bg-[#FAFAF9] border border-[#E5E7EB] text-xs text-slate-600 leading-relaxed">
                We configure your 15-day free trial specifically around your business type, tax rules, and billing/invoice format—not a generic one-size-fits-all file. Share your details on WhatsApp so our solutions team can confirm your workflow (or schedule a quick call/visit) and prepare your personalized 15-day trial.
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Selected Software
                </label>
                <input
                  type="text"
                  value={selectedSoftware}
                  onChange={(e) => setSelectedSoftware(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAFAF9] border border-[#E5E7EB] text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#C81E1E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name <span className="text-[#C81E1E]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Bilal Ahmed"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5E7EB] text-sm text-slate-900 focus:outline-none focus:border-[#C81E1E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  WhatsApp Number <span className="text-[#C81E1E]">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="e.g. +92 300 1234567 or +971 50 1234567"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5E7EB] text-sm text-slate-900 focus:outline-none focus:border-[#C81E1E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Business Name
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Al-Noor Pharmacy / Apex Exports"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5E7EB] text-sm text-slate-900 focus:outline-none focus:border-[#C81E1E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  City &amp; Country <span className="text-[#C81E1E]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={cityCountry}
                  onChange={(e) => setCityCountry(e.target.value)}
                  placeholder="e.g. Sialkot, Pakistan / Dubai, UAE"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5E7EB] text-sm text-slate-900 focus:outline-none focus:border-[#C81E1E]"
                />
              </div>

              {formError && (
                <p className="text-xs font-semibold text-[#C81E1E]">{formError}</p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Continue on WhatsApp — Request Custom Trial</span>
              </button>

              {submittedHref && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-center space-y-1.5">
                  <p className="text-xs text-emerald-900 font-medium">
                    Your pre-filled WhatsApp message is ready.
                  </p>
                  <a
                    ref={hiddenLinkRef}
                    href={submittedHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 underline"
                  >
                    <span>Click here if WhatsApp did not open automatically</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {!submittedHref && (
                <a
                  ref={hiddenLinkRef}
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden"
                  aria-hidden="true"
                />
              )}

              <p className="text-[11px] text-slate-500 text-center">
                Zero upfront cost. Our solutions team confirms your workflow on WhatsApp and prepares your tailored 15-day trial.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsHub;

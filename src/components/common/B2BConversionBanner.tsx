import React, { useState, useEffect } from 'react';
import { ArrowRight, MessageSquare } from 'lucide-react';
import { COMPANY_INFO } from '../../data/content';
import { NavPageId } from '../../types';

export interface B2BConversionBannerProps {
  variant?: 'banner' | 'sidebar';
  surface?: 'light' | 'dark';
  preset?: 'default' | 'etsy-scaling';
  contextLabel?: string;
  nicheKeyword?: string;
  onNavigatePage: (page: NavPageId, subTarget?: string) => void;
  onOpenQuote?: (serviceName?: string) => void;
  onBeforeNavigate?: () => void;
}

interface AnalyticsWindow extends Window {
  dataLayer?: Array<Record<string, unknown>>;
  gtag?: (...args: unknown[]) => void;
}

function getSourcePath(): string {
  if (typeof window === 'undefined') return '';
  return window.location.pathname || '/';
}

function readActiveNicheFromUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('q') || params.get('item') || '';
    return raw.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  } catch {
    return '';
  }
}

function trackB2BCtaClick(
  ctaAction: 'consultation_form' | 'view_hisaab_pro' | 'view_web_ecommerce' | 'whatsapp_direct',
  ctaVariant: 'banner' | 'sidebar',
  sourceContext: string,
  sourcePath: string
): void {
  if (typeof window === 'undefined') return;
  const win = window as AnalyticsWindow;
  const payload = {
    event: 'evonix_b2b_cta_click',
    cta_action: ctaAction,
    cta_variant: ctaVariant,
    source_context: sourceContext,
    source_path: sourcePath,
  };

  try {
    if (Array.isArray(win.dataLayer)) {
      win.dataLayer.push(payload);
    }
    if (typeof win.gtag === 'function') {
      win.gtag('event', 'evonix_b2b_cta_click', {
        cta_action: ctaAction,
        cta_variant: ctaVariant,
        source_context: sourceContext,
        source_path: sourcePath,
      });
    }
  } catch {
    // Non-blocking analytics guard
  }
}

export const B2BConversionBanner: React.FC<B2BConversionBannerProps> = ({
  variant = 'banner',
  surface = 'light',
  preset = 'default',
  contextLabel,
  nicheKeyword,
  onNavigatePage,
  onOpenQuote,
  onBeforeNavigate,
}) => {
  const isDark = surface === 'dark';
  const isEtsyPreset = preset === 'etsy-scaling';
  const [liveNiche, setLiveNiche] = useState<string>(() => nicheKeyword || readActiveNicheFromUrl());

  useEffect(() => {
    if (nicheKeyword) {
      setLiveNiche(nicheKeyword);
      return;
    }
    if (!isEtsyPreset || typeof window === 'undefined') return;
    setLiveNiche(readActiveNicheFromUrl());
    const handleNicheUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent<{ keyword?: string }>).detail;
      if (detail && typeof detail.keyword === 'string') {
        setLiveNiche(detail.keyword.trim().slice(0, 80));
      } else {
        setLiveNiche(readActiveNicheFromUrl());
      }
    };
    window.addEventListener('evonix:etsy-niche-change', handleNicheUpdate);
    return () => window.removeEventListener('evonix:etsy-niche-change', handleNicheUpdate);
  }, [isEtsyPreset, nicheKeyword]);

  const sourcePath = getSourcePath();
  const sourceLabel =
    contextLabel ||
    (isEtsyPreset
      ? 'Etsy Seller Scaling — Independent E-Commerce Store / Automation'
      : 'Custom Software / ERP / Web Consultation');
  const attributedSubject = sourcePath
    ? `${sourceLabel}${liveNiche ? ` [Niche: ${liveNiche}]` : ''} [Source: ${sourcePath}]`
    : sourceLabel;

  const headline = isEtsyPreset
    ? 'Scaling Beyond Etsy? Launch Your Own Independent E-Commerce Store or Custom Automation'
    : 'Need Custom Software, a Web Platform, or an ERP/POS System?';

  const subtext = isEtsyPreset
    ? 'Evonix Technologies builds high-converting custom web stores, B2B/B2C e-commerce platforms, and inventory/ERP software for brands across the UAE, UK, USA & globally.'
    : 'Evonix Technologies builds high-performance web applications, e-commerce stores, AI tools, and offline-first ERP/POS software for businesses in the UAE, Saudi Arabia, UK, USA & Pakistan.';

  const primaryLabel = isEtsyPreset ? 'Book Free Consultation' : 'Get a Free Consultation';
  const secondaryLabel = isEtsyPreset
    ? 'View Web & E-Commerce Services'
    : 'View Evonix Hisaab Pro';
  const secondaryHref = isEtsyPreset
    ? 'https://www.evonixtec.com/services/web-ecommerce-development'
    : '/services/erp-pos-software';
  const primaryHref = isEtsyPreset ? 'https://www.evonixtec.com/contact' : '/contact';

  const whatsappHref = `https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(
    isEtsyPreset
      ? liveNiche
        ? `Hi Evonix Technologies, I'm researching the "${liveNiche}" niche on your Etsy Trend Finder. I'd like a quote for building my own independent e-commerce store or custom automation.`
        : `Hi Evonix Technologies, I'm scaling my e-commerce brand beyond Etsy and would like a quote for building my own independent e-commerce store or custom automation.`
      : `Hello Evonix Technologies, I want a free consultation for custom software, web development, or Evonix Hisaab Pro. [Source: ${sourceLabel}${sourcePath ? ` (${sourcePath})` : ''}]`
  )}`;

  const handleConsultationClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    trackB2BCtaClick('consultation_form', variant, sourceLabel, sourcePath);
    if (onBeforeNavigate) onBeforeNavigate();
    if (onOpenQuote) {
      onOpenQuote(attributedSubject);
    } else {
      onNavigatePage('contact');
    }
  };

  const handleSecondaryClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    trackB2BCtaClick(
      isEtsyPreset ? 'view_web_ecommerce' : 'view_hisaab_pro',
      variant,
      sourceLabel,
      sourcePath
    );
    if (onBeforeNavigate) onBeforeNavigate();
    onNavigatePage(isEtsyPreset ? 'web-ecommerce-development' : 'erp-pos-software');
  };

  const handleWhatsAppClick = () => {
    trackB2BCtaClick('whatsapp_direct', variant, sourceLabel, sourcePath);
  };

  if (variant === 'sidebar') {
    return (
      <aside
        aria-label="Evonix B2B Software Consultation"
        className={`rounded-xl border p-5 space-y-4 text-left ${
          isDark
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-[#FAFAF9] border-[#E5E7EB] text-slate-900'
        }`}
      >
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#C81E1E]">
            Evonix Technologies · Global Delivery
          </p>
          <h3
            className={`text-base font-semibold tracking-tight leading-snug ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            {headline}
          </h3>
          <p
            className={`text-xs leading-relaxed ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {subtext}
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <a
            href={isEtsyPreset ? secondaryHref : primaryHref}
            onClick={isEtsyPreset ? handleSecondaryClick : handleConsultationClick}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{isEtsyPreset ? secondaryLabel : primaryLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>

          <a
            href={isEtsyPreset ? primaryHref : secondaryHref}
            onClick={isEtsyPreset ? handleConsultationClick : handleSecondaryClick}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap ${
              isDark
                ? 'bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500 hover:text-white'
                : 'bg-white border-[#E5E7EB] text-slate-800 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <span>{isEtsyPreset ? primaryLabel : secondaryLabel}</span>
          </a>
        </div>

        <div
          className={`pt-3 border-t text-[11px] flex flex-col gap-1.5 ${
            isDark ? 'border-slate-800 text-slate-400' : 'border-[#E5E7EB] text-slate-500'
          }`}
        >
          <span>Serving UAE · UK · USA · Europe · Pakistan</span>
          <a
            href={whatsappHref}
            onClick={handleWhatsAppClick}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
              isDark ? 'text-slate-200 hover:text-white' : 'text-slate-800 hover:text-[#C81E1E]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#C81E1E]" />
            <span>WhatsApp: {COMPANY_INFO.contact.whatsappDisplay}</span>
          </a>
        </div>
      </aside>
    );
  }

  return (
    <section
      aria-label="Evonix Custom Software and E-Commerce Solutions"
      className={`rounded-xl border p-6 sm:p-8 text-left ${
        isDark
          ? 'bg-slate-900 border-slate-700/80 text-slate-100'
          : 'bg-[#FAFAF9] border-[#E5E7EB] text-slate-900'
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#C81E1E]">Evonix Technologies</span>
            <span aria-hidden="true" className={isDark ? 'text-slate-600' : 'text-slate-300'}>
              ·
            </span>
            <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
              UAE · UK · USA · Europe · Globally
            </span>
          </div>

          <h2
            className={`text-lg sm:text-xl font-semibold tracking-tight leading-snug ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            {headline}
          </h2>

          <p
            className={`text-xs sm:text-sm leading-relaxed ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {subtext}
          </p>
        </div>

        <div className="flex flex-col items-stretch sm:items-end gap-2.5 shrink-0">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {isEtsyPreset ? (
              <>
                <a
                  href={secondaryHref}
                  onClick={handleSecondaryClick}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{secondaryLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href={primaryHref}
                  onClick={handleConsultationClick}
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap ${
                    isDark
                      ? 'bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500 hover:text-white'
                      : 'bg-white border-[#E5E7EB] text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span>{primaryLabel}</span>
                </a>
              </>
            ) : (
              <>
                <a
                  href={primaryHref}
                  onClick={handleConsultationClick}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{primaryLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href={secondaryHref}
                  onClick={handleSecondaryClick}
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap ${
                    isDark
                      ? 'bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500 hover:text-white'
                      : 'bg-white border-[#E5E7EB] text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span>{secondaryLabel}</span>
                </a>
              </>
            )}
          </div>

          <a
            href={whatsappHref}
            onClick={handleWhatsAppClick}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center sm:justify-end gap-1.5 text-xs font-medium transition-colors ${
              isDark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-[#C81E1E]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#C81E1E]" />
            <span>Or WhatsApp directly: {COMPANY_INFO.contact.whatsappDisplay}</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default B2BConversionBanner;

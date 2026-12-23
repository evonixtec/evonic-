import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Mail,
  Maximize2,
  X,
  Lock,
  CheckCircle2,
  AlertCircle,
  Monitor,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
  Cpu,
  Printer,
  Layers,
  BookOpen,
  HardDrive,
  PhoneCall,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/content';
import {
  HISAAB_EDITIONS,
  HisaabEditionSlug,
  UPCOMING_HISAAB_EDITIONS,
} from '../../data/hisaabEditions';
import { NavPageId } from '../../types';
import { sanitizeInput, isValidEmail, isValidPhone } from '../../lib/security';
import { generateReferenceId } from '../../lib/quoteService';

export interface HisaabEditionShowcasePageProps {
  editionSlug?: HisaabEditionSlug;
  onNavigatePage: (page: NavPageId, subTarget?: string) => void;
  onOpenQuote?: (serviceName?: string) => void;
}

interface TrialFormState {
  fullName: string;
  shopName: string;
  businessCategory: string;
  city: string;
  phone: string;
  whatsapp: string;
  email: string;
}

type TrialFormErrors = Partial<Record<keyof TrialFormState, string>>;

const WhatsAppBadgeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.87 11.87 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.18-3.47-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.86 9.86 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.45 9.88-9.91 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
  </svg>
);

const HIGHLIGHT_ICONS = [HardDrive, Cpu, Layers, Printer, BookOpen];

export const HisaabEditionShowcasePage: React.FC<HisaabEditionShowcasePageProps> = ({
  editionSlug = 'computer-it-printers',
  onNavigatePage,
}) => {
  const edition = HISAAB_EDITIONS[editionSlug] || HISAAB_EDITIONS['computer-it-printers'];

  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [nativeZoom, setNativeZoom] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const [form, setForm] = useState<TrialFormState>({
    fullName: '',
    shopName: '',
    businessCategory: edition.shopTypeOptions[0] || 'Computer & Laptop Retail Shop',
    city: '',
    phone: '',
    whatsapp: '',
    email: '',
  });
  const [errors, setErrors] = useState<TrialFormErrors>({});
  const [isSendingEmail, setIsSendingEmail] = useState<boolean>(false);
  const [emailSuccessRef, setEmailSuccessRef] = useState<string | null>(null);
  const [whatsappReadyBanner, setWhatsappReadyBanner] = useState<boolean>(false);
  const [botTrap, setBotTrap] = useState<string>('');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (lightboxIdx === null) return;
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        setNativeZoom(false);
      } else if (e.key === 'ArrowRight') {
        setNativeZoom(false);
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % edition.screenshots.length
        );
      } else if (e.key === 'ArrowLeft') {
        setNativeZoom(false);
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + edition.screenshots.length) % edition.screenshots.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIdx, edition.screenshots.length]);

  const activeShot = edition.screenshots[activeSlideIdx] || edition.screenshots[0];

  const openLightbox = (index: number) => {
    setNativeZoom(false);
    setLightboxIdx(index);
  };

  const handleFieldChange = (field: keyof TrialFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (emailSuccessRef) setEmailSuccessRef(null);
    if (whatsappReadyBanner) setWhatsappReadyBanner(false);
  };

  const validateForm = (): { valid: boolean; nextErrors: TrialFormErrors } => {
    const nextErrors: TrialFormErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!form.shopName.trim() || form.shopName.trim().length < 2) {
      nextErrors.shopName = 'Please enter your shop or company name.';
    }
    if (!form.businessCategory.trim()) {
      nextErrors.businessCategory = 'Please select or enter your shop type.';
    }
    if (!form.city.trim() || form.city.trim().length < 2) {
      nextErrors.city = 'Please enter your city.';
    }
    if (!form.phone.trim() || !isValidPhone(form.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (!form.whatsapp.trim() || !isValidPhone(form.whatsapp.trim())) {
      nextErrors.whatsapp = 'Please enter a valid WhatsApp number.';
    }
    if (!form.email.trim() || !isValidEmail(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    setErrors(nextErrors);
    return { valid: Object.keys(nextErrors).length === 0, nextErrors };
  };

  const buildFormattedMessage = (refCode?: string) => {
    const lines = [
      `*15-DAY FREE TRIAL REQUEST — EVONIX HISAAB PRO*`,
      refCode ? `*Reference ID:* ${refCode}` : null,
      `━━━━━━━━━━━━━━━━━━━━`,
      `*Full Name:* ${sanitizeInput(form.fullName.trim())}`,
      `*Shop / Company:* ${sanitizeInput(form.shopName.trim())}`,
      `*Shop Type:* ${sanitizeInput(form.businessCategory.trim())}`,
      `*City:* ${sanitizeInput(form.city.trim())}`,
      `*Phone Number:* ${sanitizeInput(form.phone.trim())}`,
      `*WhatsApp Number:* ${sanitizeInput(form.whatsapp.trim())}`,
      `*Email Address:* ${sanitizeInput(form.email.trim())}`,
      `*Software Edition:* ${edition.editionFieldValue}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `Please send the 15-day trial setup link and installation assistance.`,
    ].filter(Boolean);
    return lines.join('\n');
  };

  const buildWhatsAppHref = (refCode?: string) =>
    `https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(
      buildFormattedMessage(refCode)
    )}`;

  const buildMailtoHref = (refCode?: string) => {
    const subject = `[15-Day Trial Request${refCode ? ` ${refCode}` : ''}] ${edition.editionFieldValue} — ${form.shopName.trim()}`;
    return `mailto:${COMPANY_INFO.contact.email}?cc=evonixtec@gmail.com&subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(buildFormattedMessage(refCode).replace(/\*/g, ''))}`;
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (botTrap) return;
    const { valid } = validateForm();
    if (!valid) return;

    setIsSendingEmail(true);
    const refId = generateReferenceId();
    const recipient = COMPANY_INFO.contact.email || 'info@evonixtec.com';

    try {
      const existing = JSON.parse(localStorage.getItem('evonix_trial_requests') || '[]');
      existing.unshift({
        referenceId: refId,
        ...form,
        edition: edition.editionFieldValue,
        submittedAt: new Date().toISOString(),
      });
      localStorage.setItem('evonix_trial_requests', JSON.stringify(existing.slice(0, 30)));
    } catch {
      // Ignore storage quota issues
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);

      await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `[15-Day Trial Request ${refId}] ${edition.editionFieldValue} - ${sanitizeInput(form.shopName.trim())}`,
          _cc: 'evonixtec@gmail.com',
          _template: 'table',
          _captcha: 'false',
          _replyto: form.email.trim(),
          'Reference ID': refId,
          'Full Name': sanitizeInput(form.fullName.trim()),
          'Shop / Company Name': sanitizeInput(form.shopName.trim()),
          'Business Category / Shop Type': sanitizeInput(form.businessCategory.trim()),
          City: sanitizeInput(form.city.trim()),
          'Phone Number': sanitizeInput(form.phone.trim()),
          'WhatsApp Number': sanitizeInput(form.whatsapp.trim()),
          'Email Address': sanitizeInput(form.email.trim()),
          'Software Edition': edition.editionFieldValue,
          'Source Page': edition.canonicalPath,
          'Submitted At': new Date().toLocaleString(),
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
    } catch {
      // Non-blocking fallback
    } finally {
      setIsSendingEmail(false);
      setEmailSuccessRef(refId);
    }
  };

  const isFormComplete =
    form.fullName.trim().length >= 2 &&
    form.shopName.trim().length >= 2 &&
    form.businessCategory.trim().length >= 2 &&
    form.city.trim().length >= 2 &&
    isValidPhone(form.phone.trim()) &&
    isValidPhone(form.whatsapp.trim()) &&
    isValidEmail(form.email.trim());

  const handleWhatsAppLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (botTrap) {
      e.preventDefault();
      return;
    }
    const { valid } = validateForm();
    if (!valid) {
      e.preventDefault();
      return;
    }
    setWhatsappReadyBanner(true);
  };

  const scrollToSection = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-white text-slate-900 font-sans">
      {/* 1. Breadcrumb Bar */}
      <div className="bg-[#FAFAF9] border-b border-slate-200/80 pt-24 pb-3.5 px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="max-w-7xl mx-auto flex flex-wrap items-center gap-2 text-xs text-slate-500"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePage('home');
            }}
            className="hover:text-[#C81E1E] transition-colors cursor-pointer"
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/services/erp-pos-software"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePage('erp-pos-software');
            }}
            className="hover:text-[#C81E1E] transition-colors cursor-pointer"
          >
            ERP &amp; Offline POS
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-slate-900">{edition.shortTitle}</span>
        </nav>
      </div>

      {/* 2. Flagship Hero + Crystal Gloss Studio Showcase */}
      <section className="bg-white border-b border-slate-200/80 pt-10 sm:pt-14 pb-14 sm:pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10 sm:space-y-12">
          {/* Executive Hero Copy */}
          <div className="max-w-4xl mx-auto space-y-5 sm:text-center">
            <div className="flex flex-wrap items-center sm:justify-center gap-2 text-xs font-semibold text-slate-600">
              <span className="text-[#C81E1E]">{edition.categoryBadge}</span>
              <span aria-hidden="true">·</span>
              <span>Windows 10 &amp; 11</span>
              <span aria-hidden="true">·</span>
              <span>15-Day Free Trial</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-semibold text-slate-950 tracking-tight leading-[1.08] sm:text-center">
              {edition.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl mx-auto sm:text-center">
              {edition.subtitle}
            </p>

            <div className="flex flex-wrap items-center sm:justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection('trial-request-form')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
              >
                <span>Request 15-Day Free Trial</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('edition-screenshots')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#FAFAF9] hover:bg-slate-100 text-slate-900 border border-slate-200 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Monitor className="w-4 h-4 text-[#C81E1E]" />
                <span>Inspect All 5 Screens</span>
              </button>
            </div>
          </div>

          {/* Crystal Gloss Hero Desktop Display Stage */}
          <div className="crystal-stage rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 border border-slate-800/90 shadow-2xl">
            {/* Top Studio Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 sm:pb-6">
              <div className="space-y-0.5 text-left">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {activeShot.number} / 0{edition.screenshots.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-300">{activeShot.moduleArea}</span>
                  <span aria-hidden="true">·</span>
                  <span>1920 × 1032 Native Desktop Capture</span>
                </div>
                <p className="text-sm sm:text-base font-semibold text-white">
                  {activeShot.shortTitle}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlideIdx(
                      (prev) =>
                        (prev - 1 + edition.screenshots.length) % edition.screenshots.length
                    )
                  }
                  aria-label="Previous screenshot"
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlideIdx((prev) => (prev + 1) % edition.screenshots.length)
                  }
                  aria-label="Next screenshot"
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openLightbox(activeSlideIdx)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Full 1920p Zoom</span>
                </button>
              </div>
            </div>

            {/* Crystal Glass Bezel + Specular Gloss Display */}
            <div className="crystal-glass-bezel">
              <button
                type="button"
                onClick={() => openLightbox(activeSlideIdx)}
                aria-label={`Open full 1920p crystal view: ${activeShot.caption}`}
                className="group crystal-screen-viewport w-full aspect-[1920/1032] block cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                {failedImages[activeShot.id] ? (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-slate-300 p-6 gap-2">
                    <Monitor className="w-8 h-8 text-slate-400" />
                    <span className="text-sm font-semibold">{activeShot.shortTitle}</span>
                  </div>
                ) : (
                  <img
                    src={activeShot.src}
                    alt={activeShot.alt}
                    loading="eager"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [activeShot.id]: true }))
                    }
                    className="crystal-screen-img"
                  />
                )}
                {/* Optical Crystal Glass Gloss & Interactive Specular Sweep */}
                <span aria-hidden="true" className="crystal-gloss-overlay" />
                <span aria-hidden="true" className="crystal-gloss-sweep" />
              </button>
            </div>

            {/* Active Caption + 5 Direct Module Switcher Tabs */}
            <div className="pt-5 sm:pt-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 text-left">
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-3xl">
                  {activeShot.caption}
                </p>
                <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">
                  Click screen for 1:1 native pixel zoom
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Select Evonix Hisaab Pro module screenshot"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5"
              >
                {edition.screenshots.map((shot, idx) => {
                  const isActive = idx === activeSlideIdx;
                  return (
                    <button
                      key={shot.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveSlideIdx(idx)}
                      className={`text-left px-3.5 py-3 rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-white text-slate-950 border-white shadow-lg'
                          : 'bg-white/[0.06] text-slate-200 border-white/10 hover:bg-white/[0.12] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[11px] font-semibold tabular-nums ${
                            isActive ? 'text-[#C81E1E]' : 'text-slate-400'
                          }`}
                        >
                          {shot.number}
                        </span>
                        <span
                          className={`text-[11px] truncate ${
                            isActive ? 'text-slate-500' : 'text-slate-400'
                          }`}
                        >
                          {shot.moduleArea}
                        </span>
                      </div>
                      <div className="text-xs font-semibold mt-1 truncate">
                        {shot.shortTitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4-Column Full-Width Spec & Trust Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-2">
            <div className="bg-[#FAFAF9] border border-slate-200/90 rounded-xl p-4 sm:p-5 text-left space-y-1">
              <div className="font-mono text-lg sm:text-xl font-semibold text-slate-950 tabular-nums">
                100% Offline
              </div>
              <p className="text-xs text-slate-600 leading-snug">
                Zero internet lag at billing counter with daily auto-backup
              </p>
            </div>
            <div className="bg-[#FAFAF9] border border-slate-200/90 rounded-xl p-4 sm:p-5 text-left space-y-1">
              <div className="font-mono text-lg sm:text-xl font-semibold text-slate-950 tabular-nums">
                58 / 80mm / A4
              </div>
              <p className="text-xs text-slate-600 leading-snug">
                Instant thermal receipts, QR check &amp; 1-click WhatsApp PDF
              </p>
            </div>
            <div className="bg-[#FAFAF9] border border-slate-200/90 rounded-xl p-4 sm:p-5 text-left space-y-1">
              <div className="font-mono text-lg sm:text-xl font-semibold text-slate-950 tabular-nums">
                Serial &amp; Lots
              </div>
              <p className="text-xs text-slate-600 leading-snug">
                Laptop S/N warranty tracking &amp; bulk container lot splitting
              </p>
            </div>
            <div className="bg-[#FAFAF9] border border-slate-200/90 rounded-xl p-4 sm:p-5 text-left space-y-1">
              <div className="font-mono text-lg sm:text-xl font-semibold text-[#C81E1E] tabular-nums">
                15-Day Trial
              </div>
              <p className="text-xs text-slate-600 leading-snug">
                Guided AnyDesk install with your shop logo &amp; thermal printer
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Full-Clarity Module-by-Module Crystal Gallery (Large 2-Column Showcase) */}
      <section
        id="edition-screenshots"
        className="bg-[#FAFAF9] border-b border-slate-200/80 py-16 sm:py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 text-left">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#C81E1E]">
                01. Live Windows Desktop Screens
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-950 tracking-tight">
                Every core workflow captured in full HD clarity
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Click any crystal frame below to open the 1:1 native 1920px inspector and check every receipt line, serial column, and Khata figure up close.
              </p>
            </div>
            <div className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
              5 Real Screens · 1920 × 1032 PNG
            </div>
          </div>

          {/* Balanced 2-Column Executive Grid (5 Large Crystal Frames + 1 Concierge Card) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {edition.screenshots.map((shot, idx) => (
              <article
                key={shot.id}
                className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm"
              >
                {/* Crystal Gloss Framed Preview Header */}
                <div className="crystal-stage p-3.5 sm:p-5">
                  <div className="crystal-glass-bezel-sm">
                    <button
                      type="button"
                      onClick={() => openLightbox(idx)}
                      aria-label={`Inspect ${shot.shortTitle} at full 1920p resolution`}
                      className="group crystal-screen-viewport w-full aspect-[1920/1032] block cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                    >
                      {failedImages[shot.id] ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-slate-300 p-4 gap-2">
                          <Monitor className="w-6 h-6 text-slate-400" />
                          <span className="text-xs font-semibold">{shot.shortTitle}</span>
                        </div>
                      ) : (
                        <img
                          src={shot.src}
                          alt={shot.alt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [shot.id]: true }))
                          }
                          className="crystal-screen-img"
                        />
                      )}
                      <span aria-hidden="true" className="crystal-gloss-overlay" />
                      <span aria-hidden="true" className="crystal-gloss-sweep" />
                    </button>
                  </div>
                </div>

                {/* Editorial Details Body */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5 text-left">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-[#C81E1E] tabular-nums">
                        Screen {shot.number}
                      </span>
                      <span>{shot.moduleArea}</span>
                    </div>

                    <h3 className="text-lg font-semibold text-slate-950 leading-snug">
                      {shot.shortTitle}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {shot.summary}
                    </p>

                    <ul className="space-y-1.5 pt-1">
                      {shot.keyDetails.map((detail) => (
                        <li
                          key={detail}
                          className="flex items-start gap-2 text-xs text-slate-700"
                        >
                          <Check className="w-3.5 h-3.5 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openLightbox(idx)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-[#C81E1E] transition-colors cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5 text-[#C81E1E]" />
                      <span>Inspect Full 1920p</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveSlideIdx(idx);
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                      className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                    >
                      Load in Hero Display
                    </button>
                  </div>
                </div>
              </article>
            ))}

            {/* 6th Balanced Grid Card: Direct Live Demo & Custom Walk-Through Prompt */}
            <div className="crystal-stage rounded-2xl p-6 sm:p-8 border border-slate-800 flex flex-col justify-between gap-8 text-left text-white">
              <div className="space-y-4">
                <p className="text-xs font-semibold text-red-400">
                  Live AnyDesk Walkthrough
                </p>
                <h3 className="text-2xl font-semibold text-white leading-snug">
                  Want to test your own laptop lots, serial numbers &amp; thermal printer?
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Skip guesswork. Request the 15-day Windows trial and our engineer will install it on your counter PC, set your shop logo on 80mm receipts, and walk you through Khata &amp; Container Lot splitting live.
                </p>

                <ul className="space-y-2.5 pt-2 text-sm text-slate-200">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Works offline on any standard Windows 10 or 11 desktop</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>No credit card or forced auto-download required</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Direct WhatsApp &amp; phone support on {COMPANY_INFO.contact.whatsappDisplay}</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('trial-request-form')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Request 15-Day Trial</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={`tel:${COMPANY_INFO.contact.phoneRaw}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-colors whitespace-nowrap"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span className="font-mono text-xs">{COMPANY_INFO.contact.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Architecture & Key Highlights (Asymmetric Editorial Bento Grid) */}
      <section className="bg-white border-b border-slate-200/80 py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10 text-left">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-6 space-y-2">
              <p className="text-xs font-semibold text-[#C81E1E]">
                02. Built for Computer Shops &amp; Importers
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-950 tracking-tight">
                Five counter-ready engines built into one Windows desktop app
              </h2>
            </div>
            <p className="lg:col-span-6 text-sm sm:text-base text-slate-600 leading-relaxed">
              {edition.overview}
            </p>
          </div>

          {/* Asymmetric 2 + 3 Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            {edition.highlights.map((hl, idx) => {
              const IconComp = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
              const isWide = idx < 2;
              return (
                <div
                  key={hl.title}
                  className={`${
                    isWide ? 'md:col-span-3' : 'md:col-span-2'
                  } bg-[#FAFAF9] border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between gap-4`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#C81E1E]">
                      <IconComp className="w-4 h-4" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold text-slate-950 leading-snug">
                      {hl.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {hl.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Clean Plug-and-Play Hardware Compatibility Line */}
          <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">Ready Hardware Support:</span>
            <div className="flex flex-wrap items-center gap-2">
              <span>80mm &amp; 58mm Thermal Printers</span>
              <span aria-hidden="true">·</span>
              <span>USB / Wireless Barcode Scanners</span>
              <span aria-hidden="true">·</span>
              <span>Cash Drawers</span>
              <span aria-hidden="true">·</span>
              <span>A4 / A5 Laser Printers</span>
              <span aria-hidden="true">·</span>
              <span>Windows 10 &amp; 11</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Mandatory "Request 15-Day Free Trial / Demo" Form (2-Column Executive Concierge Layout) */}
      <section
        id="trial-request-form"
        className="bg-[#FAFAF9] border-b border-slate-200/80 py-16 sm:py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto space-y-8 text-left">
          <div className="max-w-3xl space-y-2.5">
            <p className="text-xs font-semibold text-[#C81E1E]">
              03. 15-Day Free Trial &amp; Guided Installation
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-950 tracking-tight">
              Request Your 15-Day Free Trial &amp; Live Demo
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Fill in your shop details below and send us your request via Email or WhatsApp. Our team will send you the trial setup link and assist you with installation.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left 4-Col: Dark Crystal Onboarding Concierge Card */}
            <aside className="lg:col-span-4 crystal-stage rounded-2xl p-6 sm:p-8 border border-slate-800 text-white flex flex-col justify-between gap-8">
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-red-400">How Trial Activation Works</p>
                  <h3 className="text-lg font-semibold text-white">
                    Simple 3-step setup on your shop PC
                  </h3>
                </div>

                <ol className="space-y-5">
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-red-400 mt-0.5 tabular-nums">
                      01.
                    </span>
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-white">Send shop details</div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Submit via Email or 1-click WhatsApp using the form.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-red-400 mt-0.5 tabular-nums">
                      02.
                    </span>
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-white">
                        Receive your trial link
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Our team verifies your shop and shares the Windows installer link.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-red-400 mt-0.5 tabular-nums">
                      03.
                    </span>
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-white">
                        Free guided AnyDesk setup
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        We configure your thermal printer, shop header, and opening items.
                      </p>
                    </div>
                  </li>
                </ol>
              </div>

              <div className="pt-6 border-t border-white/10 space-y-3">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Got a question? Call or WhatsApp our desk during business hours.
                </p>
                <div className="space-y-1.5 text-xs">
                  <a
                    href={`https://wa.me/${COMPANY_INFO.contact.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-mono font-semibold"
                  >
                    <WhatsAppBadgeIcon className="w-4 h-4 shrink-0" />
                    <span>{COMPANY_INFO.contact.whatsappDisplay}</span>
                  </a>
                  <a
                    href={`mailto:${COMPANY_INFO.contact.emails.support}`}
                    className="flex items-center gap-2 text-slate-300 hover:text-white"
                  >
                    <Mail className="w-4 h-4 shrink-0 text-slate-400" />
                    <span>Support: {COMPANY_INFO.contact.emails.support}</span>
                  </a>
                </div>
              </div>
            </aside>

            {/* Right 8-Col: Crisp White Mandatory Form */}
            <form
              onSubmit={handleSendEmail}
              noValidate
              className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6"
            >
              {/* Anti-bot honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={botTrap}
                onChange={(e) => setBotTrap(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* 1. Full Name */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="trial-full-name"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Your Full Name <span className="text-[#C81E1E]">*</span>
                  </label>
                  <input
                    id="trial-full-name"
                    type="text"
                    required
                    placeholder="e.g., Usman Tariq"
                    value={form.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAF9] focus:bg-white border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/20 focus:border-[#C81E1E] transition-colors ${
                      errors.fullName ? 'border-[#C81E1E]' : 'border-slate-200'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="text-xs text-[#C81E1E] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                {/* 2. Shop / Company Name */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="trial-shop-name"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Shop / Company Name <span className="text-[#C81E1E]">*</span>
                  </label>
                  <input
                    id="trial-shop-name"
                    type="text"
                    required
                    placeholder="e.g., Al-Madina Computers & Printers"
                    value={form.shopName}
                    onChange={(e) => handleFieldChange('shopName', e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAF9] focus:bg-white border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/20 focus:border-[#C81E1E] transition-colors ${
                      errors.shopName ? 'border-[#C81E1E]' : 'border-slate-200'
                    }`}
                  />
                  {errors.shopName && (
                    <p className="text-xs text-[#C81E1E] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.shopName}</span>
                    </p>
                  )}
                </div>

                {/* 3. Business Category / Shop Type */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="trial-shop-type"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Business Category / Shop Type <span className="text-[#C81E1E]">*</span>
                  </label>
                  <select
                    id="trial-shop-type"
                    required
                    value={form.businessCategory}
                    onChange={(e) => handleFieldChange('businessCategory', e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAF9] focus:bg-white border text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/20 focus:border-[#C81E1E] transition-colors ${
                      errors.businessCategory ? 'border-[#C81E1E]' : 'border-slate-200'
                    }`}
                  >
                    {edition.shopTypeOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.businessCategory && (
                    <p className="text-xs text-[#C81E1E] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.businessCategory}</span>
                    </p>
                  )}
                </div>

                {/* 4. City */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="trial-city"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    City <span className="text-[#C81E1E]">*</span>
                  </label>
                  <input
                    id="trial-city"
                    type="text"
                    required
                    placeholder="e.g., Sialkot, Lahore, Dubai, Rawalpindi"
                    value={form.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAF9] focus:bg-white border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/20 focus:border-[#C81E1E] transition-colors ${
                      errors.city ? 'border-[#C81E1E]' : 'border-slate-200'
                    }`}
                  />
                  {errors.city && (
                    <p className="text-xs text-[#C81E1E] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.city}</span>
                    </p>
                  )}
                </div>

                {/* 5. Phone Number */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="trial-phone"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Phone Number <span className="text-[#C81E1E]">*</span>
                  </label>
                  <input
                    id="trial-phone"
                    type="tel"
                    required
                    placeholder="e.g., +92 300 1234567"
                    value={form.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAF9] focus:bg-white border text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/20 focus:border-[#C81E1E] transition-colors ${
                      errors.phone ? 'border-[#C81E1E]' : 'border-slate-200'
                    }`}
                  />
                  {errors.phone && (
                    <p className="text-xs text-[#C81E1E] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>

                {/* 6. WhatsApp Number (with visible green WhatsApp icon) */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="trial-whatsapp"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-800"
                  >
                    <WhatsAppBadgeIcon className="w-4 h-4 text-[#16A34A]" />
                    <span>
                      WhatsApp Number <span className="text-[#C81E1E]">*</span>
                    </span>
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#16A34A]">
                      <WhatsAppBadgeIcon className="w-4 h-4" />
                    </span>
                    <input
                      id="trial-whatsapp"
                      type="tel"
                      required
                      placeholder="e.g., +92 326 3240002"
                      value={form.whatsapp}
                      onChange={(e) => handleFieldChange('whatsapp', e.target.value)}
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAFAF9] focus:bg-white border text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20 focus:border-[#16A34A] transition-colors ${
                        errors.whatsapp ? 'border-[#C81E1E]' : 'border-slate-200'
                      }`}
                    />
                  </div>
                  {errors.whatsapp && (
                    <p className="text-xs text-[#C81E1E] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.whatsapp}</span>
                    </p>
                  )}
                </div>

                {/* 7. Email Address */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="trial-email"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Email Address <span className="text-[#C81E1E]">*</span>
                  </label>
                  <input
                    id="trial-email"
                    type="email"
                    required
                    placeholder="e.g., owner@yourshop.com"
                    value={form.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAF9] focus:bg-white border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C81E1E]/20 focus:border-[#C81E1E] transition-colors ${
                      errors.email ? 'border-[#C81E1E]' : 'border-slate-200'
                    }`}
                  />
                  {errors.email && (
                    <p className="text-xs text-[#C81E1E] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                {/* 8. Software Edition (Pre-filled Read-Only) */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="trial-edition"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-800"
                  >
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Software Edition (Pre-Selected)</span>
                  </label>
                  <input
                    id="trial-edition"
                    type="text"
                    readOnly
                    value={edition.editionFieldValue}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Confirmation Banner after Email Submission */}
              {emailSuccessRef && (
                <div
                  role="status"
                  className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-emerald-900">
                        Thank you! Your trial request has been received. Our team will send your trial link shortly.
                      </p>
                      <p className="text-xs text-emerald-800">
                        Reference ID:{' '}
                        <span className="font-mono font-semibold">{emailSuccessRef}</span> · Sent to{' '}
                        {COMPANY_INFO.contact.email}. Need an instant reply? Send the same details on WhatsApp below.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pl-7">
                    <a
                      href={buildWhatsAppHref(emailSuccessRef)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline underline-offset-4"
                    >
                      <WhatsAppBadgeIcon className="w-3.5 h-3.5 text-[#16A34A]" />
                      <span>Also send on WhatsApp ({COMPANY_INFO.contact.whatsappDisplay})</span>
                    </a>
                    <a
                      href={buildMailtoHref(emailSuccessRef)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 underline underline-offset-4"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Open copy in Email app</span>
                    </a>
                  </div>
                </div>
              )}

              {whatsappReadyBanner && !emailSuccessRef && (
                <div
                  role="status"
                  className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-emerald-900">
                    WhatsApp opened with all your shop details pre-filled for{' '}
                    <span className="font-mono font-semibold">
                      {COMPANY_INFO.contact.whatsappDisplay}
                    </span>
                    . Tap Send in WhatsApp and our team will share your 15-day trial link shortly.
                  </p>
                </div>
              )}

              {/* Two Clear Submit Buttons */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="submit"
                    disabled={isSendingEmail}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#A6171E] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>{isSendingEmail ? 'Sending Request...' : 'Send Request via Email'}</span>
                  </button>

                  <a
                    href={isFormComplete ? buildWhatsAppHref() : '#trial-request-form'}
                    target={isFormComplete ? '_blank' : undefined}
                    rel={isFormComplete ? 'noopener noreferrer' : undefined}
                    onClick={handleWhatsAppLinkClick}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    <WhatsAppBadgeIcon className="w-4 h-4 shrink-0" />
                    <span>Send Request via WhatsApp</span>
                  </a>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#C81E1E] shrink-0" />
                    <span>
                      Manual verification · No auto-download · Guided setup via WhatsApp or AnyDesk
                    </span>
                  </span>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 6. Other Evonix Hisaab Pro Industry Editions (Reusable Expansion Grid) */}
      <section className="bg-white py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8 text-left">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#C81E1E]">
                04. Evonix Hisaab Pro Industry Editions
              </p>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-950 tracking-tight">
                More industry editions built on the same offline Windows engine
              </h2>
            </div>

            <a
              href="/services/erp-pos-software#hisaab-pro-pricing"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePage('erp-pos-software');
                setTimeout(() => {
                  document.getElementById('hisaab-pro-pricing')?.scrollIntoView({ behavior: 'smooth' });
                }, 80);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C81E1E] hover:underline whitespace-nowrap shrink-0"
            >
              <span>View Pakistan POS Plans (Rs 15,000 / Rs 38,000)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {UPCOMING_HISAAB_EDITIONS.map((item) => (
              <div
                key={item.name}
                className="bg-[#FAFAF9] border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-slate-950">{item.name}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.shortDesc}</p>
                </div>
                <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-slate-500">{item.status}</span>
                  <a
                    href="/services/erp-pos-software"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePage('erp-pos-software');
                    }}
                    className="font-semibold text-[#C81E1E] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Preview</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Studio Fullscreen Crystal Lightbox Modal (Fit vs 100% Native 1920px Inspector) */}
      {lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full resolution crystal screenshot viewer"
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md p-3 sm:p-6 flex flex-col items-center justify-center gap-3"
          onClick={() => {
            setLightboxIdx(null);
            setNativeZoom(false);
          }}
        >
          <div
            className="w-full max-w-7xl crystal-stage rounded-2xl overflow-hidden border border-white/15 shadow-2xl flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Lightbox Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-slate-950/70 border-b border-white/10">
              <div className="text-xs sm:text-sm font-semibold text-white truncate max-w-2xl">
                <span className="font-mono text-red-400 mr-2 tabular-nums">
                  {edition.screenshots[lightboxIdx].number}.
                </span>
                {edition.screenshots[lightboxIdx].caption}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setNativeZoom((z) => !z)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  {nativeZoom ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5" />
                      <span>Fit Screen</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>100% Native 1920p</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNativeZoom(false);
                    setLightboxIdx(
                      (lightboxIdx - 1 + edition.screenshots.length) %
                        edition.screenshots.length
                    );
                  }}
                  aria-label="Previous screenshot"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNativeZoom(false);
                    setLightboxIdx((lightboxIdx + 1) % edition.screenshots.length);
                  }}
                  aria-label="Next screenshot"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxIdx(null);
                    setNativeZoom(false);
                  }}
                  aria-label="Close full size view"
                  className="p-1.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Viewport: Fit Crystal Display or 100% Native 1920px Scrollable Canvas */}
            <div className="flex-1 overflow-auto p-3 sm:p-6">
              {nativeZoom ? (
                <div className="inline-block min-w-[1920px]">
                  <img
                    src={edition.screenshots[lightboxIdx].src}
                    alt={edition.screenshots[lightboxIdx].alt}
                    referrerPolicy="no-referrer"
                    className="w-[1920px] h-auto block rounded-lg shadow-2xl"
                  />
                </div>
              ) : (
                <div className="crystal-glass-bezel max-w-6xl mx-auto">
                  <div className="crystal-screen-viewport w-full aspect-[1920/1032]">
                    <img
                      src={edition.screenshots[lightboxIdx].src}
                      alt={edition.screenshots[lightboxIdx].alt}
                      referrerPolicy="no-referrer"
                      className="crystal-screen-img"
                    />
                    <span aria-hidden="true" className="crystal-gloss-overlay" />
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Quick Switcher Bar */}
            <div className="px-4 sm:px-6 py-3 bg-slate-950/80 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {edition.screenshots.map((shot, i) => (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => {
                      setNativeZoom(false);
                      setLightboxIdx(i);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      i === lightboxIdx
                        ? 'bg-white text-slate-950 font-semibold'
                        : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    {shot.number}. {shot.shortTitle}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[11px] text-slate-400">
                Use ← → keys to switch · Esc to close
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HisaabEditionShowcasePage;

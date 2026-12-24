import React from 'react';
import { COMPANY_INFO } from '../data/content';
import { getMainAgencyDomainUrl, getToolsDomainUrl, getStoreDomainUrl, isStoreSubdomain } from '../lib/domainUtils';
import { STORE_CATEGORIES } from '../data/storeCategories';
import { HARDWARE_STORE_BLOGS } from '../data/blogs';
import { SectionId } from '../types';
import { EvonixLogo } from './EvonixLogo';
import {
  Globe,
  MapPin,
  Mail,
  Phone,
  MessageSquare,
  ArrowUp,
  ArrowRight,
  ShieldCheck,
  ExternalLink,
  Wrench,
  Cpu,
  Building2,
  Briefcase,
  BookOpen,
  CalendarDays,
} from 'lucide-react';
import {
  SITE_LAST_UPDATED_ISO,
  formatSiteLastUpdated,
  getSiteCopyrightYear,
} from '../data/siteMeta';

interface FooterProps {
  onNavigate: (section: SectionId | string, subTarget?: string) => void;
  onOpenQuote: () => void;
  onOpenPolicy?: (type: 'privacy' | 'terms' | 'refund' | 'mobile' | 'matrix' | 'disclaimer') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenQuote, onOpenPolicy }) => {
  const isStoreHost = isStoreSubdomain();

  const navigateStoreClean = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialLinks = [
    {
      name: 'LinkedIn',
      url: COMPANY_INFO.contact.socials?.linkedin || 'https://www.linkedin.com/company/evonix-technologies',
      label: 'LinkedIn Profile',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      ),
    },
    {
      name: 'Facebook',
      url: COMPANY_INFO.contact.socials?.facebook || 'https://www.facebook.com/profile.php?id=61595290703138',
      label: 'Facebook Page',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
        </svg>
      ),
    },
    {
      name: 'Instagram',
      url: COMPANY_INFO.contact.socials?.instagram || 'https://www.instagram.com/evonixtechnologies',
      label: 'Instagram Showcase',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      ),
    },
    {
      name: 'WhatsApp',
      url: COMPANY_INFO.contact.socials?.whatsapp || 'https://wa.me/923263240002',
      label: 'Direct WhatsApp Chat',
      icon: <MessageSquare className="w-4 h-4" />,
    },
  ];

  return (
    <footer
      id="main-footer"
      className="bg-[#111827] text-slate-300 border-t border-slate-800 pt-16 pb-12 selection:bg-[#C81E1E] selection:text-white print:hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 1. Top Desk Inquiry Row */}
        <div className="pb-10 border-b border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2">
            <p className="text-xs font-medium text-slate-400">
              Engineering Desk · Kotli Behram, Khadim Ali Road, St. 3, Sialkot · Registered with Sialkot Chamber of Commerce
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
              {COMPANY_INFO.tagline1}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Got a question? Call or WhatsApp our Sialkot engineering desk during business hours for ERP, POS, and web consultations.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3 w-full">
            <button
              onClick={onOpenQuote}
              className="w-full sm:w-auto px-5 py-3 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Get Free Consultation</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={`https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent('Hello Evonix Technologies, I need IT support in Sialkot.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 font-medium text-xs border border-white/10 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5 text-slate-300" />
              <span>WhatsApp: +{COMPANY_INFO.contact.whatsappDisplay}</span>
            </a>
          </div>
        </div>

        {/* 2. Main 5-Column Directory */}
        <div className="py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 text-xs">
          {/* Column 1: Brand & Credentials */}
          <div className="lg:col-span-4 space-y-4">
            <EvonixLogo size="md" forceTheme="dark" />
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm mt-3">
              Evonix Technologies builds enterprise software, Evonix Hisaab Pro POS, and industrial export ERP systems from Sialkot, Pakistan to Dubai, UAE and global markets.
            </p>

            <div className="space-y-1.5 pt-1 text-[11px] text-slate-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span>Sialkot HQ · Local On-Site &amp; Remote Support</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span>Pakistan &amp; UAE Operations</span>
              </div>
            </div>

            <div className="pt-2">
              <span className="text-[11px] font-medium text-slate-400 block mb-2">
                Official Channels
              </span>
              <div className="flex items-center gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="p-2.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-center cursor-pointer"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Core Services (or Hardware Categories on store.evonixtec.com) */}
          <nav className="lg:col-span-2 space-y-3" aria-label={isStoreHost ? 'Store Hardware Categories Navigation' : 'Footer Core Services Navigation'}>
            <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-slate-300" />
              <span>{isStoreHost ? 'Hardware Store' : 'Core Services'}</span>
            </h3>
            {isStoreHost ? (
              <ul className="space-y-2 text-slate-200">
                <li>
                  <a
                    href="/"
                    onClick={(e) => navigateStoreClean(e, '/')}
                    className="text-white hover:text-red-300 transition-colors text-left cursor-pointer block font-semibold"
                  >
                    All Hardware Units
                  </a>
                </li>
                {STORE_CATEGORIES.map((cat) => (
                  <li key={cat.slug}>
                    <a
                      href={`/${cat.slug}`}
                      onClick={(e) => navigateStoreClean(e, `/${cat.slug}`)}
                      className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                    >
                      {cat.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="/locations/sialkot/pos-hardware"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('sialkot-pos-hardware');
                    }}
                    className="text-white hover:text-red-300 transition-colors text-left cursor-pointer block font-medium"
                  >
                    Sialkot POS Hardware Depot
                  </a>
                </li>
              </ul>
            ) : (
              <ul className="space-y-2 text-slate-200">
                <li className="text-white">
                  <a
                    href="/products"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('products');
                    }}
                    className="text-white hover:text-red-300 transition-colors text-left cursor-pointer block font-semibold"
                  >
                    Our Products (7 Editions · 45 Systems)
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/services"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('services');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Software Services
                  </a>
                </li>
                <li className="text-white">
                  <a
                    href="/services/custom-software-development"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('custom-software-development');
                    }}
                    className="text-white hover:text-red-300 transition-colors text-left cursor-pointer block font-medium"
                  >
                    Custom Software Dev
                  </a>
                </li>
                <li className="text-white">
                  <a
                    href="/services/erp-pos-software"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('erp-pos-software');
                    }}
                    className="text-white hover:text-red-300 transition-colors text-left cursor-pointer block font-medium"
                  >
                    ERP &amp; Offline POS
                  </a>
                </li>
                <li className="text-white">
                  <a
                    href="/services/web-ecommerce-development"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('web-ecommerce-development');
                    }}
                    className="text-white hover:text-red-300 transition-colors text-left cursor-pointer block font-medium"
                  >
                    Web &amp; E-Commerce
                  </a>
                </li>
                <li className="text-white">
                  <a
                    href="/software-development-company-uae"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('software-development-company-uae');
                    }}
                    className="text-white hover:text-red-300 transition-colors text-left cursor-pointer block font-medium"
                  >
                    UAE Software Partner
                  </a>
                </li>
                <li className="text-white">
                  <a
                    href="/evonix-hisaab-pro"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('topical-cluster', 'evonix-hisaab-pro');
                    }}
                    className="text-white hover:text-red-300 transition-colors text-left cursor-pointer block font-medium"
                  >
                    Evonix Hisaab Pro POS
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/accounting-software-pakistan"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('topical-cluster', 'accounting-software-pakistan');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Accounting Software Pakistan
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/uae-vat-pos-software"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('topical-cluster', 'uae-vat-pos-software');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    UAE VAT POS Software
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/sialkot-industrial-export-erp"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('topical-cluster', 'sialkot-industrial-export-erp');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Sialkot Export ERP Software
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/leather-erp-sialkot"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('topical-cluster', 'leather-erp-sialkot');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Leather ERP Software
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('tools');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Business Tools
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href={getStoreDomainUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-200 hover:text-white transition-colors text-left block"
                  >
                    Hardware &amp; POS Store
                  </a>
                </li>
              </ul>
            )}
          </nav>

          {/* Column 3: Web Tools Hub (External canonical URLs when on store.evonixtec.com) */}
          <nav className="lg:col-span-2 space-y-3" aria-label="Footer Business Tools Navigation">
            <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-slate-300" />
              <span>Web Tools Hub</span>
            </h3>
            {isStoreHost ? (
              <ul className="space-y-2 text-slate-200">
                <li>
                  <a
                    href="https://tools.evonixtec.com/etsy-trend-finder"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-200 hover:text-white transition-colors text-left block"
                  >
                    Etsy Trend &amp; Keyword Finder
                  </a>
                </li>
                <li>
                  <a
                    href={getMainAgencyDomainUrl('/tools/etsy-fee-calculator')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-200 hover:text-white transition-colors text-left block"
                  >
                    Etsy Fee &amp; Profit Calculator
                  </a>
                </li>
                <li>
                  <a
                    href={getMainAgencyDomainUrl('/tools/ebay-fee-calculator')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-200 hover:text-white transition-colors text-left block"
                  >
                    eBay Fee &amp; Profit Calculator
                  </a>
                </li>
                <li>
                  <a
                    href={getMainAgencyDomainUrl('/tools/shopify-fee-calculator')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-200 hover:text-white transition-colors text-left block"
                  >
                    Shopify Fee &amp; Profit Calculator
                  </a>
                </li>
                <li>
                  <a
                    href={getMainAgencyDomainUrl('/tools/temu-seller-calculator')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-200 hover:text-white transition-colors text-left block"
                  >
                    Temu Seller Fee Calculator
                  </a>
                </li>
                <li>
                  <a
                    href={getMainAgencyDomainUrl('/tools/invoice-generator')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-200 hover:text-white transition-colors text-left block"
                  >
                    Free Online Invoice Generator
                  </a>
                </li>
                <li>
                  <a
                    href={getMainAgencyDomainUrl('/tools')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white hover:text-red-300 transition-colors text-left block font-medium"
                  >
                    All 27 Business Tools &rarr;
                  </a>
                </li>
              </ul>
            ) : (
              <ul className="space-y-2 text-slate-200">
                <li className="text-slate-200">
                  <a
                    href="https://tools.evonixtec.com/etsy-trend-finder"
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        onNavigate('etsy-trend-finder');
                      }
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Etsy Trend &amp; Keyword Finder
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/etsy-fee-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('etsy-fee-calculator');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Etsy Fee &amp; Profit Calculator
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/ebay-fee-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('ebay-fee-calculator');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    eBay Fee &amp; Profit Calculator
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/shopify-fee-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('shopify-fee-calculator');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Shopify Fee &amp; Profit Calculator
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/temu-seller-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('temu-seller-calculator');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Temu Seller Fee Calculator
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/depop-fee-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('depop-fee-calculator');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Depop Fee Calculator
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/poshmark-fee-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('poshmark-fee-calculator');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Poshmark Fee Calculator
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/mercari-fee-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('mercari-fee-calculator');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Mercari Fee Calculator
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/uk-vat-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('uk-vat-calculator');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    UK VAT Calculator
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/ebay-uk-fee-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('ebay-uk-fee-calculator');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    eBay UK Fee Calculator
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/eu-ioss-vat-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('eu-ioss-vat-calculator');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    EU IOSS VAT Calculator
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/installation-guide"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('installation-guide');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Evonix Hisaab Pro Installation &amp; Setup Guide
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/invoice-generator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('invoice');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Free Online Invoice Generator
                  </a>
                </li>

                <li className="text-slate-200">
                  <a
                    href="/tools/ai-trip-planner"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('ai-trip-planner');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    AI Trip Planner Engine
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/factory-network-tester"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('factory-network-tester');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Factory Network Tester
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/ecommerce-calculator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('ecommerce-calculator');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    E-Commerce Margin Calc
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/export-barcode-studio"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('export-barcode-studio');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    Export Barcode Studio
                  </a>
                </li>
                <li className="text-slate-200">
                  <a
                    href="/tools/schema-generator"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('schema-generator');
                    }}
                    className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                  >
                    JSON-LD Schema Generator
                  </a>
                </li>
              </ul>
            )}
          </nav>

          {/* Column 4: Portfolio & Guides */}
          <nav className="lg:col-span-2 space-y-4" aria-label="Footer Portfolio and Guides Navigation">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-slate-300" />
                <span>{isStoreHost ? 'Evonix Agency' : 'Client Portfolio'}</span>
              </h3>
              {isStoreHost ? (
                <ul className="space-y-1.5 text-slate-200">
                  <li>
                    <a
                      href={getMainAgencyDomainUrl('/products')}
                      className="text-white hover:text-red-300 transition-colors text-left block font-medium"
                    >
                      45 ERP &amp; POS Systems
                    </a>
                  </li>
                  <li>
                    <a
                      href={getMainAgencyDomainUrl('/services/erp-pos-software')}
                      className="text-slate-200 hover:text-white transition-colors text-left block"
                    >
                      Evonix Hisaab Pro POS
                    </a>
                  </li>
                  <li>
                    <a
                      href={getMainAgencyDomainUrl('/portfolio')}
                      className="text-slate-200 hover:text-white transition-colors text-left block"
                    >
                      Client Portfolio
                    </a>
                  </li>
                </ul>
              ) : (
                <ul className="space-y-1.5 text-slate-200">
                  <li className="text-white">
                    <a
                      href="/portfolio"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('portfolio');
                      }}
                      className="text-white hover:text-red-300 transition-colors text-left cursor-pointer block font-medium"
                    >
                      Client Portfolio
                    </a>
                  </li>
                  <li className="text-slate-200">
                    <a
                      href="/portfolio"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('portfolio');
                      }}
                      className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                    >
                      UAE &amp; Sialkot Case Studies
                    </a>
                  </li>
                  <li className="text-slate-200">
                    <a
                      href="/services/erp-pos-software"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('erp-pos-software');
                      }}
                      className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                    >
                      ERP &amp; Offline POS Software
                    </a>
                  </li>
                </ul>
              )}
            </div>

            <div className="space-y-2 pt-3 border-t border-white/10">
              <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-slate-300" />
                <span>{isStoreHost ? 'Hardware Repair Guides' : 'Technical Guides'}</span>
              </h3>
              {isStoreHost ? (
                <ul className="space-y-1.5 text-slate-200">
                  {HARDWARE_STORE_BLOGS.slice(0, 5).map((blog) => (
                    <li key={blog.slug}>
                      <a
                        href={`/blog/${blog.slug}`}
                        onClick={(e) => navigateStoreClean(e, `/blog/${blog.slug}`)}
                        className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                      >
                        {blog.title}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="space-y-1.5 text-slate-200">
                  <li className="text-white">
                    <a
                      href="/guides"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('guides');
                      }}
                      className="text-white hover:text-red-300 transition-colors text-left cursor-pointer block font-medium"
                    >
                      Retail Guides
                    </a>
                  </li>
                  <li className="text-[#ffffff]">
                    <a
                      href="/guidelines"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('guidelines');
                      }}
                      className="text-[#ffffff] hover:text-red-300 transition-colors text-left cursor-pointer block"
                    >
                      IT Guidelines
                    </a>
                  </li>
                  <li className="text-slate-200">
                    <a
                      href="/blog/high-performance-landing-pages-structure-speed-seo"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('guides', 'blog/high-performance-landing-pages-structure-speed-seo');
                      }}
                      className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                    >
                      Landing Page Speed &amp; SEO
                    </a>
                  </li>
                  <li className="text-slate-200">
                    <a
                      href="/blog/essential-elements-high-converting-b2b-portfolio-website"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('guides', 'blog/essential-elements-high-converting-b2b-portfolio-website');
                      }}
                      className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                    >
                      B2B Portfolio Essentials
                    </a>
                  </li>
                  <li className="text-slate-200">
                    <a
                      href="/blog/export-seo-ranking-first-page-google-daska-road-sialkot"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('guides', 'blog/export-seo-ranking-first-page-google-daska-road-sialkot');
                      }}
                      className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                    >
                      Sialkot Export SEO Guide
                    </a>
                  </li>
                  <li className="text-slate-200">
                    <a
                      href="/blog/cloud-database-migration-spreadsheets-to-sql"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('guides', 'blog/cloud-database-migration-spreadsheets-to-sql');
                      }}
                      className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                    >
                      Excel to PostgreSQL ERP Migration
                    </a>
                  </li>
                  <li className="text-slate-200">
                    <a
                      href="/sialkot-industrial-export-erp"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('topical-cluster', 'sialkot-industrial-export-erp');
                      }}
                      className="text-slate-200 hover:text-white transition-colors text-left cursor-pointer block"
                    >
                      Sialkot Industrial Export ERP
                    </a>
                  </li>
                </ul>
              )}
            </div>
          </nav>

          {/* Column 5: Headquarters & Contact Desk */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Headquarters</span>
            </h3>
            <div className="space-y-3 text-slate-300">
              <div className="p-3 rounded-lg bg-white/5 border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-white">
                  <span>Sialkot Engineering Hub</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {COMPANY_INFO.contact.address}
                </p>
                <p className="text-[10px] font-mono text-slate-300">
                  24/7 Enterprise SLA Desk
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <a
                  href={`tel:${COMPANY_INFO.contact.phoneRaw}`}
                  className="text-slate-200 hover:text-white font-medium transition-colors"
                >
                  {COMPANY_INFO.contact.phoneDisplay}
                </a>
              </div>

              <div className="flex items-start gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">
                    <span className="font-semibold text-slate-300">Sales/Info: </span>
                    <a
                      href={`mailto:${COMPANY_INFO.contact.emails.info}`}
                      className="text-slate-200 hover:text-white font-medium transition-colors"
                    >
                      {COMPANY_INFO.contact.emails.info}
                    </a>
                  </div>
                  <div className="text-xs text-slate-400">
                    <span className="font-semibold text-slate-300">Support: </span>
                    <a
                      href={`mailto:${COMPANY_INFO.contact.emails.support}`}
                      className="text-slate-200 hover:text-white font-medium transition-colors"
                    >
                      {COMPANY_INFO.contact.emails.support}
                    </a>
                  </div>
                  <div className="text-[11px] text-slate-400 flex flex-col gap-0.5 pt-0.5">
                    <a href={`mailto:${COMPANY_INFO.contact.emails.privacy}`} className="hover:text-white transition-colors">
                      Privacy: {COMPANY_INFO.contact.emails.privacy}
                    </a>
                    <a href={`mailto:${COMPANY_INFO.contact.emails.security}`} className="hover:text-white transition-colors">
                      Security: {COMPANY_INFO.contact.emails.security}
                    </a>
                  </div>
                </div>
              </div>

              <div>
                <a
                  href="/locations"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('locations');
                  }}
                  className="text-[11px] text-slate-300 hover:text-white font-medium transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>Regional Hubs</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Multi-Domain Ecosystem */}
        <div className="py-6 border-y border-white/10 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
            <h4 className="text-xs font-semibold text-white">
              Evonix Technologies Web Ecosystem
            </h4>
            <span className="text-xs text-slate-400">
              Synchronized multi-domain infrastructure
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href={getMainAgencyDomainUrl()}
              className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/25 transition-colors block"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  evonixtec.com
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  Main Agency
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                B2B Software Engineering, Web Development &amp; Enterprise AI Solutions
              </p>
            </a>

            <a
              href={getToolsDomainUrl()}
              className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/25 transition-colors block"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  evonixtec.com/tools
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  Free Workstation
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                27 Free E-Commerce, eBay, Etsy, Amazon FBA, CBM &amp; Export Fee Calculators
              </p>
            </a>

            <a
              href={getStoreDomainUrl()}
              className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/25 transition-colors block"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  store.evonixtec.com
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  Hardware Store
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                Certified IT Hardware, POS Billing Counters, Thermal Printers &amp; Laptops
              </p>
            </a>
          </div>
        </div>

        {/* 3B. Authentic Evonix Credentials Trust Strip */}
        <div
          aria-label="Evonix Technologies Credentials"
          className="mb-6 rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3.5"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-200">
              <ShieldCheck className="w-4 h-4 text-[#F87171] shrink-0" />
              <span className="font-medium">{COMPANY_INFO.registration}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-200">
              <Globe className="w-4 h-4 text-[#F87171] shrink-0" />
              <span className="font-medium">UAE &amp; Pakistan Operations</span>
            </div>
            <div className="flex items-center gap-2 text-slate-200">
              <Building2 className="w-4 h-4 text-[#F87171] shrink-0" />
              <span className="font-medium">FTA VAT 201 / PINT AE Ready</span>
            </div>
            <div className="flex items-center gap-2 text-slate-200">
              <Cpu className="w-4 h-4 text-[#F87171] shrink-0" />
              <span className="font-medium">Offline-First Architecture</span>
            </div>
          </div>
        </div>

        {/* 4. Legal Policies & Copyright */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            © {getSiteCopyrightYear()} {COMPANY_INFO.legalName} ({COMPANY_INFO.registration}). All rights reserved.{' '}
            <a
              href={COMPANY_INFO.contact.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white underline underline-offset-2 transition-colors"
            >
              {COMPANY_INFO.contact.address}
            </a>
          </div>

          <nav className="flex flex-wrap items-center gap-2.5 sm:gap-3" aria-label="Footer Quick Links Navigation">
            <a
              href={isStoreHost ? getMainAgencyDomainUrl('/about') : '/about'}
              onClick={(e) => {
                if (!isStoreHost) {
                  e.preventDefault();
                  onNavigate('about');
                }
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              About Evonix Technologies
            </a>
            {isStoreHost && (
              <>
                <span>·</span>
                <a
                  href="/hardware-repair"
                  onClick={(e) => navigateStoreClean(e, '/hardware-repair')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Hardware Repair
                </a>
              </>
            )}
            <span>·</span>
            <a
              href={isStoreHost ? getMainAgencyDomainUrl('/sialkot-industrial-export-erp') : '/sialkot-industrial-export-erp'}
              onClick={(e) => {
                if (!isStoreHost) {
                  e.preventDefault();
                  onNavigate('topical-cluster', 'sialkot-industrial-export-erp');
                }
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Sialkot Export ERP Software
            </a>
            <span>·</span>
            <a
              href={isStoreHost ? getMainAgencyDomainUrl('/guides') : '/guides'}
              onClick={(e) => {
                if (!isStoreHost) {
                  e.preventDefault();
                  onNavigate('guides');
                }
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Guides
            </a>
            <span>·</span>
            <a
              href={isStoreHost ? getMainAgencyDomainUrl('/tools/network-latency-tester') : '/tools/network-latency-tester'}
              onClick={(e) => {
                if (!isStoreHost) {
                  e.preventDefault();
                  onNavigate('factory-network-tester');
                }
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Network Ping
            </a>
            <span>·</span>
            <a
              href={isStoreHost ? getMainAgencyDomainUrl('/locations/wazirabad') : '/locations/wazirabad'}
              onClick={(e) => {
                if (!isStoreHost) {
                  e.preventDefault();
                  onNavigate('locations', 'wazirabad');
                }
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Wazirabad
            </a>
            <span>·</span>
            <a
              href={isStoreHost ? getMainAgencyDomainUrl('/locations/sambrial') : '/locations/sambrial'}
              onClick={(e) => {
                if (!isStoreHost) {
                  e.preventDefault();
                  onNavigate('locations', 'sambrial');
                }
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Sambrial
            </a>
            <span>·</span>
            <a
              href={isStoreHost ? getMainAgencyDomainUrl('/portfolio') : '/portfolio'}
              onClick={(e) => {
                if (!isStoreHost) {
                  e.preventDefault();
                  onNavigate('portfolio');
                }
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Portfolio
            </a>
            <span>·</span>
            <a
              href={isStoreHost ? getMainAgencyDomainUrl('/locations') : '/locations'}
              onClick={(e) => {
                if (!isStoreHost) {
                  e.preventDefault();
                  onNavigate('locations');
                }
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Locations
            </a>
            <span>·</span>
            <a
              href={isStoreHost ? getMainAgencyDomainUrl('/contact') : '/contact'}
              onClick={(e) => {
                if (!isStoreHost) {
                  e.preventDefault();
                  onNavigate('contact');
                }
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Contact
            </a>
            <span>·</span>
            {onOpenPolicy && (
              <>
                <button
                  onClick={() => onOpenPolicy('privacy')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
                <span>·</span>
                <button
                  onClick={() => onOpenPolicy('terms')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Terms of Service
                </button>
                <span>·</span>
                <button
                  onClick={() => onOpenPolicy('disclaimer')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Disclaimer
                </button>
                <span>·</span>
                <button
                  onClick={() => onOpenPolicy('refund')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Refund &amp; RMA
                </button>
                <span>·</span>
                <button
                  onClick={() => onOpenPolicy('mobile')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Google Play Policy
                </button>
                <span>·</span>
                <button
                  onClick={() => onOpenPolicy('matrix')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Data Safety Matrix
                </button>
                <span>·</span>
              </>
            )}
            <button
              onClick={() => onNavigate('admin')}
              className="hover:text-white text-slate-400 transition-colors inline-flex items-center gap-1 cursor-pointer"
              title="Protected Admin Security Console"
            >
              <ShieldCheck className="w-3 h-3" />
              <span>Admin Console</span>
            </button>
            <span>·</span>
            <button
              onClick={scrollToTop}
              className="p-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
              title="Back to Top"
              aria-label="Back to Top"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </nav>
        </div>

        {/* 5. Bottom Corner Last Updated Date */}
        <div className="mt-4 pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>
            Verified Evonix Technologies build · Sialkot, Pakistan
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-300 tabular-nums">
            <CalendarDays className="w-3.5 h-3.5 text-[#F87171] shrink-0" aria-hidden="true" />
            <span>Last updated:</span>
            <time dateTime={SITE_LAST_UPDATED_ISO} className="font-medium text-white">
              {formatSiteLastUpdated(SITE_LAST_UPDATED_ISO)}
            </time>
          </span>
        </div>
      </div>
    </footer>
  );
};

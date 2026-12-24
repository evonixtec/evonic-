import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  Factory,
  Globe,
  Layers,
  MessageSquare,
  Phone,
  Scissors,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/content';
import {
  PILLAR_CLUSTER_PAGES,
  TOPICAL_CLUSTER_BY_SLUG,
  TopicalClusterPageEntry,
} from '../../data/topicalClusters';
import { NavPageId } from '../../types';
import { LeatherTanneryWorkflowModule } from '../leather/LeatherTanneryWorkflowModule';

interface TopicalClusterPageProps {
  slug: string;
  onOpenQuote: (prefillService?: string) => void;
  onNavigatePage: (page: NavPageId, subTarget?: string) => void;
}

export const TopicalClusterPage: React.FC<TopicalClusterPageProps> = ({
  slug,
  onOpenQuote,
  onNavigatePage,
}) => {
  const [activeErpTab, setActiveErpTab] = useState<'surgical' | 'leather' | 'sports' | 'customs'>('surgical');

  const page: TopicalClusterPageEntry =
    TOPICAL_CLUSTER_BY_SLUG[slug] || TOPICAL_CLUSTER_BY_SLUG['sialkot-industrial-export-erp'];

  const parentPillar = TOPICAL_CLUSTER_BY_SLUG[page.pillarSlug];

  const childClusterPages = (page.clusterSlugs || [])
    .map((cs) => TOPICAL_CLUSTER_BY_SLUG[cs])
    .filter((entry): entry is TopicalClusterPageEntry => Boolean(entry));

  const relatedClusterPages = page.relatedClusterSlugs
    .map((rs) => TOPICAL_CLUSTER_BY_SLUG[rs])
    .filter((entry): entry is TopicalClusterPageEntry => Boolean(entry) && entry.slug !== page.slug);

  const otherPillars = PILLAR_CLUSTER_PAGES.filter((p) => p.slug !== page.pillarSlug);

  const handleInternalClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetPageId: NavPageId,
    subTarget?: string
  ) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      onNavigatePage(targetPageId, subTarget);
    }
  };

  const whatsappUrl = `https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(
    page.whatsappMessage
  )}`;

  return (
    <div className="bg-[#FAFAF9] text-slate-900 font-sans">
      {/* 1. Accessible Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E5E7EB] pt-24 pb-4 px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="max-w-7xl mx-auto flex flex-wrap items-center gap-2 text-xs text-slate-500"
        >
          <a
            href="/"
            onClick={(e) => handleInternalClick(e, 'home')}
            className="hover:text-[#C81E1E] transition-colors"
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          {!page.isPillar && parentPillar ? (
            <>
              <a
                href={`/${parentPillar.slug}`}
                onClick={(e) => handleInternalClick(e, 'topical-cluster', parentPillar.slug)}
                className="hover:text-[#C81E1E] transition-colors"
              >
                {parentPillar.breadcrumbLabel}
              </a>
              <span aria-hidden="true">/</span>
            </>
          ) : null}
          <span className="font-semibold text-slate-900">{page.breadcrumbLabel}</span>
        </nav>
      </div>

      {/* 2. Hero Section (Exact Keyword H1 + Opening 100 Words + Primary Demo CTA) */}
      <section className="bg-white border-b border-[#E5E7EB] py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5 text-left">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[#C81E1E]">{page.kicker}</span>
              <span aria-hidden="true">·</span>
              <span>Evonix Technologies</span>
              {!page.isPillar && parentPillar && (
                <>
                  <span aria-hidden="true">·</span>
                  <a
                    href={`/${parentPillar.slug}`}
                    onClick={(e) => handleInternalClick(e, 'topical-cluster', parentPillar.slug)}
                    className="font-medium text-slate-700 hover:text-[#C81E1E] underline underline-offset-4"
                  >
                    Back to {parentPillar.breadcrumbLabel} Hub
                  </a>
                </>
              )}
            </div>

            <h1 className="text-[clamp(2rem,3.6vw,3.15rem)] font-semibold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance]">
              {page.h1}
            </h1>

            <div className="space-y-3 max-w-2xl">
              {page.introParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-base text-slate-600 leading-relaxed"
                >
                  {para}
                </p>
              ))}
            </div>

            {/* Single Focused Primary CTA + Direct WhatsApp Alternative */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenQuote(page.quoteSubject)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Get Free Demo - Evonix Technologies</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#FAFAF9] hover:bg-white text-slate-900 border border-[#E5E7EB] font-semibold text-sm transition-colors whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4 text-[#C81E1E] shrink-0" />
                <span>WhatsApp Solutions Desk</span>
              </a>

              {page.slug === 'sialkot-industrial-export-erp' && (
                <>
                  <a
                    href="/products"
                    onClick={(e) => handleInternalClick(e, 'products')}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-lg bg-white hover:bg-[#FAFAF9] text-slate-900 border border-[#E5E7EB] font-semibold text-sm transition-colors whitespace-nowrap"
                  >
                    <span>Browse 7 Editions / 45 Systems</span>
                  </a>
                  <a
                    href="/"
                    onClick={(e) => handleInternalClick(e, 'home')}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-lg bg-white hover:bg-[#FAFAF9] text-slate-900 border border-[#E5E7EB] font-semibold text-sm transition-colors whitespace-nowrap"
                  >
                    <span>Evonix Home</span>
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Right Column: Key Metrics + Topic Pillar Anchor */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-6 space-y-4 text-left">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                <span className="text-xs font-semibold text-slate-900">
                  Operational Benchmarks
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  Sialkot &amp; Export Ready
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {page.keyMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="bg-white border border-[#E5E7EB] rounded-lg p-3.5 space-y-1"
                  >
                    <div className="font-mono text-lg sm:text-xl font-semibold text-[#C81E1E] tabular-nums">
                      {m.value}
                    </div>
                    <div className="text-xs text-slate-600 leading-snug">{m.label}</div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between gap-3 text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#C81E1E] shrink-0" />
                  <span>15-Day Custom-Configured Trial</span>
                </span>
                <a
                  href={page.relatedServiceLink.href}
                  onClick={(e) =>
                    handleInternalClick(
                      e,
                      page.relatedServiceLink.pageId as NavPageId,
                      page.relatedServiceLink.pageId === 'topical-cluster'
                        ? page.relatedServiceLink.href.replace(/^\/+/, '')
                        : undefined
                    )
                  }
                  className="font-semibold text-slate-900 hover:text-[#C81E1E] whitespace-nowrap"
                >
                  {page.relatedServiceLink.label} &rarr;
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2B. Interactive Leather & Tannery ERP Workflow Module */}
      {page.topicId === 'leather-erp-sialkot' && (
        <LeatherTanneryWorkflowModule onOpenQuote={onOpenQuote} />
      )}

      {/* 2C. Helpful Pricing & Daily Workflow Section for /accounting-software-pakistan */}
      {page.slug === 'accounting-software-pakistan' && (
        <section className="bg-[#FAFAF9] border-b border-[#E5E7EB] py-12 sm:py-14 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-8 text-left">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold text-[#C81E1E]">
                  Transparent Pricing &amp; 15-Day Free Trial
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                  Simple PKR License Options — Try First Before Paying
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Test invoicing, stock updates, customer udhaar balances, and daily profit reports with your own sample items for 15 days. For setup questions, email{' '}
                  <a
                    href={`mailto:${COMPANY_INFO.contact.emails.support}`}
                    className="font-semibold text-[#C81E1E] hover:underline"
                  >
                    {COMPANY_INFO.contact.emails.support}
                  </a>
                  .
                </p>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>WhatsApp for 15-Day Trial</span>
              </a>
            </div>

            <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FAFAF9] border-b border-[#E5E7EB] text-xs font-semibold text-slate-700">
                      <th className="py-3.5 px-5">Plan</th>
                      <th className="py-3.5 px-5">Price Range (PKR)</th>
                      <th className="py-3.5 px-5">Best For</th>
                      <th className="py-3.5 px-5">Includes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB] text-xs sm:text-sm">
                    <tr>
                      <td className="py-4 px-5 font-semibold text-slate-900 whitespace-nowrap">15-Day Free Trial</td>
                      <td className="py-4 px-5 font-mono font-semibold text-[#15803D] whitespace-nowrap">Rs 0 (15 Days)</td>
                      <td className="py-4 px-5 text-slate-600">Any shop testing workflow</td>
                      <td className="py-4 px-5 text-slate-700">Invoice format, sample stock, khata ledger, daily reports</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-semibold text-slate-900 whitespace-nowrap">Starter Yearly</td>
                      <td className="py-4 px-5 font-mono font-semibold text-slate-900 whitespace-nowrap">PKR 15,000 / year</td>
                      <td className="py-4 px-5 text-slate-600">Single retail shop or office</td>
                      <td className="py-4 px-5 text-slate-700">Invoicing, stock, customer balance, galla &amp; P&amp;L reports</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-semibold text-slate-900 whitespace-nowrap">Business Lifetime</td>
                      <td className="py-4 px-5 font-mono font-semibold text-[#C81E1E] whitespace-nowrap">PKR 38,000 one-time</td>
                      <td className="py-4 px-5 text-slate-600">Growing store / wholesaler</td>
                      <td className="py-4 px-5 text-slate-700">Full offline license, barcode/thermal printing, Urdu khata, backups</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-5 font-semibold text-slate-900 whitespace-nowrap">Custom Multi-Branch / ERP</td>
                      <td className="py-4 px-5 font-mono font-semibold text-slate-900 whitespace-nowrap">Up to PKR 1,500,000</td>
                      <td className="py-4 px-5 text-slate-600">Chains, distributors &amp; factories</td>
                      <td className="py-4 px-5 text-slate-700">Multi-branch sync, custom modules, export/factory workflows</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { step: '01', title: 'Morning Opening', desc: 'Enter opening cash balance (galla) and check low-stock alerts before opening.' },
                { step: '02', title: 'Sales & Credit Bills', desc: 'Print cash or udhaar invoices in seconds; stock and customer balance update automatically.' },
                { step: '03', title: 'Purchases & Recoveries', desc: 'Post supplier bills to add inventory and record partial customer recoveries cleanly.' },
                { step: '04', title: 'Night Closing Report', desc: 'Match drawer cash, review today’s profit & expenses, and run a local USB backup.' },
              ].map((item) => (
                <div key={item.step} className="bg-white border border-[#E5E7EB] rounded-xl p-4 space-y-1.5">
                  <span className="font-mono text-xs font-semibold text-[#C81E1E]">{item.step}</span>
                  <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 2D. Helpful 5% UAE VAT Tax Invoice Checklist for /uae-vat-pos-software */}
      {page.slug === 'uae-vat-pos-software' && (
        <section className="bg-[#FAFAF9] border-b border-[#E5E7EB] py-12 sm:py-14 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-8 text-left">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold text-[#C81E1E]">
                  Practical 5% UAE VAT Checklist
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                  What Every UAE Shop Receipt &amp; Sales Report Needs
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Use this checklist before choosing a billing system for Dubai, Sharjah, or Abu Dhabi counters. Always confirm final VAT 201 and e-invoicing obligations on{' '}
                  <a href="https://tax.gov.ae/" target="_blank" rel="noopener noreferrer" className="font-semibold text-slate-900 hover:text-[#C81E1E] underline underline-offset-2">
                    tax.gov.ae
                  </a>{' '}
                  or with a licensed UAE tax advisor. Support:{' '}
                  <a href={`mailto:${COMPANY_INFO.contact.emails.support}`} className="font-semibold text-[#C81E1E] hover:underline">
                    {COMPANY_INFO.contact.emails.support}
                  </a>
                  .
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenQuote(page.quoteSubject)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Get Free Demo</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  title: 'Tax Invoice Header & TRN',
                  desc: 'Prints "Tax Invoice", your legal shop name, address, and 15-digit TRN clearly at the top of 80mm thermal or A4 PDF bills.',
                },
                {
                  title: 'Unique Serial & Issue Date',
                  desc: 'Sequential invoice numbers with exact timestamp and customer TRN field for B2B corporate buyers.',
                },
                {
                  title: '5% VAT Breakdown in AED',
                  desc: 'Line-by-line net price, taxable/zero-rated/exempt flag, 5% VAT amount, and gross total payable in AED.',
                },
                {
                  title: 'Linked Credit Notes',
                  desc: 'Refunds reference the original tax invoice number so stock returns and output VAT adjustments stay clean.',
                },
                {
                  title: 'Live Stock & Reorder Control',
                  desc: 'Barcode sales deduct stock immediately across sizes, colors, or units—no end-of-week manual stock guesses.',
                },
                {
                  title: 'Shift Z-Report & VAT Worksheet',
                  desc: 'Daily cash/card split plus exportable date-range summaries you can hand directly to your bookkeeper.',
                },
              ].map((item) => (
                <div key={item.title} className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Pillar Hub: Complete Cluster Map (Rendered prominently on Pillar Pages) */}
      {page.isPillar && childClusterPages.length > 0 && (
        <section className="bg-[#FAFAF9] border-b border-[#E5E7EB] py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-8 text-left">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold text-[#C81E1E]">
                  01 · Complete Topic Cluster Directory
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                  Specialized Modules in {page.topicName}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Open any dedicated module guide below for workflow details, industry checklists, and custom demo scheduling.
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {childClusterPages.length} Cluster Guides
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {childClusterPages.map((child, idx) => (
                <a
                  key={child.slug}
                  href={`/${child.slug}`}
                  onClick={(e) => handleInternalClick(e, 'topical-cluster', child.slug)}
                  className="group bg-white border border-[#E5E7EB] hover:border-[#C81E1E] rounded-xl p-6 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono text-[#C81E1E] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="truncate">{child.primaryKeyword}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 group-hover:text-[#C81E1E] transition-colors leading-snug">
                      {child.breadcrumbLabel}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {child.metaDescription}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs font-semibold text-slate-900 group-hover:text-[#C81E1E]">
                    <span>Read Module Guide</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3B. Merged Vertical ERP Suite & Worked Sialkot Factory Scenarios (only on /sialkot-industrial-export-erp) */}
      {page.slug === 'sialkot-industrial-export-erp' && (
        <section className="bg-white border-b border-[#E5E7EB] py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-12 text-left">
            {/* 4-Tab Industry Edition Selector (Merged from Sialkot Export ERP) */}
            <div className="space-y-6">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold text-[#C81E1E]">
                  Interactive Floor Modules · Pick Your Factory Vertical
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                  Dedicated Workflows for Surgical, Leather, Sports &amp; WeBOC Customs
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Sialkot Export ERP Verticals">
                {[
                  { id: 'surgical' as const, label: 'Surgical & Dental Instruments' },
                  { id: 'leather' as const, label: 'Leather Garments & Goods' },
                  { id: 'sports' as const, label: 'Sportswear & Martial Arts' },
                  { id: 'customs' as const, label: 'WeBOC Customs & Cargo' },
                ].map((tab) => {
                  const active = activeErpTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveErpTab(tab.id)}
                      className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#C81E1E] text-white'
                          : 'bg-[#FAFAF9] text-slate-700 border border-[#E5E7EB] hover:border-slate-300'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-6 sm:p-8">
                {activeErpTab === 'surgical' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex items-center gap-2.5">
                        <Scissors className="w-5 h-5 text-[#C81E1E]" />
                        <h3 className="text-lg sm:text-xl font-semibold text-slate-900">
                          Surgical &amp; Dental Instruments ERP
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500">
                        Built for Daska Road, Small Industrial Estate (SIE), Shahabpura, and Hunterpura manufacturing units
                      </p>
                      <ul className="space-y-2 pt-2 text-xs sm:text-sm text-slate-700">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>Tracks raw AISI 410, 420, and 316L steel billets by heat-lot number through forging, milling, and passivation.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>Generates FDA 21 CFR &amp; EU MDR Batch History Records (DHR) alongside laser-marking serial logs.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>Issues daily piece-rate job cards to outside grinding and electro-polishing contractors with weight reconciliation.</span>
                        </li>
                      </ul>
                    </div>
                    <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3">
                      <div className="text-xs font-semibold text-slate-900">Key Export Deliverables</div>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        <li>• Direct laser-marking lot &amp; UDI barcode generator</li>
                        <li>• Ultrasonic passivation &amp; Rockwell QC inspection sign-off</li>
                        <li>• One-click USD/EUR buyer packing lists &amp; invoices</li>
                      </ul>
                      <button
                        type="button"
                        onClick={() => onOpenQuote('Sialkot Industrial Export ERP — Surgical Demo')}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Request Surgical ERP Demo</span>
                      </button>
                    </div>
                  </div>
                )}

                {activeErpTab === 'leather' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex items-center gap-2.5">
                        <Layers className="w-5 h-5 text-[#C81E1E]" />
                        <h3 className="text-lg sm:text-xl font-semibold text-slate-900">
                          Leather Garments &amp; Motorbike Gear ERP
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500">
                        Built for Leather Industrial Zone, Roras Road, and Defence Road export units
                      </p>
                      <ul className="space-y-2 pt-2 text-xs sm:text-sm text-slate-700">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>Tracks hide sq.ft yield, dye-lot shade isolation, and cutting-room wastage per jacket pattern (XS–5XL).</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>Reserves YKK zippers, Cordura panels, Kevlar lining, and CE armor inserts automatically when a buyer PO opens.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>Calculates exact stitcher piece-rate wages per completed garment bundle and size-ratio carton.</span>
                        </li>
                      </ul>
                    </div>
                    <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3">
                      <div className="text-xs font-semibold text-slate-900">Key Export Deliverables</div>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        <li>• Real-time sq.ft hide ledger &amp; off-cut salvage tracking</li>
                        <li>• EU/UK carton barcode stickers &amp; assortment ratios</li>
                        <li>• Container weight &amp; CBM breakdown per shipment</li>
                      </ul>
                      <button
                        type="button"
                        onClick={() => onOpenQuote('Sialkot Industrial Export ERP — Leather Demo')}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Request Leather ERP Demo</span>
                      </button>
                    </div>
                  </div>
                )}

                {activeErpTab === 'sports' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex items-center gap-2.5">
                        <Factory className="w-5 h-5 text-[#C81E1E]" />
                        <h3 className="text-lg sm:text-xl font-semibold text-slate-900">
                          Sportswear, Football &amp; Martial Arts ERP
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500">
                        Built for sublimation apparel plants, match-ball factories, and village stitching centers
                      </p>
                      <ul className="space-y-2 pt-2 text-xs sm:text-sm text-slate-700">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>Eliminates fabric GSM and dye-roll mix-ups across sublimation printing, heat transfer, and embroidery runs.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>Tracks panel sets, latex bladders, and thread issued to outside stitching centers with balance lockouts.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>Manages OEM club size/name/number matrices (XS–4XL) with 48-hour inflation QC hold verification.</span>
                        </li>
                      </ul>
                    </div>
                    <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3">
                      <div className="text-xs font-semibold text-slate-900">Key Export Deliverables</div>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        <li>• Roll-to-roll fabric &amp; PU/Rexine sheet yield logs</li>
                        <li>• Teamwear size &amp; jersey numbering matrices</li>
                        <li>• Direct outer carton shipping label printing</li>
                      </ul>
                      <button
                        type="button"
                        onClick={() => onOpenQuote('Sialkot Industrial Export ERP — Sports Goods Demo')}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Request Sports ERP Demo</span>
                      </button>
                    </div>
                  </div>
                )}

                {activeErpTab === 'customs' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex items-center gap-2.5">
                        <Globe className="w-5 h-5 text-[#C81E1E]" />
                        <h3 className="text-lg sm:text-xl font-semibold text-slate-900">
                          WeBOC Customs, Form-E &amp; Cargo Documentation
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500">
                        Built for Sambrial Dry Port, SIAL Airport air cargo, and Karachi sea export dispatches
                      </p>
                      <ul className="space-y-2 pt-2 text-xs sm:text-sm text-slate-700">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>Compiles WeBOC Goods Declaration (GD) item summaries grouped cleanly by 8-digit PCT / HS code.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>Computes carton gross/net weights, 20ft/40ft CBM totals, and air volumetric charges automatically.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span>Reconciles State Bank PSW Financial Instrument (Form-E) numbers, FBR digital invoices, and DLTL rebate records.</span>
                        </li>
                      </ul>
                    </div>
                    <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3">
                      <div className="text-xs font-semibold text-slate-900">Key Export Deliverables</div>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        <li>• Dual-currency invoices (USD, EUR, GBP, AED, PKR)</li>
                        <li>• Clearing-agent Excel &amp; buyer PDF packing manifests</li>
                        <li>• 100% offline LAN execution during internet drops</li>
                      </ul>
                      <button
                        type="button"
                        onClick={() => onOpenQuote('Sialkot Industrial Export ERP — WeBOC Customs Demo')}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Request WeBOC Suite Demo</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Real Worked Factory Examples & System Screenshots */}
            <div className="pt-8 border-t border-[#E5E7EB] space-y-6">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold text-[#C81E1E]">
                  Real Sialkot Floor Scenarios &amp; System Previews
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                  How Sialkot Exporters Run Real Batches, Payroll &amp; WeBOC Exports
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-5 space-y-3">
                  <div className="aspect-video w-full rounded-lg overflow-hidden border border-[#E5E7EB] bg-white">
                    <img
                      src="/images/service_software_pos_1790044733191.webp"
                      alt="Evonix Technologies offline factory ERP and production terminal in Sialkot"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="font-mono text-[11px] text-[#C81E1E] font-semibold">
                    Example 01 · Surgical Batch Lot H-420-881
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    1,200 Forceps Across 3 Outside Vendors
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    A Daska Road surgical unit issues 1,200 raw AISI 420 blanks on barcode Gate Pass #GP-904, reconciles 14 forging rejects on return, and exports a single-click EU MDR Batch History Record PDF for its German buyer.
                  </p>
                </div>

                <div className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-5 space-y-3">
                  <div className="aspect-video w-full rounded-lg overflow-hidden border border-[#E5E7EB] bg-white">
                    <img
                      src="/images/blogs/weboc_customs_server.svg"
                      alt="WeBOC customs goods declaration and commercial invoice workflow diagram by Evonix Technologies"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="font-mono text-[11px] text-[#C81E1E] font-semibold">
                    Example 02 · Karigar Saturday Payroll Math
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Zero-Dispute Piece-Rate Wage Slip
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Master polisher ticket #KT-409 records 420 QC-passed pieces × Rs 18.50/pc = Rs 7,770 gross − Rs 1,500 Peshgi advance deduction = Rs 6,270 net payout printed on an Urdu/English thermal slip with zero duplicate claims.
                  </p>
                </div>

                <div className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-5 space-y-3">
                  <div className="aspect-video w-full rounded-lg overflow-hidden border border-[#E5E7EB] bg-white">
                    <img
                      src="/images/Compute_industrial_cargo.webp"
                      alt="Sambrial Dry Port export carton packing list and CBM shipping console"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="font-mono text-[11px] text-[#C81E1E] font-semibold">
                    Example 03 · Sambrial Dry Port WeBOC Rollup
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    24 Cartons · 312.5 kg · 1.44 CBM in 90 Sec
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Scanning finished cartons compiles exact net weight (298.0 kg), gross weight (312.5 kg), 1.44 CBM volume, and HS Code 9018.9000 subtotals into a dual-currency EUR/USD invoice ready for the clearing agent.
                  </p>
                </div>
              </div>

              {/* Direct Internal Links to Homepage, Products & Core Services */}
              <div className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-slate-900">
                    Explore Evonix Technologies Products &amp; Engineering Services
                  </div>
                  <p className="text-xs text-slate-600">
                    Compare factory ERP editions, offline POS plans, and custom software solutions built in Sialkot.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                  <a
                    href="/"
                    onClick={(e) => handleInternalClick(e, 'home')}
                    className="px-3.5 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#C81E1E] text-slate-900 hover:text-[#C81E1E] transition-colors"
                  >
                    Software House Homepage &rarr;
                  </a>
                  <a
                    href="/products"
                    onClick={(e) => handleInternalClick(e, 'products')}
                    className="px-3.5 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#C81E1E] text-slate-900 hover:text-[#C81E1E] transition-colors"
                  >
                    All 7 Editions · 45 Configurations (/products) &rarr;
                  </a>
                  <a
                    href="/leather-erp-sialkot"
                    onClick={(e) => handleInternalClick(e, 'topical-cluster', 'leather-erp-sialkot')}
                    className="px-3.5 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#C81E1E] text-slate-900 hover:text-[#C81E1E] transition-colors"
                  >
                    Leather ERP Sialkot &rarr;
                  </a>
                  <a
                    href="/services/erp-pos-software"
                    onClick={(e) => handleInternalClick(e, 'erp-pos-software')}
                    className="px-3.5 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#C81E1E] text-slate-900 hover:text-[#C81E1E] transition-colors"
                  >
                    ERP &amp; POS Software &rarr;
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. Core Capabilities (01–04 Editorial Grid) */}
      <section className="bg-white border-b border-[#E5E7EB] py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10 text-left">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#C81E1E]">
              {page.isPillar ? '02' : '01'} · Architecture &amp; Capabilities
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              {page.capabilitiesTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {page.capabilitiesLead}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {page.capabilities.map((cap) => (
              <div
                key={cap.number}
                className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-6 space-y-4"
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-sm font-semibold text-[#C81E1E] tabular-nums">
                    {cap.number}.
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900 leading-snug">
                    {cap.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {cap.description}
                </p>
                <ul className="space-y-2 pt-2 border-t border-[#E5E7EB]">
                  {cap.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                    >
                      <Check className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Comparison Matrix (Legacy Methods vs Evonix System) */}
      <section className="bg-[#FAFAF9] border-b border-[#E5E7EB] py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8 text-left">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#C81E1E]">
              {page.isPillar ? '03' : '02'} · Operational Comparison
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              {page.comparisonTitle}
            </h2>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAFAF9] border-b border-[#E5E7EB] text-xs font-semibold text-slate-700">
                    <th className="py-3.5 px-5">Operational Area</th>
                    <th className="py-3.5 px-5">Manual / Legacy Approach</th>
                    <th className="py-3.5 px-5 text-[#C81E1E]">Evonix System</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB] text-xs sm:text-sm">
                  {page.comparisonRows.map((row) => (
                    <tr key={row.area}>
                      <td className="py-4 px-5 font-semibold text-slate-900 whitespace-nowrap">
                        {row.area}
                      </td>
                      <td className="py-4 px-5 text-slate-600">{row.legacyMethod}</td>
                      <td className="py-4 px-5 font-medium text-slate-900">
                        {row.evonixSystem}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Internal Linking Hub (Cluster Back to Pillar + 2-3 Related Clusters + Cross-Pillar) */}
      <section className="bg-white border-b border-[#E5E7EB] py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10 text-left">
          {!page.isPillar && parentPillar && (
            <div className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="text-xs font-semibold text-[#C81E1E] flex items-center gap-1.5">
                  <Layers className="w-4 h-4 shrink-0" />
                  <span>Main Pillar Hub · {page.topicName}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
                  {parentPillar.h1}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {parentPillar.metaDescription}
                </p>
              </div>
              <a
                href={`/${parentPillar.slug}`}
                onClick={(e) => handleInternalClick(e, 'topical-cluster', parentPillar.slug)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-slate-900 hover:bg-[#C81E1E] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <span>View Full {parentPillar.breadcrumbLabel} Hub</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          )}

          {/* Related Cluster Pages (2-3 related clusters on every Cluster Page) */}
          {relatedClusterPages.length > 0 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#C81E1E]">
                  Related Guides &amp; Connected Modules
                </p>
                <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
                  Explore Related Software &amp; Industry Topics
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {relatedClusterPages.map((rel) => (
                  <a
                    key={rel.slug}
                    href={`/${rel.slug}`}
                    onClick={(e) => handleInternalClick(e, 'topical-cluster', rel.slug)}
                    className="group bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="text-xs text-slate-500">{rel.topicName}</div>
                      <h3 className="text-base font-semibold text-slate-900 group-hover:text-[#C81E1E] transition-colors leading-snug">
                        {rel.breadcrumbLabel}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {rel.metaDescription}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 group-hover:text-[#C81E1E]">
                      <span>Open Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Cross-Pillar Navigation */}
          <div className="pt-6 border-t border-[#E5E7EB] space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              All Evonix Technologies Industry Pillar Hubs
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {otherPillars.map((op) => (
                <a
                  key={op.slug}
                  href={`/${op.slug}`}
                  onClick={(e) => handleInternalClick(e, 'topical-cluster', op.slug)}
                  className="bg-white border border-[#E5E7EB] hover:border-[#C81E1E] rounded-xl p-4 flex items-center justify-between gap-3 transition-colors group"
                >
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-slate-900 group-hover:text-[#C81E1E] transition-colors">
                      {op.breadcrumbLabel}
                    </div>
                    <div className="text-xs text-slate-500 line-clamp-1">{op.primaryKeyword}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#C81E1E] shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Official Trusted External References (1-2 Authority Links per Page) */}
      <section className="bg-[#FAFAF9] border-b border-[#E5E7EB] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-5 text-left">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#C81E1E]">
              Official Regulatory &amp; Industry References
            </p>
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
              Verified Compliance &amp; Trade Authorities
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {page.externalLinks.slice(0, 2).map((ext) => (
              <a
                key={ext.url}
                href={ext.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-white border border-[#E5E7EB] hover:border-slate-400 rounded-xl p-5 flex items-start justify-between gap-4 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="text-xs text-slate-500">{ext.authority}</div>
                  <div className="text-sm sm:text-base font-semibold text-slate-900 group-hover:text-[#C81E1E] transition-colors">
                    {ext.label}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{ext.note}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-[#C81E1E] shrink-0 mt-1" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ Section (Paired with FAQPage JSON-LD Schema) */}
      <section className="bg-white border-b border-[#E5E7EB] py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8 text-left">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#C81E1E]">
              Frequently Asked Questions
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              Common questions about {page.breadcrumbLabel}
            </h2>
          </div>

          <div className="space-y-3">
            {page.faqs.map((faq, idx) => (
              <details
                key={faq.q}
                open={idx === 0}
                className="group bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-5"
              >
                <summary className="list-none cursor-pointer flex items-center justify-between gap-4 text-sm sm:text-base font-semibold text-slate-900">
                  <span>{faq.q}</span>
                  <span className="font-mono text-xs text-slate-500 group-open:rotate-45 transition-transform shrink-0">
                    +
                  </span>
                </summary>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-3 pt-3 border-t border-[#E5E7EB]">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Final CTA Band ("Get Free Demo - Evonix Technologies") */}
      <section className="bg-[#FAFAF9] py-14 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto bg-white border border-[#E5E7EB] rounded-xl p-6 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 text-left">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-semibold text-[#C81E1E]">
              15-Day Custom-Configured Trial · Sialkot &amp; UAE Engineering Desk
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              See {page.breadcrumbLabel} Configured for Your Workflow
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Share your business type, tax rules, and invoice or factory format—our team configures a custom 15-day trial around your real operations.
            </p>
            <div className="pt-1 flex items-center gap-4 text-xs text-slate-600">
              <a
                href={`tel:${COMPANY_INFO.contact.phoneRaw}`}
                className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-900 hover:text-[#C81E1E]"
              >
                <Phone className="w-3.5 h-3.5 text-[#C81E1E]" />
                <span>{COMPANY_INFO.contact.phoneDisplay}</span>
              </a>
              <span aria-hidden="true">·</span>
              <span>Kotli Behram, Sialkot · Pakistan, UAE &amp; UK</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-3 shrink-0 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => onOpenQuote(page.quoteSubject)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Get Free Demo - Evonix Technologies</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#FAFAF9] hover:bg-white text-slate-900 border border-[#E5E7EB] font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4 text-[#C81E1E] shrink-0" />
              <span>Book Demo on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TopicalClusterPage;

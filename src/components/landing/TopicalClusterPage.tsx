import React from 'react';
import {
  ArrowRight,
  Check,
  ExternalLink,
  Layers,
  MessageSquare,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/content';
import {
  PILLAR_CLUSTER_PAGES,
  TOPICAL_CLUSTER_BY_SLUG,
  TopicalClusterPageEntry,
} from '../../data/topicalClusters';
import { NavPageId } from '../../types';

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
                  Sialkot &amp; UAE Ready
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
              All Evonix Industry Pillar Hubs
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
              <span>Kotli Behram, Sialkot &amp; Dubai Desk</span>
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

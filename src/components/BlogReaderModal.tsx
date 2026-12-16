import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Calendar,
  Clock,
  User,
  Share2,
  Check,
  ArrowRight,
  BookOpen,
  Quote,
  Terminal,
  CheckCircle2,
  Barcode,
  ExternalLink,
} from 'lucide-react';
import { BlogPost, getRelatedBlogs, ALL_BLOGS } from '../data/blogs';
import { NavPageId, SectionId } from '../types';
import { EvonixMark } from './EvonixLogo';
import { getStoreDomainUrl } from '../lib/domainUtils';
import { B2BConversionBanner } from './common/B2BConversionBanner';

interface BlogReaderModalProps {
  blog: BlogPost | null;
  onClose: () => void;
  onSelectBlog: (blog: BlogPost) => void;
  onNavigateSection: (sectionId: SectionId | string, subTarget?: string) => void;
  onOpenQuoteModal?: (serviceId?: string) => void;
}

const resolveSectionHref = (targetSection: string): string => {
  const map: Record<string, string> = {
    home: '/',
    services: '/services',
    'software-pos': '/services/erp-pos-software',
    'erp-pos-software': '/services/erp-pos-software',
    'custom-software-development': '/services/custom-software-development',
    'web-ecommerce-development': '/services/web-ecommerce-development',
    'sialkot-export-erp': '/sialkot-industrial-export-erp',
    'sialkot-industrial-export-erp': '/sialkot-industrial-export-erp',
    portfolio: '/portfolio',
    tools: '/tools',
    guides: '/guides',
    about: '/about',
    contact: '/contact',
    locations: '/locations',
    'etsy-trend-finder': 'https://tools.evonixtec.com/etsy-trend-finder',
    'etsy-fee-calculator': '/tools/etsy-fee-calculator',
    'export-barcode-studio': '/tools/barcode-label-studio',
    invoice: '/tools/invoice-generator',
    'cbm-calculator': '/tools/export-cbm-calculator',
    'ecommerce-calculator': '/tools/ecommerce-margin-calculator',
    'ebay-fee-calculator': '/tools/ebay-fee-calculator',
    'printer-diagnostics': '/tools/printer-diagnostics',
    'factory-network-tester': '/tools/factory-network-tester',
    'live-repair-tracker': '/tools/live-repair-tracker',
    'schema-generator': '/tools/schema-generator',
    'hs-code-lookup': '/tools/hs-code-lookup',
  };
  if (map[targetSection]) return map[targetSection];
  return targetSection.startsWith('/') ? targetSection : `/${targetSection}`;
};

// Thoroughly clean any raw markdown artifacts and AI formatting residue
const sanitizePureText = (text: string): string => {
  return text
    // Eliminate complex AI artifact combinations like * > **— or **— or > **
    .replace(/\*?\s*>\s*\*+\s*—?/g, ' ')
    .replace(/\*+\s*—\s*\*+/g, ' ')
    .replace(/[>~_`]/g, '')
    .replace(/\*{2,}/g, '')
    .replace(/^\s*[-*•]\s+/, '')
    .trim();
};

// Render inline text with clean bolding for key terms and clickable markdown links [label](url)
const renderInlineText = (
  text: string,
  onNavigateInternal?: (url: string) => void
) => {
  // First strip complex AI sign combinations
  const clean = text
    .replace(/\*?\s*>\s*\*+\s*—?/g, ' ')
    .replace(/\*+\s*—\s*\*+/g, ' ')
    .replace(/^[>*\s—]+/, '')
    .trim();

  // Match bold **word** or markdown links [label](url)
  const tokenRegex = /(\*\*.*?\*\*|\[.*?\]\(.*?\))/g;
  const parts = clean.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      const boldText = part.slice(2, -2).replace(/[*_~`>—]/g, '').trim();
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {boldText}
        </strong>
      );
    }

    if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
      const match = part.match(/^\[(.*?)\]\((.*?)\)$/);
      if (match) {
        const label = match[1].replace(/[*_~`>—]/g, '').trim();
        const url = match[2].trim();
        const isExternal =
          url.startsWith('http://') ||
          url.startsWith('https://') ||
          url.startsWith('//') ||
          url.startsWith('mailto:') ||
          url.startsWith('tel:') ||
          url.startsWith('wa.me');

        if (isExternal) {
          return (
            <a
              key={idx}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-red-600 hover:text-red-700 underline font-semibold inline-flex items-center gap-0.5"
            >
              <span>{label}</span>
              <ExternalLink className="w-3 h-3 inline-block ml-0.5 opacity-80" />
            </a>
          );
        }

        return (
          <a
            key={idx}
            href={url}
            onClick={(e) => {
              e.preventDefault();
              if (onNavigateInternal) {
                onNavigateInternal(url);
              } else {
                window.history.pushState({}, '', url);
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
            }}
            className="text-red-600 hover:text-red-700 underline font-semibold cursor-pointer"
          >
            {label}
          </a>
        );
      }
    }

    // Remove any remaining stray asterisks, backticks, or signs
    const sanitized = part.replace(/[*_~`]/g, '');
    return sanitized;
  });
};

export const BlogReaderModal: React.FC<BlogReaderModalProps> = ({
  blog,
  onClose,
  onSelectBlog,
  onNavigateSection,
  onOpenQuoteModal,
}) => {
  const [copied, setCopied] = useState(false);

  if (!blog) return null;

  const related = getRelatedBlogs(blog.slug, 3);

  const handleInternalLinkClick = (url: string) => {
    const cleanUrl = url.replace(/^\/+|\/+$/g, '');
    if (cleanUrl.startsWith('blog/')) {
      const slug = cleanUrl.replace('blog/', '');
      const foundBlog = ALL_BLOGS.find((b) => b.slug.toLowerCase() === slug.toLowerCase() || b.id.toString() === slug);
      if (foundBlog) {
        onSelectBlog(foundBlog);
        return;
      }
    }
    const directBlog = ALL_BLOGS.find((b) => b.slug.toLowerCase() === cleanUrl.toLowerCase());
    if (directBlog) {
      onSelectBlog(directBlog);
      return;
    }
    onClose();
    window.history.pushState({}, '', url.startsWith('/') ? url : `/${url}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 20 }}
          transition={{ duration: 0.25 }}
          className="relative w-full max-w-5xl bg-white rounded-[28px] sm:rounded-[32px] shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
        >
          {/* Top Bar */}
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 sticky top-0 z-20">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-xl bg-red-50 border border-red-200">
                <EvonixMark className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200">
                  {blog.categoryLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border border-slate-200 hover:bg-slate-100 text-[#1E1E1E] transition-colors cursor-pointer"
                title="Copy Link"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Share'}</span>
              </button>

              <button
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-[#1E1E1E] rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close reader"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Article Scroll Body */}
          <div className="p-6 sm:p-8 overflow-y-auto space-y-8 font-sans">
            {/* Article Header */}
            <div className="space-y-4 border-b border-slate-200 pb-6 text-left">
              {blog.category === 'hardware-repair' && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs text-amber-900">
                  <span className="font-semibold text-left">
                    Evonix Hardware Store &amp; Lab Article • Hosted on store.evonixtec.com
                  </span>
                  <a
                    href={getStoreDomainUrl(`/blog/${blog.slug}`)}
                    className="inline-flex items-center gap-1 font-bold text-amber-800 hover:text-amber-900 underline"
                  >
                    <span>Store View</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1E1E1E] tracking-tight leading-tight text-left">
                {blog.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 text-left">
                <span className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-red-600" />
                  <span className="font-semibold text-[#1E1E1E]">{blog.author.name}</span>
                  <span>({blog.author.role})</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {blog.publishedDate}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  {blog.readTime}
                </span>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {blog.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-slate-100 text-[#1E1E1E]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Excerpt Lead */}
            <div className="p-6 rounded-[20px] bg-slate-50 border border-slate-200 text-sm sm:text-base text-[#1E1E1E] font-medium leading-[1.6] text-left">
              {blog.excerpt}
            </div>

            {/* Unique Relevant Hero Visual Image */}
            {blog.imageUrl && (
              <div className="relative w-full rounded-[20px] overflow-hidden border border-slate-200 bg-slate-100 shadow-sm group">
                <img
                  src={blog.imageUrl}
                  alt={blog.imageAlt || blog.title}
                  className="w-full h-auto max-h-[380px] object-cover"
                />
                {blog.imageAlt && (
                  <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 italic flex items-center justify-between text-left">
                    <span>{blog.imageAlt}</span>
                    <span className="text-[10px] font-mono text-slate-400">Evonix Technologies Documentation</span>
                  </div>
                )}
              </div>
            )}

            {/* Article Body + Sticky Sidebar B2B Conversion CTA */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Human-Crafted Content Renderer (Zero AI artifacts) */}
              <div className="lg:col-span-8 max-w-none text-[#1E1E1E] leading-[1.6] space-y-6 text-sm sm:text-base text-left">
              {(() => {
                // Split content into clean logical blocks
                const rawBlocks = blog.content.trim().split(/\n\s*\n/);

                return rawBlocks.map((block, bIdx) => {
                  const trimmed = block.trim();
                  if (!trimmed) return null;

                  // 0. Markdown Image Block ![alt](url)
                  const imgMatch = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/);
                  if (imgMatch) {
                    return (
                      <figure key={bIdx} className="my-6 rounded-[20px] overflow-hidden border border-slate-200 bg-slate-50 shadow-xs">
                        <img
                          src={imgMatch[2].trim()}
                          alt={imgMatch[1].trim() || blog.title}
                          loading="lazy"
                          className="w-full h-auto max-h-[420px] object-cover"
                        />
                        {imgMatch[1].trim() && (
                          <figcaption className="px-4 py-2.5 text-xs text-slate-600 border-t border-slate-200 bg-white">
                            {imgMatch[1].trim()}
                          </figcaption>
                        )}
                      </figure>
                    );
                  }

                  // 1. Code / schema / diagnostic telemetry block
                  if (trimmed.startsWith('```') || trimmed.includes('Diagnostic Log') || trimmed.includes('Rail Resistance:')) {
                    const cleanCode = trimmed.replace(/```[a-z]*\n?/g, '').replace(/```/g, '').trim();
                    const isHardware = blog.category === 'hardware-repair';
                    return (
                      <div key={bIdx} className="my-6 rounded-[24px] bg-slate-900 text-slate-100 p-6 font-mono text-xs sm:text-sm border border-slate-800 shadow-md text-left">
                        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 text-slate-400">
                          <span className="flex items-center gap-2">
                            <Terminal className="w-4 h-4 text-emerald-400" />
                            <span className="font-semibold text-slate-200">
                              {isHardware ? 'Hardware Lab Diagnostic Log' : 'Engineering Reference & Schema'}
                            </span>
                          </span>
                          <span className="text-[11px] text-emerald-400 font-medium">Evonix Technologies</span>
                        </div>
                        <pre className="whitespace-pre-wrap leading-[1.6] overflow-x-auto text-emerald-300/90 font-mono text-left">
                          {cleanCode}
                        </pre>
                      </div>
                    );
                  }

                  // 2. Client Case Note Card
                  if (trimmed.includes('Verified Client') || trimmed.includes('Client:') || trimmed.includes('★★★★★')) {
                    const lines = trimmed.split('\n').map(l => l.replace(/^[>*\s—]+/, '').trim()).filter(Boolean);
                    const quoteLine = lines.find(l => l.startsWith('"') || l.endsWith('"') || (!l.includes('Client:') && !l.includes('Verified') && l.length > 25)) || '';
                    const clientLine = lines.find(l => l.includes('Client:') || l.includes('Director') || l.includes('CEO') || l.includes('Manager') || l.includes('Partner') || l.includes('Chairman')) || '';

                    return (
                      <div key={bIdx} className="my-6 p-6 rounded-[24px] bg-gradient-to-br from-slate-50 via-white to-slate-50 border border-slate-200 shadow-xs relative text-left">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Production Field Note
                          </span>
                        </div>

                        {quoteLine && (
                          <div className="relative pl-6 py-1 text-left">
                            <Quote className="w-5 h-5 text-slate-300 absolute left-0 top-0 -scale-x-100" />
                            <p className="text-[#1E1E1E] text-sm sm:text-base font-normal italic leading-[1.6] text-left">
                              {quoteLine.replace(/^"|"$/g, '').replace(/[*_~`>—]/g, '')}
                            </p>
                          </div>
                        )}

                        {clientLine && (
                          <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600 text-left">
                            <span className="font-semibold text-[#1E1E1E]">
                              {clientLine.replace(/^Client:\s*/, '').replace(/[*_~`>—]/g, '')}
                            </span>
                            <span className="text-[11px] text-slate-500">Sialkot Field Audit</span>
                          </div>
                        )}
                      </div>
                    );
                  }

                  // 3. Check if block is a heading followed by lines, or pure heading
                  const lines = trimmed.split('\n');
                  const firstLine = lines[0].trim();

                  // Heading detection (strict semantic H2 vs H3)
                  const isH2 = firstLine.startsWith('## ') && !firstLine.startsWith('### ');
                  const isH3 = firstLine.startsWith('### ') || firstLine.startsWith('#### ');
                  const isImplicitHeading = lines.length === 1 && firstLine.length < 90 && !firstLine.endsWith('.') && !firstLine.startsWith('-');

                  if (isH2 || isH3 || isImplicitHeading) {
                    const cleanTitle = firstLine.replace(/^#{1,4}\s*/, '').replace(/[*_~`>—]/g, '').trim();
                    const remainingLines = lines.slice(1);

                    return (
                      <div key={bIdx} className="space-y-3 pt-2 text-left">
                        {isH3 ? (
                          <h3 className="text-lg sm:text-xl font-bold text-[#1E1E1E] tracking-tight text-left">
                            {cleanTitle}
                          </h3>
                        ) : (
                          <h2 className="text-xl sm:text-2xl font-bold text-[#1E1E1E] tracking-tight border-b border-slate-100 pb-2 text-left">
                            {cleanTitle}
                          </h2>
                        )}
                        {remainingLines.length > 0 && (
                          <div className="space-y-3 text-left">
                            {remainingLines.map((rLine, rIdx) => {
                              const rTrimmed = rLine.trim();
                              if (!rTrimmed) return null;
                              if (rTrimmed.startsWith('- ') || rTrimmed.startsWith('* ') || /^\d+\.\s/.test(rTrimmed)) {
                                return (
                                  <div key={rIdx} className="flex items-start gap-2.5 text-[#1E1E1E] pl-1 text-left">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-600 mt-2 flex-shrink-0" />
                                    <span className="leading-[1.6] text-left">{renderInlineText(rTrimmed, handleInternalLinkClick)}</span>
                                  </div>
                                );
                              }
                              return (
                                <p key={rIdx} className="text-[#1E1E1E] leading-[1.6] text-left">
                                  {renderInlineText(rTrimmed, handleInternalLinkClick)}
                                </p>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  // 4. Bullet / Numbered Lists
                  if (lines.every(l => !l.trim() || l.trim().startsWith('- ') || l.trim().startsWith('* ') || /^\d+\.\s/.test(l.trim()))) {
                    return (
                      <ul key={bIdx} className="space-y-3 pl-2 my-4 text-[#1E1E1E] text-left">
                        {lines.map((it, iIdx) => {
                          const cleanItem = it.replace(/^[-*•\d.]\s*/, '').trim();
                          if (!cleanItem) return null;
                          return (
                            <li key={iIdx} className="flex items-start gap-2.5 text-left">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-600 mt-2 flex-shrink-0" />
                              <span className="leading-[1.6] text-left">
                                {renderInlineText(cleanItem, handleInternalLinkClick)}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    );
                  }

                  // 5. Standard paragraph
                  return (
                    <p key={bIdx} className="text-[#1E1E1E] leading-[1.6] text-left">
                      {renderInlineText(trimmed, handleInternalLinkClick)}
                    </p>
                  );
                });
              })()}
              </div>

              {/* Sticky Sidebar B2B Conversion CTA */}
              <div className="lg:col-span-4 lg:sticky lg:top-6">
                <B2BConversionBanner
                  variant="sidebar"
                  surface="light"
                  contextLabel={`Article Sidebar Inquiry: ${blog.title}`}
                  onBeforeNavigate={onClose}
                  onNavigatePage={(page: NavPageId, subTarget?: string) => onNavigateSection(page, subTarget)}
                  onOpenQuote={onOpenQuoteModal}
                />
              </div>
            </div>

            {/* Full-Width B2B Conversion CTA Banner Below Article Content */}
            <B2BConversionBanner
              variant="banner"
              surface="light"
              contextLabel={`Article Inquiry: ${blog.title}`}
              onBeforeNavigate={onClose}
              onNavigatePage={(page: NavPageId, subTarget?: string) => onNavigateSection(page, subTarget)}
              onOpenQuote={onOpenQuoteModal}
            />

            {/* Structured FAQ Section (Rendered with Semantic Schema H2/H3 Alignment) */}
            {blog.faqs && blog.faqs.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-slate-200 text-left">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-red-100 text-red-700 flex items-center justify-center font-black text-sm">
                    ?
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#1E1E1E] tracking-tight text-left">
                    Frequently Asked Questions
                  </h2>
                </div>
                <div className="space-y-3">
                  {blog.faqs.map((faq, fIdx) => (
                    <div key={fIdx} className="p-5 rounded-[20px] bg-slate-50 border border-slate-200 space-y-2 text-left">
                      <h3 className="text-sm sm:text-base font-bold text-[#1E1E1E] flex items-start gap-2 text-left">
                        <span className="text-red-600 font-extrabold flex-shrink-0">Q:</span>
                        <span>{faq.question}</span>
                      </h3>
                      <p className="text-xs sm:text-sm text-[#1E1E1E] leading-[1.6] pl-5 text-left">
                        {renderInlineText(faq.answer, handleInternalLinkClick)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Structured Symptom-to-Component Diagnostic Table (when provided) */}
            {blog.diagnosticTable && blog.diagnosticTable.rows.length > 0 && (
              <div className="space-y-3 pt-2 text-left">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#1E1E1E] tracking-tight">
                  {blog.diagnosticTable.title}
                </h2>
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-600">
                        <th className="py-3 px-4 font-semibold">Observed Symptom</th>
                        <th className="py-3 px-4 font-semibold">Likely Faulty Rail / Component</th>
                        <th className="py-3 px-4 font-semibold">Bench Diagnostic Check</th>
                        <th className="py-3 px-4 font-semibold">Chip-Level Repair Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {blog.diagnosticTable.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50/70 align-top">
                          <td className="py-3 px-4 font-semibold text-slate-900">{row.symptom}</td>
                          <td className="py-3 px-4 text-slate-700">{row.likelyComponent}</td>
                          <td className="py-3 px-4 font-mono text-xs text-slate-600">{row.diagnosticCheck}</td>
                          <td className="py-3 px-4 text-slate-700">{row.repairAction}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Prominent Targeted B2B CTA Box (e.g., Audit Trail / Hisaab Pro / Custom Software) */}
            {blog.highlightCta && (
              <div className="p-6 rounded-[24px] bg-[#FAFAF9] border-2 border-[#C81E1E]/25 space-y-4 text-left">
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-[#C81E1E] block">
                    {blog.highlightCta.badge}
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                    {blog.highlightCta.heading}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {blog.highlightCta.description}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={blog.highlightCta.primaryHref}
                    onClick={(e) => {
                      e.preventDefault();
                      onClose();
                      onNavigateSection(blog.highlightCta!.primarySection);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm transition-colors inline-flex items-center gap-2"
                  >
                    <span>{blog.highlightCta.primaryLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href={blog.highlightCta.secondaryHref}
                    onClick={(e) => {
                      e.preventDefault();
                      onClose();
                      onNavigateSection(blog.highlightCta!.secondarySection);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 font-semibold text-xs sm:text-sm transition-colors inline-flex items-center gap-2"
                  >
                    <span>{blog.highlightCta.secondaryLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            )}

            {/* Prominent Sialkot Export Barcode Label Studio Internal Link Card */}
            <div className="p-6 rounded-[28px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-slate-700 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-6 text-left">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-red-600/20 border border-red-500/30 text-red-400 flex-shrink-0">
                  <Barcode className="w-6 h-6" />
                </div>
                <div className="space-y-1 text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30 font-mono">
                      FREE B2B EXPORT TOOL
                    </span>
                    <span className="text-xs text-slate-400">GS1-128 &amp; Code128</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white tracking-tight text-left">
                    Sialkot Export Barcode &amp; Shipping Carton Label Studio
                  </h3>
                  <p className="text-xs text-slate-300 max-w-xl leading-[1.6] text-left">
                    Create compliant thermal shipping labels, outer carton barcodes, and destination manifests for Sialkot surgical, leather, and sports consignments with instant zero-database printing.
                  </p>
                </div>
              </div>

              {/* Single Primary Red Action */}
              <a
                href="/tools/barcode-label-studio"
                onClick={(e) => {
                  e.preventDefault();
                  onClose();
                  onNavigateSection('export-barcode-studio');
                }}
                className="whitespace-nowrap px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-red-600/30 hover:shadow-red-600/50 transition-all flex items-center gap-2 cursor-pointer flex-shrink-0"
              >
                <span>Open Barcode Studio</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* Direct Contextual Internal Links to POS & Software Services */}
            <div className="p-5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB] space-y-3 text-left">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">
                  Next Steps: Software &amp; Offline POS Solutions
                </span>
                <span className="text-[11px] font-mono text-slate-500">Evonix Technologies Core Pages</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Need Windows offline billing, Digital Khata, custom SQL backends, or high-speed B2B websites? Explore our service pages:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <a
                  href="/services/erp-pos-software"
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    onNavigateSection('erp-pos-software');
                  }}
                  className="p-3 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#C81E1E] transition-colors flex items-center justify-between group"
                >
                  <div>
                    <span className="text-xs font-semibold text-slate-900 group-hover:text-[#C81E1E] block">
                      ERP &amp; POS Software
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      Offline Windows POS &amp; Khata
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#C81E1E] shrink-0" />
                </a>

                <a
                  href="/services/custom-software-development"
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    onNavigateSection('custom-software-development');
                  }}
                  className="p-3 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#C81E1E] transition-colors flex items-center justify-between group"
                >
                  <div>
                    <span className="text-xs font-semibold text-slate-900 group-hover:text-[#C81E1E] block">
                      Custom Software Dev
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      SQL, Desktop &amp; Cloud APIs
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#C81E1E] shrink-0" />
                </a>

                <a
                  href="/services/web-ecommerce-development"
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    onNavigateSection('web-ecommerce-development');
                  }}
                  className="p-3 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#C81E1E] transition-colors flex items-center justify-between group"
                >
                  <div>
                    <span className="text-xs font-semibold text-slate-900 group-hover:text-[#C81E1E] block">
                      Web &amp; E-Commerce
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      Speed, SEO &amp; Export Sites
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#C81E1E] shrink-0" />
                </a>

                <a
                  href="/sialkot-industrial-export-erp"
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    onNavigateSection('sialkot-industrial-export-erp');
                  }}
                  className="p-3 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#C81E1E] transition-colors flex items-center justify-between group"
                >
                  <div>
                    <span className="text-xs font-semibold text-slate-900 group-hover:text-[#C81E1E] block">
                      Sialkot Export ERP
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      WeBOC &amp; Factory Automation
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#C81E1E] shrink-0" />
                </a>
              </div>
            </div>

            {/* Contextual Architecture & Service Internal Links Grid */}
            {blog.internalLinks && blog.internalLinks.length > 0 && (
              <div className="space-y-3 pt-2 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Recommended Technical Architectures &amp; Tools
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">internal documentation</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {blog.internalLinks.map((link, lIdx) => {
                    const targetHref = resolveSectionHref(link.targetSection);
                    return (
                      <a
                        key={lIdx}
                        href={targetHref}
                        onClick={(e) => {
                          e.preventDefault();
                          onClose();
                          if (link.targetSection === 'software-pos') {
                            onNavigateSection('erp-pos-software');
                          } else if (link.targetSection === 'sialkot-export-erp') {
                            onNavigateSection('sialkot-industrial-export-erp');
                          } else {
                            onNavigateSection(link.targetSection);
                          }
                          if (onOpenQuoteModal && (link.targetSection === 'contact' || link.targetSection === 'services')) {
                            onOpenQuoteModal(link.label);
                          }
                        }}
                        className="p-4 rounded-[20px] border border-slate-200 hover:border-red-300 hover:bg-red-50/40 transition-all text-left flex items-center justify-between group cursor-pointer bg-white shadow-2xs"
                      >
                        <div className="pr-3">
                          <span className="text-[11px] font-bold text-red-600 block">
                            {link.label}
                          </span>
                          <span className="text-xs font-semibold text-[#1E1E1E] group-hover:text-red-700 transition-colors block mt-0.5">
                            {link.anchorText}
                          </span>
                          {link.description && (
                            <span className="text-[11px] text-slate-500 block mt-1 line-clamp-1">
                              {link.description}
                            </span>
                          )}
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-red-600 group-hover:translate-x-1 transition-all flex-shrink-0" />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Evonix Technologies Engineering Consultation Banner */}
            <div className="p-6 rounded-[28px] bg-red-50 border border-red-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
              <div className="text-left">
                <span className="text-xs font-semibold text-red-600 block">
                  Evonix Technologies Enterprise Solutions
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#1E1E1E] mt-0.5 text-left">
                  Need professional execution for this technical architecture?
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-[1.6] text-left">
                  Connect with our Sialkot and UAE engineering teams for custom software, ERP/POS implementation, or technical consulting.
                </p>
              </div>

              {/* Single Primary Red Action */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateSection('contact');
                  if (onOpenQuoteModal) {
                    onOpenQuoteModal(blog.title);
                  }
                }}
                className="whitespace-nowrap px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-red-600/25 transition-colors flex items-center gap-1.5 cursor-pointer flex-shrink-0"
              >
                <span>Contact Evonix Technologies</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Related Articles Section */}
            {related.length > 0 && (
              <div className="border-t border-slate-200 pt-8 space-y-4 text-left">
                <div className="flex items-center gap-2 text-[#1E1E1E] font-bold text-lg">
                  <BookOpen className="w-5 h-5 text-red-600" />
                  <span>Related Technical Case Studies</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {related.map((rel) => (
                    <button
                      key={rel.id}
                      onClick={() => onSelectBlog(rel)}
                      className="p-4 rounded-[20px] border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-left flex flex-col justify-between group cursor-pointer"
                    >
                      <div>
                        <span className="text-[10px] font-semibold text-red-600 uppercase">
                          {rel.categoryLabel}
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-[#1E1E1E] group-hover:text-red-600 transition-colors line-clamp-2 mt-1 text-left">
                          {rel.title}
                        </h4>
                      </div>
                      <span className="text-[11px] text-slate-500 mt-3 block">
                        {rel.readTime}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

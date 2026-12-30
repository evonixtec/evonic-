import React, { useEffect } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { CORE_REACT_PAGE_FAQS, CoreFaqPageKey } from '../../data/corePageFaqs';

interface CorePageFaqSectionProps {
  pageKey: CoreFaqPageKey;
  heading?: string;
}

/**
 * Renders visible FAQ accordions on live React hub pages (/tools, /services,
 * /products, /portfolio, /about, /contact) and injects matching FAQPage JSON-LD
 * into <head> while mounted.
 */
export const CorePageFaqSection: React.FC<CorePageFaqSectionProps> = ({
  pageKey,
  heading = 'Frequently Asked Questions',
}) => {
  const items = CORE_REACT_PAGE_FAQS[pageKey] || [];

  useEffect(() => {
    if (items.length === 0) return;
    const scriptId = `evonix-core-faq-schema-${pageKey}`;
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `https://www.evonixtec.com/${pageKey}#faq-react`,
      mainEntity: items.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
    document.head.appendChild(script);

    return () => {
      const node = document.getElementById(scriptId);
      if (node && node.parentNode) {
        node.parentNode.removeChild(node);
      }
    };
  }, [pageKey, items]);

  if (items.length === 0) return null;

  return (
    <section
      id={`faq-${pageKey}`}
      aria-label={heading}
      className="bg-white border-t border-slate-200 py-14 px-4 sm:px-6 lg:px-8 print:hidden"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="space-y-1.5 text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C81E1E]">
            <HelpCircle className="w-4 h-4" />
            <span>Quick Answers</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {heading}
          </h2>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => (
            <details
              key={item.question}
              open={idx === 0}
              className="group rounded-xl border border-slate-200 bg-slate-50/70 open:bg-white open:border-slate-300 transition-colors"
            >
              <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none text-sm sm:text-base font-semibold text-slate-900 select-none">
                <span>{item.question}</span>
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 group-open:rotate-180 group-open:text-[#C81E1E]" />
              </summary>
              <div className="px-5 pb-4 pt-0 text-sm text-slate-600 leading-relaxed border-t border-transparent group-open:border-slate-100">
                <p className="pt-2">{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CorePageFaqSection;

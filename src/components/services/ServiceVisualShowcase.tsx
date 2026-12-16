import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from 'lucide-react';
import {
  SERVICE_SHOWCASE_CATEGORIES,
  SERVICE_SHOWCASE_ITEMS,
  ServiceShowcaseCategoryId,
  ServiceShowcaseItem,
} from '../../data/serviceShowcase';
import { NavPageId } from '../../types';

interface ServiceVisualShowcaseProps {
  onSelectServiceForQuote?: (serviceName?: string) => void;
  onNavigatePage?: (page: NavPageId, subTarget?: string) => void;
  variant?: 'full' | 'compact';
  sectionId?: string;
}

export const ServiceVisualShowcase: React.FC<ServiceVisualShowcaseProps> = ({
  onSelectServiceForQuote,
  onNavigatePage,
  variant = 'full',
  sectionId = 'service-visual-catalog',
}) => {
  const [activeCategory, setActiveCategory] = useState<ServiceShowcaseCategoryId>('all');
  const [lightboxItem, setLightboxItem] = useState<ServiceShowcaseItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredItems =
    activeCategory === 'all'
      ? SERVICE_SHOWCASE_ITEMS
      : SERVICE_SHOWCASE_ITEMS.filter((item) => item.category === activeCategory);

  const lightboxIndex = lightboxItem
    ? filteredItems.findIndex((item) => item.id === lightboxItem.id)
    : -1;

  useEffect(() => {
    if (!lightboxItem) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxItem(null);
      } else if (event.key === 'ArrowRight' && filteredItems.length > 1) {
        const nextIdx = (lightboxIndex + 1) % filteredItems.length;
        setLightboxItem(filteredItems[nextIdx]);
      } else if (event.key === 'ArrowLeft' && filteredItems.length > 1) {
        const prevIdx = (lightboxIndex - 1 + filteredItems.length) % filteredItems.length;
        setLightboxItem(filteredItems[prevIdx]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxItem, lightboxIndex, filteredItems]);

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const handleExploreClick = (e: React.MouseEvent, item: ServiceShowcaseItem) => {
    if (onNavigatePage) {
      e.preventDefault();
      onNavigatePage(item.targetPage, item.subTarget);
    }
  };

  const showCategoryTabs = true;

  return (
    <section
      id={sectionId}
      className={
        variant === 'compact'
          ? 'mb-10 bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-6 sm:p-8 text-left space-y-6'
          : 'py-16 sm:py-20 bg-[#FAFAF9] border-b border-[#E5E7EB]'
      }
    >
      <div className={variant === 'compact' ? 'space-y-6' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10'}>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 text-left">
          <div className="max-w-3xl space-y-2.5">
            <p className="text-xs font-semibold text-[#C81E1E]">
              Evonix Software &amp; Automation Suite · 9 Core Offerings
            </p>
            <h2
              className={
                variant === 'compact'
                  ? 'text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight'
                  : 'text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight'
              }
            >
              Software, ERP, POS &amp; Business Automation Systems
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Explore our flagship software suites built in Sialkot for retail counters, pharmacies, mobile shops, surgical factories, B2B exporters, and automated sales teams. Click any visual for full-screen specs.
            </p>
          </div>

          {variant === 'compact' ? (
            <a
              href="/services"
              onClick={(e) => {
                if (onNavigatePage) {
                  e.preventDefault();
                  onNavigatePage('services');
                }
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
            >
              <span>Open Full Services Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          ) : (
            onSelectServiceForQuote && (
              <button
                type="button"
                onClick={() => onSelectServiceForQuote('Evonix Software Suite Live Demo')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
              >
                <span>Book Live Software Demo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {showCategoryTabs && (
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter software and service categories"
          >
            {SERVICE_SHOWCASE_CATEGORIES.map((category) => {
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category.id)}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#C81E1E] text-white'
                      : 'bg-white text-slate-700 border border-[#E5E7EB] hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const hasFailed = !!failedImages[item.id];
            return (
              <article
                key={item.id}
                className="bg-white border border-[#E5E7EB] hover:border-slate-300 rounded-xl overflow-hidden flex flex-col justify-between transition-colors text-left"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="group relative block w-full aspect-[4/3] bg-white border-b border-[#E5E7EB] overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#C81E1E]"
                    aria-label={`View full preview of ${item.title}`}
                  >
                    {!hasFailed ? (
                      <img
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => handleImageError(item.id)}
                        className="w-full h-full object-contain bg-white transition-transform duration-300 group-hover:scale-[1.015]"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#FAFAF9] flex flex-col items-center justify-center p-6 text-center space-y-2">
                        <span className="font-mono text-xs font-semibold text-[#C81E1E]">
                          {item.num} · {item.categoryLabel}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">
                          {item.title}
                        </span>
                      </div>
                    )}

                    <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/85 text-white text-[11px] font-semibold opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity whitespace-nowrap">
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </span>
                  </button>

                  <div className="p-5 sm:p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#C81E1E]">
                        {item.num} · {item.categoryLabel}
                      </span>
                      <span className="text-slate-500 truncate">{item.targetAudience}</span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-base sm:text-lg font-semibold text-slate-900 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs font-medium text-slate-700">{item.subtitle}</p>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.summary}
                    </p>

                    <ul className="space-y-1.5 pt-3 border-t border-[#E5E7EB] text-xs text-slate-800">
                      {item.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#C81E1E] shrink-0 mt-0.5" />
                          <span className="leading-snug">{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-5 sm:px-6 py-4 bg-[#FAFAF9] border-t border-[#E5E7EB] flex items-center justify-between gap-3">
                  <a
                    href={item.targetHref}
                    onClick={(e) => handleExploreClick(e, item)}
                    className="text-xs font-semibold text-slate-800 hover:text-[#C81E1E] inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span>{item.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>

                  {onSelectServiceForQuote && (
                    <button
                      type="button"
                      onClick={() => onSelectServiceForQuote(item.quoteSubject)}
                      className="px-3 py-1.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Book Demo
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-lightbox-title"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="bg-white border border-[#E5E7EB] rounded-xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E5E7EB] sticky top-0 bg-white z-10">
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold text-[#C81E1E]">
                  {lightboxItem.num} · {lightboxItem.categoryLabel}
                </p>
                <h3
                  id="service-lightbox-title"
                  className="text-base sm:text-lg font-semibold text-slate-900 truncate"
                >
                  {lightboxItem.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {filteredItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const prevIdx =
                          (lightboxIndex - 1 + filteredItems.length) % filteredItems.length;
                        setLightboxItem(filteredItems[prevIdx]);
                      }}
                      aria-label="Previous service preview"
                      className="p-2 rounded-lg border border-[#E5E7EB] hover:bg-[#FAFAF9] text-slate-700 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (lightboxIndex + 1) % filteredItems.length;
                        setLightboxItem(filteredItems[nextIdx]);
                      }}
                      aria-label="Next service preview"
                      className="p-2 rounded-lg border border-[#E5E7EB] hover:bg-[#FAFAF9] text-slate-700 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  aria-label="Close service preview"
                  className="p-2 rounded-lg border border-[#E5E7EB] hover:bg-[#FAFAF9] text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-lg overflow-hidden">
                <img
                  src={lightboxItem.imageUrl}
                  alt={lightboxItem.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[62vh] object-contain mx-auto bg-white"
                />
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
                <div className="space-y-1 max-w-2xl text-left">
                  <p className="text-xs font-semibold text-slate-500">
                    Designed for {lightboxItem.targetAudience}
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {lightboxItem.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <a
                    href={lightboxItem.targetHref}
                    onClick={(e) => {
                      setLightboxItem(null);
                      handleExploreClick(e, lightboxItem);
                    }}
                    className="px-4 py-2.5 rounded-lg bg-[#FAFAF9] hover:bg-slate-100 border border-[#E5E7EB] text-slate-900 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>{lightboxItem.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  {onSelectServiceForQuote && (
                    <button
                      type="button"
                      onClick={() => {
                        const subject = lightboxItem.quoteSubject;
                        setLightboxItem(null);
                        onSelectServiceForQuote(subject);
                      }}
                      className="px-5 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>Book a Live Demo</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ServiceVisualShowcase;

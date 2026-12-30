import React from 'react';
import { Globe } from 'lucide-react';
import { AppLanguage, LANGUAGE_COPY, useLanguage } from '../../contexts/LanguageContext';
import { NavPageId } from '../../types';

const LANG_ORDER: AppLanguage[] = ['en', 'ur', 'ar'];

export const LanguageSwitcher: React.FC = () => {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Select display language"
      className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 shrink-0"
    >
      <Globe className="w-3.5 h-3.5 text-slate-500 mx-1 hidden sm:block shrink-0" aria-hidden="true" />
      {LANG_ORDER.map((code) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={active}
            className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              active
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
            }`}
          >
            {LANGUAGE_COPY[code].label}
          </button>
        );
      })}
    </div>
  );
};

interface RtlLocaleBannerProps {
  onNavigatePage: (page: NavPageId) => void;
  onOpenQuote: (serviceType?: string) => void;
}

/**
 * Displayed cleanly beneath the fixed navbar whenever Urdu or Arabic RTL mode is active.
 */
export const RtlLocaleBanner: React.FC<RtlLocaleBannerProps> = ({
  onNavigatePage,
  onOpenQuote,
}) => {
  const { lang, copy, setLang } = useLanguage();
  if (lang === 'en') return null;

  return (
    <div
      dir={copy.dir}
      className="w-full bg-slate-950 text-white border-b border-slate-800 px-4 pt-[72px] pb-3 print:hidden"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-white">{copy.bannerTitle}</p>
          <p className="text-xs text-slate-300 leading-relaxed">{copy.bannerBody}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigatePage('products')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
          >
            {copy.products}
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('services')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
          >
            {copy.services}
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('tools')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
          >
            {copy.tools}
          </button>
          <button
            type="button"
            onClick={() => onOpenQuote()}
            className="px-3 py-1.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-xs font-semibold text-white cursor-pointer"
          >
            {copy.requestQuote}
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className="px-2.5 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs font-semibold text-slate-300 cursor-pointer"
          >
            EN
          </button>
        </div>
      </div>
    </div>
  );
};

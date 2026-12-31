import React from 'react';
import { Check, ArrowRight, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface PricingTiersSectionProps {
  onOpenQuote: (servicePrefill?: string) => void;
}

/**
 * Clean 3-tier transparent engagement packages synced to EN / UR / AR RTL context.
 */
export const PricingTiersSection: React.FC<PricingTiersSectionProps> = ({ onOpenQuote }) => {
  const { copy } = useLanguage();

  return (
    <section
      id="pricing-tiers"
      className="py-16 sm:py-20 bg-[#FAFAF9] border-t border-b border-[#E5E7EB]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-3xl text-left space-y-2.5">
          <p className="text-xs font-semibold text-[#C81E1E] uppercase tracking-wider">
            {copy.pricing.kicker}
          </p>
          <h2 className="text-2xl sm:text-4xl font-semibold text-slate-900 tracking-tight">
            {copy.pricing.heading}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {copy.pricing.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {copy.pricing.tiers.map((tier, idx) => {
            const highlighted = idx === 1;
            return (
              <article
                key={tier.name}
                className={`rounded-2xl border p-6 sm:p-7 flex flex-col justify-between gap-6 text-left transition-colors ${
                  highlighted
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xl'
                    : 'bg-white border-[#E5E7EB] text-slate-900 hover:border-slate-300'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold leading-snug">{tier.name}</h3>
                      <p
                        className={`text-xs mt-1 ${
                          highlighted ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {tier.cadence}
                      </p>
                    </div>
                    {highlighted && (
                      <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-white bg-[#C81E1E] px-2.5 py-1 rounded-md">
                        {copy.pricing.popularBadge}
                      </span>
                    )}
                  </div>

                  <div className="pt-3 border-t border-current/10">
                    <div
                      className={`text-2xl sm:text-3xl font-bold tracking-tight tabular-nums ${
                        highlighted ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {tier.price}
                    </div>
                    <p
                      className={`text-xs mt-1.5 leading-relaxed ${
                        highlighted ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {tier.audience}
                    </p>
                  </div>

                  <ul className="space-y-2.5 pt-2">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs sm:text-sm">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            highlighted ? 'text-emerald-400' : 'text-[#C81E1E]'
                          }`}
                        />
                        <span className={highlighted ? 'text-slate-200' : 'text-slate-700'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenQuote(tier.servicePrefill)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    highlighted
                      ? 'bg-[#C81E1E] hover:bg-[#A6171E] text-white'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  <span>{copy.pricing.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </article>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 flex items-center gap-1.5 text-left">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{copy.pricing.note}</span>
        </p>
      </div>
    </section>
  );
};

export default PricingTiersSection;

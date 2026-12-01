import React, { useState } from 'react';
import { Building2, ArrowRight, MessageSquare } from 'lucide-react';
import { COMPANY_INFO } from '../../data/content';

const WHATSAPP_NUMBER =
  (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(/[^0-9]/g, '') ||
  COMPANY_INFO.contact.whatsapp;

export interface OwnStoreSavingsCtaProps {
  /** Exact calculator name referenced in the pre-filled WhatsApp message & analytics */
  toolName: string;
  /** Short platform label shown in headings (e.g. "Amazon FBA", "Stripe", "Temu", "Shopify") */
  platformName: string;
  /** Main section H2 headline */
  headline: string;
  /** Subtitle badge next to Scale Simulator */
  subtitleLabel: string;
  /** Label for Metric 1 (current platform fees) */
  feeMetricLabel: string;
  /** Short footnote under Metric 1 */
  feeBreakdownNote: string;
  /** Label for Metric 2 (own-store benchmark) */
  ownStoreLabel?: string;
  /** Short footnote under Metric 2 */
  ownStoreNote?: string;
  /** Gross order value per single order/invoice in calculator currency */
  perOrderRevenue: number;
  /** Platform/gateway fee per single order/invoice in calculator currency */
  perOrderPlatformFee: number;
  /** Optional annual fixed platform subscription cost (e.g. Shopify plan * 12) */
  annualFixedPlatformCost?: number;
  /** Own-store direct processing fee per single order in calculator currency */
  ownStorePerOrderFee: number;
  /** Benchmark custom storefront build cost in calculator currency (default ~$2,500 USD eq.) */
  storeBuildBenchmark?: number;
  /** Currency formatting callback */
  formatMoney: (value: number, decimals?: number) => string;
  /** Optional extra context appended inside the WhatsApp pre-filled message */
  extraContext?: string;
  /** Custom conversion paragraph above CTA buttons */
  ctaDescription?: string;
  /** Optional default monthly volume */
  defaultMonthlyOrders?: number;
}

function trackCalculatorWhatsAppClick(toolName: string, monthlyOrders: number): void {
  if (typeof window === 'undefined') return;
  try {
    const win = window as unknown as {
      gtag?: (...args: unknown[]) => void;
      dataLayer?: Record<string, unknown>[];
    };
    const payload = {
      handoff_source: 'calculator_savings_cta',
      sales_funnel: 'ecommerce_store',
      calculator_name: toolName,
      monthly_orders: monthlyOrders,
      page_path: window.location.pathname,
      page_host: window.location.hostname,
    };
    if (typeof win.gtag === 'function') {
      win.gtag('event', 'evonix_whatsapp_handoff', payload);
    }
    if (Array.isArray(win.dataLayer)) {
      win.dataLayer.push({
        event: 'evonix_whatsapp_handoff',
        ...payload,
      });
    }
  } catch {
    // Ignore analytics errors
  }
}

export const OwnStoreSavingsCta: React.FC<OwnStoreSavingsCtaProps> = ({
  toolName,
  platformName,
  headline,
  subtitleLabel,
  feeMetricLabel,
  feeBreakdownNote,
  ownStoreLabel = 'Est. Own-Store Card Processing',
  ownStoreNote = 'Approx. 2.9% + $0.30 direct gateway (0% marketplace cut)',
  perOrderRevenue,
  perOrderPlatformFee,
  annualFixedPlatformCost = 0,
  ownStorePerOrderFee,
  storeBuildBenchmark = 2500,
  formatMoney,
  extraContext,
  ctaDescription,
  defaultMonthlyOrders = 150,
}) => {
  const [monthlyOrders, setMonthlyOrders] = useState<number>(defaultMonthlyOrders);

  const safeRevenue = Math.max(0, Number.isFinite(perOrderRevenue) ? perOrderRevenue : 0);
  const safePlatformFee = Math.max(0, Number.isFinite(perOrderPlatformFee) ? perOrderPlatformFee : 0);
  const safeOwnFee = Math.max(0, Number.isFinite(ownStorePerOrderFee) ? ownStorePerOrderFee : 0);
  const safeAnnualFixed = Math.max(
    0,
    Number.isFinite(annualFixedPlatformCost) ? annualFixedPlatformCost : 0
  );

  const annualOrders = monthlyOrders * 12;
  const annualGrossRevenue = safeRevenue * annualOrders;
  const annualPlatformFees = safePlatformFee * annualOrders + safeAnnualFixed;
  const annualOwnStoreCost = safeOwnFee * annualOrders;
  const annualFeeSavings = Math.max(0, annualPlatformFees - annualOwnStoreCost);
  const monthlyFeeSavings = annualFeeSavings / 12;

  const paybackMonths =
    monthlyFeeSavings > 0 ? storeBuildBenchmark / monthlyFeeSavings : Infinity;
  const paybackDisplay = !Number.isFinite(paybackMonths)
    ? 'Custom Quote'
    : paybackMonths < 1
    ? '< 1 month'
    : paybackMonths <= 24
    ? `~${paybackMonths.toFixed(1)} months`
    : '24+ months';

  const annualFeesDisplay = formatMoney(annualPlatformFees, 0);
  const annualSavingsDisplay = formatMoney(annualFeeSavings, 0);
  const contextSnippet = extraContext ? ` (${extraContext})` : '';

  const waMessage = encodeURIComponent(
    `Hi Evonix Technologies, I just used your ${toolName} (~${monthlyOrders} orders/mo, ~${annualFeesDisplay}/yr in ${platformName} fees, est. ${annualSavingsDisplay}/yr savings${contextSnippet}). I'd like a free consultation on building my own branded e-commerce store and saving on platform fees.`
  );

  const sliderId = `own-store-slider-${toolName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return (
    <section
      aria-label={`${platformName} Fees vs Your Own Store Annual Savings Simulator`}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 text-white shadow-sm"
    >
      {/* Header Row + Quick Volume Presets */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <Building2 className="w-3.5 h-3.5 text-[#C81E1E] shrink-0" />
            <span>Own Store Savings Simulator</span>
            <span aria-hidden="true">·</span>
            <span>{subtitleLabel}</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
            {headline}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[50, 150, 350, 750].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setMonthlyOrders(preset)}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                monthlyOrders === preset
                  ? 'bg-white text-slate-950'
                  : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-600'
              }`}
            >
              {preset} / mo
            </button>
          ))}
        </div>
      </div>

      {/* Monthly Volume Slider */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <label htmlFor={sliderId} className="text-slate-300 font-medium">
            Estimated Monthly Order Volume
          </label>
          <span className="font-mono font-bold text-white tabular-nums">
            {monthlyOrders.toLocaleString()} orders/mo ({annualOrders.toLocaleString()} / yr ·{' '}
            {formatMoney(annualGrossRevenue, 0)} gross)
          </span>
        </div>
        <input
          id={sliderId}
          type="range"
          min={20}
          max={1000}
          step={10}
          value={monthlyOrders}
          onChange={(e) => setMonthlyOrders(Number(e.target.value))}
          className="w-full accent-[#C81E1E] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] font-mono text-slate-500 tabular-nums">
          <span>20 / mo</span>
          <span>250 / mo</span>
          <span>500 / mo</span>
          <span>1,000 / mo</span>
        </div>
      </div>

      {/* 4-Column Tabular Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-xs text-slate-400 block">{feeMetricLabel}</span>
          <span className="font-mono text-xl sm:text-2xl font-bold text-red-400 tabular-nums block">
            {formatMoney(annualPlatformFees, 0)}
          </span>
          <span className="text-[11px] text-slate-400 block leading-snug">
            {feeBreakdownNote}
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-xs text-slate-400 block">{ownStoreLabel}</span>
          <span className="font-mono text-xl sm:text-2xl font-bold text-slate-100 tabular-nums block">
            {formatMoney(annualOwnStoreCost, 0)}
          </span>
          <span className="text-[11px] text-slate-400 block leading-snug">
            {ownStoreNote}
          </span>
        </div>

        <div className="bg-slate-950 border border-emerald-500/35 rounded-xl p-4 space-y-1">
          <span className="text-xs text-emerald-400 font-semibold block">
            Est. Annual Fee Savings
          </span>
          <span className="font-mono text-xl sm:text-2xl font-bold text-emerald-400 tabular-nums block">
            +{formatMoney(annualFeeSavings, 0)} / yr
          </span>
          <span className="text-[11px] text-slate-400 block leading-snug">
            ~{formatMoney(monthlyFeeSavings, 0)}/mo kept on repeat &amp; direct orders
          </span>
        </div>

        <div className="bg-slate-950 border border-slate-700 rounded-xl p-4 space-y-1">
          <span className="text-xs text-slate-300 font-semibold block">
            Est. Store Payback Window
          </span>
          <span className="font-mono text-xl sm:text-2xl font-bold text-white tabular-nums block">
            {paybackDisplay}
          </span>
          <span className="text-[11px] text-slate-400 block leading-snug">
            {paybackMonths > 24 || !Number.isFinite(paybackMonths)
              ? 'Ask us for a tailored store & ERP roadmap'
              : `vs. ~${formatMoney(storeBuildBenchmark, 0)} custom store benchmark`}
          </span>
        </div>
      </div>

      {/* Direct B2B Conversion Action Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-3 border-t border-slate-800">
        <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
          {ctaDescription ||
            'Ready to keep more margin on repeat customers? Evonix Technologies builds custom e-commerce storefronts and inventory/ERP systems for scaling brands across the UAE, UK, USA, Pakistan, and worldwide.'}
        </p>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCalculatorWhatsAppClick(toolName, monthlyOrders)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" />
            <span>WhatsApp Consultation</span>
          </a>

          <a
            href="https://www.evonixtec.com/services/web-ecommerce-development"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <span>Build Your Own Store</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default OwnStoreSavingsCta;

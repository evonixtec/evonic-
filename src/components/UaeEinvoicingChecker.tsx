import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  MessageSquare,
  Calendar,
  Building2,
  FileCode2,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/content';
import { NavPageId } from '../types';

export interface UaeEinvoicingCheckerProps {
  onOpenQuote?: (serviceName?: string) => void;
  onNavigatePage?: (page: NavPageId, subTarget?: string) => void;
}

type EntityType = 'private' | 'government';
type RevenueTier = 'over_50m' | 'under_50m';
type InvoiceMix = 'b2b_b2g' | 'b2c_only';
type BillingSystem = 'excel_pdf' | 'legacy_accounting' | 'custom_erp' | 'peppol_ready';

export const UaeEinvoicingChecker: React.FC<UaeEinvoicingCheckerProps> = ({
  onOpenQuote,
  onNavigatePage,
}) => {
  const [entityType, setEntityType] = useState<EntityType>('private');
  const [revenueTier, setRevenueTier] = useState<RevenueTier>('under_50m');
  const [invoiceMix, setInvoiceMix] = useState<InvoiceMix>('b2b_b2g');
  const [billingSystem, setBillingSystem] = useState<BillingSystem>('legacy_accounting');
  const [hasTrnSynced, setHasTrnSynced] = useState<boolean>(true);
  const [hasAspAppointed, setHasAspAppointed] = useState<boolean>(false);
  const [delayMonths, setDelayMonths] = useState<number>(3);

  const assessment = useMemo(() => {
    const isExemptB2C = invoiceMix === 'b2c_only';

    let phaseTitle = 'Phase 2 — UAE SMEs (Under AED 50M)';
    let aspDeadline = 'March 31, 2027';
    let goLiveDate = 'July 1, 2027';
    let urgencyLevel: 'critical' | 'high' | 'exempt' = 'high';

    if (isExemptB2C) {
      phaseTitle = 'B2C Retail — Currently Outside Mandatory B2B/B2G Scope';
      aspDeadline = 'Not Mandatory Yet';
      goLiveDate = 'Keep VAT 5% Receipts Ready';
      urgencyLevel = 'exempt';
    } else if (entityType === 'government') {
      phaseTitle = 'Phase 3 — UAE Government & Semi-Gov Entities';
      aspDeadline = 'March 31, 2027';
      goLiveDate = 'October 1, 2027';
      urgencyLevel = 'high';
    } else if (revenueTier === 'over_50m') {
      phaseTitle = 'Phase 1 — Large Enterprises (AED 50M+ Revenue)';
      aspDeadline = 'October 30, 2026 (Past Cutoff)';
      goLiveDate = 'January 1, 2027 (Mandatory)';
      urgencyLevel = 'critical';
    }

    let score = 15;
    if (billingSystem === 'peppol_ready') score += 45;
    else if (billingSystem === 'custom_erp') score += 25;
    else if (billingSystem === 'legacy_accounting') score += 15;
    else score += 5;

    if (hasTrnSynced) score += 20;
    if (hasAspAppointed) score += 20;
    if (isExemptB2C) score = Math.max(score, 85);
    score = Math.min(100, score);

    const estimatedPenaltyAed = isExemptB2C
      ? 0
      : delayMonths > 0
      ? 5000 + Math.max(0, delayMonths - 1) * 5000
      : 0;

    const checklist = [
      {
        label: 'Structured PINT-AE XML Invoice Output (PDFs no longer valid for B2B)',
        done: billingSystem === 'peppol_ready' || isExemptB2C,
      },
      {
        label: 'MoF Accredited Service Provider (ASP) Appointed on Peppol 5-Corner Network',
        done: hasAspAppointed || isExemptB2C,
      },
      {
        label: 'Company TRN & Tax Identifiers Synced on EmaraTax',
        done: hasTrnSynced,
      },
      {
        label: 'End-to-End Credit Note, Debit Note & 5-Year FTA Archive Testing',
        done: billingSystem === 'peppol_ready' && hasAspAppointed,
      },
    ];

    return {
      isExemptB2C,
      phaseTitle,
      aspDeadline,
      goLiveDate,
      urgencyLevel,
      score,
      estimatedPenaltyAed,
      checklist,
    };
  }, [entityType, revenueTier, invoiceMix, billingSystem, hasTrnSynced, hasAspAppointed, delayMonths]);

  const quoteSummary = `UAE E-Invoicing 2027 Audit — ${assessment.phaseTitle} | Score: ${assessment.score}% | System: ${billingSystem}`;
  const whatsappHref = `https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(
    `Hello Evonix UAE Desk, I ran the UAE E-Invoicing 2027 Readiness Checker. Result: ${assessment.phaseTitle}, Readiness Score ${assessment.score}%, Current System: ${billingSystem}. Please share PINT-AE ERP upgrade options.`
  )}`;

  return (
    <div className="space-y-6 text-left">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Controls */}
        <div className="lg:col-span-7 space-y-5 bg-slate-950/70 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-red-400" />
              <h2 className="text-sm sm:text-base font-bold text-white">
                1. Enter Your UAE Business Profile
              </h2>
            </div>
            <span className="font-mono text-[11px] text-slate-400">MoF PINT-AE 2026/2027</span>
          </div>

          {/* Entity Type */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Business Entity Type
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { id: 'private' as const, label: 'Private / LLC / Free Zone' },
                { id: 'government' as const, label: 'Government / B2G Entity' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setEntityType(opt.id)}
                  className={`px-3.5 py-2.5 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer ${
                    entityType === opt.id
                      ? 'bg-red-600/20 border-red-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Revenue Tier */}
          {entityType === 'private' && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Annual UAE Revenue
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { id: 'over_50m' as const, label: 'AED 50M or Above (Phase 1)' },
                  { id: 'under_50m' as const, label: 'Under AED 50M SME (Phase 2)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRevenueTier(opt.id)}
                    className={`px-3.5 py-2.5 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer ${
                      revenueTier === opt.id
                        ? 'bg-red-600/20 border-red-500 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Invoice Type */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Who Do You Issue Invoices To?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { id: 'b2b_b2g' as const, label: 'B2B Companies or Gov (Mandatory)' },
                { id: 'b2c_only' as const, label: 'Walk-in B2C Retail Only' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setInvoiceMix(opt.id)}
                  className={`px-3.5 py-2.5 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer ${
                    invoiceMix === opt.id
                      ? 'bg-red-600/20 border-red-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Current Invoicing Setup */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Current Billing / ERP Software
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { id: 'excel_pdf' as const, label: 'Excel / Word / Static PDFs' },
                { id: 'legacy_accounting' as const, label: 'Tally / QuickBooks / Older POS' },
                { id: 'custom_erp' as const, label: 'Custom ERP (Needs XML Bridge)' },
                { id: 'peppol_ready' as const, label: 'Peppol / PINT-AE XML Ready' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBillingSystem(opt.id)}
                  className={`px-3.5 py-2.5 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer ${
                    billingSystem === opt.id
                      ? 'bg-red-600/20 border-red-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Compliance Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={hasTrnSynced}
                onChange={(e) => setHasTrnSynced(e.target.checked)}
                className="mt-0.5 accent-red-600"
              />
              <span className="text-xs text-slate-200 leading-snug">
                TRN / VAT ID synced cleanly on EmaraTax
              </span>
            </label>
            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={hasAspAppointed}
                onChange={(e) => setHasAspAppointed(e.target.checked)}
                className="mt-0.5 accent-red-600"
              />
              <span className="text-xs text-slate-200 leading-snug">
                MoF Accredited Service Provider (ASP) selected
              </span>
            </label>
          </div>

          {/* Delay Penalty Simulator */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">
                Simulate Late Compliance Penalty (Months Delayed)
              </span>
              <span className="font-mono font-bold text-red-400 tabular-nums">
                {delayMonths} {delayMonths === 1 ? 'Month' : 'Months'}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={12}
              value={delayMonths}
              onChange={(e) => setDelayMonths(Number(e.target.value))}
              className="w-full accent-red-600 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">
              UAE Cabinet decisions apply AED 5,000 base fine plus AED 5,000 per month of continued delay.
            </p>
          </div>
        </div>

        {/* Right: Live Readiness Output */}
        <div className="lg:col-span-5 space-y-4 bg-slate-950 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Live Compliance Verdict
            </span>
            <span
              className={`font-mono text-xs font-bold tabular-nums px-2.5 py-0.5 rounded ${
                assessment.urgencyLevel === 'critical'
                  ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                  : assessment.urgencyLevel === 'high'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}
            >
              Readiness: {assessment.score}%
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-start gap-2">
              {assessment.urgencyLevel === 'exempt' ? (
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              )}
              <h3 className="text-base font-bold text-white leading-snug">
                {assessment.phaseTitle}
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono text-xs">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[10px] font-sans text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-red-400" />
                <span>ASP Cutoff</span>
              </div>
              <div className="font-bold text-white tabular-nums">{assessment.aspDeadline}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-[10px] font-sans text-slate-400 flex items-center gap-1">
                <FileCode2 className="w-3 h-3 text-red-400" />
                <span>Go-Live Date</span>
              </div>
              <div className="font-bold text-white tabular-nums">{assessment.goLiveDate}</div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
            <div>
              <div className="text-[11px] text-slate-400">
                Estimated Fine Risk ({delayMonths} mo delay)
              </div>
              <div className="font-mono text-xl font-bold text-red-400 tabular-nums mt-0.5">
                AED {assessment.estimatedPenaltyAed.toLocaleString()}
              </div>
            </div>
            <span className="text-[11px] font-mono text-slate-400 text-right">
              PINT-AE<br />Peppol XML
            </span>
          </div>

          {/* 4-Step Action Checklist */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-semibold text-slate-300">Required Action Checklist:</div>
            <ul className="space-y-2">
              {assessment.checklist.map((item) => (
                <li
                  key={item.label}
                  className="flex items-start gap-2 text-xs text-slate-300 leading-snug"
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      item.done ? 'text-emerald-400' : 'text-slate-600'
                    }`}
                  />
                  <span className={item.done ? 'text-slate-200' : 'text-slate-400'}>
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action CTAs */}
          <div className="space-y-2.5 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => onOpenQuote && onOpenQuote(quoteSummary)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              <span>Book UAE PINT-AE ERP Audit</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 text-red-400" />
                <span>WhatsApp UAE Desk</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigatePage && onNavigatePage('software-development-company-uae')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
              >
                <span>UAE ERP Solutions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UaeEinvoicingChecker;

import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  MessageSquare,
  Store,
  Zap,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/content';
import { NavPageId } from '../types';

export interface FbrTier1PosCheckerProps {
  onOpenQuote?: (serviceName?: string) => void;
  onNavigatePage?: (page: NavPageId, subTarget?: string) => void;
}

const SHOP_CATEGORIES = [
  'Pharmacy / Medical Store',
  'Garments & Footwear',
  'Kiryana / Super Mart',
  'Mobile & Electronics',
  'Auto Spare Parts / Hardware',
  'Wholesale & Distribution',
];

export const FbrTier1PosChecker: React.FC<FbrTier1PosCheckerProps> = ({
  onOpenQuote,
  onNavigatePage,
}) => {
  const [shopCategory, setShopCategory] = useState<string>(SHOP_CATEGORIES[0]);
  const [shopAreaSqFt, setShopAreaSqFt] = useState<number>(650);
  const [annualElectricBillPkr, setAnnualElectricBillPkr] = useState<number>(850000);
  const [inShoppingMall, setInShoppingMall] = useState<boolean>(false);
  const [isChainOrFranchise, setIsChainOrFranchise] = useState<boolean>(false);
  const [isWholesalerRetailer, setIsWholesalerRetailer] = useState<boolean>(false);

  const verdict = useMemo(() => {
    const triggers: string[] = [];
    if (shopAreaSqFt >= 1000) {
      triggers.push(`Shop area is ${shopAreaSqFt.toLocaleString()} sq ft (1,000+ sq ft threshold)`);
    }
    if (annualElectricBillPkr > 1200000) {
      triggers.push(
        `12-month electricity bill is Rs ${annualElectricBillPkr.toLocaleString()} (above Rs 1.2M threshold)`
      );
    }
    if (inShoppingMall) {
      triggers.push('Located inside a commercial shopping mall or plaza');
    }
    if (isChainOrFranchise) {
      triggers.push('Operates as part of a brand chain or franchise');
    }
    if (isWholesalerRetailer) {
      triggers.push('Registered wholesaler-cum-retailer supplying bulk & counter sales');
    }

    const isTier1 = triggers.length > 0;
    const recommendedPlan = isTier1
      ? 'Evonix Hisaab Pro — Multi-Branch & FBR Tier-1 POS'
      : 'Evonix Hisaab Pro — Business Lifetime (Rs 38,000 One-Time)';

    return {
      isTier1,
      triggers,
      recommendedPlan,
    };
  }, [
    shopAreaSqFt,
    annualElectricBillPkr,
    inShoppingMall,
    isChainOrFranchise,
    isWholesalerRetailer,
  ]);

  const quoteSubject = `FBR Tier-1 POS Check (${shopCategory}) — ${
    verdict.isTier1 ? 'Tier-1 Integration Needed' : 'Offline Lifetime POS Recommended'
  }`;

  const whatsappHref = `https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(
    `Hello Evonix Technologies, I checked my ${shopCategory} in the FBR Tier-1 POS Checker. Status: ${
      verdict.isTier1 ? 'Tier-1 FBR POS Required' : 'Non-Tier-1 Offline POS'
    } (${shopAreaSqFt} sq ft, Yearly Electricity Rs ${annualElectricBillPkr.toLocaleString()}). Please share Evonix Hisaab Pro demo & pricing.`
  )}`;

  return (
    <div className="space-y-6 text-left">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Shop Criteria Inputs */}
        <div className="lg:col-span-7 space-y-5 bg-slate-950/70 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Store className="w-4 h-4 text-red-400" />
              <h2 className="text-sm sm:text-base font-bold text-white">
                1. Enter Your Shop Details (Section 2(43A) Rules)
              </h2>
            </div>
            <span className="font-mono text-[11px] text-slate-400">FBR 2026/2027</span>
          </div>

          {/* Shop Category */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Shop or Medical Store Type
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SHOP_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setShopCategory(cat)}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer ${
                    shopCategory === cat
                      ? 'bg-red-600/20 border-red-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Shop Area */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="fbr-area-input" className="font-semibold text-slate-300">
                Total Covered Shop Area (Sq. Ft)
              </label>
              <span className="font-mono font-bold text-white tabular-nums">
                {shopAreaSqFt.toLocaleString()} sq ft
              </span>
            </div>
            <input
              id="fbr-area-input"
              type="range"
              min={150}
              max={3000}
              step={50}
              value={shopAreaSqFt}
              onChange={(e) => setShopAreaSqFt(Number(e.target.value))}
              className="w-full accent-red-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>150 sq ft</span>
              <span className="text-amber-400">1,000 sq ft FBR Limit</span>
              <span>3,000 sq ft</span>
            </div>
          </div>

          {/* 12-Month Electricity Bill */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="fbr-bill-input" className="font-semibold text-slate-300 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Last 12 Months Electricity Bill (PKR)</span>
              </label>
              <span className="font-mono font-bold text-white tabular-nums">
                Rs {annualElectricBillPkr.toLocaleString()}
              </span>
            </div>
            <input
              id="fbr-bill-input"
              type="range"
              min={100000}
              max={3000000}
              step={50000}
              value={annualElectricBillPkr}
              onChange={(e) => setAnnualElectricBillPkr(Number(e.target.value))}
              className="w-full accent-red-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>Rs 100K</span>
              <span className="text-amber-400">Rs 1,200,000 FBR Limit</span>
              <span>Rs 3.0M</span>
            </div>
          </div>

          {/* 3 Mandatory Yes/No Triggers */}
          <div className="space-y-2.5 pt-1">
            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={inShoppingMall}
                onChange={(e) => setInShoppingMall(e.target.checked)}
                className="mt-0.5 accent-red-600"
              />
              <span className="text-xs text-slate-200 leading-snug">
                Shop is located inside a commercial shopping mall, plaza, or air-conditioned center
              </span>
            </label>
            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isChainOrFranchise}
                onChange={(e) => setIsChainOrFranchise(e.target.checked)}
                className="mt-0.5 accent-red-600"
              />
              <span className="text-xs text-slate-200 leading-snug">
                Part of a national/international retail brand chain or franchise
              </span>
            </label>
            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isWholesalerRetailer}
                onChange={(e) => setIsWholesalerRetailer(e.target.checked)}
                className="mt-0.5 accent-red-600"
              />
              <span className="text-xs text-slate-200 leading-snug">
                Wholesaler-cum-retailer selling both bulk cartons and walk-in counter bills
              </span>
            </label>
          </div>
        </div>

        {/* Right: Instant FBR Status & Recommendation */}
        <div className="lg:col-span-5 space-y-4 bg-slate-950 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Instant FBR Verdict
            </span>
            <span
              className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded ${
                verdict.isTier1
                  ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}
            >
              {verdict.isTier1 ? 'TIER-1 REQUIRED' : 'STANDARD RETAIL'}
            </span>
          </div>

          <div className="flex items-start gap-2.5">
            {verdict.isTier1 ? (
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white leading-snug">
                {verdict.isTier1
                  ? `FBR Tier-1 POS Integration Applies (${verdict.triggers.length} Rule${
                      verdict.triggers.length > 1 ? 's' : ''
                    } Triggered)`
                  : 'You Do Not Trigger Mandatory Tier-1 POS Rules Right Now'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {verdict.isTier1
                  ? 'Every counter bill needs a live FBR invoice number, scannable Tax Asaan QR code, and offline queue backup during Wi-Fi drops.'
                  : 'You can run 100% offline Windows POS and Digital Khata today with zero monthly cloud fees, and turn on FBR QR integration anytime later.'}
              </p>
            </div>
          </div>

          {/* Triggered Rules or Safe Summary */}
          <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
            <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
              {verdict.isTier1 ? 'Triggered Tier-1 Conditions' : 'Non-Tier-1 Penalty Risk'}
            </div>
            {verdict.isTier1 ? (
              <ul className="space-y-1.5">
                {verdict.triggers.map((t) => (
                  <li key={t} className="flex items-start gap-2 text-xs text-red-300">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex items-start gap-2 text-xs text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Below 1,000 sq ft, under Rs 1.2M electricity, and standalone retail shop. Ideal for Evonix Hisaab Pro offline setup.
                </span>
              </div>
            )}
          </div>

          {verdict.isTier1 && (
            <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-[10px] font-sans text-slate-400">Non-Compliance Fine</div>
                <div className="font-bold text-red-400 mt-0.5 tabular-nums">Rs 50K – 500K</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-[10px] font-sans text-slate-400">Input Tax Cut</div>
                <div className="font-bold text-amber-400 mt-0.5 tabular-nums">60% Disallowed</div>
              </div>
            </div>
          )}

          {/* Recommended Plan */}
          <div className="p-4 rounded-lg bg-slate-900 border border-slate-700 space-y-1">
            <div className="text-[11px] text-slate-400">Best Fit for {shopCategory}:</div>
            <div className="text-sm font-bold text-white">{verdict.recommendedPlan}</div>
            <p className="text-[11px] text-slate-400">
              Includes 14-day free trial, Excel stock import, 80mm thermal billing, and local USB backup.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => onOpenQuote && onOpenQuote(quoteSubject)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              <span>Book Free Evonix Hisaab Pro Demo</span>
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
                <span>WhatsApp POS Desk</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigatePage && onNavigatePage('services', 'software-pos')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
              >
                <span>View POS Plans</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FbrTier1PosChecker;

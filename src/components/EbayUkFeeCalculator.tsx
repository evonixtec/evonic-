import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  Copy,
  Info,
  RotateCcw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  EBAY_UK_CATEGORY_PRESETS,
  MARKETPLACE_FEES,
} from '../data/marketplaceFees';
import { MarketplaceFeeStatusBar } from './tools/MarketplaceFeeStatusBar';

type SellerType = 'business' | 'private';

export const EbayUkFeeCalculator: React.FC = () => {
  const cfg = MARKETPLACE_FEES['ebay-uk'];

  const [sellerType, setSellerType] = useState<SellerType>('business');
  const [salePrice, setSalePrice] = useState<number>(35);
  const [postage, setPostage] = useState<number>(3.99);
  const [itemCost, setItemCost] = useState<number>(12);
  const [buyerPaysPostage, setBuyerPaysPostage] = useState<boolean>(true);
  const [fvfPercent, setFvfPercent] = useState<number>(
    Number(cfg.rates.businessDefaultFvfPercent)
  );
  const [includeVatOnFees, setIncludeVatOnFees] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const fmt = (n: number) => `${n < 0 ? '-' : ''}£${Math.abs(n).toFixed(2)}`;

  const result = useMemo(() => {
    const price = Math.max(0, salePrice);
    const ship = Math.max(0, postage);
    const cogs = Math.max(0, itemCost);

    const chargedPostage = buyerPaysPostage ? ship : 0;
    const sellerPostageCost = buyerPaysPostage ? 0 : ship;
    const totalOrderValue = price + chargedPostage;

    if (sellerType === 'private') {
      // Official UK private seller model: £0 FVF & £0 regulatory fee on most non-vehicle categories.
      // Reference Buyer Protection fee (built into buyer's displayed price on eBay UK).
      const bpFixed = price > 0 ? 0.1 : 0;
      const bpTier1 = Math.min(price, 20) * 0.07;
      const bpTier2 = Math.max(0, Math.min(price, 300) - 20) * 0.04;
      const bpTier3 = Math.max(0, Math.min(price, 4000) - 300) * 0.02;
      const buyerProtectionRef = bpFixed + bpTier1 + bpTier2 + bpTier3;

      const totalFees = 0;
      const netProfit = price - sellerPostageCost - cogs;
      const marginPct = price > 0 ? (netProfit / price) * 100 : 0;
      const breakEven = cogs + sellerPostageCost;

      return {
        fvf: 0,
        perOrderFee: 0,
        regFee: 0,
        vatOnFees: 0,
        totalFees,
        payout: price,
        netProfit,
        marginPct,
        breakEven,
        totalOrderValue,
        sellerPostageCost,
        buyerProtectionRef,
      };
    }

    // Business seller model on eBay.co.uk
    const regRate = Number(cfg.rates.regulatoryOperatingPercent) / 100;
    const threshold = Number(cfg.rates.perOrderFeeThresholdGbp);
    const perOrderFee =
      totalOrderValue === 0
        ? 0
        : totalOrderValue <= threshold
        ? Number(cfg.rates.perOrderFeeLowGbp)
        : Number(cfg.rates.perOrderFeeStandardGbp);

    const fvf = totalOrderValue * (Math.max(0, fvfPercent) / 100);
    const regFee = totalOrderValue * regRate;
    const feesExVat = fvf + perOrderFee + regFee;
    const vatOnFees = includeVatOnFees
      ? feesExVat * (Number(cfg.rates.sellerFeeVatPercent) / 100)
      : 0;
    const totalFees = feesExVat + vatOnFees;

    const payout = price - totalFees;
    const netProfit = payout - sellerPostageCost - cogs;
    const marginPct = price > 0 ? (netProfit / price) * 100 : 0;

    const varRate =
      (Math.max(0, fvfPercent) / 100 + regRate) * (includeVatOnFees ? 1.2 : 1);
    const fixedOrderFeeEff =
      Number(cfg.rates.perOrderFeeStandardGbp) * (includeVatOnFees ? 1.2 : 1);
    const fixedDrag =
      cogs + sellerPostageCost + fixedOrderFeeEff + chargedPostage * varRate;
    const breakEven = varRate < 1 ? fixedDrag / (1 - varRate) : 0;

    return {
      fvf,
      perOrderFee,
      regFee,
      vatOnFees,
      totalFees,
      payout,
      netProfit,
      marginPct,
      breakEven,
      totalOrderValue,
      sellerPostageCost,
      buyerProtectionRef: 0,
    };
  }, [
    sellerType,
    salePrice,
    postage,
    itemCost,
    buyerPaysPostage,
    fvfPercent,
    includeVatOnFees,
    cfg,
  ]);

  const handleReset = () => {
    setSellerType('business');
    setSalePrice(35);
    setPostage(3.99);
    setItemCost(12);
    setBuyerPaysPostage(true);
    setFvfPercent(Number(cfg.rates.businessDefaultFvfPercent));
    setIncludeVatOnFees(false);
  };

  const handleCopy = () => {
    const lines = [
      `eBay UK Fee Calculator Summary (Evonix Tools)`,
      `Account Type: ${sellerType === 'business' ? 'UK Business Seller' : 'UK Private Seller'}`,
      `Sale Price: ${fmt(salePrice)}`,
      `Postage: ${fmt(postage)} (${buyerPaysPostage ? 'Buyer paid' : 'Free shipping / seller paid'})`,
      `Item Cost: -${fmt(itemCost)}`,
      `Total eBay UK Fees: -${fmt(result.totalFees)}`,
      `Your Net Profit: ${fmt(result.netProfit)} (${result.marginPct.toFixed(1)}% margin)`,
      `Official Source: ${cfg.officialFeeUrl}`,
    ].join('\n');
    navigator.clipboard?.writeText(lines).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const profitPositive = result.netProfit >= 0;

  return (
    <div className="space-y-6 text-left">
      <MarketplaceFeeStatusBar marketplaceId="ebay-uk" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-6 bg-slate-950/60 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-teal-400" />
              <span>eBay UK Sale Inputs</span>
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Private vs Business Toggle */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-300 block">
              eBay UK Seller Account Type
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSellerType('business')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  sellerType === 'business'
                    ? 'bg-teal-500/15 border-teal-400 text-teal-300'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Business Seller
              </button>
              <button
                type="button"
                onClick={() => setSellerType('private')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  sellerType === 'private'
                    ? 'bg-teal-500/15 border-teal-400 text-teal-300'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Private Seller (£0 FVF)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-300">Sale Price (£)</span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={salePrice}
                onChange={(e) => setSalePrice(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-teal-400 focus:outline-none px-3.5 py-2.5 text-sm font-mono text-white"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-300">Postage (£)</span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={postage}
                onChange={(e) => setPostage(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-teal-400 focus:outline-none px-3.5 py-2.5 text-sm font-mono text-white"
              />
            </label>

            <label className="space-y-1.5 block sm:col-span-2">
              <span className="text-xs font-semibold text-slate-300">Item Cost / COGS (£)</span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={itemCost}
                onChange={(e) => setItemCost(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-teal-400 focus:outline-none px-3.5 py-2.5 text-sm font-mono text-white"
              />
            </label>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-300 block">Who Pays Postage?</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBuyerPaysPostage(true)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  buyerPaysPostage
                    ? 'bg-teal-500/15 border-teal-400 text-teal-300'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Buyer Pays Postage
              </button>
              <button
                type="button"
                onClick={() => setBuyerPaysPostage(false)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  !buyerPaysPostage
                    ? 'bg-teal-500/15 border-teal-400 text-teal-300'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Free Postage (Seller Paid)
              </button>
            </div>
          </div>

          {sellerType === 'business' && (
            <div className="space-y-3 pt-3 border-t border-slate-800">
              <label className="space-y-1.5 block">
                <span className="text-xs font-semibold text-slate-300">
                  Category Final Value Fee Preset (Editable %)
                </span>
                <select
                  value={
                    EBAY_UK_CATEGORY_PRESETS.some((p) => p.fvfPercent === fvfPercent)
                      ? String(fvfPercent)
                      : 'custom'
                  }
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (!Number.isNaN(val)) setFvfPercent(val);
                  }}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-xs text-white"
                >
                  {EBAY_UK_CATEGORY_PRESETS.map((p) => (
                    <option key={p.id} value={String(p.fvfPercent)}>
                      {p.label}
                    </option>
                  ))}
                  <option value="custom">Custom Percentage ({fvfPercent}%)</option>
                </select>
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-slate-400">
                  Exact Final Value Fee % (from your Seller Centre table)
                </span>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step="0.1"
                  value={fvfPercent}
                  onChange={(e) => setFvfPercent(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-teal-400 focus:outline-none px-3.5 py-2 text-xs font-mono text-white"
                />
              </label>

              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-xs text-slate-300">
                  Add 20% UK VAT onto eBay seller fees
                </span>
                <input
                  type="checkbox"
                  checked={includeVatOnFees}
                  onChange={(e) => setIncludeVatOnFees(e.target.checked)}
                  className="w-4 h-4 accent-teal-500"
                />
              </label>
            </div>
          )}
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Your Estimated Net Profit
                </p>
                <div
                  className={`text-3xl sm:text-4xl font-black font-mono tabular-nums mt-1 flex items-center gap-2 ${
                    profitPositive ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {profitPositive ? (
                    <TrendingUp className="w-7 h-7 shrink-0" />
                  ) : (
                    <TrendingDown className="w-7 h-7 shrink-0" />
                  )}
                  <span>{fmt(result.netProfit)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-teal-400 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                <div className="text-[11px] text-slate-400">eBay UK Fees</div>
                <div className="text-sm sm:text-base font-mono font-bold text-red-400 tabular-nums mt-0.5">
                  -{fmt(result.totalFees)}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                <div className="text-[11px] text-slate-400">Margin</div>
                <div
                  className={`text-sm sm:text-base font-mono font-bold tabular-nums mt-0.5 ${
                    profitPositive ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {result.marginPct.toFixed(1)}%
                </div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                <div className="text-[11px] text-slate-400">Break-Even</div>
                <div className="text-sm sm:text-base font-mono font-bold text-white tabular-nums mt-0.5">
                  {fmt(result.breakEven)}
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-800/80 border-t border-slate-800 pt-2 text-xs sm:text-sm">
              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-200 font-medium">Item Sale Price</span>
                <span className="font-mono font-semibold text-white">{fmt(salePrice)}</span>
              </div>
              {sellerType === 'business' ? (
                <>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-slate-300">
                      Final Value Fee ({fvfPercent}% on {fmt(result.totalOrderValue)})
                    </span>
                    <span className="font-mono font-semibold text-red-400">-{fmt(result.fvf)}</span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-slate-300">
                      Per-Order Fee ({result.totalOrderValue <= 10 ? '≤ £10 order' : '> £10 order'})
                    </span>
                    <span className="font-mono font-semibold text-red-400">-{fmt(result.perOrderFee)}</span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-slate-300">Regulatory Operating Fee (0.35%)</span>
                    <span className="font-mono font-semibold text-red-400">-{fmt(result.regFee)}</span>
                  </div>
                  {includeVatOnFees && (
                    <div className="py-2.5 flex items-center justify-between gap-3">
                      <span className="text-slate-300">UK VAT on eBay Seller Fees (20%)</span>
                      <span className="font-mono font-semibold text-red-400">-{fmt(result.vatOnFees)}</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-slate-300">
                    UK Private Seller Final Value Fee (most categories)
                  </span>
                  <span className="font-mono font-semibold text-emerald-400">£0.00</span>
                </div>
              )}
              {result.sellerPostageCost > 0 && (
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-slate-300">Free Postage Cost (Seller Paid)</span>
                  <span className="font-mono font-semibold text-red-400">-{fmt(result.sellerPostageCost)}</span>
                </div>
              )}
              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-300">Item Cost (COGS)</span>
                <span className="font-mono font-semibold text-red-400">-{fmt(itemCost)}</span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 flex items-start gap-2 text-[11px] text-slate-400 leading-relaxed">
              <Info className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
              <span>
                {sellerType === 'private'
                  ? `UK private sellers pay £0 final value fee on most non-vehicle listings (300 free listings/month, then 35p each). Note: Buyers see an included eBay Buyer Protection fee (~${fmt(result.buyerProtectionRef)} estimated on this item price: £0.10 + 7% up to £20, 4% £20–£300, 2% £300–£4,000).`
                  : `Business seller percentages vary by category and Shop subscription. Fees are calculated excl. VAT by default (toggle above if adding 20% UK VAT). Always confirm your live category rate on ebay.co.uk/help/selling/fees-credits-invoices/fees-business-sellers?id=4809.`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EbayUkFeeCalculator;

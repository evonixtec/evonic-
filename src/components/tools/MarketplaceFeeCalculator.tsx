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
import { MARKETPLACE_FEES } from '../../data/marketplaceFees';
import { MarketplaceFeeStatusBar } from './MarketplaceFeeStatusBar';

export type ResaleMarketplace = 'depop' | 'poshmark' | 'mercari';

interface BreakdownRow {
  label: string;
  amount: number;
  note?: string;
  isDeduction?: boolean;
  isHighlight?: boolean;
}

interface MarketplaceFeeCalculatorProps {
  marketplace: ResaleMarketplace;
}

export const MarketplaceFeeCalculator: React.FC<MarketplaceFeeCalculatorProps> = ({
  marketplace,
}) => {
  const cfg = MARKETPLACE_FEES[marketplace];

  // Shared inputs
  const [salePrice, setSalePrice] = useState<number>(marketplace === 'poshmark' ? 40 : 45);
  const [shippingCost, setShippingCost] = useState<number>(marketplace === 'poshmark' ? 0 : 7.5);
  const [itemCost, setItemCost] = useState<number>(14);
  const [buyerPaysShipping, setBuyerPaysShipping] = useState<boolean>(true);

  // Depop-specific
  const [depopRegion, setDepopRegion] = useState<'US' | 'UK'>('US');
  const [depopEstimatedTax, setDepopEstimatedTax] = useState<number>(0);
  const [depopBoosted, setDepopBoosted] = useState<boolean>(false);
  const [depopOwnShipping, setDepopOwnShipping] = useState<boolean>(false);

  // Poshmark-specific
  const [poshShippingDiscount, setPoshShippingDiscount] = useState<number>(0);
  const [poshOverweightFee, setPoshOverweightFee] = useState<number>(0);

  // Mercari-specific
  const [mercariInstantPay, setMercariInstantPay] = useState<boolean>(false);

  const [copied, setCopied] = useState<boolean>(false);

  const currencySymbol = marketplace === 'depop' && depopRegion === 'UK' ? '£' : '$';
  const fmt = (n: number) => {
    const sign = n < 0 ? '-' : '';
    return `${sign}${currencySymbol}${Math.abs(n).toFixed(2)}`;
  };

  const result = useMemo(() => {
    const price = Math.max(0, salePrice);
    const ship = Math.max(0, shippingCost);
    const cogs = Math.max(0, itemCost);

    if (marketplace === 'depop') {
      const r = cfg.rates;
      const sellingPct =
        depopRegion === 'US' ? Number(r.usSellingPercent) : Number(r.ukSellingPercent);
      const procPct =
        depopRegion === 'US'
          ? Number(r.usProcessingPercent)
          : Number(r.ukProcessingPercent);
      const procFixed =
        depopRegion === 'US'
          ? Number(r.usProcessingFixed)
          : Number(r.ukProcessingFixed);
      const boostPct = Number(r.boostedUsUkPercent);

      const tax = depopRegion === 'US' ? Math.max(0, depopEstimatedTax) : 0;
      const chargedShipping = buyerPaysShipping ? ship : 0;
      const sellerShippingOutOfPocket = buyerPaysShipping ? 0 : ship;

      const grossCollected = price + chargedShipping;
      const processingBase = price + chargedShipping + tax;
      const sellingFee = price * (sellingPct / 100);
      const processingFee =
        processingBase > 0 ? processingBase * (procPct / 100) + procFixed : 0;
      const boostBase = depopOwnShipping ? price + chargedShipping : price;
      const boostedFee = depopBoosted ? boostBase * (boostPct / 100) : 0;

      const totalPlatformFees = sellingFee + processingFee + boostedFee;
      const sellerPayout = grossCollected - totalPlatformFees - (buyerPaysShipping ? chargedShipping : 0);
      const netProfit = price - totalPlatformFees - sellerShippingOutOfPocket - cogs;
      const marginPct = price > 0 ? (netProfit / price) * 100 : 0;

      const variableRate =
        sellingPct / 100 + procPct / 100 + (depopBoosted ? boostPct / 100 : 0);
      const fixedDrag =
        cogs +
        sellerShippingOutOfPocket +
        procFixed +
        (chargedShipping + tax) * (procPct / 100) +
        (depopBoosted && depopOwnShipping ? chargedShipping * (boostPct / 100) : 0);
      const breakEven = variableRate < 1 ? fixedDrag / (1 - variableRate) : 0;

      const rows: BreakdownRow[] = [
        { label: 'Item Sale Price', amount: price },
        ...(buyerPaysShipping && ship > 0
          ? [{ label: 'Shipping Paid by Buyer (Pass-through)', amount: ship, note: 'Included in payment processing base' }]
          : []),
        {
          label: `Depop Selling Fee (${depopRegion})`,
          amount: sellingFee,
          note: `${sellingPct}% standard selling fee`,
          isDeduction: true,
        },
        {
          label: `Payment Processing (${procPct}% + ${currencySymbol}${procFixed.toFixed(2)})`,
          amount: processingFee,
          note: `On ${fmt(processingBase)} total buyer payment`,
          isDeduction: true,
        },
        ...(depopBoosted
          ? [
              {
                label: `Boosted Listing Fee (${boostPct}%)`,
                amount: boostedFee,
                note: depopOwnShipping ? 'Item + shipping (self-ship)' : 'Item price only (Depop shipping)',
                isDeduction: true,
              },
            ]
          : []),
        ...(sellerShippingOutOfPocket > 0
          ? [
              {
                label: 'Free Shipping Cost (Seller Paid)',
                amount: sellerShippingOutOfPocket,
                isDeduction: true,
              },
            ]
          : []),
        { label: 'Item Cost (COGS)', amount: cogs, isDeduction: true },
      ];

      return {
        primaryFeeLabel: 'Depop Selling Fee',
        primaryFee: sellingFee,
        secondaryFeeLabel: 'Payment Processing',
        secondaryFee: processingFee,
        extraFeeLabel: depopBoosted ? 'Boosted Fee (12%)' : undefined,
        extraFee: boostedFee,
        totalFees: totalPlatformFees,
        payout: sellerPayout,
        netProfit,
        marginPct,
        breakEven,
        rows,
        referenceNote: `US: 0% selling fee, 3.3% + $0.45 processing. UK: 0% selling fee, 2.9% + £0.30 processing. Optional Boosted Listings: 12% (US/UK), 8% (AU).`,
      };
    }

    if (marketplace === 'poshmark') {
      const r = cfg.rates;
      const threshold = Number(r.thresholdUsd);
      const flatFee = Number(r.flatFeeUnderThreshold);
      const pctRate = Number(r.percentAtOrAboveThreshold);
      const discount = Math.max(0, poshShippingDiscount);
      const overweight = Math.max(0, poshOverweightFee);

      const isUnderThreshold = price > 0 && price < threshold;
      const commissionFee =
        price === 0 ? 0 : isUnderThreshold ? flatFee : price * (pctRate / 100);
      const processingFee = 0; // Included in Poshmark commission
      const totalFees = commissionFee + discount + overweight;
      const earnings = price - totalFees;
      const netProfit = earnings - cogs;
      const marginPct = price > 0 ? (netProfit / price) * 100 : 0;

      // Break-even: check under-$15 regime first, then >=$15 regime
      const beUnder = cogs + flatFee + discount + overweight;
      const breakEven =
        beUnder < threshold
          ? beUnder
          : (cogs + discount + overweight) / (1 - pctRate / 100);

      const rows: BreakdownRow[] = [
        { label: 'Item Sale Price', amount: price },
        {
          label: isUnderThreshold
            ? `Poshmark Commission (Flat under $${threshold})`
            : `Poshmark Commission (${pctRate}% at $${threshold}+)`,
          amount: commissionFee,
          note: isUnderThreshold ? `Flat ${currencySymbol}${flatFee.toFixed(2)} fee` : 'Includes payment processing',
          isDeduction: true,
        },
        {
          label: 'Separate Payment Processing Fee',
          amount: 0,
          note: 'Included in Poshmark commission',
          isDeduction: true,
        },
        ...(discount > 0
          ? [{ label: 'Seller Shipping Discount', amount: discount, note: 'Offer to Likers / Free shipping', isDeduction: true }]
          : []),
        ...(overweight > 0
          ? [{ label: 'Overweight Label Upgrade (>5 lbs)', amount: overweight, isDeduction: true }]
          : []),
        { label: 'Item Cost (COGS)', amount: cogs, isDeduction: true },
      ];

      return {
        primaryFeeLabel: isUnderThreshold ? 'Flat Commission (<$15)' : 'Poshmark Commission (20%)',
        primaryFee: commissionFee,
        secondaryFeeLabel: 'Payment Processing',
        secondaryFee: processingFee,
        extraFeeLabel: discount + overweight > 0 ? 'Shipping Adj.' : undefined,
        extraFee: discount + overweight,
        totalFees,
        payout: earnings,
        netProfit,
        marginPct,
        breakEven,
        rows,
        referenceNote: `Standard buyer-paid USPS Ground Advantage shipping (up to 5 lbs) is $${Number(r.standardShippingUsd).toFixed(2)}. Funds release immediately when buyer accepts or ${Number(r.payoutHoldDaysAfterDelivery)} days after delivery.`,
      };
    }

    // Mercari (effective Jan 6, 2025)
    const r = cfg.rates;
    const sellPct = Number(r.sellerSellingFeePercent);
    const buyerProtPct = Number(r.buyerProtectionPercent);
    const instantPayFee = mercariInstantPay ? Number(r.instantPayFeeUsd) : 0;

    const chargedShipping = buyerPaysShipping ? ship : 0;
    const sellerShippingOutOfPocket = buyerPaysShipping ? 0 : ship;
    const feeBase = price + chargedShipping;
    const sellingFee = feeBase * (sellPct / 100);
    const processingFee = 0; // No separate seller payment processing fee since Jan 6, 2025
    const buyerProtectionRef = feeBase * (buyerProtPct / 100);

    const totalFees = sellingFee + instantPayFee;
    const sellerPayout = price - totalFees;
    const netProfit = sellerPayout - sellerShippingOutOfPocket - cogs;
    const marginPct = price > 0 ? (netProfit / price) * 100 : 0;

    const variableRate = sellPct / 100;
    const fixedDrag =
      cogs +
      sellerShippingOutOfPocket +
      instantPayFee +
      chargedShipping * variableRate;
    const breakEven = variableRate < 1 ? fixedDrag / (1 - variableRate) : 0;

    const rows: BreakdownRow[] = [
      { label: 'Item Sale Price', amount: price },
      ...(buyerPaysShipping && ship > 0
        ? [{ label: 'Buyer-Paid Shipping', amount: ship, note: 'Included in 10% selling fee base' }]
        : []),
      {
        label: `Mercari Selling Fee (${sellPct}%)`,
        amount: sellingFee,
        note: buyerPaysShipping ? `10% of ${fmt(feeBase)} (item + shipping)` : '10% of item price (free shipping)',
        isDeduction: true,
      },
      {
        label: 'Seller Payment Processing Fee',
        amount: 0,
        note: 'None charged to sellers (since Jan 6, 2025)',
        isDeduction: true,
      },
      ...(instantPayFee > 0
        ? [{ label: 'Instant Pay Withdrawal Fee', amount: instantPayFee, note: 'Standard ACH is free (1/day)', isDeduction: true }]
        : []),
      ...(sellerShippingOutOfPocket > 0
        ? [{ label: 'Free Shipping Cost (Seller Paid)', amount: sellerShippingOutOfPocket, isDeduction: true }]
        : []),
      { label: 'Item Cost (COGS)', amount: cogs, isDeduction: true },
    ];

    return {
      primaryFeeLabel: 'Mercari Selling Fee (10%)',
      primaryFee: sellingFee,
      secondaryFeeLabel: 'Payment Processing',
      secondaryFee: processingFee,
      extraFeeLabel: instantPayFee > 0 ? 'Instant Pay Fee' : undefined,
      extraFee: instantPayFee,
      totalFees,
      payout: sellerPayout,
      netProfit,
      marginPct,
      breakEven,
      rows,
      referenceNote: `Reference: Buyer pays a separate ${buyerProtPct}% Buyer Protection fee (~${fmt(buyerProtectionRef)} on this order) — it is NOT deducted from your seller earnings.`,
    };
  }, [
    marketplace,
    cfg,
    salePrice,
    shippingCost,
    itemCost,
    buyerPaysShipping,
    depopRegion,
    depopEstimatedTax,
    depopBoosted,
    depopOwnShipping,
    poshShippingDiscount,
    poshOverweightFee,
    mercariInstantPay,
    currencySymbol,
  ]);

  const handleReset = () => {
    setSalePrice(marketplace === 'poshmark' ? 40 : 45);
    setShippingCost(marketplace === 'poshmark' ? 0 : 7.5);
    setItemCost(14);
    setBuyerPaysShipping(true);
    setDepopRegion('US');
    setDepopEstimatedTax(0);
    setDepopBoosted(false);
    setDepopOwnShipping(false);
    setPoshShippingDiscount(0);
    setPoshOverweightFee(0);
    setMercariInstantPay(false);
  };

  const handleCopySummary = () => {
    const lines = [
      `${cfg.name} Fee & Profit Breakdown (Evonix Tools)`,
      `Sale Price: ${fmt(salePrice)}`,
      `${result.primaryFeeLabel}: -${fmt(result.primaryFee)}`,
      `${result.secondaryFeeLabel}: -${fmt(result.secondaryFee)}`,
      ...(result.extraFeeLabel ? [`${result.extraFeeLabel}: -${fmt(result.extraFee)}`] : []),
      `Item Cost (COGS): -${fmt(itemCost)}`,
      `Net Payout (Before COGS): ${fmt(result.payout)}`,
      `Your Net Profit: ${fmt(result.netProfit)} (${result.marginPct.toFixed(1)}% margin)`,
      `Break-Even Sale Price: ${fmt(result.breakEven)}`,
      `Official Source: ${cfg.officialFeeUrl}`,
    ].join('\n');
    navigator.clipboard?.writeText(lines).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const profitPositive = result.netProfit >= 0;
  const maxBar = Math.max(salePrice, result.totalFees + itemCost, 1);
  const feePctBar = Math.min(100, (result.totalFees / maxBar) * 100);
  const cogsPctBar = Math.min(100 - feePctBar, (Math.max(0, itemCost) / maxBar) * 100);
  const profitPctBar = profitPositive
    ? Math.max(0, 100 - feePctBar - cogsPctBar)
    : 0;

  return (
    <div className="space-y-6 text-left">
      {/* Live Official Source & Weekly Monitor Status Bar */}
      <MarketplaceFeeStatusBar marketplaceId={marketplace} />

      {/* Main Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Inputs (6 cols) */}
        <div className="lg:col-span-6 bg-slate-950/60 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-teal-400" />
              <span>{cfg.name} Sale Inputs</span>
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

          {/* Depop Region Selector */}
          {marketplace === 'depop' && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-400">Region:</span>
              {(['US', 'UK'] as const).map((reg) => (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setDepopRegion(reg)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    depopRegion === reg
                      ? 'bg-teal-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 border border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {reg === 'US' ? 'United States ($ USD)' : 'United Kingdom (£ GBP)'}
                </button>
              ))}
            </div>
          )}

          {/* Core Numeric Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-300">
                Sale Price ({currencySymbol})
              </span>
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
              <span className="text-xs font-semibold text-slate-300">
                Item Cost / COGS ({currencySymbol})
              </span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={itemCost}
                onChange={(e) => setItemCost(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-teal-400 focus:outline-none px-3.5 py-2.5 text-sm font-mono text-white"
              />
            </label>

            {marketplace !== 'poshmark' && (
              <label className="space-y-1.5 block sm:col-span-2">
                <span className="text-xs font-semibold text-slate-300">
                  Shipping Cost ({currencySymbol})
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={shippingCost}
                  onChange={(e) => setShippingCost(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-teal-400 focus:outline-none px-3.5 py-2.5 text-sm font-mono text-white"
                />
              </label>
            )}
          </div>

          {/* Shipping Payer Toggle (Depop & Mercari) */}
          {(marketplace === 'depop' || marketplace === 'mercari') && (
            <div className="space-y-2 pt-1">
              <span className="text-xs font-semibold text-slate-300 block">
                Who Pays Shipping?
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setBuyerPaysShipping(true)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    buyerPaysShipping
                      ? 'bg-teal-500/15 border-teal-400 text-teal-300'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  Buyer Pays Shipping
                </button>
                <button
                  type="button"
                  onClick={() => setBuyerPaysShipping(false)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    !buyerPaysShipping
                      ? 'bg-teal-500/15 border-teal-400 text-teal-300'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  Seller Offers Free Shipping
                </button>
              </div>
            </div>
          )}

          {/* Marketplace-Specific Optional Controls */}
          {marketplace === 'depop' && (
            <div className="space-y-3 pt-3 border-t border-slate-800">
              {depopRegion === 'US' && (
                <label className="space-y-1.5 block">
                  <span className="text-xs font-medium text-slate-400">
                    Estimated Buyer Sales Tax (Optional, $ — included in 3.3% processing base)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={depopEstimatedTax}
                    onChange={(e) => setDepopEstimatedTax(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-teal-400 focus:outline-none px-3.5 py-2 text-xs font-mono text-white"
                  />
                </label>
              )}
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-xs text-slate-300">
                  Boosted Listing Fee (+12% US/UK)
                </span>
                <input
                  type="checkbox"
                  checked={depopBoosted}
                  onChange={(e) => setDepopBoosted(e.target.checked)}
                  className="w-4 h-4 accent-teal-500"
                />
              </label>
              {depopBoosted && (
                <label className="flex items-center justify-between gap-3 cursor-pointer pl-2">
                  <span className="text-xs text-slate-400">
                    Using own shipping (applies 12% boost fee to shipping too)
                  </span>
                  <input
                    type="checkbox"
                    checked={depopOwnShipping}
                    onChange={(e) => setDepopOwnShipping(e.target.checked)}
                    className="w-4 h-4 accent-teal-500"
                  />
                </label>
              )}
            </div>
          )}

          {marketplace === 'poshmark' && (
            <div className="space-y-3 pt-3 border-t border-slate-800">
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-300 block">
                  Optional Seller Shipping Discount (Offer to Likers)
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'None ($0)', value: 0 },
                    { label: '$1.50 Off ($4.99)', value: 1.5 },
                    { label: 'Free Ship ($6.49)', value: 6.49 },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setPoshShippingDiscount(opt.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                        poshShippingDiscount === opt.value
                          ? 'bg-teal-500/15 border-teal-400 text-teal-300'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-300 block">
                  Package Weight Label Upgrade (Over 5 lbs)
                </span>
                <select
                  value={poshOverweightFee}
                  onChange={(e) => setPoshOverweightFee(parseFloat(e.target.value) || 0)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-xs text-white"
                >
                  <option value={0}>Up to 5 lbs — $0 extra (buyer pays $6.49)</option>
                  <option value={5}>5.01 to 10 lbs — +$5.00 seller upgrade</option>
                  <option value={10}>10.01 to 15 lbs — +$10.00 seller upgrade</option>
                </select>
              </div>
            </div>
          )}

          {marketplace === 'mercari' && (
            <div className="space-y-2.5 pt-3 border-t border-slate-800">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-xs text-slate-300">
                  Withdraw via Instant Pay ($3.00 fee; ACH is free 1/day)
                </span>
                <input
                  type="checkbox"
                  checked={mercariInstantPay}
                  onChange={(e) => setMercariInstantPay(e.target.checked)}
                  className="w-4 h-4 accent-teal-500"
                />
              </label>
            </div>
          )}
        </div>

        {/* Right: Results (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          {/* Primary Profit Card */}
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
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-teal-400 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {/* Key KPI Strip */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                <div className="text-[11px] text-slate-400">Total Fees</div>
                <div className="text-sm sm:text-base font-mono font-bold text-red-400 tabular-nums mt-0.5">
                  -{fmt(result.totalFees)}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                <div className="text-[11px] text-slate-400">
                  {marketplace === 'poshmark' ? 'Your Earnings' : 'Net Payout'}
                </div>
                <div className="text-sm sm:text-base font-mono font-bold text-white tabular-nums mt-0.5">
                  {fmt(result.payout)}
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
            </div>

            {/* Stacked Visual Bar */}
            <div className="space-y-1.5">
              <div className="w-full h-3 rounded-full bg-slate-900 overflow-hidden flex border border-slate-800">
                <div className="bg-red-500 h-full transition-all" style={{ width: `${feePctBar}%` }} title="Marketplace Fees" />
                <div className="bg-amber-500 h-full transition-all" style={{ width: `${cogsPctBar}%` }} title="Item Cost" />
                <div className="bg-emerald-500 h-full transition-all" style={{ width: `${profitPctBar}%` }} title="Net Profit" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500" />Fees</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" />Item Cost</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" />Profit</span>
                <span className="font-mono text-slate-300">
                  Break-even: <strong className="text-white">{fmt(result.breakEven)}</strong>
                </span>
              </div>
            </div>

            {/* Line-Item Breakdown */}
            <div className="divide-y divide-slate-800/80 border-t border-slate-800 pt-2">
              {result.rows.map((row) => (
                <div key={row.label} className="py-2.5 flex items-start justify-between gap-3 text-xs sm:text-sm">
                  <div>
                    <div className="text-slate-200 font-medium">{row.label}</div>
                    {row.note && <div className="text-[11px] text-slate-500">{row.note}</div>}
                  </div>
                  <div
                    className={`font-mono font-semibold tabular-nums shrink-0 ${
                      row.isDeduction ? 'text-red-400' : 'text-white'
                    }`}
                  >
                    {row.isDeduction ? `-${fmt(row.amount)}` : fmt(row.amount)}
                  </div>
                </div>
              ))}
            </div>

            {/* Reference Note */}
            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 flex items-start gap-2 text-[11px] text-slate-400 leading-relaxed">
              <Info className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
              <span>{result.referenceNote}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketplaceFeeCalculator;

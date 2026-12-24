import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calculator, Check, CheckCircle2, Copy, Info, RotateCcw } from 'lucide-react';
import {
  EU_VAT_RATES_OFFICIAL,
  MARKETPLACE_FEES,
} from '../data/marketplaceFees';
import { MarketplaceFeeStatusBar } from './tools/MarketplaceFeeStatusBar';

export const EuIossVatCalculator: React.FC = () => {
  const cfg = MARKETPLACE_FEES['eu-ioss-vat'];

  const [itemPrice, setItemPrice] = useState<number>(60);
  const [shipping, setShipping] = useState<number>(12);
  const [countryCode, setCountryCode] = useState<string>('DE');
  const [copied, setCopied] = useState<boolean>(false);

  const selectedCountry = useMemo(
    () =>
      EU_VAT_RATES_OFFICIAL.find((c) => c.code === countryCode) ||
      EU_VAT_RATES_OFFICIAL.find((c) => c.code === 'DE')!,
    [countryCode]
  );

  const fmt = (n: number) => `€${Math.abs(n).toFixed(2)}`;

  const result = useMemo(() => {
    const goods = Math.max(0, itemPrice);
    const ship = Math.max(0, shipping);
    const threshold = Number(cfg.rates.iossThresholdEur);
    const taxableBase = goods + ship;
    const vatRate = selectedCountry.standardRate;
    const vatAmount = taxableBase * (vatRate / 100);
    const totalForBuyer = taxableBase + vatAmount;
    const iossEligible = goods <= threshold;

    return {
      goods,
      ship,
      threshold,
      taxableBase,
      vatRate,
      vatAmount,
      totalForBuyer,
      iossEligible,
    };
  }, [itemPrice, shipping, selectedCountry, cfg]);

  const handleReset = () => {
    setItemPrice(60);
    setShipping(12);
    setCountryCode('DE');
  };

  const handleCopy = () => {
    const lines = [
      `EU IOSS VAT Calculator Summary (Evonix Tools)`,
      `Destination EU Country: ${selectedCountry.country} (${selectedCountry.code})`,
      `Standard VAT Rate: ${result.vatRate}%`,
      `Item Price (Intrinsic Value): ${fmt(result.goods)}`,
      `Shipping: ${fmt(result.ship)}`,
      `IOSS €150 Check: ${result.iossEligible ? 'Eligible (≤ €150)' : 'Exceeds €150 limit'}`,
      `VAT Amount: ${fmt(result.vatAmount)}`,
      `Total for Buyer: ${fmt(result.totalForBuyer)}`,
      `Official Source: ${cfg.officialFeeUrl}`,
    ].join('\n');
    navigator.clipboard?.writeText(lines).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6 text-left">
      <MarketplaceFeeStatusBar marketplaceId="eu-ioss-vat" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-6 bg-slate-950/60 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-teal-400" />
              <span>EU IOSS Shipment Inputs</span>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-300">
                Item Price / Intrinsic Value (€)
              </span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={itemPrice}
                onChange={(e) => setItemPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-teal-400 focus:outline-none px-3.5 py-2.5 text-sm font-mono text-white"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-300">Shipping (€)</span>
              <input
                type="number"
                min={0}
                step="0.01"
                value={shipping}
                onChange={(e) => setShipping(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-teal-400 focus:outline-none px-3.5 py-2.5 text-sm font-mono text-white"
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-slate-300">
              Destination EU Country (27 Member States)
            </span>
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-teal-400 focus:outline-none px-3.5 py-2.5 text-sm text-white"
            >
              {EU_VAT_RATES_OFFICIAL.map((entry) => (
                <option key={entry.code} value={entry.code}>
                  {entry.country} ({entry.code}) — {entry.standardRate}% standard VAT
                </option>
              ))}
            </select>
            {selectedCountry.note && (
              <span className="block text-[11px] text-teal-400 pt-0.5">
                {selectedCountry.note}
              </span>
            )}
          </label>

          {/* €150 Threshold Indicator */}
          <div
            className={`rounded-xl border p-3.5 flex items-start gap-2.5 text-xs ${
              result.iossEligible
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
            }`}
          >
            {result.iossEligible ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <p className="font-bold">
                {result.iossEligible
                  ? 'Eligible for IOSS (Intrinsic value ≤ €150)'
                  : 'Exceeds Current €150 IOSS Limit'}
              </p>
              <p className="text-[11px] opacity-90 leading-relaxed">
                {result.iossEligible
                  ? `Item value (${fmt(result.goods)}) is within the €150 intrinsic value limit. Separately stated shipping (${fmt(result.ship)}) does not count toward the €150 cap, though VAT is calculated on both item + shipping.`
                  : `Because intrinsic item value (${fmt(result.goods)}) exceeds €150, standard import VAT and potential customs duty apply at the EU border rather than IOSS (removal of the €150 IOSS threshold is scheduled for 1 July 2028).`}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Estimated Total for Buyer (Incl. VAT)
                </p>
                <div className="text-3xl sm:text-4xl font-black font-mono tabular-nums text-emerald-400 mt-1">
                  {fmt(result.totalForBuyer)}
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
                <div className="text-[11px] text-slate-400">VAT Rate ({selectedCountry.code})</div>
                <div className="text-sm sm:text-base font-mono font-bold text-white tabular-nums mt-0.5">
                  {result.vatRate}%
                </div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                <div className="text-[11px] text-slate-400">VAT Amount</div>
                <div className="text-sm sm:text-base font-mono font-bold text-teal-400 tabular-nums mt-0.5">
                  {fmt(result.vatAmount)}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                <div className="text-[11px] text-slate-400">Taxable Base</div>
                <div className="text-sm sm:text-base font-mono font-bold text-slate-200 tabular-nums mt-0.5">
                  {fmt(result.taxableBase)}
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-800/80 border-t border-slate-800 pt-2 text-xs sm:text-sm">
              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-300">Item Price (Intrinsic Value)</span>
                <span className="font-mono font-semibold text-white">{fmt(result.goods)}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-300">Shipping Cost</span>
                <span className="font-mono font-semibold text-white">{fmt(result.ship)}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-300">
                  {selectedCountry.country} Import VAT ({result.vatRate}%)
                </span>
                <span className="font-mono font-semibold text-teal-400">+{fmt(result.vatAmount)}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3 font-bold">
                <span className="text-white">Total Payable by Buyer</span>
                <span className="font-mono text-emerald-400">{fmt(result.totalForBuyer)}</span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 flex items-start gap-2 text-[11px] text-slate-400 leading-relaxed">
              <Info className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
              <span>
                Uses standard VAT rates across all 27 EU member states (reduced rates apply to specific categories such as books or food — verify in the official EU TEDB database). Note: EU customs reforms introduce transitional duties on low-value parcels from July 2026 and are scheduled to remove the €150 IOSS threshold on 1 July 2028.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EuIossVatCalculator;

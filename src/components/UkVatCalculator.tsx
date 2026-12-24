import React, { useMemo, useState } from 'react';
import { Calculator, Check, Copy, Info, RotateCcw } from 'lucide-react';
import { MARKETPLACE_FEES } from '../data/marketplaceFees';
import { MarketplaceFeeStatusBar } from './tools/MarketplaceFeeStatusBar';

type VatMode = 'add' | 'remove';
type VatRate = 20 | 5 | 0;

export const UkVatCalculator: React.FC = () => {
  const cfg = MARKETPLACE_FEES['uk-vat'];

  const [amount, setAmount] = useState<number>(100);
  const [vatRate, setVatRate] = useState<VatRate>(20);
  const [mode, setMode] = useState<VatMode>('add');
  const [copied, setCopied] = useState<boolean>(false);

  const fmt = (n: number) => `£${Math.abs(n).toFixed(2)}`;

  const result = useMemo(() => {
    const cleanAmount = Math.max(0, amount);
    const rate = vatRate / 100;

    if (mode === 'add') {
      const net = cleanAmount;
      const vatAmount = net * rate;
      const gross = net + vatAmount;
      return { net, vatAmount, gross };
    }

    const gross = cleanAmount;
    const net = rate === 0 ? gross : gross / (1 + rate);
    const vatAmount = gross - net;
    return { net, vatAmount, gross };
  }, [amount, vatRate, mode]);

  const handleReset = () => {
    setAmount(100);
    setVatRate(20);
    setMode('add');
  };

  const handleCopy = () => {
    const summary = [
      `UK VAT Calculator Summary (Evonix Tools)`,
      `Mode: ${mode === 'add' ? 'Add VAT (Excl. → Incl.)' : 'Remove VAT (Incl. → Excl.)'}`,
      `UK VAT Rate: ${vatRate}%`,
      `Amount Without VAT (Net): ${fmt(result.net)}`,
      `VAT Amount (${vatRate}%): ${fmt(result.vatAmount)}`,
      `Amount With VAT (Gross): ${fmt(result.gross)}`,
      `Official Source: ${cfg.officialFeeUrl}`,
    ].join('\n');
    navigator.clipboard?.writeText(summary).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6 text-left">
      <MarketplaceFeeStatusBar marketplaceId="uk-vat" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-6 bg-slate-950/60 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-teal-400" />
              <span>UK VAT Inputs (HMRC Rates)</span>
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

          {/* Add / Remove VAT Toggle */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-300 block">Calculation Mode</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('add')}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  mode === 'add'
                    ? 'bg-teal-500/15 border-teal-400 text-teal-300'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Add VAT (+{vatRate}%)
              </button>
              <button
                type="button"
                onClick={() => setMode('remove')}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  mode === 'remove'
                    ? 'bg-teal-500/15 border-teal-400 text-teal-300'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Remove VAT (Excl. {vatRate}%)
              </button>
            </div>
          </div>

          {/* Amount Input */}
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-slate-300">
              {mode === 'add' ? 'Amount Without VAT (£ GBP)' : 'Amount With VAT (£ GBP)'}
            </span>
            <input
              type="number"
              min={0}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(Math.max(0, parseFloat(e.target.value) || 0))}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 focus:border-teal-400 focus:outline-none px-3.5 py-2.5 text-sm font-mono text-white"
            />
          </label>

          {/* VAT Rate Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-300 block">
              UK VAT Rate (GOV.UK / HMRC)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { rate: 20 as VatRate, label: '20%', sub: 'Standard' },
                  { rate: 5 as VatRate, label: '5%', sub: 'Reduced' },
                  { rate: 0 as VatRate, label: '0%', sub: 'Zero-rated' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.rate}
                  type="button"
                  onClick={() => setVatRate(opt.rate)}
                  className={`py-2.5 px-3 rounded-xl border text-center transition-colors cursor-pointer ${
                    vatRate === opt.rate
                      ? 'bg-teal-500/15 border-teal-400 text-white'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span className="block text-sm font-mono font-bold">{opt.label}</span>
                  <span className="block text-[10px] text-slate-400">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Outputs */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {mode === 'add' ? 'Amount With VAT (Gross)' : 'Amount Without VAT (Net)'}
                </p>
                <div className="text-3xl sm:text-4xl font-black font-mono tabular-nums text-emerald-400 mt-1">
                  {mode === 'add' ? fmt(result.gross) : fmt(result.net)}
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
                <div className="text-[11px] text-slate-400">Without VAT</div>
                <div className="text-sm sm:text-base font-mono font-bold text-white tabular-nums mt-0.5">
                  {fmt(result.net)}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                <div className="text-[11px] text-slate-400">VAT ({vatRate}%)</div>
                <div className="text-sm sm:text-base font-mono font-bold text-teal-400 tabular-nums mt-0.5">
                  {fmt(result.vatAmount)}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-3">
                <div className="text-[11px] text-slate-400">With VAT</div>
                <div className="text-sm sm:text-base font-mono font-bold text-emerald-400 tabular-nums mt-0.5">
                  {fmt(result.gross)}
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-800/80 border-t border-slate-800 pt-2 text-xs sm:text-sm">
              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-300">Formula Used</span>
                <span className="font-mono text-teal-300">
                  {mode === 'add'
                    ? `£${Math.max(0, amount).toFixed(2)} × ${(1 + vatRate / 100).toFixed(2)}`
                    : vatRate === 0
                    ? `£${Math.max(0, amount).toFixed(2)} ÷ 1.00`
                    : `£${Math.max(0, amount).toFixed(2)} ÷ ${(1 + vatRate / 100).toFixed(2)}`}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-300">VAT Share of Gross Total</span>
                <span className="font-mono text-slate-200">
                  {result.gross > 0 ? `${((result.vatAmount / result.gross) * 100).toFixed(2)}%` : '0.00%'}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 flex items-start gap-2 text-[11px] text-slate-400 leading-relaxed">
              <Info className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
              <span>
                Official UK VAT rates verified against GOV.UK / HMRC (20% standard, 5% reduced, 0% zero-rated). Always verify whether a specific product is zero-rated, exempt, or outside the scope of VAT on gov.uk or with your accountant.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UkVatCalculator;

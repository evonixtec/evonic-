import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useReducedMotion } from 'motion/react';
import { NavPageId, SectionId } from '../types';
import { ArrowRight, Search, Check, Server, Calculator, MessageCircle, Mail } from 'lucide-react';

interface HeroMetric {
  value: string;
  target: number;
  start?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  note: string;
}

const STATS_CONTAINER_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const STAT_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const AnimatedStatCounter: React.FC<{ metric: HeroMetric; triggerInView: boolean }> = ({
  metric,
  triggerInView,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const decimals = metric.decimals ?? 0;
  const startValue = metric.start ?? 0;
  const count = useMotionValue(shouldReduceMotion ? metric.target : startValue);
  const [displayNumber, setDisplayNumber] = useState<string>(() =>
    (shouldReduceMotion ? metric.target : startValue).toFixed(decimals)
  );

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayNumber(metric.target.toFixed(decimals));
      return;
    }

    if (!triggerInView) return;

    const controls = animate(count, metric.target, {
      duration: 0.95,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayNumber(latest.toFixed(decimals));
      },
    });

    return () => controls.stop();
  }, [count, decimals, metric.target, shouldReduceMotion, triggerInView]);

  return (
    <span className="inline-block tabular-nums">
      <span className="sr-only">{metric.value}</span>
      <span aria-hidden="true">
        {metric.prefix ?? ''}
        {displayNumber}
        {metric.suffix ?? ''}
      </span>
    </span>
  );
};

interface HeroProps {
  onOpenQuote: (servicePrefill?: string) => void;
  onNavigate: (section: NavPageId | SectionId) => void;
  onOpenSearch?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onOpenQuote,
  onNavigate,
  onOpenSearch,
}) => {
  const [previewMode, setPreviewMode] = useState<'erp' | 'calc'>('erp');
  const [erpVertical, setErpVertical] = useState<'surgical' | 'sports' | 'leather'>('surgical');
  const [salePrice, setSalePrice] = useState<number>(48);
  const [itemCost, setItemCost] = useState<number>(14);
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, amount: 0.25 });
  const shouldReduceMotion = useReducedMotion();

  const erpData = {
    surgical: {
      code: 'SIE-LOT-420-91',
      title: 'Surgical & Dental Batch Ledger',
      facility: 'Daska Road · Small Industrial Estate',
      rows: [
        { label: 'Steel Grade Spec', val: 'AISI 420 · HRC 52' },
        { label: 'Polishing Job Cards', val: '1,240 pcs synced' },
        { label: 'Compliance File', val: 'CE / FDA 21 CFR Ready' },
        { label: 'LAN Sync Mode', val: 'Local SSD · 4 ms' },
      ],
    },
    sports: {
      code: 'SMB-EXP-2026-18',
      title: 'Sports Goods & Container Dispatch',
      facility: 'Sambrial Dry Port · Ugoki Road',
      rows: [
        { label: 'PU Cut-Piece Yield', val: '94.2% Net Efficiency' },
        { label: '72h Pressure Test', val: '0.85 bar Passed' },
        { label: 'Master Carton Load', val: '40ft HC · 100% Fill' },
        { label: 'WeBOC Customs', val: 'Packing List Ready' },
      ],
    },
    leather: {
      code: 'KSH-TAN-308-04',
      title: 'Leather Yield & Apparel Suite',
      facility: 'Tannery Zone · Kashmir Road',
      rows: [
        { label: 'Hide Surface Yield', val: '88.6 sq ft Avg' },
        { label: 'CE Armor Spec', val: 'Triple-Stitch Verified' },
        { label: 'DLTL Export Rebate', val: 'Auto-Computed' },
        { label: 'LAN Sync Mode', val: 'Local SSD · Encrypted' },
      ],
    },
  }[erpVertical];

  const marketplaceFee = +(salePrice * 0.065 + 0.30 + salePrice * 0.03).toFixed(2);
  const netProfit = +(salePrice - itemCost - marketplaceFee).toFixed(2);
  const marginPct = salePrice > 0 ? +((netProfit / salePrice) * 100).toFixed(1) : 0;

  const metrics: HeroMetric[] = [
    {
      value: '7 Editions',
      target: 7,
      suffix: ' Editions',
      label: 'Evonix Hisaab Pro ERP & POS',
      note: 'Available in 45 retail, pharmacy, restaurant & export configs',
    },
    {
      value: '15 Days',
      target: 15,
      suffix: ' Days',
      label: 'Free Evaluation Trial',
      note: 'Test offline POS & Khata on your own Windows PC before buying',
    },
    {
      value: '27 Tools',
      target: 27,
      suffix: ' Tools',
      label: 'Free Browser Calculators',
      note: 'Invoice, CBM, Etsy, Amazon, eBay & tax utilities with zero signup',
    },
    {
      value: '100% Local',
      target: 100,
      suffix: '% Local',
      label: 'Offline-First Billing Mode',
      note: 'Keeps running on counter PCs & factory LAN without internet',
    },
  ];

  return (
    <section
      id="home"
      className="relative bg-white pt-28 pb-16 md:pt-36 md:pb-24 border-b border-[#E5E7EB]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Proposition */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6 text-left">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span className="text-[#C81E1E] font-semibold">Evonix Technologies</span>
              <span aria-hidden="true">·</span>
              <span>Kotli Behram, Sialkot</span>
              <span aria-hidden="true">·</span>
              <span>Pakistan, UAE &amp; UK</span>
            </div>

            <h1 className="text-[2.25rem] sm:text-[3rem] lg:text-[3.25rem] font-semibold tracking-[-0.03em] text-slate-900 leading-[1.08] max-w-2xl">
              Software House in Sialkot:{' '}
              <span className="text-[#C81E1E]">Custom Software, POS &amp; ERP Systems</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-[1.6] font-normal">
              We build custom software, Evonix Hisaab Pro ERP/POS (7 industry editions, available in 45 configurations), and high-speed websites for businesses in Sialkot, Pakistan, UAE &amp; UK.
            </p>

            {/* Primary CTA: Get Free Demo + WhatsApp + Leather ERP Link */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenQuote('Free Live Demo — ERP, POS & Custom Software (15-Day Trial)')}
                className="px-5 py-3 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-sm transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Get Free Demo</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="https://wa.me/923263240002?text=Hi%20Evonix%20Technologies%2C%20I%20would%20like%20a%20free%20demo%20of%20your%20ERP%2FPOS%20or%20custom%20software."
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-sm transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Demo</span>
              </a>

              <a
                href="/leather-erp-sialkot"
                className="px-4 py-3 rounded-lg bg-white hover:bg-[#FAFAF9] text-slate-900 font-semibold text-sm border border-[#E5E7EB] hover:border-[#C81E1E] transition-colors whitespace-nowrap"
              >
                Leather ERP
              </a>

              {onOpenSearch && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="px-3.5 py-3 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-[#FAFAF9] text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  aria-label="Search services, tools, and case studies"
                >
                  <Search className="w-4 h-4 text-slate-500" />
                  <span>Search</span>
                </button>
              )}
            </div>

            {/* Quiet Unboxed Commitments */}
            <div className="pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#C81E1E]" />
                <span>100% Source Code Ownership</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#C81E1E]" />
                <span>Fixed Milestone Pricing</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#C81E1E]" />
                <span>Offline-First Factory &amp; POS Sync</span>
              </span>
              <a
                href="mailto:info@evonixtec.com"
                className="inline-flex items-center gap-1.5 text-slate-800 hover:text-[#C81E1E] font-medium transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#C81E1E]" />
                <span>Sales/Info: info@evonixtec.com</span>
              </a>
            </div>
          </div>

          {/* Right Column: Crisp Interactive Sialkot Export ERP & Live Calculator UI Preview */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex-1 rounded-xl border border-[#E5E7EB] bg-[#FAFAF9] p-5 sm:p-6 flex flex-col justify-between">
              {/* Top Workspace Bar */}
              <div>
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
                  <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-[#E5E7EB]">
                    <button
                      type="button"
                      onClick={() => setPreviewMode('erp')}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        previewMode === 'erp'
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Server className="w-3.5 h-3.5" />
                      <span>Export ERP</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('calc')}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        previewMode === 'calc'
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>Fee Engine</span>
                    </button>
                  </div>

                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {previewMode === 'erp' ? erpData.code : 'LIVE MARGIN'}
                  </span>
                </div>

                {previewMode === 'erp' ? (
                  <div className="pt-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900">
                          {erpData.title}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {erpData.facility}
                        </p>
                      </div>
                    </div>

                    {/* Vertical Switcher */}
                    <div className="flex items-center gap-1.5">
                      {(['surgical', 'sports', 'leather'] as const).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setErpVertical(key)}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                            erpVertical === key
                              ? 'bg-[#C81E1E] text-white'
                              : 'bg-white text-slate-600 border border-[#E5E7EB] hover:text-slate-900'
                          }`}
                        >
                          {key}
                        </button>
                      ))}
                    </div>

                    {/* Structured Tabular Inspection Grid */}
                    <div className="bg-white rounded-lg border border-[#E5E7EB] divide-y divide-[#E5E7EB]">
                      {erpData.rows.map((row) => (
                        <div
                          key={row.label}
                          className="px-3.5 py-2.5 flex items-center justify-between text-xs gap-3"
                        >
                          <span className="text-slate-500">{row.label}</span>
                          <span className="font-mono font-medium text-slate-900 tabular-nums text-right">
                            {row.val}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="pt-5 space-y-4">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">
                        Marketplace Profit &amp; Fee Preview
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Adjust unit price and landed cost to estimate margin
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="block bg-white rounded-lg border border-[#E5E7EB] p-3">
                        <span className="text-[11px] text-slate-500 block">Sale Price ($)</span>
                        <input
                          type="number"
                          min={1}
                          value={salePrice}
                          onChange={(e) => setSalePrice(Math.max(0, Number(e.target.value)))}
                          className="mt-1 w-full font-mono text-sm font-semibold text-slate-900 tabular-nums focus:outline-none"
                        />
                      </label>
                      <label className="block bg-white rounded-lg border border-[#E5E7EB] p-3">
                        <span className="text-[11px] text-slate-500 block">Product Cost ($)</span>
                        <input
                          type="number"
                          min={0}
                          value={itemCost}
                          onChange={(e) => setItemCost(Math.max(0, Number(e.target.value)))}
                          className="mt-1 w-full font-mono text-sm font-semibold text-slate-900 tabular-nums focus:outline-none"
                        />
                      </label>
                    </div>

                    <div className="bg-white rounded-lg border border-[#E5E7EB] divide-y divide-[#E5E7EB]">
                      <div className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                        <span className="text-slate-500">Est. Platform &amp; Payment Fees</span>
                        <span className="font-mono font-medium text-slate-900 tabular-nums">
                          ${marketplaceFee.toFixed(2)}
                        </span>
                      </div>
                      <div className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                        <span className="text-slate-500">Estimated Net Profit</span>
                        <span className={`font-mono font-semibold tabular-nums ${netProfit >= 0 ? 'text-slate-900' : 'text-[#C81E1E]'}`}>
                          ${netProfit.toFixed(2)}
                        </span>
                      </div>
                      <div className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                        <span className="text-slate-500">Net Profit Margin</span>
                        <span className="font-mono font-semibold text-[#C81E1E] tabular-nums">
                          {marginPct}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Preview Card Footer Link */}
              <div className="pt-4 mt-5 border-t border-[#E5E7EB] flex items-center justify-between text-xs">
                <a
                  href={previewMode === 'erp' ? '/sialkot-industrial-export-erp' : '/tools/etsy-fee-calculator'}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(previewMode === 'erp' ? 'sialkot-industrial-export-erp' : 'etsy-fee-calculator');
                  }}
                  className="font-semibold text-[#C81E1E] hover:text-[#A6171E] inline-flex items-center gap-1"
                >
                  <span>{previewMode === 'erp' ? 'Open Sialkot Export ERP' : 'Open Etsy Fee Calculator'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {previewMode === 'erp' ? 'Offline-First SQL' : '27 Free Tools'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quantitative Proof Strip */}
        <motion.div
          ref={statsRef}
          variants={STATS_CONTAINER_VARIANTS}
          initial={shouldReduceMotion ? 'visible' : 'hidden'}
          animate={statsInView || shouldReduceMotion ? 'visible' : 'hidden'}
          className="mt-14 pt-8 border-t border-[#E5E7EB] grid grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {metrics.map((metric) => (
            <motion.div
              key={metric.label}
              variants={STAT_ITEM_VARIANTS}
              className="space-y-1 text-left"
            >
              <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                <AnimatedStatCounter metric={metric} triggerInView={statsInView} />
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-800">
                {metric.label}
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                {metric.note}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;

import React, { useMemo, useState } from 'react';
import {
  Layers,
  Package,
  FileCheck2,
  Download,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  ArrowRight,
  Mail,
  Calculator,
  ClipboardCheck,
  Filter,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/content';

type WorkflowTab = 'grading' | 'inventory' | 'weboc';

interface HideLotSample {
  lotId: string;
  hideType: string;
  tannage: 'Drum-Dyed' | 'Aniline' | 'Semi-Aniline' | 'Nubuck';
  dyeLot: string;
  thicknessMm: string;
  stage: 'Raw Salt Hide' | 'Wet-Blue' | 'Crust & Dyeing' | 'Finished SQ.FT' | 'Cutting Issue';
  grade: 'Grade A' | 'Grade B' | 'Grade C' | 'Allocated';
  usableSqFt: number;
  ratePkrPerSqFt: number;
  buyerPo: string;
  rackLocation: string;
}

const TANNERY_STAGES: HideLotSample['stage'][] = [
  'Raw Salt Hide',
  'Wet-Blue',
  'Crust & Dyeing',
  'Finished SQ.FT',
  'Cutting Issue',
];

// Clearly marked illustrative Sialkot tannery & export samples
const SAMPLE_HIDE_LOTS: HideLotSample[] = [
  {
    lotId: 'TAN-26-104',
    hideType: 'Cowhide Full-Grain (1.2-1.4mm)',
    tannage: 'Aniline',
    dyeLot: 'DL-BLK-09',
    thicknessMm: '1.2–1.4',
    stage: 'Finished SQ.FT',
    grade: 'Grade A',
    usableSqFt: 4820,
    ratePkrPerSqFt: 465,
    buyerPo: 'PO-DE-441 (Sample)',
    rackLocation: 'Rack A-12',
  },
  {
    lotId: 'TAN-26-107',
    hideType: 'Sheepskin Drum-Dyed Garment',
    tannage: 'Drum-Dyed',
    dyeLot: 'DL-BRN-14',
    thicknessMm: '0.7–0.9',
    stage: 'Cutting Issue',
    grade: 'Allocated',
    usableSqFt: 3150,
    ratePkrPerSqFt: 540,
    buyerPo: 'PO-UK-208 (Sample)',
    rackLocation: 'Cut Line 02',
  },
  {
    lotId: 'TAN-26-112',
    hideType: 'Goatskin Glove Leather',
    tannage: 'Semi-Aniline',
    dyeLot: 'DL-NAT-03',
    thicknessMm: '0.8–1.0',
    stage: 'Crust & Dyeing',
    grade: 'Grade B',
    usableSqFt: 2640,
    ratePkrPerSqFt: 390,
    buyerPo: 'Stock Buffer',
    rackLocation: 'Drum Bay 04',
  },
  {
    lotId: 'TAN-26-115',
    hideType: 'Cowhide Motorbike Armor',
    tannage: 'Semi-Aniline',
    dyeLot: 'DL-RED-06',
    thicknessMm: '1.3–1.5',
    stage: 'Wet-Blue',
    grade: 'Grade A',
    usableSqFt: 5400,
    ratePkrPerSqFt: 480,
    buyerPo: 'PO-NL-119 (Sample)',
    rackLocation: 'Wet-Blue Yard 01',
  },
  {
    lotId: 'TAN-26-118',
    hideType: 'Buffalo Nubuck Fashion Panel',
    tannage: 'Nubuck',
    dyeLot: 'DL-TAN-11',
    thicknessMm: '1.0–1.2',
    stage: 'Finished SQ.FT',
    grade: 'Grade C',
    usableSqFt: 1180,
    ratePkrPerSqFt: 275,
    buyerPo: 'Off-Cut / Secondary',
    rackLocation: 'Rack C-04',
  },
];

const REFERENCE_HS_CODES = [
  { code: '4203.1000', label: 'Leather Garments (Jackets, Suits, Vests)' },
  { code: '4203.2900', label: 'Leather Protective & Fashion Gloves' },
  { code: '4107.1200', label: 'Finished Whole Cowhide / Bovine Leather' },
  { code: '4203.3000', label: 'Leather Belts & Bandoliers' },
];

const WEBOC_CHECKLIST_ITEMS = [
  'Commercial Invoice matches Buyer PO currency & Incoterm',
  'Packing List totals match carton barcode scan weights',
  'HS Code verified against latest Pakistan Customs / PSW tariff',
  'PSW / Form-E financial instrument linked with authorized bank',
  'Certificate of Origin / GSP+ & EUR.1 documentation prepared',
  'Container / LCL Dry Port seal & gross/net kg confirmed',
];

interface LeatherTanneryWorkflowModuleProps {
  onOpenQuote: (prefillService?: string) => void;
}

export const LeatherTanneryWorkflowModule: React.FC<LeatherTanneryWorkflowModuleProps> = ({
  onOpenQuote,
}) => {
  const [activeTab, setActiveTab] = useState<WorkflowTab>('grading');

  // Tab 1: Interactive Hide Grading & Yield Calculator
  const [selectedLotId, setSelectedLotId] = useState<string>(SAMPLE_HIDE_LOTS[0].lotId);
  const [grossSqFt, setGrossSqFt] = useState<number>(5000);
  const [gradeAPct, setGradeAPct] = useState<number>(62);
  const [gradeBPct, setGradeBPct] = useState<number>(22);
  const [gradeCPct, setGradeCPct] = useState<number>(10);
  const [sqftPerGarment, setSqftPerGarment] = useState<number>(36);
  const [ratePerSqFt, setRatePerSqFt] = useState<number>(465);

  // Tab 2: Export Inventory filter state
  const [gradeFilter, setGradeFilter] = useState<'All' | HideLotSample['grade']>('All');
  const [tannageFilter, setTannageFilter] = useState<'All' | HideLotSample['tannage']>('All');

  // Tab 3: WeBOC Export Shipment Builder
  const [buyerName, setBuyerName] = useState<string>('Sample EU Distributor GmbH');
  const [poNumber, setPoNumber] = useState<string>('PO-DE-441');
  const [hsCode, setHsCode] = useState<string>(REFERENCE_HS_CODES[0].code);
  const [destinationPort, setDestinationPort] = useState<string>('Hamburg, Germany');
  const [incoterm, setIncoterm] = useState<'FOB' | 'CIF' | 'EXW'>('FOB');
  const [currency, setCurrency] = useState<'USD' | 'EUR' | 'GBP'>('EUR');
  const [cartonCount, setCartonCount] = useState<number>(20);
  const [pcsPerCarton, setPcsPerCarton] = useState<number>(12);
  const [unitPrice, setUnitPrice] = useState<number>(68);
  const [netKgPerCarton, setNetKgPerCarton] = useState<number>(14.5);
  const [grossKgPerCarton, setGrossKgPerCarton] = useState<number>(16.2);
  const [rebatePct, setRebatePct] = useState<number>(0);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({
    0: true,
    1: true,
    2: false,
    3: false,
    4: false,
    5: false,
  });

  const selectedLot =
    SAMPLE_HIDE_LOTS.find((l) => l.lotId === selectedLotId) || SAMPLE_HIDE_LOTS[0];
  const stageIndex = TANNERY_STAGES.indexOf(selectedLot.stage);

  const rejectPct = Math.max(0, 100 - (gradeAPct + gradeBPct + gradeCPct));
  const gradingStats = useMemo(() => {
    const safeGross = Math.max(0, grossSqFt || 0);
    const safeRate = Math.max(0, ratePerSqFt || 0);
    const safeConsumption = Math.max(1, sqftPerGarment || 1);
    const gradeASqFt = Math.round((safeGross * gradeAPct) / 100);
    const gradeBSqFt = Math.round((safeGross * gradeBPct) / 100);
    const gradeCSqFt = Math.round((safeGross * gradeCPct) / 100);
    const rejectSqFt = Math.max(0, safeGross - gradeASqFt - gradeBSqFt - gradeCSqFt);
    const usableSqFt = gradeASqFt + gradeBSqFt;
    const yieldPct = safeGross > 0 ? +((usableSqFt / safeGross) * 100).toFixed(1) : 0;
    const rejectLossPkr = rejectSqFt * safeRate;
    const estUnits = Math.floor(usableSqFt / safeConsumption);
    const effectiveRate = usableSqFt > 0 ? Math.round((safeGross * safeRate) / usableSqFt) : 0;
    return {
      gradeASqFt,
      gradeBSqFt,
      gradeCSqFt,
      rejectSqFt,
      usableSqFt,
      yieldPct,
      rejectLossPkr,
      estUnits,
      effectiveRate,
    };
  }, [grossSqFt, gradeAPct, gradeBPct, gradeCPct, sqftPerGarment, ratePerSqFt]);

  const filteredLots = useMemo(() => {
    return SAMPLE_HIDE_LOTS.filter((lot) => {
      if (gradeFilter !== 'All' && lot.grade !== gradeFilter) return false;
      if (tannageFilter !== 'All' && lot.tannage !== tannageFilter) return false;
      return true;
    });
  }, [gradeFilter, tannageFilter]);

  const totalFilteredSqFt = filteredLots.reduce((sum, lot) => sum + lot.usableSqFt, 0);
  const totalFilteredValuePkr = filteredLots.reduce(
    (sum, lot) => sum + lot.usableSqFt * lot.ratePkrPerSqFt,
    0
  );

  const shipmentStats = useMemo(() => {
    const safeCartons = Math.max(0, cartonCount || 0);
    const safePcs = Math.max(0, pcsPerCarton || 0);
    const totalPcs = safeCartons * safePcs;
    const invoiceValue = totalPcs * Math.max(0, unitPrice || 0);
    const totalNetKg = +(safeCartons * Math.max(0, netKgPerCarton || 0)).toFixed(1);
    const totalGrossKg = +(safeCartons * Math.max(0, grossKgPerCarton || 0)).toFixed(1);
    const estRebate = +((invoiceValue * Math.max(0, rebatePct || 0)) / 100).toFixed(2);
    const checkedCount = WEBOC_CHECKLIST_ITEMS.filter((_, idx) => checkedItems[idx]).length;
    return {
      totalPcs,
      invoiceValue,
      totalNetKg,
      totalGrossKg,
      estRebate,
      checkedCount,
    };
  }, [cartonCount, pcsPerCarton, unitPrice, netKgPerCarton, grossKgPerCarton, rebatePct, checkedItems]);

  const handleExportCsv = () => {
    const rows = [
      ['Field', 'Value'],
      ['Exporter', `${COMPANY_INFO.legalName} (${COMPANY_INFO.registration})`],
      ['Buyer', buyerName],
      ['Buyer PO', poNumber],
      ['HS Code (Verify in WeBOC)', hsCode],
      ['Destination Port', destinationPort],
      ['Incoterm', incoterm],
      ['Currency', currency],
      ['Total Cartons', String(cartonCount)],
      ['Pieces Per Carton', String(pcsPerCarton)],
      ['Total Pieces', String(shipmentStats.totalPcs)],
      ['Unit Price', `${currency} ${unitPrice}`],
      ['Estimated Invoice Value', `${currency} ${shipmentStats.invoiceValue.toFixed(2)}`],
      ['Total Net Weight (kg)', String(shipmentStats.totalNetKg)],
      ['Total Gross Weight (kg)', String(shipmentStats.totalGrossKg)],
      ['Illustrative Rebate %', `${rebatePct}% (${currency} ${shipmentStats.estRebate})`],
      ['WeBOC Checklist Ready', `${shipmentStats.checkedCount}/${WEBOC_CHECKLIST_ITEMS.length}`],
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weboc-sample-${poNumber.replace(/[^a-zA-Z0-9_-]/g, '') || 'shipment'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const whatsappDemoUrl = `https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(
    'Hello Evonix Technologies, I want a live demo of your Sialkot Leather & Tannery ERP module (hide grading, sq.ft yield & WeBOC docs).'
  )}`;

  const clampPct = (val: number) => Math.max(0, Math.min(100, val));

  return (
    <section
      id="leather-tannery-erp-module"
      className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[#FAFAF9] border-t border-[#E5E7EB]"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Module Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold text-[#C81E1E] uppercase tracking-wider font-mono">
              Interactive Workflow Preview · Sialkot Tannery &amp; Export Units
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              Leather &amp; Tannery ERP Module: Hide Grading, Export Inventory &amp; WeBOC Docs
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Test how Evonix tracks raw-to-finished hides in square feet, isolates dye lots by buyer PO, and builds WeBOC-ready packing lists and commercial invoices before dispatch to Sambrial Dry Port.
            </p>
          </div>
          <p className="text-[11px] font-mono text-slate-500 shrink-0">
            Sample illustrative data · runs 100% in browser
          </p>
        </div>

        {/* Workflow Tab Bar */}
        <div
          role="tablist"
          aria-label="Leather and Tannery ERP Workflow Modules"
          className="inline-flex flex-wrap gap-2 bg-white border border-[#E5E7EB] p-1.5 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'grading'}
            onClick={() => setActiveTab('grading')}
            className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'grading'
                ? 'bg-[#C81E1E] text-white'
                : 'text-slate-700 hover:bg-[#FAFAF9]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>01. Hide Grading &amp; Yield</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'inventory'}
            onClick={() => setActiveTab('inventory')}
            className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'inventory'
                ? 'bg-[#C81E1E] text-white'
                : 'text-slate-700 hover:bg-[#FAFAF9]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>02. Export Inventory</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'weboc'}
            onClick={() => setActiveTab('weboc')}
            className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'weboc'
                ? 'bg-[#C81E1E] text-white'
                : 'text-slate-700 hover:bg-[#FAFAF9]'
            }`}
          >
            <FileCheck2 className="w-4 h-4" />
            <span>03. WeBOC Customs &amp; Docs</span>
          </button>
        </div>

        {/* Main Interactive Surface */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-8 space-y-6">
          {/* ================================================================
              TAB 1: HIDE GRADING & TANNERY STAGE LEDGER
             ================================================================ */}
          {activeTab === 'grading' && (
            <div className="space-y-6">
              {/* Lot Selector + Tannery Stage Progress */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-2.5">
                  <label
                    htmlFor="leather-lot-select"
                    className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                  >
                    Inspect Sample Tannery Lot
                  </label>
                  <select
                    id="leather-lot-select"
                    value={selectedLotId}
                    onChange={(e) => {
                      const next = SAMPLE_HIDE_LOTS.find((l) => l.lotId === e.target.value);
                      setSelectedLotId(e.target.value);
                      if (next) {
                        setGrossSqFt(next.usableSqFt);
                        setRatePerSqFt(next.ratePkrPerSqFt);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] bg-[#FAFAF9] text-sm font-medium text-slate-900 focus:outline-none focus:border-[#C81E1E]"
                  >
                    {SAMPLE_HIDE_LOTS.map((lot) => (
                      <option key={lot.lotId} value={lot.lotId}>
                        {lot.lotId} · {lot.hideType} ({lot.dyeLot})
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                    <div className="p-2.5 rounded-lg bg-[#FAFAF9] border border-[#E5E7EB]">
                      <span className="text-[11px] text-slate-500 block">Dye Lot &amp; Thickness</span>
                      <span className="font-mono font-semibold text-slate-900">
                        {selectedLot.dyeLot} · {selectedLot.thicknessMm} mm
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FAFAF9] border border-[#E5E7EB]">
                      <span className="text-[11px] text-slate-500 block">Location / PO</span>
                      <span className="font-mono font-semibold text-slate-900">
                        {selectedLot.rackLocation}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Tannery Drum-to-Cutting Stage Pipeline
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {TANNERY_STAGES.map((st, idx) => {
                      const isDone = idx < stageIndex;
                      const isCurrent = idx === stageIndex;
                      return (
                        <div
                          key={st}
                          className={`p-3 rounded-lg border text-left space-y-1 ${
                            isCurrent
                              ? 'border-[#C81E1E] bg-[#FEF2F2]'
                              : isDone
                              ? 'border-emerald-200 bg-emerald-50/70'
                              : 'border-[#E5E7EB] bg-[#FAFAF9]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] font-semibold text-slate-500">
                              0{idx + 1}
                            </span>
                            {(isDone || isCurrent) && (
                              <CheckCircle2
                                className={`w-3.5 h-3.5 ${
                                  isCurrent ? 'text-[#C81E1E]' : 'text-emerald-600'
                                }`}
                              />
                            )}
                          </div>
                          <div
                            className={`text-[11px] font-semibold leading-tight ${
                              isCurrent ? 'text-[#C81E1E]' : 'text-slate-900'
                            }`}
                          >
                            {st}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Interactive SQ.FT Grade & Yield Calculator */}
              <div className="pt-6 border-t border-[#E5E7EB] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-[#C81E1E]" />
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                      Hide Grading &amp; Usable SQ.FT Yield Calculator
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <label className="space-y-1">
                      <span className="font-medium text-slate-600 block">Gross Lot (sq.ft)</span>
                      <input
                        type="number"
                        min={100}
                        value={grossSqFt}
                        onChange={(e) => setGrossSqFt(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] font-mono text-slate-900 bg-[#FAFAF9]"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-medium text-slate-600 block">PKR Rate / sq.ft</span>
                      <input
                        type="number"
                        min={1}
                        value={ratePerSqFt}
                        onChange={(e) => setRatePerSqFt(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] font-mono text-slate-900 bg-[#FAFAF9]"
                      />
                    </label>
                    <label className="space-y-1 col-span-2 sm:col-span-1">
                      <span className="font-medium text-slate-600 block">Sq.ft / Jacket</span>
                      <input
                        type="number"
                        min={1}
                        value={sqftPerGarment}
                        onChange={(e) => setSqftPerGarment(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] font-mono text-slate-900 bg-[#FAFAF9]"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <label className="space-y-1">
                      <span className="font-semibold text-emerald-700 block">Grade A %</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={gradeAPct}
                        onChange={(e) => setGradeAPct(clampPct(Number(e.target.value)))}
                        className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] font-mono text-slate-900 bg-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-700 block">Grade B %</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={gradeBPct}
                        onChange={(e) => setGradeBPct(clampPct(Number(e.target.value)))}
                        className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] font-mono text-slate-900 bg-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-amber-700 block">Grade C %</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={gradeCPct}
                        onChange={(e) => setGradeCPct(clampPct(Number(e.target.value)))}
                        className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] font-mono text-slate-900 bg-white"
                      />
                    </label>
                    <div className="space-y-1">
                      <span className="font-semibold text-[#C81E1E] block">Reject / Trim %</span>
                      <div className="w-full px-3 py-2 rounded-lg border border-red-200 bg-[#FEF2F2] font-mono font-semibold text-[#C81E1E]">
                        {rejectPct}%
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
                      <div className="text-[11px] text-slate-500">Usable A+B</div>
                      <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                        {gradingStats.usableSqFt.toLocaleString()}
                      </div>
                      <div className="text-[10px] font-mono text-emerald-700">
                        {gradingStats.yieldPct}% Net Yield
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
                      <div className="text-[11px] text-slate-500">Est. Garments</div>
                      <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                        {gradingStats.estUnits.toLocaleString()}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">
                        @{sqftPerGarment} sq.ft/pc
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
                      <div className="text-[11px] text-slate-500">Effective Cost</div>
                      <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                        Rs {gradingStats.effectiveRate}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">Per usable sq.ft</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#FEF2F2] border border-red-200">
                      <div className="text-[11px] text-[#C81E1E]">Reject Value</div>
                      <div className="text-lg font-mono font-semibold text-[#C81E1E] tabular-nums mt-0.5">
                        Rs {Math.round(gradingStats.rejectLossPkr / 1000).toLocaleString()}k
                      </div>
                      <div className="text-[10px] font-mono text-red-700">
                        {gradingStats.rejectSqFt.toLocaleString()} sq.ft loss
                      </div>
                    </div>
                  </div>

                  {/* Proportional Distribution Bar */}
                  <div className="space-y-1.5">
                    <div className="flex h-3 w-full rounded-full overflow-hidden border border-[#E5E7EB] bg-[#FAFAF9]">
                      <div
                        className="bg-emerald-600 h-full"
                        style={{ width: `${gradeAPct}%` }}
                        title={`Grade A: ${gradeAPct}%`}
                      />
                      <div
                        className="bg-slate-600 h-full"
                        style={{ width: `${gradeBPct}%` }}
                        title={`Grade B: ${gradeBPct}%`}
                      />
                      <div
                        className="bg-amber-500 h-full"
                        style={{ width: `${gradeCPct}%` }}
                        title={`Grade C: ${gradeCPct}%`}
                      />
                      <div
                        className="bg-[#C81E1E] h-full"
                        style={{ width: `${rejectPct}%` }}
                        title={`Reject: ${rejectPct}%`}
                      />
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-slate-600">
                      <span>● A: {gradingStats.gradeASqFt.toLocaleString()} sq.ft</span>
                      <span>● B: {gradingStats.gradeBSqFt.toLocaleString()} sq.ft</span>
                      <span>● C: {gradingStats.gradeCSqFt.toLocaleString()} sq.ft</span>
                      <span className="text-[#C81E1E]">● Reject: {gradingStats.rejectSqFt.toLocaleString()} sq.ft</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              TAB 2: EXPORT INVENTORY & DYE-LOT ALLOCATION
             ================================================================ */}
          {activeTab === 'inventory' && (
            <div className="space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-500 font-semibold mr-1">
                    <Filter className="w-3.5 h-3.5" />
                    Grade:
                  </span>
                  {(['All', 'Grade A', 'Grade B', 'Grade C', 'Allocated'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGradeFilter(g)}
                      className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer transition-colors ${
                        gradeFilter === g
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-[#FAFAF9] text-slate-700 border-[#E5E7EB] hover:border-slate-400'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <label htmlFor="tannage-filter" className="text-slate-500 font-semibold">
                    Finish:
                  </label>
                  <select
                    id="tannage-filter"
                    value={tannageFilter}
                    onChange={(e) => setTannageFilter(e.target.value as 'All' | HideLotSample['tannage'])}
                    className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-[#FAFAF9] text-slate-900 font-medium"
                  >
                    <option value="All">All Finishes</option>
                    <option value="Aniline">Aniline</option>
                    <option value="Semi-Aniline">Semi-Aniline</option>
                    <option value="Drum-Dyed">Drum-Dyed</option>
                    <option value="Nubuck">Nubuck</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto border border-[#E5E7EB] rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#FAFAF9] border-b border-[#E5E7EB] text-slate-600 uppercase font-mono text-[11px]">
                      <th className="py-3 px-4 font-semibold">Lot / Dye</th>
                      <th className="py-3 px-4 font-semibold">Leather Type</th>
                      <th className="py-3 px-4 font-semibold">Finish</th>
                      <th className="py-3 px-4 font-semibold">Stage</th>
                      <th className="py-3 px-4 font-semibold">Grade</th>
                      <th className="py-3 px-4 font-semibold text-right">Usable SQ.FT</th>
                      <th className="py-3 px-4 font-semibold">Buyer PO / Rack</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {filteredLots.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 px-4 text-center text-slate-500">
                          No sample lots match this filter. Try switching Grade or Finish back to All.
                        </td>
                      </tr>
                    ) : (
                      filteredLots.map((lot) => (
                        <tr key={lot.lotId} className="hover:bg-[#FAFAF9]/70 transition-colors">
                          <td className="py-3 px-4 font-mono">
                            <div className="font-semibold text-slate-900">{lot.lotId}</div>
                            <div className="text-[11px] text-slate-500">{lot.dyeLot}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-slate-900">{lot.hideType}</div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              {lot.thicknessMm} mm
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-700">{lot.tannage}</td>
                          <td className="py-3 px-4 text-slate-700">{lot.stage}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block px-2 py-0.5 rounded font-semibold font-mono text-[11px] ${
                                lot.grade === 'Grade A'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : lot.grade === 'Allocated'
                                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                  : lot.grade === 'Grade B'
                                  ? 'bg-slate-100 text-slate-700 border border-slate-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {lot.grade}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                            {lot.usableSqFt.toLocaleString()}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-slate-900">{lot.buyerPo}</div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              {lot.rackLocation}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div className="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
                  <div className="text-[11px] text-slate-500">Filtered Lots</div>
                  <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums">
                    {filteredLots.length} / {SAMPLE_HIDE_LOTS.length}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
                  <div className="text-[11px] text-slate-500">Total Usable Inventory</div>
                  <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums">
                    {totalFilteredSqFt.toLocaleString()} sq.ft
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
                  <div className="text-[11px] text-slate-500">Sample Stock Value (PKR)</div>
                  <div className="text-lg font-mono font-semibold text-[#C81E1E] tabular-nums">
                    Rs {Math.round(totalFilteredValuePkr).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              TAB 3: WEBOC CUSTOMS & EXPORT DOCUMENTATION
             ================================================================ */}
          {activeTab === 'weboc' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Shipment Inputs */}
              <div className="lg:col-span-7 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700 block">Buyer Name</span>
                    <input
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#FAFAF9] text-slate-900"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700 block">Buyer PO #</span>
                    <input
                      type="text"
                      value={poNumber}
                      onChange={(e) => setPoNumber(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#FAFAF9] font-mono text-slate-900"
                    />
                  </label>
                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-semibold text-slate-700 block">
                      Reference HS Code (Verify in WeBOC / PSW Tariff)
                    </span>
                    <select
                      value={hsCode}
                      onChange={(e) => setHsCode(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#FAFAF9] text-slate-900"
                    >
                      {REFERENCE_HS_CODES.map((h) => (
                        <option key={h.code} value={h.code}>
                          {h.code} — {h.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700 block">Destination Port</span>
                    <input
                      type="text"
                      value={destinationPort}
                      onChange={(e) => setDestinationPort(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#FAFAF9] text-slate-900"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-700 block">Incoterm</span>
                      <select
                        value={incoterm}
                        onChange={(e) => setIncoterm(e.target.value as 'FOB' | 'CIF' | 'EXW')}
                        className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#FAFAF9] font-mono text-slate-900"
                      >
                        <option value="FOB">FOB</option>
                        <option value="CIF">CIF</option>
                        <option value="EXW">EXW</option>
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-700 block">Currency</span>
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value as 'USD' | 'EUR' | 'GBP')}
                        className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#FAFAF9] font-mono text-slate-900"
                      >
                        <option value="EUR">EUR</option>
                        <option value="USD">USD</option>
                        <option value="GBP">GBP</option>
                      </select>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="font-medium text-slate-600 block">Master Cartons</span>
                    <input
                      type="number"
                      min={1}
                      value={cartonCount}
                      onChange={(e) => setCartonCount(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] font-mono text-slate-900 bg-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-medium text-slate-600 block">Pcs / Carton</span>
                    <input
                      type="number"
                      min={1}
                      value={pcsPerCarton}
                      onChange={(e) => setPcsPerCarton(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] font-mono text-slate-900 bg-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-medium text-slate-600 block">Unit Price ({currency})</span>
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      value={unitPrice}
                      onChange={(e) => setUnitPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] font-mono text-slate-900 bg-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-medium text-slate-600 block">Net kg / Carton</span>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={netKgPerCarton}
                      onChange={(e) => setNetKgPerCarton(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] font-mono text-slate-900 bg-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-medium text-slate-600 block">Gross kg / Carton</span>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={grossKgPerCarton}
                      onChange={(e) => setGrossKgPerCarton(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] font-mono text-slate-900 bg-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-medium text-slate-600 block">Rebate % (Optional)</span>
                    <input
                      type="number"
                      min={0}
                      max={15}
                      step="0.5"
                      value={rebatePct}
                      onChange={(e) => setRebatePct(Math.max(0, Math.min(15, Number(e.target.value))))}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] font-mono text-slate-900 bg-white"
                    />
                  </label>
                </div>

                {/* Live Rollup */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
                    <div className="text-[11px] text-slate-500">Total Pcs</div>
                    <div className="text-base font-mono font-semibold text-slate-900 tabular-nums">
                      {shipmentStats.totalPcs.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
                    <div className="text-[11px] text-slate-500">Invoice ({incoterm})</div>
                    <div className="text-base font-mono font-semibold text-[#C81E1E] tabular-nums">
                      {currency} {shipmentStats.invoiceValue.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
                    <div className="text-[11px] text-slate-500">Net / Gross kg</div>
                    <div className="text-base font-mono font-semibold text-slate-900 tabular-nums">
                      {shipmentStats.totalNetKg} / {shipmentStats.totalGrossKg}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
                    <div className="text-[11px] text-slate-500">Est. Rebate</div>
                    <div className="text-base font-mono font-semibold text-slate-900 tabular-nums">
                      {currency} {shipmentStats.estRebate.toLocaleString()}
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 flex items-start gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Reference draft only. Confirm final HS codes, Form-E/PSW requirements, and any applicable DLTL/drawback SRO rates with your licensed clearing agent before WeBOC filing.
                  </span>
                </p>
              </div>

              {/* Right: WeBOC Pre-Filing Checklist & CSV Export */}
              <div className="lg:col-span-5 bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-[#C81E1E]" />
                    <h3 className="text-sm font-semibold text-slate-900">
                      WeBOC Pre-Filing Checklist
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#C81E1E] tabular-nums">
                    {shipmentStats.checkedCount}/{WEBOC_CHECKLIST_ITEMS.length} Ready
                  </span>
                </div>

                <div className="space-y-2">
                  {WEBOC_CHECKLIST_ITEMS.map((item, idx) => {
                    const checked = Boolean(checkedItems[idx]);
                    return (
                      <label
                        key={item}
                        className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className="mt-0.5 accent-[#C81E1E]"
                        />
                        <span className={checked ? 'line-through text-slate-400' : ''}>{item}</span>
                      </label>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Packing &amp; Invoice Draft (.csv)</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Prospect CTA Bar */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm sm:text-base font-semibold text-slate-900">
              Want this customized for your Sialkot tannery or leather export unit?
            </div>
            <p className="text-xs text-slate-600">
              Schedule a live walkthrough with our Kotli Behram team — or email{' '}
              <a
                href={`mailto:${COMPANY_INFO.contact.emails.support}`}
                className="inline-flex items-center gap-1 text-[#C81E1E] font-medium hover:underline"
              >
                <Mail className="w-3.5 h-3.5" />
                {COMPANY_INFO.contact.emails.support}
              </a>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenQuote('Sialkot Leather & Tannery ERP — Live Module Demo')}
              className="px-5 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Get Free Demo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={whatsappDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Demo</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LeatherTanneryWorkflowModule;

import React, { useState } from 'react';
import {
  Calculator,
  Globe,
  Monitor,
  ShoppingBag,
  ShieldCheck,
  CheckCircle2,
  MessageSquare,
  ArrowRight,
  Sparkles,
  Building2,
  Users,
  Clock,
  DollarSign,
  Award,
  ExternalLink,
  ChevronRight,
  TrendingDown,
  Layers,
  Phone,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/content';

interface BusinessSector {
  id: string;
  name: string;
  commonNeed: string;
}

const SECTORS: BusinessSector[] = [
  { id: 'surgical', name: 'Surgical & Dental Instruments Exporter', commonNeed: 'CE/FDA compliant catalog, batch tracking, RFQ quoting' },
  { id: 'leather', name: 'Leather Garments & Motorbike Apparel', commonNeed: '3D suit configurator, wholesale tiered pricing, multi-language' },
  { id: 'sports', name: 'Sports Goods & Martial Arts Wear', commonNeed: 'Teamwear roster builder, vector proof approvals, Stripe payments' },
  { id: 'retail', name: 'Retail Apparel, Shoes & Superstore', commonNeed: 'Fast touch POS, 80mm thermal receipts, offline billing sync' },
  { id: 'corporate', name: 'Corporate & Services Consultancy', commonNeed: 'Executive portfolio, client consultation portal, CRM leads' },
];

export interface TierModule {
  id: string;
  label: string;
  detail: string;
  defaultChecked: boolean;
}

export interface ProjectTier {
  id: string;
  title: string;
  category: string;
  pricingNote: string;
  days: string;
  description: string;
  idealFor: string;
  availableModules: TierModule[];
}

const TIERS: ProjectTier[] = [
  {
    id: 'retail-pos',
    title: 'Offline-First Retail POS Billing System',
    category: 'Retail & Wholesale Billing',
    pricingNote: 'Custom Scope • Budget-Friendly',
    days: '3 - 5 Days',
    description: 'Zero-latency touch billing system with 80mm thermal receipt printing, barcode scanning, offline mode, and owner WhatsApp reports.',
    idealFor: 'Garment shops, bakeries, supermarkets, and hardware stores across Sialkot bazars.',
    availableModules: [
      { id: 'offline-engine', label: 'Zero-Latency Offline SQLite Billing Engine', detail: 'Runs 100% locally without requiring internet connectivity', defaultChecked: true },
      { id: 'printer-drivers', label: '80mm / 58mm Thermal Printer Auto-Cut Drivers', detail: 'Instant custom receipt design with your shop logo & footer', defaultChecked: true },
      { id: 'barcode-scan', label: '2D Barcode & QR Code Scanner Integration', detail: 'Rapid item lookup and instant cashier checkout counter', defaultChecked: true },
      { id: 'stock-alert', label: 'Real-Time Inventory & Low-Stock Warnings', detail: 'Prevents stockouts and tracks exact warehouse quantities', defaultChecked: true },
      { id: 'multi-counter', label: 'Multi-Counter & Multi-Cashier Support', detail: 'Synchronize multiple sales desks on local factory WiFi', defaultChecked: false },
      { id: 'profit-loss', label: 'Daily Profit & Loss Ledger Reports', detail: 'Track daily cash inflow, udhar credit ledger, and margins', defaultChecked: true },
      { id: 'whatsapp-reports', label: 'Daily WhatsApp Sales Summary to Owner Phone', detail: 'Receive automatic closing report at end of day on phone', defaultChecked: true },
      { id: 'fbr-pos', label: 'Digital FBR Invoicing Integration (Optional)', detail: 'Direct QR-code fiscalization verified when needed', defaultChecked: false },
    ],
  },
  {
    id: 'export-catalog',
    title: 'Professional B2B Export Website',
    category: 'B2B International Trade',
    pricingNote: 'Custom Scope • Foreign Inquiries',
    days: '5 - 7 Days',
    description: 'High-speed Next.js static catalog designed specifically for European & US buyers with RFQ cart and WhatsApp quoting.',
    idealFor: 'Export manufacturers in Daska Road and Rangpura looking for direct foreign buyer inquiries.',
    availableModules: [
      { id: 'nextjs-speed', label: 'Next.js 14 Sub-Second Page Speed', detail: 'Ultra-fast loading for foreign buyers on mobile & desktop', defaultChecked: true },
      { id: 'rfq-cart', label: 'Interactive Product Catalog with RFQ Cart', detail: 'Foreign buyers add items to inquiry basket and submit specs', defaultChecked: true },
      { id: 'instant-alerts', label: 'WhatsApp & Email Instant Quote Alerts', detail: 'Get notified on your phone seconds after a buyer inquires', defaultChecked: true },
      { id: 'export-seo', label: 'Sialkot Export Technical SEO & Schema', detail: 'Rank on Google for international B2B buyer keywords', defaultChecked: true },
      { id: 'responsive-layout', label: 'Mobile-First Fluid Responsive Layout', detail: '100% fluid display on iPhone, iPad, and Android screens', defaultChecked: true },
      { id: 'cloud-hosting', label: '1 Year High-Speed NVMe Cloud Hosting Included', detail: 'Zero server maintenance with 99.9% uptime SLA', defaultChecked: true },
    ],
  },
  {
    id: 'ecommerce-global',
    title: 'Global E-Commerce Store with Multi-Currency',
    category: 'Cross-Border Retail',
    pricingNote: 'Custom Scope • Global Payouts',
    days: '7 - 10 Days',
    description: 'Complete online store with international credit card processing, DHL/FedEx shipping rates, and automated invoices.',
    idealFor: 'Brands selling direct-to-consumer in the UK, USA, UAE, and domestic Pakistani markets.',
    availableModules: [
      { id: 'payment-gateway', label: 'Stripe, Payoneer & Local Bank Gateway Setup', detail: 'Accept Visa, MasterCard, and direct debit worldwide', defaultChecked: true },
      { id: 'multi-currency', label: 'Auto Multi-Currency Converter (USD, EUR, GBP, AED, PKR)', detail: 'Shows localized currency automatically by buyer region', defaultChecked: true },
      { id: 'pdf-invoices', label: 'Automated PDF Commercial Invoices & Packing Slips', detail: 'One-click compliant documentation ready for shipping', defaultChecked: true },
      { id: 'courier-calc', label: 'Real-Time Courier & Cargo Shipping Calculator', detail: 'Calculate domestic TCS/Leopard or international DHL rates', defaultChecked: true },
      { id: 'wholesale-portal', label: 'Customer Wholesale Portal with Tiered Discounts', detail: 'Special pricing accounts for bulk commercial buyers', defaultChecked: false },
      { id: 'stock-automation', label: 'Automated Low-Stock & Re-Order Warnings', detail: 'Never oversell out-of-stock items', defaultChecked: true },
    ],
  },
  {
    id: 'factory-erp',
    title: 'Custom Industrial ERP & Production Tracking',
    category: 'Factory Manufacturing',
    pricingNote: 'Custom Scope • Full Automation',
    days: '14 - 20 Days',
    description: 'Tailored manufacturing software tracking raw steel/leather weight, subcontractor gatepasses, worker pieces, and QA clearance.',
    idealFor: 'Mid-to-large export factories on Daska Road, Small Industrial Estate, and Ugoki.',
    availableModules: [
      { id: 'lot-tracking', label: 'Raw Material Heat & Batch Lot QR Code Tracking', detail: 'Track every batch of leather, steel, or fabric to finished piece', defaultChecked: true },
      { id: 'gatepass-audit', label: 'Outsourced Subcontractor Gatepass Weight Audit', detail: 'Verify weight sent out vs returned to stop material wastage', defaultChecked: true },
      { id: 'piece-rate', label: 'Worker Piece-Rate Payroll Automation', detail: 'Calculate daily wages accurately based on barcode piece tickets', defaultChecked: true },
      { id: 'compliance-logs', label: 'CE & ISO Audit Compliance Technical Logs', detail: 'Export ready logs for European buyer factory audits', defaultChecked: true },
      { id: 'multi-warehouse', label: 'Multi-Warehouse & Department Dispatch Inventory', detail: 'Track stock across cutting, stitching, buffing, and packing', defaultChecked: true },
      { id: 'executive-app', label: 'Factory Owner Executive Mobile KPI App', detail: 'Monitor real-time factory output from your smartphone anywhere', defaultChecked: true },
    ],
  },
  {
    id: 'dedicated-developer',
    title: 'Dedicated Remote Software Engineer (Staff Augmentation)',
    category: 'Dedicated Staffing',
    pricingNote: 'Flexible Retainer • Save Over 70%',
    days: 'Starts in 48h',
    description: 'Hire pre-vetted full-time senior/mid software engineers in Sialkot at $15 - $22/hr vs $80/hr in USA. Save over 72% annually with NDA and full IP ownership.',
    idealFor: 'Tech startups, software houses, and overseas businesses in USA, UK, UAE looking for dedicated engineers.',
    availableModules: [
      { id: 'eng-skills', label: 'Senior / Mid React, Node, Python, Mobile Engineers', detail: 'Vetted problem solvers with fluent English communication', defaultChecked: true },
      { id: 'hourly-savings', label: 'Flexible Retainer (Save Over 70% vs Western Rates)', detail: 'Direct hourly or monthly contracts with zero hidden recruiter fees', defaultChecked: true },
      { id: 'nda-ip', label: 'Strict NDA & 100% Client Code Ownership', detail: 'All source code, repositories, and intellectual property remain yours', defaultChecked: true },
      { id: 'standups', label: 'Daily Standups, Slack & Time-Zone Aligned', detail: 'Synchronized working hours with your engineering sprint', defaultChecked: true },
      { id: 'workstation-power', label: 'Dual-Monitor Workstation & 100% Power Generator Backup', detail: 'Zero downtime guaranteed with redundant solar + generator power', defaultChecked: true },
      { id: 'replacement-guarantee', label: 'Free Replacement Guarantee & Fast Onboarding', detail: 'Seamless onboarding with dedicated technical management support', defaultChecked: true },
    ],
  },
];

type DevTier = 'junior' | 'mid' | 'senior';

interface ProjectCostCalculatorProps {
  onOpenQuote?: (projectDetails?: string) => void;
  onNavigatePage?: (page: string) => void;
}

export const ProjectCostCalculator: React.FC<ProjectCostCalculatorProps> = ({
  onOpenQuote,
  onNavigatePage,
}) => {
  // Mode: Fixed-scope Web/POS projects OR Dedicated Developer Cost Calculator
  const [activeTab, setActiveTab] = useState<'projects' | 'developers'>('projects');

  // 1. Projects State
  const [selectedSectorId, setSelectedSectorId] = useState<string>(SECTORS[0].id);
  const [selectedTierId, setSelectedTierId] = useState<string>(TIERS[0].id);
  
  // Interactive Module Checkboxes state
  const [activeModules, setActiveModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    TIERS.forEach((tier) => {
      tier.availableModules.forEach((mod) => {
        initial[`${tier.id}_${mod.id}`] = mod.defaultChecked;
      });
    });
    return initial;
  });

  const [addMultilingual, setAddMultilingual] = useState<boolean>(false);
  const [addConfigurator, setAddConfigurator] = useState<boolean>(false);

  const toggleModule = (tierId: string, modId: string) => {
    const key = `${tierId}_${modId}`;
    setActiveModules((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // 2. Developer Cost Calculator State
  const [devTier, setDevTier] = useState<DevTier>('senior');
  const [devTeamSize, setDevTeamSize] = useState<number>(1);
  const [devMonths, setDevMonths] = useState<number>(12);
  const [devTechStack, setDevTechStack] = useState<string>('Full-Stack (React & Node.js)');
  const [devOnshoreRate, setDevOnshoreRate] = useState<number>(80); // USA/UK $80/hr
  const [devOffshoreRate, setDevOffshoreRate] = useState<number>(22); // Evonix Technologies $22/hr

  const handleDevTierChange = (tier: DevTier) => {
    setDevTier(tier);
    if (tier === 'junior') {
      setDevOnshoreRate(50);
      setDevOffshoreRate(15);
    } else if (tier === 'mid') {
      setDevOnshoreRate(65);
      setDevOffshoreRate(18);
    } else {
      setDevOnshoreRate(80);
      setDevOffshoreRate(22);
    }
  };

  // Compute Developer Cost Metrics
  const devHoursPerMonth = 160;
  const safeDevTeam = Math.max(1, devTeamSize || 1);
  const safeDevMonths = Math.max(1, devMonths || 1);
  const devTotalHours = safeDevTeam * devHoursPerMonth * safeDevMonths;
  const devOnshoreTotal = devTotalHours * (devOnshoreRate || 0);
  const devOffshoreTotal = devTotalHours * (devOffshoreRate || 0);
  const devNetSavings = devOnshoreTotal - devOffshoreTotal;
  const devSavingsPercentage = devOnshoreTotal > 0 ? (devNetSavings / devOnshoreTotal) * 100 : 0;
  const devNetSavingsPkr = devNetSavings * 278; // Approx PKR conversion

  // Projects calculations
  const currentSector = SECTORS.find((s) => s.id === selectedSectorId) || SECTORS[0];
  const currentTier = TIERS.find((t) => t.id === selectedTierId) || TIERS[0];

  const selectedModuleItems = currentTier.availableModules.filter(
    (mod) => activeModules[`${currentTier.id}_${mod.id}`]
  );
  const selectedCount = selectedModuleItems.length + (addMultilingual ? 1 : 0) + (addConfigurator ? 1 : 0);

  const handleRequestProjectQuote = () => {
    if (onOpenQuote) {
      onOpenQuote(
        `Custom Scope Quote: ${currentTier.title} for ${currentSector.name}. Features Selected (${selectedCount}): ${selectedModuleItems.map(m => m.label).join(', ')}.`
      );
    }
  };

  const handleRequestDevQuote = () => {
    const quoteString = `Dedicated Developer Quote: ${devTeamSize}x ${devTier.toUpperCase()} (${devTechStack}) for ${devMonths} Months. Rate: $${devOffshoreRate}/hr vs USA $${devOnshoreRate}/hr. Net Savings: $${devNetSavings.toLocaleString()} (~${devSavingsPercentage.toFixed(0)}%).`;
    if (onOpenQuote) {
      onOpenQuote(quoteString);
    } else {
      window.location.href = `/contact?service=${encodeURIComponent(quoteString)}`;
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello Evonix Technologies, I customized my software scope on your website:\n` +
    `• Business Sector: ${currentSector.name}\n` +
    `• System Architecture: ${currentTier.title}\n` +
    `• Active Features (${selectedCount}):\n` +
    selectedModuleItems.map((m) => `  ✓ ${m.label}`).join('\n') +
    (addMultilingual ? '\n  ✓ European Multilingual (German/French Subpaths)' : '') +
    (addConfigurator ? '\n  ✓ Interactive 3D WebGL Product Customizer' : '') +
    `\n\nPlease send me your lowest discounted factory estimate and timeline.`
  );

  return (
    <section id="project-calculator" className="py-20 md:py-28 bg-[#f5f5f7] border-b border-slate-200/80 font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','Helvetica_Neue',sans-serif] relative">
      <div id="estimator" className="absolute -top-20 left-0 w-full h-1 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-10">
          <div className="apple-badge mx-auto">
            <Calculator className="w-3.5 h-3.5 text-[#0071e3]" />
            <span>Instant Scope &amp; Quotation Estimator</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1d1d1f] tracking-tight">
            Web, Software &amp; Developer Cost Quotation Estimator
          </h2>
          <p className="text-base text-[#86868b] leading-relaxed">
            Calculate instant estimated investment, timelines, and deliverables. Compare turnkey web &amp; POS software projects, or calculate your exact savings hiring dedicated remote developers vs USA rates.
          </p>

          {/* DUAL CALCULATOR TABS */}
          <div className="inline-flex p-1 bg-white/80 backdrop-blur-md rounded-2xl border border-black/8 shadow-xs mt-4">
            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'projects'
                  ? 'bg-[#0071e3] text-white shadow-xs'
                  : 'text-[#1d1d1f] hover:text-[#0071e3]'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Web, POS &amp; ERP Packages</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('developers')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'developers'
                  ? 'bg-[#0071e3] text-white shadow-xs'
                  : 'text-[#1d1d1f] hover:text-[#0071e3]'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Dedicated Developer Cost Calculator</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                activeTab === 'developers' ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}>
                Save 72%
              </span>
            </button>
          </div>
        </div>

        {/* ========================================================
            TAB 1: WEB, POS & INDUSTRIAL SOFTWARE QUOTATIONS
           ======================================================== */}
        {activeTab === 'projects' && (
          <div>
            {/* Quick Banner Linking to Developer Calculator */}
            <div className="mb-8 p-4 rounded-2xl apple-glass-box flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#0071e3] text-white shadow-xs">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-semibold text-[#1d1d1f]">
                    Looking to hire dedicated full-time remote developers instead of fixed-scope?
                  </h3>
                  <p className="text-[11px] text-[#86868b]">
                    Senior full-stack engineers in Sialkot at $22/hr vs $80/hr USA. Save $110,000+ per year.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('developers')}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs whitespace-nowrap"
              >
                <span>Switch to Developer Calculator</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Scope & Feature Selectors */}
              <div className="lg:col-span-7 space-y-6">
                {/* Step 1: Industry Selection */}
                <div className="apple-glass-box p-6 space-y-3">
                  <label className="block text-xs font-bold text-[#86868b] uppercase tracking-wider">
                    Step 1: Select Your Business Sector in Sialkot
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SECTORS.map((sec) => {
                      const isSelected = selectedSectorId === sec.id;
                      return (
                        <button
                          key={sec.id}
                          onClick={() => setSelectedSectorId(sec.id)}
                          className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#0071e3] text-white border-[#0071e3] shadow-xs'
                              : 'bg-white border-slate-200/80 text-[#1d1d1f] hover:bg-slate-50'
                          }`}
                        >
                          <span className="text-xs font-bold block">{sec.name}</span>
                          <span className={`text-[10px] block mt-0.5 line-clamp-1 ${isSelected ? 'text-blue-100' : 'text-[#86868b]'}`}>
                            {sec.commonNeed}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Project Architecture / Package */}
                <div className="apple-glass-box p-6 space-y-3">
                  <label className="block text-xs font-bold text-[#86868b] uppercase tracking-wider">
                    Step 2: Choose Software Architecture
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {TIERS.map((tier) => {
                      const isSelected = selectedTierId === tier.id;
                      return (
                        <button
                          key={tier.id}
                          onClick={() => {
                            setSelectedTierId(tier.id);
                            if (tier.id === 'dedicated-developer') {
                              setActiveTab('developers');
                            }
                          }}
                          className={`p-4 rounded-2xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                            isSelected
                              ? 'bg-[#1d1d1f] text-white border-[#1d1d1f] shadow-md'
                              : 'bg-white border-slate-200/80 text-[#1d1d1f] hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${isSelected ? 'bg-[#0071e3] text-white' : 'bg-slate-100 text-slate-700'}`}>
                                {tier.days}
                              </span>
                              {tier.id === 'dedicated-developer' && (
                                <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">
                                  Save 72%
                                </span>
                              )}
                            </div>
                            <h3 className="text-xs sm:text-sm font-bold mt-1.5 line-clamp-1">{tier.title}</h3>
                            <p className={`text-[11px] mt-1 line-clamp-2 ${isSelected ? 'text-slate-300' : 'text-[#86868b]'}`}>
                              {tier.description}
                            </p>
                          </div>
                          <div className="mt-3 pt-2 border-t border-current/15 flex items-baseline justify-between text-xs">
                            <span className={isSelected ? 'text-slate-300' : 'text-[#86868b]'}>Pricing</span>
                            <span className={`font-bold ${isSelected ? 'text-teal-300' : 'text-[#0071e3]'}`}>
                              {tier.pricingNote}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 3: Interactive Feature Modules Checklist */}
                <div className="apple-glass-box p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-bold text-[#86868b] uppercase tracking-wider">
                        Step 3: Check Required Features &amp; Modules
                      </label>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Toggle any feature to customize your exact scope for {currentTier.title}.
                      </p>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-[#0071e3] border border-blue-200">
                      {selectedModuleItems.length} of {currentTier.availableModules.length} Active
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {currentTier.availableModules.map((mod) => {
                      const isChecked = !!activeModules[`${currentTier.id}_${mod.id}`];
                      return (
                        <label
                          key={mod.id}
                          className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all cursor-pointer ${
                            isChecked
                              ? 'bg-blue-50/60 border-blue-300 shadow-2xs'
                              : 'bg-white border-slate-200/80 hover:bg-slate-50 opacity-75'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleModule(currentTier.id, mod.id)}
                            className="w-4 h-4 mt-0.5 rounded text-[#0071e3] focus:ring-[#0071e3] cursor-pointer"
                          />
                          <div className="flex-1">
                            <span className={`text-xs font-bold block ${isChecked ? 'text-slate-900' : 'text-slate-700'}`}>
                              {mod.label}
                            </span>
                            <span className="text-[11px] text-slate-500 block mt-0.5">
                              {mod.detail}
                            </span>
                          </div>
                          {isChecked && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 self-center">
                              Included
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Step 4: Optional High-Value Modules */}
                <div className="apple-glass-box p-6 space-y-3">
                  <label className="block text-xs font-bold text-[#86868b] uppercase tracking-wider">
                    Step 4: Optional High-Value Modules
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-slate-200/80 cursor-pointer hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          aria-label="European Multilingual Subpath Architecture"
                          checked={addMultilingual}
                          onChange={(e) => setAddMultilingual(e.target.checked)}
                          className="w-4 h-4 rounded text-[#0071e3] focus:ring-[#0071e3] cursor-pointer"
                        />
                        <div>
                          <span className="text-xs font-bold text-[#1d1d1f] block">
                            European Multilingual Subpath Architecture (German &amp; French)
                          </span>
                          <span className="text-[11px] text-[#86868b] block">
                            Target OEM buyers in Frankfurt, Munich, and Lyon with hreflang SEO tags.
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded border border-teal-200 whitespace-nowrap pl-2">
                        Custom Scope
                      </span>
                    </label>

                    <label className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-slate-200/80 cursor-pointer hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          aria-label="Interactive 3D Product Customizer WebGL"
                          checked={addConfigurator}
                          onChange={(e) => setAddConfigurator(e.target.checked)}
                          className="w-4 h-4 rounded text-[#0071e3] focus:ring-[#0071e3] cursor-pointer"
                        />
                        <div>
                          <span className="text-xs font-bold text-[#1d1d1f] block">
                            Interactive 3D Product Customizer (WebGL / Three.js)
                          </span>
                          <span className="text-[11px] text-[#86868b] block">
                            Allow foreign buyers to customize uniforms, gloves, or instruments in real-time.
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded border border-teal-200 whitespace-nowrap pl-2">
                        Custom Scope
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Right Column: Instant Quotation Summary Card */}
              <div className="lg:col-span-5 space-y-6">
                <div className="apple-glass-box p-6 sm:p-8 space-y-6">
                  {/* Card Header */}
                  <div className="space-y-1 pb-4 border-b border-black/6">
                    <span className="text-xs font-bold text-[#0071e3] uppercase tracking-wider">
                      Personalized Scope Summary
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1d1d1f]">
                      {currentTier.title}
                    </h3>
                    <span className="text-xs text-[#86868b] block font-medium">
                      Configured for {currentSector.name}
                    </span>
                  </div>

                  {/* Dynamic Pricing Policy Box */}
                  <div className="p-5 rounded-2xl bg-white/95 border border-slate-200/80 space-y-2.5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#86868b] font-medium">Pricing Status:</span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Custom Scope on WhatsApp
                      </span>
                    </div>

                    <div className="pt-1">
                      <span className="text-base sm:text-lg font-bold text-[#1d1d1f] block">
                        Tailored Strictly to Your Checked Features
                      </span>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        No rigid flat prices. We calculate your exact cost only for the features you checked on the left. Discuss directly with our engineers on WhatsApp for our lowest rate.
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-[#86868b]">Selected Modules:</span>
                      <span className="font-bold text-[#0071e3] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {selectedCount} Features Selected
                      </span>
                    </div>
                  </div>

                  {/* Delivery & Architecture Details */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-white/80 border border-slate-200/80">
                      <span className="text-[10px] text-[#86868b] font-bold uppercase tracking-wider block">Estimated Turnaround</span>
                      <span className="font-bold text-[#1d1d1f] block mt-0.5">{currentTier.days}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-white/80 border border-slate-200/80">
                      <span className="text-[10px] text-[#86868b] font-bold uppercase tracking-wider block">Engineering Standard</span>
                      <span className="font-bold text-[#1d1d1f] block mt-0.5">Enterprise Production SLA</span>
                    </div>
                  </div>

                  {/* Included Modules Checklist */}
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold text-[#86868b] uppercase tracking-wider block">
                      Active Features In Your Proposal:
                    </span>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {selectedModuleItems.map((mod) => (
                        <div key={mod.id} className="flex items-start gap-2.5 text-xs text-[#1d1d1f]">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                          <span className="font-medium">{mod.label}</span>
                        </div>
                      ))}
                      {addMultilingual && (
                        <div className="flex items-start gap-2.5 text-xs text-[#1d1d1f]">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                          <span className="font-medium">European Multilingual (DE/FR) with hreflang tags</span>
                        </div>
                      )}
                      {addConfigurator && (
                        <div className="flex items-start gap-2.5 text-xs text-[#1d1d1f]">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                          <span className="font-medium">Interactive 3D WebGL Uniform / Product Configurator</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CTA Buttons */}
                  <div className="pt-2 space-y-3">
                    <a
                      href={`https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${whatsappMessage}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-4 px-6 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] active:bg-[#1da850] text-white font-extrabold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/25 hover:scale-[1.01]"
                    >
                      <MessageSquare className="w-4 h-4 fill-white" />
                      <span>Send My Scope to WhatsApp for Lowest Price</span>
                    </a>

                    <button
                      onClick={handleRequestProjectQuote}
                      className="w-full py-3 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Request Free Scope Callback in 2 Hours</span>
                    </button>

                    <a
                      href={`tel:${COMPANY_INFO.contact.phoneRaw}`}
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors flex items-center justify-center gap-2 text-center"
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Got a question? Call us: {COMPANY_INFO.contact.phoneDisplay}</span>
                    </a>
                  </div>

                  <p className="text-[11px] text-[#86868b] text-center">
                    No hidden setup fees. Estimates include 1-year warranty and code deployment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: INTEGRATED DEDICATED DEVELOPER COST CALCULATOR
           ======================================================== */}
        {activeTab === 'developers' && (
          <div className="space-y-8">
            {/* Quick Answer Banner */}
            <div className="apple-glass-box p-4 sm:p-5 text-xs sm:text-sm text-[#1d1d1f] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="font-bold text-[#1d1d1f] block text-sm sm:text-base flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#0071e3]" />
                  Instant Benchmark: $22/hr Sialkot vs $80/hr USA Standard
                </span>
                <p className="text-[#86868b] text-xs">
                  For <strong>{devTeamSize} {devTier.toUpperCase()} Developer</strong> over <strong>{devMonths} Months</strong> ({devTotalHours.toLocaleString()} billable hours):
                  You invest <strong>${devOffshoreTotal.toLocaleString()}</strong> vs <strong>${devOnshoreTotal.toLocaleString()}</strong> in the USA.
                  You retain <strong className="text-emerald-700">${devNetSavings.toLocaleString()} (~Rs. {Math.round(devNetSavingsPkr).toLocaleString()})</strong> at <strong>{devSavingsPercentage.toFixed(0)}% net savings</strong>.
                </p>
              </div>

              {onNavigatePage && (
                <button
                  type="button"
                  onClick={() => onNavigatePage('developer-cost-calculator')}
                  className="px-4 py-2 rounded-xl bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs whitespace-nowrap flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <span>Open Full Dedicated Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT: CONTROLS (5 Cols) */}
              <div className="lg:col-span-5 apple-glass-box p-6 sm:p-7 space-y-5">
                <div className="border-b border-black/6 pb-3 flex items-center justify-between">
                  <h3 className="font-bold text-[#1d1d1f] text-base flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#0071e3]" />
                    <span>Resource Configuration</span>
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Live Client-Side
                  </span>
                </div>

                {/* Tier Selection */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
                    Engineering Tier
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['junior', 'mid', 'senior'] as DevTier[]).map((tier) => {
                      const isSelected = devTier === tier;
                      const label = tier === 'junior' ? 'Junior' : tier === 'mid' ? 'Mid-Level' : 'Senior';
                      const rate = tier === 'junior' ? '$15/hr' : tier === 'mid' ? '$18/hr' : '$22/hr';
                      return (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => handleDevTierChange(tier)}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="text-xs font-bold block">{label}</span>
                          <span className={`text-[11px] block mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                            {rate}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Headcount & Duration */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">
                      Headcount
                    </label>
                    <input
                      type="number"
                      aria-label="Headcount of dedicated engineers"
                      min={1}
                      max={30}
                      value={devTeamSize}
                      onChange={(e) => setDevTeamSize(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">Engineers</span>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">
                      Duration
                    </label>
                    <select
                      aria-label="Duration of engineering engagement"
                      value={devMonths}
                      onChange={(e) => setDevMonths(parseInt(e.target.value))}
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      <option value={1}>1 Month (Trial)</option>
                      <option value={3}>3 Months</option>
                      <option value={6}>6 Months</option>
                      <option value={12}>12 Months (1 Year)</option>
                      <option value={24}>24 Months</option>
                    </select>
                    <span className="text-[10px] text-slate-400 mt-1 block">160 hrs / month</span>
                  </div>
                </div>

                {/* Tech Stack */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">
                    Primary Tech Stack
                  </label>
                  <select
                    aria-label="Primary Tech Stack for dedicated engineers"
                    value={devTechStack}
                    onChange={(e) => setDevTechStack(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl bg-slate-50 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="Full-Stack (React & Node.js)">Full-Stack (React, TypeScript & Node.js)</option>
                    <option value="Next.js & Frontend Architecture">Next.js, Tailwind CSS & Frontend Web</option>
                    <option value="Python & AI Solutions">Python, FastAPI & AI / LLM Integrations</option>
                    <option value="Mobile App (React Native / Flutter)">Mobile App (React Native / Flutter)</option>
                    <option value="PHP / Laravel & E-Commerce">PHP / Laravel & Enterprise E-Commerce</option>
                    <option value="DevOps & Cloud Infrastructure">DevOps, AWS, Docker & Cloud Architecture</option>
                  </select>
                </div>

                {/* Editable Rates Benchmark */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                    <span>Benchmark Rates ($/hr)</span>
                    <span className="text-[10px] text-slate-400">Custom Editable</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] font-bold text-red-600 block">USA / UK In-House</span>
                      <div className="flex items-center mt-1">
                        <span className="text-xs text-slate-400 mr-1">$</span>
                        <input
                          type="number"
                          aria-label="USA or UK in-house hourly rate in USD"
                          value={devOnshoreRate}
                          onChange={(e) => setDevOnshoreRate(Math.max(1, parseFloat(e.target.value) || 0))}
                          className="w-full bg-white px-1.5 py-0.5 rounded border border-slate-300 text-xs font-bold text-slate-900"
                        />
                        <span className="text-[10px] text-slate-400 ml-1">/hr</span>
                      </div>
                    </div>

                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] font-bold text-emerald-600 block">Evonix Technologies</span>
                      <div className="flex items-center mt-1">
                        <span className="text-xs text-slate-400 mr-1">$</span>
                        <input
                          type="number"
                          aria-label="Evonix Technologies offshore hourly rate in USD"
                          value={devOffshoreRate}
                          onChange={(e) => setDevOffshoreRate(Math.max(1, parseFloat(e.target.value) || 0))}
                          className="w-full bg-white px-1.5 py-0.5 rounded border border-slate-300 text-xs font-bold text-slate-900"
                        />
                        <span className="text-[10px] text-slate-400 ml-1">/hr</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: LIVE ESTIMATE REPORT (7 Cols) */}
              <div className="lg:col-span-7 apple-glass-box p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black/6 gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#0071e3] uppercase tracking-wider block">
                        Live Quotation &amp; Efficiency Report
                      </span>
                      <h3 className="text-xl sm:text-2xl font-bold text-[#1d1d1f] tracking-tight">
                        {devTeamSize} {devTier.toUpperCase()} Engineer • {devMonths} Months
                      </h3>
                      <p className="text-xs text-[#86868b] mt-0.5">
                        {devTechStack} • {devTotalHours.toLocaleString()} Total Billable Hours
                      </p>
                    </div>

                    <div className="text-left sm:text-right bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-2xl self-start sm:self-auto">
                      <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
                        Net Savings
                      </span>
                      <span className="text-2xl font-black text-emerald-600">
                        {devSavingsPercentage.toFixed(0)}% Off
                      </span>
                    </div>
                  </div>

                  {/* Comparison Side-by-Side Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                    <div className="p-4 rounded-2xl bg-white/80 border border-slate-200/80">
                      <span className="text-[11px] font-bold text-[#86868b] uppercase tracking-wider block">
                        USA / UK In-House Outlay
                      </span>
                      <div className="text-2xl font-black text-[#1d1d1f] mt-1">
                        ${devOnshoreTotal.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-[#86868b] block mt-0.5">
                        At ${devOnshoreRate}/hr standard salary &amp; overhead
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/90 border border-[#0071e3]/30 shadow-xs">
                      <span className="text-[11px] font-bold text-[#0071e3] uppercase tracking-wider block">
                        Evonix Technologies Global Delivery
                      </span>
                      <div className="text-2xl font-black text-[#0071e3] mt-1">
                        ${devOffshoreTotal.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-emerald-700 font-semibold block mt-0.5">
                        At ${devOffshoreRate}/hr all-inclusive managed rate
                      </span>
                    </div>
                  </div>

                  {/* Net Retained Capital Ribbon */}
                  <div className="mt-4 p-4 rounded-2xl bg-[#0071e3] text-white flex items-center justify-between shadow-xs">
                    <div>
                      <span className="text-[10px] font-bold text-blue-100 uppercase tracking-wider block">
                        Your Retained Capital (Total Project Savings)
                      </span>
                      <span className="text-2xl sm:text-3xl font-black">
                        ${devNetSavings.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-blue-100 block">PKR Equivalent</span>
                      <span className="text-sm sm:text-base font-extrabold text-white">
                        ~Rs. {Math.round(devNetSavingsPkr).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Deliverables Checklist */}
                  <div className="mt-5 p-4 rounded-xl bg-white/80 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#1d1d1f]">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0071e3] flex-shrink-0" />
                      <span>Direct daily Slack &amp; video standups</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0071e3] flex-shrink-0" />
                      <span>Strict NDA and 100% IP code ownership</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0071e3] flex-shrink-0" />
                      <span>Zero recruiter fees &amp; no long lock-in</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0071e3] flex-shrink-0" />
                      <span>Dual-monitor setup &amp; 100% backup power</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-black/6 space-y-2.5">
                  <button
                    type="button"
                    onClick={handleRequestDevQuote}
                    className="apple-calculate-btn py-4 text-sm sm:text-base cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Get Vetted Developer CVs in 24-48 Hours</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </button>

                  <div className="flex flex-col sm:flex-row items-center gap-2">
                    <a
                      href={`https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(
                        `Hello Evonix Technologies, I used your Developer Cost Calculator: ${devTeamSize}x ${devTier.toUpperCase()} (${devTechStack}) for ${devMonths} months. Hourly: $${devOffshoreRate}/hr. Net Savings: $${devNetSavings.toLocaleString()}. Please share available developer profiles.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>WhatsApp Senior Tech Lead</span>
                    </a>

                    {onNavigatePage && (
                      <button
                        type="button"
                        onClick={() => onNavigatePage('developer-cost-calculator')}
                        className="w-full sm:w-auto py-3 px-4 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                        <span>Dedicated Page</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProjectCostCalculator;

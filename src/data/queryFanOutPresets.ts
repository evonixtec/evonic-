// ============================================================================
// GOOGLE QUERY FAN-OUT PRESETS & DETERMINISTIC SUB-QUERY BUILDER
// Maps topics across 7 Google AI Mode / AI Overview intent dimensions.
// Zero fabricated search volumes or fake Google Trends scores.
// ============================================================================

export type FanOutDimensionId =
  | 'definitional'
  | 'comparison'
  | 'cost'
  | 'howto'
  | 'technical'
  | 'regional'
  | 'followup';

export interface FanOutDimensionMeta {
  id: FanOutDimensionId;
  label: string;
  shortLabel: string;
  description: string;
}

export const FAN_OUT_DIMENSIONS: FanOutDimensionMeta[] = [
  {
    id: 'definitional',
    label: 'Definitional & Core Intent',
    shortLabel: 'Core',
    description: 'What the topic, service, or fee actually means and who it is for.',
  },
  {
    id: 'comparison',
    label: 'Comparisons & Alternatives',
    shortLabel: 'Compare',
    description: 'Head-to-head choices buyers evaluate before committing.',
  },
  {
    id: 'cost',
    label: 'Cost, Pricing & Fees',
    shortLabel: 'Cost / Fees',
    description: 'Budget drivers, hidden deductions, margins, and ROI checks.',
  },
  {
    id: 'howto',
    label: 'How-To & Implementation',
    shortLabel: 'How-To',
    description: 'Practical steps, setup checklists, and operational workflows.',
  },
  {
    id: 'technical',
    label: 'Technical, Tax & Compliance',
    shortLabel: 'Compliance',
    description: 'Schemas, security, offline resilience, tax rules, and platform limits.',
  },
  {
    id: 'regional',
    label: 'Local & Regional Context',
    shortLabel: 'Regional',
    description: 'Country-specific gateways, regulators, currencies, and hubs.',
  },
  {
    id: 'followup',
    label: 'Follow-Ups & Edge Cases',
    shortLabel: 'Edge Cases',
    description: 'Next questions users ask right after reading the first answer.',
  },
];

export interface FanOutRegion {
  id: string;
  label: string;
  trendsGeo: string; // Google Trends geo param (empty for Worldwide)
  qualifier: string;
}

export const FAN_OUT_REGIONS: FanOutRegion[] = [
  { id: 'PK', label: 'Pakistan / Sialkot', trendsGeo: 'PK', qualifier: 'Pakistan' },
  { id: 'AE', label: 'UAE / Dubai', trendsGeo: 'AE', qualifier: 'UAE' },
  { id: 'GB', label: 'United Kingdom', trendsGeo: 'GB', qualifier: 'UK' },
  { id: 'US', label: 'United States', trendsGeo: 'US', qualifier: 'USA' },
  { id: 'GLOBAL', label: 'Global / Worldwide', trendsGeo: '', qualifier: 'international' },
];

export interface FanOutQueryItem {
  id: string;
  dimension: FanOutDimensionId;
  query: string;
  suggestedAnswer: string;
}

export interface FanOutPreset {
  id: string;
  label: string;
  topic: string;
  category: 'Web & Software' | 'ERP, POS & Leather' | 'Free Tools & Marketplaces';
  relatedPath: string;
  relatedLabel: string;
  queries: FanOutQueryItem[];
}

export const QUERY_FAN_OUT_PRESETS: FanOutPreset[] = [
  {
    id: 'website-development',
    label: 'Website Development',
    topic: 'Business Website & Web Development',
    category: 'Web & Software',
    relatedPath: '/services/web-ecommerce-development',
    relatedLabel: 'Web & E-Commerce Services',
    queries: [
      {
        id: 'web-def-1',
        dimension: 'definitional',
        query: 'what should a modern business website include to convert leads',
        suggestedAnswer: 'A fast mobile-first layout, clear service pages, structured FAQ sections, proof of completed work, direct contact/WhatsApp actions, and clean Schema.org markup.',
      },
      {
        id: 'web-cmp-1',
        dimension: 'comparison',
        query: 'custom React website vs WordPress for business SEO',
        suggestedAnswer: 'Custom React/Next.js sites deliver stronger speed, cleaner code, and lower plugin maintenance; WordPress suits simpler editorial teams needing frequent drag-and-drop edits.',
      },
      {
        id: 'web-cost-1',
        dimension: 'cost',
        query: 'what affects custom website development cost',
        suggestedAnswer: 'Total cost depends on page count, custom UI/UX design, B2B/RFQ or payment features, multilingual content, CMS/ERP integrations, and ongoing technical SEO.',
      },
      {
        id: 'web-how-1',
        dimension: 'howto',
        query: 'how to structure website content for Google AI Overviews and semantic SEO',
        suggestedAnswer: 'Organize clear topic clusters with entity-linked internal links, answer sub-questions directly under descriptive headings, and mirror visible Q&As with valid JSON-LD.',
      },
      {
        id: 'web-tech-1',
        dimension: 'technical',
        query: 'Core Web Vitals LCP INP CLS targets for website ranking',
        suggestedAnswer: 'Google recommends keeping Largest Contentful Paint (LCP) under 2.5s, Interaction to Next Paint (INP) under 200ms, and Cumulative Layout Shift (CLS) under 0.1.',
      },
      {
        id: 'web-reg-1',
        dimension: 'regional',
        query: 'B2B export website development requirements for Sialkot manufacturers',
        suggestedAnswer: 'Export websites need fast global CDN loading, MOQ/sizing specs, private-label OEM info, structured RFQ inquiry forms, and trust signals for overseas buyers.',
      },
      {
        id: 'web-fu-1',
        dimension: 'followup',
        query: 'how long does it take to launch a custom business website',
        suggestedAnswer: 'Focused corporate sites typically launch in 2 to 4 weeks, while custom e-commerce stores or B2B RFQ portals usually take 5 to 8 weeks depending on integrations.',
      },
    ],
  },
  {
    id: 'custom-software',
    label: 'Custom Software',
    topic: 'Custom Business Software Development',
    category: 'Web & Software',
    relatedPath: '/services/custom-software-development',
    relatedLabel: 'Custom Software Development',
    queries: [
      {
        id: 'sw-def-1',
        dimension: 'definitional',
        query: 'when does a business need custom software instead of Excel',
        suggestedAnswer: 'Move off spreadsheets when multiple staff overwrite shared files, formulas break silently, approval trails are missing, or real-time stock and ledgers are needed.',
      },
      {
        id: 'sw-cmp-1',
        dimension: 'comparison',
        query: 'custom software vs SaaS subscription total cost of ownership',
        suggestedAnswer: 'SaaS offers lower upfront cost with recurring per-user seat fees; custom software requires higher initial build investment but fits exact workflows without per-seat penalties.',
      },
      {
        id: 'sw-cost-1',
        dimension: 'cost',
        query: 'how custom software development pricing is calculated',
        suggestedAnswer: 'Quotes depend on module scope, third-party APIs (FBR, Stripe, couriers), security/RBAC roles, local vs cloud hosting, and post-launch support SLAs.',
      },
      {
        id: 'sw-how-1',
        dimension: 'howto',
        query: 'how to migrate company data from Excel to PostgreSQL safely',
        suggestedAnswer: 'Normalize messy sheets into relational tables, clean duplicate names, run a parallel parity period comparing daily totals, and cut over once numbers match completely.',
      },
      {
        id: 'sw-tech-1',
        dimension: 'technical',
        query: 'who owns the source code and database in custom software',
        suggestedAnswer: 'Ownership is defined in the project contract; custom builds typically grant the business full control over its database and agreed application deliverables.',
      },
      {
        id: 'sw-reg-1',
        dimension: 'regional',
        query: 'custom software integration with local payment gateways and tax portals',
        suggestedAnswer: 'APIs can connect local banks, Raast, JazzCash, EasyPaisa, Stripe, and regional tax portals (FBR/PRA/SRB in Pakistan or PINT-AE e-invoicing in the UAE).',
      },
      {
        id: 'sw-fu-1',
        dimension: 'followup',
        query: 'can custom internal software run offline on a local office LAN',
        suggestedAnswer: 'Yes. Hybrid local-server architectures keep billing and production logging active during internet outages and sync encrypted backups when online.',
      },
    ],
  },
  {
    id: 'sialkot-export-erp',
    label: 'Sialkot Export ERP',
    topic: 'Industrial & Export Manufacturing ERP',
    category: 'ERP, POS & Leather',
    relatedPath: '/sialkot-industrial-export-erp',
    relatedLabel: 'Sialkot Industrial Export ERP',
    queries: [
      {
        id: 'erp-def-1',
        dimension: 'definitional',
        query: 'what modules are included in a surgical or sports export ERP',
        suggestedAnswer: 'Core modules include buyer CRM, sampling, multi-level BOM, department-wise WIP tracking, vendor/subcontractor gate passes, inventory, accounting, and export shipping documents.',
      },
      {
        id: 'erp-cmp-1',
        dimension: 'comparison',
        query: 'industry-specific export ERP vs generic accounting software',
        suggestedAnswer: 'Accounting software records invoices and expenses, whereas export ERP tracks batch WIP, raw material yield, wastage, artisan labor, cartons, and buyer-wise FOB/CIF profitability.',
      },
      {
        id: 'erp-cost-1',
        dimension: 'cost',
        query: 'how ERP ROI is measured in export manufacturing factories',
        suggestedAnswer: 'ROI comes from reduced raw material wastage, fewer late shipment penalties, faster costing accuracy, eliminated duplicate Excel entry, and tighter vendor ledger reconciliation.',
      },
      {
        id: 'erp-how-1',
        dimension: 'howto',
        query: 'how to track outside contractor jobs and gate passes in ERP',
        suggestedAnswer: 'Issue serial gate passes for dispatched lots with expected return weights/counts, tie contractor piece-rate wages to QC-accepted returns, and automatically flag shortages.',
      },
      {
        id: 'erp-tech-1',
        dimension: 'technical',
        query: 'how multi-currency export costing handles USD EUR GBP and PKR',
        suggestedAnswer: 'Record purchase costs in local currency while tracking buyer POs and LC/TT realizations in USD, EUR, or GBP with date-stamped exchange rates for accurate realized margin reports.',
      },
      {
        id: 'erp-reg-1',
        dimension: 'regional',
        query: 'export ERP compatibility with WeBOC packing lists and HS codes',
        suggestedAnswer: 'ERP exports structured Commercial Invoices, Packing Lists, carton CBM summaries, and HS code mappings ready for freight forwarders and customs clearance teams.',
      },
      {
        id: 'erp-fu-1',
        dimension: 'followup',
        query: 'can factory ERP connect with B2B export website inventory',
        suggestedAnswer: 'Yes. APIs push approved SKU catalogs and order status updates directly between the ERP and your B2B buyer portal or RFQ website.',
      },
    ],
  },
  {
    id: 'restaurant-pos',
    label: 'Restaurant POS',
    topic: 'Restaurant POS Software & KDS',
    category: 'ERP, POS & Leather',
    relatedPath: '/services/pos-retail-software',
    relatedLabel: 'POS & Retail Software',
    queries: [
      {
        id: 'rpos-def-1',
        dimension: 'definitional',
        query: 'what is a Kitchen Display System KDS in restaurant POS software',
        suggestedAnswer: 'A KDS replaces paper kitchen slips with live screens in prep zones showing orders, modifiers, table numbers, and color-coded prep timers directly from waiter tablets or counters.',
      },
      {
        id: 'rpos-cmp-1',
        dimension: 'comparison',
        query: 'offline LAN restaurant POS vs cloud-only POS software',
        suggestedAnswer: 'Offline-first LAN POS keeps dine-in ordering, KOT routing, and thermal billing running smoothly during internet drops, then syncs owner reports to the cloud once reconnected.',
      },
      {
        id: 'rpos-cost-1',
        dimension: 'cost',
        query: 'how much does restaurant POS software and hardware cost',
        suggestedAnswer: 'Cost depends on branch count, waiter tablets, KDS monitors, 80mm thermal KOT/receipt printers, fiscal tax integration, and whether you choose annual or one-time licensing.',
      },
      {
        id: 'rpos-how-1',
        dimension: 'howto',
        query: 'how multi-station KOT routing works for grill, bar, and fast food',
        suggestedAnswer: 'Each menu item maps to a kitchen station printer or KDS screen so waiters take one order and drinks, grill, and tandoor tickets split automatically.',
      },
      {
        id: 'rpos-tech-1',
        dimension: 'technical',
        query: 'restaurant recipe costing and ingredient stock deduction in POS',
        suggestedAnswer: 'Recipe BOM links every menu item to exact ingredient weights so each sale automatically deducts flour, cheese, meat, or packaging and flags low stock or wastage.',
      },
      {
        id: 'rpos-reg-1',
        dimension: 'regional',
        query: 'FBR PRA SRB tax integrated restaurant POS in Pakistan',
        suggestedAnswer: 'Qualifying restaurants integrate fiscal billing with FBR, PRA, or SRB so every finalized customer receipt prints verified invoice numbers and QR codes.',
      },
      {
        id: 'rpos-fu-1',
        dimension: 'followup',
        query: 'how split bills, table transfers, and delivery orders work in POS',
        suggestedAnswer: 'Waiters can merge or transfer tables, split checks by seat or item, apply delivery platform markups, and reconcile rider cash separately at shift close.',
      },
    ],
  },
  {
    id: 'leather-erp',
    label: 'Leather ERP',
    topic: 'Leather Manufacturing & Tannery ERP',
    category: 'ERP, POS & Leather',
    relatedPath: '/leather-erp-sialkot',
    relatedLabel: 'Leather ERP Sialkot Guide',
    queries: [
      {
        id: 'lerp-def-1',
        dimension: 'definitional',
        query: 'why standard ERP fails for leather jackets gloves and tanneries',
        suggestedAnswer: 'Leather hides vary by grade, grain, thickness, and square footage. Standard piece-count inventory cannot accurately calculate cutting yield, drum shrinkage, or hide scrap.',
      },
      {
        id: 'lerp-cmp-1',
        dimension: 'comparison',
        query: 'weight vs square foot sq.ft leather inventory tracking',
        suggestedAnswer: 'Tanneries often purchase wet hides by weight or piece and sell finished leather by sq.ft/dm², requiring dual-unit conversion inside the same ERP batch ledger.',
      },
      {
        id: 'lerp-cost-1',
        dimension: 'cost',
        query: 'how leather cutting wastage and yield affect jacket export costing',
        suggestedAnswer: 'Tracking consumed sq.ft per size matrix against standard BOM allowances exposes over-cutting immediately and protects unit margin before accepting bulk OEM quotes.',
      },
      {
        id: 'lerp-how-1',
        dimension: 'howto',
        query: 'how to manage leather stitching contractors and gate passes',
        suggestedAnswer: 'Track issued cut panels, zippers, and lining per contractor gate pass, reconcile returned stitched garments against QC acceptance, and compute piece-rate payroll automatically.',
      },
      {
        id: 'lerp-tech-1',
        dimension: 'technical',
        query: 'chemical consumption and drum recipe tracking for tannery ERP',
        suggestedAnswer: 'Batch drum formulas record chrome, dyes, fatliquors, and auxiliaries by pH/weight stage, feeding exact chemical costs into each finished leather lot.',
      },
      {
        id: 'lerp-reg-1',
        dimension: 'regional',
        query: 'leather export documentation WeBOC and duty drawback tracking',
        suggestedAnswer: 'Export ERP compiles Commercial Invoices, Packing Lists, HS codes, and raw-material consumption records that support customs clearance and rebate/duty drawback filings.',
      },
      {
        id: 'lerp-fu-1',
        dimension: 'followup',
        query: 'how size and color variants are tracked in leather garment production',
        suggestedAnswer: 'Matrix SKUs track style + hide grade + color + size (XS–5XL) through cutting, stitching, finishing, packing cartons, and buyer-wise dispatch.',
      },
    ],
  },
  {
    id: 'free-invoice-generator',
    label: 'Free Invoice Generator',
    topic: 'Free Online Invoice Generator (PDF)',
    category: 'Free Tools & Marketplaces',
    relatedPath: '/tools/invoice-generator',
    relatedLabel: 'Open Free Invoice Generator',
    queries: [
      {
        id: 'inv-def-1',
        dimension: 'definitional',
        query: 'free online invoice generator PDF download no signup no watermark',
        suggestedAnswer: 'Users want a clean browser-based tool that creates printable PDF invoices immediately without account registration, email capture, or branding watermarks.',
      },
      {
        id: 'inv-cmp-1',
        dimension: 'comparison',
        query: 'A4 commercial PDF invoice vs 80mm thermal receipt slip',
        suggestedAnswer: 'Use A4/Letter PDFs for B2B clients, freelancers, and exports; use 58mm/80mm thermal slips for fast retail counter billing.',
      },
      {
        id: 'inv-cost-1',
        dimension: 'cost',
        query: 'how to calculate sales tax VAT discounts and shipping on an invoice',
        suggestedAnswer: 'Apply line or subtotal discounts, calculate tax/VAT on the taxable base, add shipping/freight charges, and display the net grand total clearly.',
      },
      {
        id: 'inv-how-1',
        dimension: 'howto',
        query: 'what mandatory details should a professional invoice include',
        suggestedAnswer: 'Include seller logo and address, tax ID (NTN/STRN/TRN/VAT), unique invoice number, issue/due date, buyer info, itemized rows, currency, and payment instructions.',
      },
      {
        id: 'inv-tech-1',
        dimension: 'technical',
        query: 'are browser-based invoice generators private for client data',
        suggestedAnswer: 'Client-side generators process invoice data locally in your browser without storing customer names, prices, or bank details on a remote database.',
      },
      {
        id: 'inv-reg-1',
        dimension: 'regional',
        query: 'multi-currency export invoice generator USD EUR GBP AED PKR',
        suggestedAnswer: 'Exporters frequently need clean currency formatting, number-to-words conversion, and optional Incoterms or bank remittance fields.',
      },
      {
        id: 'inv-fu-1',
        dimension: 'followup',
        query: 'when should a business move from a free invoice maker to POS/ERP',
        suggestedAnswer: 'Upgrade to automated POS/ERP once you need inventory deduction, customer receivable ledgers, FBR/PINT-AE compliance, or multi-staff reporting.',
      },
    ],
  },
  {
    id: 'amazon-fba',
    label: 'Amazon FBA Fees',
    topic: 'Amazon FBA Profit & Fee Calculator',
    category: 'Free Tools & Marketplaces',
    relatedPath: '/tools/amazon-fba-calculator',
    relatedLabel: 'Open Amazon FBA Calculator',
    queries: [
      {
        id: 'fba-def-1',
        dimension: 'definitional',
        query: 'difference between Amazon referral fee and FBA fulfillment fee',
        suggestedAnswer: 'Referral fee is a percentage sales commission (commonly 8%–15%, $0.30 min); FBA fulfillment fee is a per-unit pick, pack, and shipping charge based on size/weight tier.',
      },
      {
        id: 'fba-cmp-1',
        dimension: 'comparison',
        query: 'Amazon FBA vs FBM which model has better net profit margin',
        suggestedAnswer: 'FBA improves Prime conversion but adds pick/pack and storage fees; FBM avoids warehouse storage fees and can beat FBA on heavy, bulky, or slow-moving SKUs.',
      },
      {
        id: 'fba-cost-1',
        dimension: 'cost',
        query: 'how to calculate Amazon FBA break-even ACoS and ROI',
        suggestedAnswer: 'Break-even ACoS equals pre-ad net profit divided by selling price (%). ROI equals (Net Profit / Landed Unit Cost) × 100.',
      },
      {
        id: 'fba-how-1',
        dimension: 'howto',
        query: 'how to reduce Amazon FBA fulfillment fees by optimizing packaging',
        suggestedAnswer: 'Trimming even a fraction of an inch off packaging can move an item into a lower dimension tier and reduce per-unit fulfillment fees.',
      },
      {
        id: 'fba-tech-1',
        dimension: 'technical',
        query: 'what is Amazon FBA low-inventory-level fee and inbound placement fee',
        suggestedAnswer: 'Standard-size SKUs with low historical days of supply (<28 days) can trigger low-inventory surcharges, while single-destination inbound shipments incur placement fees.',
      },
      {
        id: 'fba-reg-1',
        dimension: 'regional',
        query: 'Amazon FBA Q4 peak storage fee Oct to Jan vs off-peak rate',
        suggestedAnswer: 'Holiday peak storage rates increase substantially per cubic foot from October through January compared with January–September off-peak rates.',
      },
      {
        id: 'fba-fu-1',
        dimension: 'followup',
        query: 'what fees are kept when a customer returns an Amazon FBA order',
        suggestedAnswer: 'Amazon generally retains outbound FBA fulfillment fees and charges a refund administration fee (the lesser of $5.00 or 20% of the referral fee).',
      },
    ],
  },
  {
    id: 'etsy-fees',
    label: 'Etsy Seller Fees',
    topic: 'Etsy Fee & Profit Calculator',
    category: 'Free Tools & Marketplaces',
    relatedPath: '/tools/etsy-fee-calculator',
    relatedLabel: 'Open Etsy Fee Calculator',
    queries: [
      {
        id: 'etsy-def-1',
        dimension: 'definitional',
        query: 'difference between Etsy listing fee and transaction fee',
        suggestedAnswer: 'Listing fee is a flat $0.20 USD to publish/renew an item for 4 months (or per unit sold); transaction fee is 6.5% charged only upon sale on total order amount.',
      },
      {
        id: 'etsy-cmp-1',
        dimension: 'comparison',
        query: 'Etsy Offsite Ads 15 percent vs mandatory 12 percent tier',
        suggestedAnswer: 'Shops under $10,000 trailing 12-month sales pay 15% (optional opt-out); shops at or over $10,000 pay a mandatory 12% on attributed orders, capped at $100 per order.',
      },
      {
        id: 'etsy-cost-1',
        dimension: 'cost',
        query: 'does Etsy charge the 6.5 percent transaction fee on shipping',
        suggestedAnswer: 'Yes. Etsy applies its 6.5% transaction fee and payment processing percentage to the entire buyer order total, including shipping and gift wrap.',
      },
      {
        id: 'etsy-how-1',
        dimension: 'howto',
        query: 'how to price products on Etsy to survive Offsite Ads and free shipping',
        suggestedAnswer: 'Build actual courier postage plus Etsy fees into your retail price and maintain strong gross margins before running promotions or free-shipping offers.',
      },
      {
        id: 'etsy-tech-1',
        dimension: 'technical',
        query: 'Etsy Payments processing fees US vs UK vs EU vs cross-border',
        suggestedAnswer: 'Processing rates vary by bank country (commonly US 3% + $0.25, UK 4% + £0.20, EU 4% + €0.30, plus regulatory operating fees in select regions).',
      },
      {
        id: 'etsy-reg-1',
        dimension: 'regional',
        query: 'Etsy Payoneer cross-border payout FX spread and bank withdrawal fee',
        suggestedAnswer: 'Include Payoneer receiving fees (where applicable), approximate currency conversion spread below interbank rates, and flat local bank withdrawal fees when calculating net PKR/AED profit.',
      },
      {
        id: 'etsy-fu-1',
        dimension: 'followup',
        query: 'how to find rising low-competition Etsy niches and 13 SEO tags',
        suggestedAnswer: 'Combine Google Trends momentum with Etsy buyer search autocomplete and Page-1 competition pricing, then fill all 13 tags with unique multi-word phrases under 20 characters.',
      },
    ],
  },
  {
    id: 'ebay-fees',
    label: 'eBay Seller Fees',
    topic: 'eBay Fee & Profit Calculator',
    category: 'Free Tools & Marketplaces',
    relatedPath: '/tools/ebay-fee-calculator',
    relatedLabel: 'Open eBay Fee Calculator',
    queries: [
      {
        id: 'ebay-def-1',
        dimension: 'definitional',
        query: 'what is included in eBay Final Value Fee FVF calculation',
        suggestedAnswer: 'eBay computes its category FVF percentage on total buyer payment: item price + shipping + handling + applicable sales tax, plus a fixed per-order fee.',
      },
      {
        id: 'ebay-cmp-1',
        dimension: 'comparison',
        query: 'eBay Basic Store subscription vs non-store seller fees',
        suggestedAnswer: 'A Basic Store lowers FVF percentages in select categories and increases monthly free listings; compare expected monthly fee savings directly against the subscription cost.',
      },
      {
        id: 'ebay-cost-1',
        dimension: 'cost',
        query: 'how eBay Promoted Listings ad percentage reduces net profit',
        suggestedAnswer: 'Promoted Listings Standard deducts your chosen ad rate percentage on top of standard FVF only when a buyer purchases via an attributed ad click.',
      },
      {
        id: 'ebay-how-1',
        dimension: 'howto',
        query: 'how to calculate net profit on eBay including shipping labels',
        suggestedAnswer: 'Subtract COGS, actual courier postage, category FVF, fixed order fee, Promoted Listings fee, and international surcharge from total buyer payment.',
      },
      {
        id: 'ebay-tech-1',
        dimension: 'technical',
        query: 'eBay Final Value Fee cap on orders over $7,500',
        suggestedAnswer: 'In standard categories, eBay lowers the marginal FVF percentage (e.g., down to 2.35%) on the portion of a single item total above $7,500.',
      },
      {
        id: 'ebay-reg-1',
        dimension: 'regional',
        query: 'eBay international selling surcharge fee for cross-border sellers',
        suggestedAnswer: 'Cross-border sellers pay an international fee (e.g., 1.65% depending on corridor) plus currency conversion spreads when selling outside their registration country.',
      },
      {
        id: 'ebay-fu-1',
        dimension: 'followup',
        query: 'do eBay sellers pay Final Value Fee on sales tax collected',
        suggestedAnswer: 'Yes, eBay applies the Final Value Fee percentage to the full checkout total including marketplace-collected sales tax.',
      },
    ],
  },
  {
    id: 'shopify-stripe',
    label: 'Shopify & Stripe',
    topic: 'Shopify & Stripe Payment Fees',
    category: 'Free Tools & Marketplaces',
    relatedPath: '/tools/shopify-fee-calculator',
    relatedLabel: 'Open Shopify Fee Calculator',
    queries: [
      {
        id: 'ss-def-1',
        dimension: 'definitional',
        query: 'what is the Shopify third-party payment gateway fee',
        suggestedAnswer: 'When not using Shopify Payments, Shopify charges an additional transaction fee of 2.0% (Basic), 1.0% (Shopify), or 0.5% (Advanced) on top of your payment processor’s fee.',
      },
      {
        id: 'ss-cmp-1',
        dimension: 'comparison',
        query: 'Shopify store vs custom e-commerce website long-term cost',
        suggestedAnswer: 'Shopify launches quickly for standard DTC catalogs; custom e-commerce wins when you need B2B RFQ tiers, ERP sync, local gateways without platform surcharges, or full code ownership.',
      },
      {
        id: 'ss-cost-1',
        dimension: 'cost',
        query: 'Stripe standard 2.9% + $0.30 plus international card and FX fees',
        suggestedAnswer: 'US domestic cards typically cost 2.9% + $0.30. International cards add +1.5%, and currency conversion adds +1.0% (up to 5.4% + $0.30 total if both apply).',
      },
      {
        id: 'ss-how-1',
        dimension: 'howto',
        query: 'how to calculate reverse Stripe fee to receive exact net payout',
        suggestedAnswer: 'Use Gross = (Target Net + Fixed Fee) / (1 - Total Percentage Rate) to find the exact invoice total before deductions.',
      },
      {
        id: 'ss-tech-1',
        dimension: 'technical',
        query: 'does Stripe refund processing fees on customer refunds',
        suggestedAnswer: 'No. Stripe retains the original percentage and fixed processing fee when you issue a full or partial refund.',
      },
      {
        id: 'ss-reg-1',
        dimension: 'regional',
        query: 'how to lower cross-border Stripe FX fees using local currency accounts',
        suggestedAnswer: 'Settling USD, GBP, or EUR charges into matching currency bank accounts helps avoid currency conversion markups; ACH Direct Debit caps B2B US fees.',
      },
      {
        id: 'ss-fu-1',
        dimension: 'followup',
        query: 'can high-volume stores negotiate interchange-plus Stripe pricing',
        suggestedAnswer: 'Yes, merchants processing substantial monthly volume can contact Stripe enterprise sales to evaluate custom interchange-plus rate structures.',
      },
    ],
  },
  {
    id: 'tiktok-temu',
    label: 'TikTok Shop & Temu',
    topic: 'TikTok Shop & Temu Seller Fees',
    category: 'Free Tools & Marketplaces',
    relatedPath: '/tools/tiktok-shop-fee-calculator',
    relatedLabel: 'Open TikTok Shop Calculator',
    queries: [
      {
        id: 'tt-def-1',
        dimension: 'definitional',
        query: 'difference between Temu fully-managed and semi-managed seller model',
        suggestedAnswer: 'Fully-managed uses Temu consolidation warehouses with Temu controlling retail price; semi-managed fulfills from your local warehouse while you control pricing and pay commission.',
      },
      {
        id: 'tt-cmp-1',
        dimension: 'comparison',
        query: 'TikTok Shop UK 9% vs US 6% to 8% referral commission rates',
        suggestedAnswer: 'Check your live Seller Center rate card by category: standard UK rates are commonly 9% (VAT inclusive) while US referral rates typically run 6%–8%.',
      },
      {
        id: 'tt-cost-1',
        dimension: 'cost',
        query: 'how creator affiliate commissions affect TikTok Shop net margin',
        suggestedAnswer: 'Affiliate payouts (often 10%–20%) stack on top of marketplace referral commission and shipping co-subsidies, making pre-launch margin modeling essential.',
      },
      {
        id: 'tt-how-1',
        dimension: 'howto',
        query: 'how to calculate Temu semi-managed profit margin after ROAS',
        suggestedAnswer: 'Subtract landed unit cost, category commission, local parcel shipping, returns buffer, and ad cost (Sale Price ÷ ROAS) from retail revenue.',
      },
      {
        id: 'tt-tech-1',
        dimension: 'technical',
        query: 'how Temu rolling reserve holdbacks affect seller cash flow',
        suggestedAnswer: 'Marketplaces may hold a temporary reserve percentage during payout settlement windows to cover refunds, disputes, or late-shipment penalties.',
      },
      {
        id: 'tt-reg-1',
        dimension: 'regional',
        query: 'TikTok Shop cross-border voucher co-funding and refund deductions',
        suggestedAnswer: 'Merchant-funded discounts, free-shipping co-subsidies, and refunded order adjustments are netted out from settlement payouts before bank deposit.',
      },
      {
        id: 'tt-fu-1',
        dimension: 'followup',
        query: 'what minimum gross margin sellers target before scaling affiliate ads',
        suggestedAnswer: 'Aim for sufficient pre-ad contribution margin (often 35%–45%+ depending on category) so affiliate cuts, returns, and shipping costs remain profitable.',
      },
    ],
  },
];

/**
 * Generates deterministic, realistic Query Fan-Out research prompts for any custom user topic.
 * Never fabricates search volumes or claims to reveal Google's internal proprietary fan-out list.
 */
export function buildDynamicFanOut(rawTopic: string, region: FanOutRegion): FanOutQueryItem[] {
  const topic = rawTopic.trim();
  if (!topic) return [];
  const q = region.qualifier;
  const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24);

  return [
    {
      id: `${slug}-def`,
      dimension: 'definitional',
      query: `what is ${topic} and how does it work`,
      suggestedAnswer: `Give a clear 2–3 sentence definition of ${topic}, who needs it most, and the primary problem it solves.`,
    },
    {
      id: `${slug}-cmp`,
      dimension: 'comparison',
      query: `${topic} vs alternatives which is better`,
      suggestedAnswer: `Compare ${topic} side by side with the most common alternative across features, flexibility, maintenance, and long-term fit.`,
    },
    {
      id: `${slug}-cost`,
      dimension: 'cost',
      query: `${topic} cost pricing and hidden fees`,
      suggestedAnswer: `Break down what actually drives pricing or fees for ${topic}—including setup, recurring charges, add-ons, or transaction deductions.`,
    },
    {
      id: `${slug}-how`,
      dimension: 'howto',
      query: `how to choose or set up ${topic} step by step`,
      suggestedAnswer: `List 3–5 concrete steps a buyer or team should follow to evaluate, implement, or use ${topic} correctly.`,
    },
    {
      id: `${slug}-tech`,
      dimension: 'technical',
      query: `${topic} requirements compliance and common mistakes`,
      suggestedAnswer: `Document technical requirements, tax/security rules, platform limits, or costly pitfalls users should avoid with ${topic}.`,
    },
    {
      id: `${slug}-reg`,
      dimension: 'regional',
      query: `${topic} in ${q} availability and local support`,
      suggestedAnswer: `Clarify how ${topic} works specifically for ${region.label} (currencies, payment methods, tax rules, shipping, or local support).`,
    },
    {
      id: `${slug}-fu`,
      dimension: 'followup',
      query: `best practices after starting ${topic}`,
      suggestedAnswer: `Answer the logical next question a user asks after getting started—tracking ROI, scaling volume, or integrating with other systems.`,
    },
  ];
}

export function buildGoogleSearchUrl(query: string, region: FanOutRegion): string {
  const params = new URLSearchParams({ q: query });
  if (region.trendsGeo) params.set('gl', region.trendsGeo);
  return `https://www.google.com/search?${params.toString()}`;
}

export function buildGoogleTrendsUrl(query: string, region: FanOutRegion): string {
  const params = new URLSearchParams({ q: query });
  if (region.trendsGeo) params.set('geo', region.trendsGeo);
  return `https://trends.google.com/trends/explore?${params.toString()}`;
}

export function buildFaqPageSchemaJson(items: FanOutQueryItem[]): string {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.query.charAt(0).toUpperCase() + item.query.slice(1).replace(/\?*$/, '?'),
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.suggestedAnswer,
      },
    })),
  };
  return JSON.stringify(schema, null, 2);
}

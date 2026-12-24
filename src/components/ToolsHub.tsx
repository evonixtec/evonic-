import React, { useState, useMemo } from 'react';
import { motion, type Variants } from 'framer-motion';
import {
  Sparkles,
  FileText,
  SlidersHorizontal,
  Calculator,
  Search,
  Printer,
  Wifi,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Globe,
  Plane,
  Code,
  FileCheck,
  Boxes,
  Wrench,
  Barcode,
  Clock,
  ShoppingCart,
  TrendingUp,
  Mail,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { ALL_MONITORED_MARKETPLACES } from '../data/marketplaceFees';
import { NavPageId } from '../types';
import { incrementToolUsage } from '../lib/toolUsageTracker';
import { PAGE_TO_TOOL_SLUG } from '../App';

import SpecialOfferBanner from './common/SpecialOfferBanner';
import { ToolsHeroVideoBanner } from './tools/ToolsHeroVideoBanner';
import { B2BConversionBanner } from './common/B2BConversionBanner';

export interface WebToolDefinition {
  id: string;
  navTarget: NavPageId | string;
  name: string;
  shortName: string;
  category: 'business-export' | 'ecommerce-growth' | 'diagnostics-lab' | 'international-compliance';
  categoryLabel: string;
  regionFocus?: 'UK/EU' | 'USA' | 'Global';
  description: string;
  highlights: string[];
  techSpec: string;
  icon: React.ReactNode;
  accentColor: string;
  isPopular?: boolean;
  isMobileCore?: boolean;
  mobileCoreOrder?: number;
}

const TOOLS_COLLECTION: WebToolDefinition[] = [
  // 0. TREND INTELLIGENCE SUITE (V15 Master Build - Featured)
  {
    id: 'trend-intelligence-suite',
    navTarget: 'trend-intelligence-suite',
    name: 'Trend Intelligence Suite (V15 Master Build)',
    shortName: 'Trend Intelligence',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Market Trends',
    regionFocus: 'Global',
    isPopular: true,
    description: 'Real-time multi-platform keyword trend scoring across Google, Bing, eBay, YouTube, and Amazon. Includes bulk keyword analysis (up to 500 keywords) and CSV export with hardware lock.',
    highlights: [
      'Multi-platform scoring: Google (40%), Amazon (25%), eBay (15%), Bing (10%), YouTube (10%)',
      'Automated edge failover grid prevents white screens during rate limits',
      '1-Hour local storage cache with fast 0.3s response speed',
      'Bulk Word/CSV file import (up to 500 keywords) & one-click CSV export',
    ],
    techSpec: 'V15 Master Build · 5-Platform Score Matrix · 1-Hour Local Cache · CSV Matrix',
    icon: <Sparkles className="w-6 h-6 text-blue-600" />,
    accentColor: 'border-blue-300 hover:border-blue-500 group-hover:bg-blue-50/50',
    isMobileCore: true,
    mobileCoreOrder: 1,
  },

  // ADVANCED JSON-LD SCHEMA MARKUP GENERATOR
  {
    id: 'schema-generator',
    navTarget: 'schema-generator',
    name: 'Advanced JSON-LD Schema Markup Generator',
    shortName: 'Schema Generator',
    category: 'business-export',
    categoryLabel: 'AEO, SEO & Development',
    regionFocus: 'Global',
    isPopular: true,
    description: 'Generate valid JSON-LD structured data for Local Business, FAQs, Products, and Software. Optimized for Google AI Overviews and SEO rich snippets.',
    highlights: [
      'LocalBusiness, FAQPage, Product & SoftwareApplication schemas',
      'Real-time JSON syntax generation & instant copy to clipboard',
      'Google Rich Results test integration & clean .jsonld file download',
      'Optimized for search rankings and rich snippet visibility',
    ],
    techSpec: 'Schema.org Standard · Zero Database · Instant Client-Side Export',
    icon: <Code className="w-6 h-6 text-red-600" />,
    accentColor: 'border-red-200 hover:border-red-400 group-hover:bg-red-50/50',
    isMobileCore: true,
    mobileCoreOrder: 2,
  },

  // GLOBAL HS CODE & CUSTOM DUTY LOOKUP ENGINE
  {
    id: 'hs-code-lookup',
    navTarget: 'hs-code-lookup',
    name: 'Global HS Code & Custom Duty Lookup Engine',
    shortName: 'HS Code & Duty Lookup',
    category: 'business-export',
    categoryLabel: 'Business & Export',
    regionFocus: 'Global',
    isPopular: true,
    description: 'Harmonized System (HS) code finder and estimated import duty calculator for Sialkot exporters and global e-commerce across USA, EU, UK, and UAE.',
    highlights: [
      '6 to 8-digit HS codes for Leather, Surgical, Sports, Gloves, and IT',
      'Estimated customs tariffs and VAT rules for USA, EU, UK, and UAE',
      'US Section 321 duty-free clearance logic for orders under $800',
      'Mandatory export documentation checklist and Sialkot chamber notes',
    ],
    techSpec: 'WCO HS Tariff Nomenclature · Section 321 Solver · SCCI Export Protocol',
    icon: <FileCheck className="w-6 h-6 text-blue-600" />,
    accentColor: 'border-blue-200 hover:border-blue-400 group-hover:bg-blue-50/50',
    isMobileCore: true,
    mobileCoreOrder: 3,
  },

  // 1. GLOBAL MICRO-INVOICE GENERATOR (Core Mobile Tool #1)
  {
    id: 'invoice',
    navTarget: 'invoice',
    name: 'Free Global Micro-Invoice Generator - No Signup, 150+ Currencies, Instant PDF',
    shortName: 'Micro-Invoice Generator',
    category: 'business-export',
    categoryLabel: 'Business & Export',
    regionFocus: 'Global',
    description: 'Create invoice in browser, data never leaves your device. Paper-style editor for freelance billing and small business invoicing with 150+ currencies, automatic tax calculation, and instant A4 PDF.',
    highlights: [
      'Create invoice in browser, data never leaves your device',
      'Freelance billing & small business invoicing with 150+ currencies',
      'Paper-style editor with automatic tax calculation and Code128 barcodes',
      'Download PDF, duplicate invoices, and save to LocalStorage history',
    ],
    techSpec: 'Zero-Database · ISO 9001 Schema · Client-Side A4 Print Engine',
    icon: <FileText className="w-6 h-6 text-emerald-600" />,
    accentColor: 'border-emerald-200 hover:border-emerald-400 group-hover:bg-emerald-50/50',
    isMobileCore: true,
    mobileCoreOrder: 1,
  },

  // 2. E-COMMERCE MARGIN & COD SIMULATOR (Core Mobile Tool #2)
  {
    id: 'ecommerce-calculator',
    navTarget: 'ecommerce-calculator',
    name: 'E-Commerce Margin & COD Simulator',
    shortName: 'E-Com Margin Calc',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Ads',
    regionFocus: 'Global',
    description: 'Model real-world Pakistani and international e-commerce profitability by simulating courier Cash-on-Delivery (COD) fees, return-to-origin (RTO) loss rates, and ad spend ROAS margins.',
    highlights: [
      'Pre-configured courier tariffs (TCS, Leopards, Trax, PostEx, CallCourier)',
      'Detailed breakdown of dead freight & packing damage losses on returns',
      'Breakeven ROAS and target customer acquisition cost (CAC) output',
      'Printable profit & loss spreadsheet ledger',
    ],
    techSpec: 'Multi-Courier Tariff Engine · COD Fee Matrix · ROAS Breakeven Solver',
    icon: <SlidersHorizontal className="w-6 h-6 text-amber-600" />,
    accentColor: 'border-amber-200 hover:border-amber-400 group-hover:bg-amber-50/50',
    isMobileCore: true,
    mobileCoreOrder: 2,
  },

  {
    id: 'uae-einvoicing-2027-checker',
    navTarget: 'uae-einvoicing-2027-checker',
    name: 'UAE E-Invoicing 2027 Readiness Checker',
    shortName: 'UAE E-Invoice 2027',
    category: 'international-compliance',
    categoryLabel: 'UAE Compliance & Tax',
    regionFocus: 'Global',
    description:
      'Check your UAE Ministry of Finance 2027 e-invoicing deadline (Phase 1 Jan 2027, SME Phase 2 Jul 2027), Peppol PINT-AE XML readiness, and AED 5,000/month penalty risk.',
    highlights: [
      'Phase 1 (AED 50M+), Phase 2 SME, and Phase 3 B2G cutoff dates',
      'Instant AED 5,000/month late compliance fine estimator',
      '4-step PINT-AE XML, Peppol ASP, and EmaraTax checklist',
      'Direct UAE ERP upgrade audit booking with Sialkot & UAE engineering desk',
    ],
    techSpec: 'UAE MoF PINT-AE 2026/2027 · Peppol 5-Corner Rules · AED Fine Simulator',
    icon: <Calculator className="w-6 h-6 text-red-600" />,
    accentColor: 'border-red-200 hover:border-red-400 group-hover:bg-red-50/50',
  },

  {
    id: 'fbr-tier1-pos-checker',
    navTarget: 'fbr-tier1-pos-checker',
    name: 'Pakistan FBR Tier-1 POS Eligibility Checker',
    shortName: 'FBR Tier-1 Checker',
    category: 'business-export',
    categoryLabel: 'Pakistan Retail POS',
    regionFocus: 'Global',
    description:
      'Verify in 30 seconds if your medical store, kiryana, garments, or mobile shop qualifies as an FBR Tier-1 Retailer under Section 2(43A) rules (1,000 sq ft, Rs 1.2M electricity, plaza).',
    highlights: [
      'Checks all 5 Section 2(43A) FBR Tier-1 triggers automatically',
      'Estimates PKR 50K–500K penalty & 60% input tax disallowance risk',
      'Matches your shop to Offline Lifetime POS or FBR Tier-1 ERP',
      'Built for Sialkot, Punjab, and all-Pakistan pharmacies & shops',
    ],
    techSpec: 'FBR Section 2(43A) Rules · Pharmacy & Retail POS · Offline Queue Guide',
    icon: <Calculator className="w-6 h-6 text-emerald-600" />,
    accentColor: 'border-emerald-200 hover:border-emerald-400 group-hover:bg-emerald-50/50',
  },

  {
    id: 'ebay-fee-calculator',
    navTarget: 'ebay-fee-calculator',
    name: 'eBay Fee & Profit Calculator',
    shortName: 'eBay Profit Calc',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'Global',
    description: 'Calculate eBay marketplace final value fees, promoted ads, international tariffs, and net payout margins across US, UK, Germany, UAE, and Pakistan.',
    highlights: [
      'Multi-country fee matrices (US, UK, DE, AU, CA, UAE, Pakistan)',
      'Store tiers, seller performance credits, and promoted listing rates',
      'Automatic 1-hour live exchange rate cache for PKR and AED conversions',
      'One-click PDF invoice export and direct WhatsApp profit sharing',
    ],
    techSpec: 'eBay 2026 Tariff Engine · Rolling Forex Cache · Live Breakeven Matrix',
    icon: <SlidersHorizontal className="w-6 h-6 text-blue-600" />,
    accentColor: 'border-blue-200 hover:border-blue-400 group-hover:bg-blue-50/50',
  },

  {
    id: 'tiktok-shop-fee-calculator',
    navTarget: 'tiktok-shop-fee-calculator',
    name: 'TikTok Shop Fee & Commission Calculator',
    shortName: 'TikTok Shop Calc',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'Global',
    description: 'Calculate TikTok Shop commission tariffs, creator affiliate margins, logistics costs, and net merchant payout with 100% precision.',
    highlights: [
      'Dynamic referral fee calculation (5% to 8%)',
      'Creator affiliate payout and influencer commission solver',
      'Domestic vs cross-border logistics cost modeling',
      'One-click PDF breakdown and direct WhatsApp sharing',
    ],
    techSpec: 'TikTok Seller Matrix · Multi-Tier Affiliate Logic · Real-Time Net Yield',
    icon: <SlidersHorizontal className="w-6 h-6 text-pink-600" />,
    accentColor: 'border-pink-200 hover:border-pink-400 group-hover:bg-pink-50/50',
  },

  {
    id: 'amazon-fba-calculator',
    navTarget: 'amazon-fba-calculator',
    name: 'Amazon FBA Fee & Net Profit Calculator',
    shortName: 'Amazon FBA Calc',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'Global',
    description: 'Model Amazon referral tariffs, monthly inventory storage fees, pick & pack fulfillment expenses, and true landed profit margins.',
    highlights: [
      'Automated referral tier matrix across standard categories',
      'Dimensional weight and storage fee calculations',
      'Break-even retail price solver for FBA & FBM inventory',
      'Complete landed cost accounting output',
    ],
    techSpec: 'Amazon FBA 2026 Grid · Storage Tariff Engine · FBA vs FBM Net Margin',
    icon: <Calculator className="w-6 h-6 text-amber-600" />,
    accentColor: 'border-amber-200 hover:border-amber-400 group-hover:bg-amber-50/50',
  },

  {
    id: 'shopify-fee-calculator',
    navTarget: 'shopify-fee-calculator',
    name: 'Shopify Fee & Profit Calculator',
    shortName: 'Shopify Fee Calc',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'Global',
    description: 'Calculate transaction fees across Basic, Shopify, and Advanced plans. Compare Shopify Payments vs external payment gateway surcharges.',
    highlights: [
      'Compare Basic (2.0%), Shopify (1.0%), and Advanced (0.5%) tiers',
      'Evaluates third-party gateway extra fees vs native payments',
      'Gross margin and net profitability report per order',
      'Annual plan savings and breakeven volume calculator',
    ],
    techSpec: 'Shopify Tier Engine · Third-Party Gateway Surcharge Matrix',
    icon: <SlidersHorizontal className="w-6 h-6 text-emerald-600" />,
    accentColor: 'border-emerald-200 hover:border-emerald-400 group-hover:bg-emerald-50/50',
  },

  {
    id: 'stripe-fee-calculator',
    navTarget: 'stripe-fee-calculator',
    name: 'Stripe Payment Processing Fee Calculator',
    shortName: 'Stripe Fee Calc',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'Global',
    description: 'Model domestic and international Stripe credit card processing fees with forward and reverse payout calculation logic.',
    highlights: [
      'Standard 2.9% + $0.30 domestic processing rates',
      'International card +1.5% and currency conversion +1.0% surcharges',
      'Reverse calculator: Find how much to charge to receive exact net payout',
      'One-click rate comparison for merchants and SaaS founders',
    ],
    techSpec: 'Stripe 2026 Tariffs · Dual Forward/Reverse Solver · Forex Surcharges',
    icon: <Calculator className="w-6 h-6 text-indigo-600" />,
    accentColor: 'border-indigo-200 hover:border-indigo-400 group-hover:bg-indigo-50/50',
  },

  {
    id: 'temu-seller-calculator',
    navTarget: 'temu-seller-calculator',
    name: 'Temu Seller Fee Calculator',
    shortName: 'Temu Seller Calc',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'Global',
    description: 'Determine exact Temu platform commission, warehouse fulfillment fees, international logistics expenses, and net profit margins.',
    highlights: [
      'Temu semi-managed and fully-managed model fee breakdown',
      'Supply chain warehouse intake and packaging cost analysis',
      'Wholesale sourcing margin and break-even pricing',
      'Multi-currency profit report with exportable spreadsheet',
    ],
    techSpec: 'Temu Marketplace Algorithm · Managed Model Tariffs · Net Yield Calculator',
    icon: <SlidersHorizontal className="w-6 h-6 text-orange-600" />,
    accentColor: 'border-orange-200 hover:border-orange-400 group-hover:bg-orange-50/50',
  },

  {
    id: 'etsy-trend-finder',
    navTarget: 'etsy-trend-finder',
    name: 'Etsy Trend & Niche Finder (2026–2027)',
    shortName: 'Etsy Trend Finder',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'Global',
    description: 'Spot rising Etsy niches with live Google Trends curves, Etsy buyer autocomplete mining, Page-1 competition scores, and a 1-click 13-tag SEO kit.',
    highlights: [
      'Google Trends demand curves (90D, 12M, 5Y) with Breakout & Rising badges',
      'Live Etsy buyer autocomplete miner with gift, custom & printable modifiers',
      'Page-1 competition, median price & 0–100 Opportunity Score',
      'One-click AI Etsy SEO title (<= 140 chars) + 13 unique tags + CSV export',
    ],
    techSpec: 'Live Demand Engine · Etsy Autocomplete · 13-Tag SEO Kit',
    icon: <TrendingUp className="w-6 h-6 text-red-600" />,
    accentColor: 'border-red-200 hover:border-red-400 group-hover:bg-red-50/50',
    isPopular: true,
  },

  {
    id: 'etsy-fee-calculator',
    navTarget: 'etsy-fee-calculator',
    name: 'Etsy Fee & Profit Calculator (USD, GBP, EUR, AED)',
    shortName: 'Etsy Fee Calc',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'Global',
    description: 'Calculate Etsy $0.20 listing renewal fees, 6.5% transaction cut, payment processing, Offsite Ads, and net profit margins in USD, GBP, EUR, AED & Payoneer.',
    highlights: [
      '$0.20 per item listing renewal fee schedule',
      '6.5% transaction cut on item sale price and shipping charged',
      'Multi-currency Etsy Payments (USD, GBP, EUR, AED, CAD, AUD)',
      'Optional 15% / 12% Offsite Ads ($100 cap) and Payoneer payout mode',
    ],
    techSpec: 'Etsy 2026–2027 Grid · Multi-Currency · Net Margin Engine',
    icon: <Calculator className="w-6 h-6 text-orange-600" />,
    accentColor: 'border-orange-200 hover:border-orange-400 group-hover:bg-orange-50/50',
  },

  {
    id: 'depop-fee-calculator',
    navTarget: 'depop-fee-calculator',
    name: 'Depop Fee Calculator',
    shortName: 'Depop Fee Calc',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'Global',
    description: 'Calculate Depop 0% selling fee (US & UK), payment processing (US 3.3% + $0.45, UK 2.9% + £0.30), optional 12% Boosted Listing fee, shipping, and net profit.',
    highlights: [
      '0% standard selling fee in US & UK (verified official schedule)',
      'US 3.3% + $0.45 & UK 2.9% + £0.30 processing on item + shipping',
      'Buyer-paid vs. free shipping toggle & optional 12% Boosted toggle',
      'Instant net profit, margin %, and break-even sale price',
    ],
    techSpec: 'Depop US/UK Official Rates · Weekly Fee Monitor · Net Margin',
    icon: <Calculator className="w-6 h-6 text-red-600" />,
    accentColor: 'border-red-200 hover:border-red-400 group-hover:bg-red-50/50',
  },

  {
    id: 'poshmark-fee-calculator',
    navTarget: 'poshmark-fee-calculator',
    name: 'Poshmark Fee Calculator',
    shortName: 'Poshmark Fee Calc',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'USA',
    description: 'Calculate Poshmark US commission ($2.95 flat under $15, 20% at $15+), shipping discounts, overweight USPS Ground Advantage upgrades, and seller earnings.',
    highlights: [
      'Flat $2.95 fee under $15 & 20% commission at $15 or more',
      'Optional Offer-to-Likers shipping discount ($1.50 or free $6.49)',
      'Overweight label upgrade calculator (5–10 lb & 10–15 lb)',
      'Exact payout, net profit, margin %, and break-even sale price',
    ],
    techSpec: 'Poshmark US Official Rates · Weekly Fee Monitor · Earnings Calc',
    icon: <Calculator className="w-6 h-6 text-rose-600" />,
    accentColor: 'border-rose-200 hover:border-rose-400 group-hover:bg-rose-50/50',
  },

  {
    id: 'mercari-fee-calculator',
    navTarget: 'mercari-fee-calculator',
    name: 'Mercari Fee Calculator',
    shortName: 'Mercari Fee Calc',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'USA',
    description: 'Calculate Mercari’s flat 10% selling fee (item + buyer-paid shipping), $0 seller processing fee, 3.6% Buyer Protection reference, Instant Pay, and net profit.',
    highlights: [
      'Updated for Jan 6, 2025 fee schedule: 10% flat seller fee',
      'Zero separate payment processing fee for sellers',
      'Buyer-paid vs. free shipping toggle & Instant Pay ($3) option',
      'Shows buyer’s 3.6% Buyer Protection fee for transparent pricing',
    ],
    techSpec: 'Mercari 2025/2026 Official Rates · Weekly Fee Monitor · Profit',
    icon: <Calculator className="w-6 h-6 text-indigo-600" />,
    accentColor: 'border-indigo-200 hover:border-indigo-400 group-hover:bg-indigo-50/50',
  },

  {
    id: 'uk-vat-calculator',
    navTarget: 'uk-vat-calculator',
    name: 'UK VAT Calculator',
    shortName: 'UK VAT Calc',
    category: 'international-compliance',
    categoryLabel: 'Finance & Tax',
    regionFocus: 'UK/EU',
    description: 'Add or remove UK VAT instantly using official GOV.UK / HMRC rates: 20% standard, 5% reduced, and 0% zero-rated. Shows net, VAT, and gross totals.',
    highlights: [
      'Official HMRC rates verified on gov.uk/vat-rates',
      'Instant Add VAT (+20%/+5%/0%) & Remove VAT modes',
      'Copyable breakdown with exact net, VAT, and gross figures',
      'Weekly official GOV.UK rate monitor (review-before-update)',
    ],
    techSpec: 'GOV.UK HMRC Rates · 20% / 5% / 0% · Add & Remove VAT',
    icon: <Calculator className="w-6 h-6 text-teal-600" />,
    accentColor: 'border-teal-200 hover:border-teal-400 group-hover:bg-teal-50/50',
  },

  {
    id: 'ebay-uk-fee-calculator',
    navTarget: 'ebay-uk-fee-calculator',
    name: 'eBay UK Fee Calculator',
    shortName: 'eBay UK Fees',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'UK/EU',
    description: 'Calculate eBay UK seller fees and net profit for both business sellers (category FVF, £0.30/£0.40 per order, 0.35% regulatory fee) and UK private sellers (£0 FVF).',
    highlights: [
      'Business & UK Private (£0 FVF) seller toggle',
      'Editable category FVF %, postage toggle & optional +20% VAT',
      'Includes private-seller Buyer Protection fee reference',
      'Weekly ebay.co.uk policy monitor (review-before-update)',
    ],
    techSpec: 'ebay.co.uk Official Policy · Weekly Monitor · Net Profit',
    icon: <Calculator className="w-6 h-6 text-blue-600" />,
    accentColor: 'border-blue-200 hover:border-blue-400 group-hover:bg-blue-50/50',
  },

  {
    id: 'eu-ioss-vat-calculator',
    navTarget: 'eu-ioss-vat-calculator',
    name: 'EU IOSS VAT Calculator',
    shortName: 'EU IOSS VAT',
    category: 'international-compliance',
    categoryLabel: 'Export & Tax',
    regionFocus: 'UK/EU',
    description: 'Calculate EU import VAT and total buyer price for all 27 EU member states (incl. Estonia 24%, Finland 25.5%, Romania 21%, Slovakia 23%) with €150 IOSS limit check.',
    highlights: [
      'All 27 EU member states standard VAT rates included',
      'Automatic €150 intrinsic value IOSS eligibility check',
      'Calculates import VAT on item price + shipping',
      'Weekly europa.eu official portal monitor',
    ],
    techSpec: 'EU Official Rates · 27 Countries · €150 IOSS Limit',
    icon: <Calculator className="w-6 h-6 text-emerald-600" />,
    accentColor: 'border-emerald-200 hover:border-emerald-400 group-hover:bg-emerald-50/50',
  },

  {
    id: 'amazon-fbm-calculator',
    navTarget: 'amazon-fbm-calculator',
    name: 'Amazon FBM Fee & Profit Calculator 2026',
    shortName: 'Amazon FBM Calc',
    category: 'ecommerce-growth',
    categoryLabel: 'E-Commerce & Export',
    regionFocus: 'Global',
    description: 'Fulfilled by Merchant: calculate category referral fees (8-15%), self-ship carrier rates, packaging, and break-even ACoS.',
    highlights: [
      'Category referral cut with $0.30 minimum fee floor',
      'Merchant self-ship carrier and packaging cost breakdown',
      'Zero Amazon FBA fulfillment and monthly storage expenses',
      'Break-even ACoS % solver for Amazon PPC campaigns',
    ],
    techSpec: 'Amazon FBM 2026 Tariffs · Self-Ship Model · Break-Even ACoS Solver',
    icon: <Calculator className="w-6 h-6 text-blue-600" />,
    accentColor: 'border-blue-200 hover:border-blue-400 group-hover:bg-blue-50/50',
  },

  // 3. B2B INDUSTRIAL CBM & FREIGHT ENGINE (Core Mobile Tool #3)
  {
    id: 'cbm-calculator',
    navTarget: 'cbm-calculator',
    name: 'B2B Industrial CBM & Freight Engine',
    shortName: 'CBM Cargo Engine',
    category: 'business-export',
    categoryLabel: 'Business & Export',
    regionFocus: 'Global',
    description: 'Precision Cubic Meters (CBM) cargo space allocator and volumetric shipping weight engine. Evaluates 20ft, 40ft, and 40ft High Cube container packing limits.',
    highlights: [
      'Single & multi-carton volumetric dimension analysis',
      'Air courier (DHL/FedEx / 5000) vs Air cargo (/ 6000) divisor logic',
      'Visual container packing utilization percentage bars',
      'Copyable logistics consignment summary for freight forwarders',
    ],
    techSpec: 'Cubic Meters (m³) · Air & Sea Metric · Standard Container Limit Engine',
    icon: <Boxes className="w-6 h-6 text-cyan-600" />,
    accentColor: 'border-cyan-200 hover:border-cyan-400 group-hover:bg-cyan-50/50',
    isMobileCore: true,
    mobileCoreOrder: 3,
  },

  // 4. DEDICATED DEVELOPER COST CALCULATOR (Core Mobile Tool #4)
  {
    id: 'developer-cost-calculator',
    navTarget: 'developer-cost-calculator',
    name: 'Dedicated Developer Cost Calculator',
    shortName: 'Developer Rates',
    category: 'business-export',
    categoryLabel: 'Business & Export',
    regionFocus: 'USA',
    description: 'Benchmark international software development hiring expenses. Compare USA/UK/Dubai in-house engineer salaries against dedicated offshore teams in Sialkot.',
    highlights: [
      'Junior, mid-level, and senior software engineering hourly tiers',
      'Calculates net annual capital savings with full budget breakdown',
      'Customizable team headcounts from 1 to 20+ dedicated engineers',
      'AEO Answer Engine formatted comparison for corporate CTOs',
    ],
    techSpec: 'Global Rate Comparison · 160h/Month Standard · Capital Savings Analysis',
    icon: <Calculator className="w-6 h-6 text-blue-600" />,
    accentColor: 'border-blue-200 hover:border-blue-400 group-hover:bg-blue-50/50',
    isMobileCore: true,
    mobileCoreOrder: 4,
  },

  // 5. AI VISIBILITY & E-E-A-T CHECKER (Core Mobile Tool #5)
  {
    id: 'ai-visibility-checker',
    navTarget: 'ai-visibility-checker',
    name: 'AI Visibility & GEO Readiness Auditor',
    shortName: 'AI Visibility Audit',
    category: 'ecommerce-growth',
    categoryLabel: 'Growth & SEO',
    regionFocus: 'Global',
    description: 'Client-side auditing workbench to evaluate how easily AI search engines (Google AI Overviews, ChatGPT Search, Claude, and Perplexity) can parse your business schema.',
    highlights: [
      'Evaluates JSON-LD schema depth, author authority, and factual clarity',
      'Provides practical Generative Engine Optimization (GEO) recommendations',
      'Checks local physical address entity markers and trust indicators',
      'Instant checklist score with exportable audit summary',
    ],
    techSpec: 'GEO Readiness Score · Entity Graph Analyzer · Zero External Tracking',
    icon: <Search className="w-6 h-6 text-purple-600" />,
    accentColor: 'border-purple-200 hover:border-purple-400 group-hover:bg-purple-50/50',
    isMobileCore: true,
    mobileCoreOrder: 5,
  },

  // 6. SPECIAL UK & EUROPE TOOL
  {
    id: 'uk-eu-vat-calculator',
    navTarget: 'uk-eu-vat-calculator',
    name: 'UK & EU VAT Reverse Charge & VAT MOSS Engine',
    shortName: 'UK & EU VAT Engine',
    category: 'international-compliance',
    categoryLabel: 'UK & Europe Compliance',
    regionFocus: 'UK/EU',
    description: 'Automate HMRC Section 55A and European Union Directive 2006/112/EC 0% reverse charge VAT exemptions, with VIES number formatting and statutory invoice declarations.',
    highlights: [
      'HMRC UK VAT Act 1994 statutory reverse charge declarations',
      'EU Article 196 reverse charge B2B compliance clauses for Germany, France, Italy',
      'Automatic 0% export VAT calculation with zero withholding tax',
      'Printable tax audit justification certificate',
    ],
    techSpec: 'HMRC & VIES Standard · Directive 2006/112/EC · Statutory Clause Generator',
    icon: <Globe className="w-6 h-6 text-emerald-600" />,
    accentColor: 'border-emerald-300 hover:border-emerald-500 group-hover:bg-emerald-50/50',
  },

  // 7. SPECIAL AMERICA (USA) TOOL
  {
    id: 'us-duty-nexus-estimator',
    navTarget: 'us-duty-nexus-estimator',
    name: 'US Customs Tariff (HTS) & Section 321 De Minimis Calculator',
    shortName: 'US Duty & Nexus Calc',
    category: 'international-compliance',
    categoryLabel: 'North America Trade',
    regionFocus: 'USA',
    description: 'Calculate US Harmonized Tariff Schedule (HTS) customs duties, verify the $800 duty-free Section 321 entry eligibility, and estimate total landed costs for American buyers.',
    highlights: [
      '19 U.S.C. § 1321 ($800 per day) duty-free de minimis validator',
      'HTS code lookup for surgical instruments (0.0% duty) & sports equipment',
      'Calculates landed costs including international freight and port fees',
      'US corporate procurement quotation generator',
    ],
    techSpec: 'US CBP Section 321 · HTSUS Chapter 90 & 95 · Landed Cost Solver',
    icon: <Globe className="w-6 h-6 text-blue-600" />,
    accentColor: 'border-blue-300 hover:border-blue-500 group-hover:bg-blue-50/50',
  },

  // 8. SPECIAL UK & EUROPE TOOL
  {
    id: 'ce-ukca-compliance-generator',
    navTarget: 'ce-ukca-compliance-generator',
    name: 'UKCA & CE Declaration of Conformity (DoC) Generator',
    shortName: 'CE & UKCA Generator',
    category: 'international-compliance',
    categoryLabel: 'UK & Europe Compliance',
    regionFocus: 'UK/EU',
    description: 'Generate audited technical Declaration of Conformity documents for CE Marking (EU MDR 2017/745 Class I, RoHS, EMC) and UKCA compliance demanded by British and European tenders.',
    highlights: [
      'ISO 13485:2016 and EN ISO 14971 harmonized standard templates',
      'Official dual UKCA & CE mark compliance declaration text',
      'Batch, lot, and technical file traceability certificates',
      'Printable ready-to-sign manufacturer executive certificate',
    ],
    techSpec: 'EU MDR 2017/745 · UK MDR 2002 · ISO 17050-1 Document Structure',
    icon: <Globe className="w-6 h-6 text-purple-600" />,
    accentColor: 'border-purple-300 hover:border-purple-500 group-hover:bg-purple-50/50',
  },

  // 9. EXPORT BARCODE LABEL STUDIO
  {
    id: 'export-barcode-studio',
    navTarget: 'export-barcode-studio',
    name: 'Export Barcode Label Studio',
    shortName: 'Barcode Studio',
    category: 'business-export',
    categoryLabel: 'Business & Export',
    regionFocus: 'Global',
    description: 'Compliant thermal shipping carton label maker for surgical instruments, sportswear, and leather exports. Supports GS1-128, Code 128, and outer shipping carton standards.',
    highlights: [
      'Pre-configured templates for surgical & sports export cartons',
      'Standard 4" × 6" (100mm × 150mm) thermal label layouts',
      'Compliant barcode check digit validation',
      'Instant direct printing to Zebra, TSC, and Xprinter thermal printers',
    ],
    techSpec: 'GS1-128 & Code 128 · 203/300 DPI Vector SVG · 4×6 Direct Thermal',
    icon: <Barcode className="w-6 h-6 text-red-600" />,
    accentColor: 'border-red-200 hover:border-red-400 group-hover:bg-red-50/50',
  },

  // 10. LIVE RMA BENCH REPAIR TRACKER
  {
    id: 'live-repair-tracker',
    navTarget: 'live-repair-tracker',
    name: 'Live RMA Bench Repair Tracker',
    shortName: 'Live RMA Tracker',
    category: 'diagnostics-lab',
    categoryLabel: 'Hardware Diagnostics',
    regionFocus: 'Global',
    description: 'Real-time diagnostic bench ticket lookup. Review live hardware inspection stages, standby current measurements, component replacements, and 90-day warranty certificates.',
    highlights: [
      'Track by Sialkot RMA Ticket Number or contact phone',
      'Inspect technician bench notes with micro-soldering thermal logs',
      'Verify replaced original power ICs and Mosfets',
      'Download formal bench repair service completion voucher',
    ],
    techSpec: 'RMA Tracking Engine · Micro-Soldering Log · Warranty Verification',
    icon: <Clock className="w-6 h-6 text-emerald-600" />,
    accentColor: 'border-emerald-200 hover:border-emerald-400 group-hover:bg-emerald-50/50',
  },

  // 11. PRINTER DIAGNOSTICS
  {
    id: 'printer-diagnostics',
    navTarget: 'printer-diagnostics',
    name: 'Thermal Receipt Printer Diagnostic Engine',
    shortName: 'Printer Diagnostics',
    category: 'diagnostics-lab',
    categoryLabel: 'Hardware Diagnostics',
    regionFocus: 'Global',
    description: 'Interactive step-by-step troubleshooter for 80mm ESC/POS thermal receipt printers, USB/LAN connectivity dropouts, cutter lockups, and blurry barcode prints.',
    highlights: [
      'Interactive symptom-based diagnostic decision tree',
      'ESC/POS hex command verification and baud rate matching',
      'Cutter mechanism unjamming and thermal printhead cleaning guides',
      'Driver conflict resolution for Windows 10/11 POS systems',
    ],
    techSpec: 'ESC/POS Protocol · Baud 9600/115200 · 80mm/58mm Hardware Matrix',
    icon: <Printer className="w-6 h-6 text-orange-600" />,
    accentColor: 'border-orange-200 hover:border-orange-400 group-hover:bg-orange-50/50',
  },

  // 12. FACTORY NETWORK TESTER
  {
    id: 'factory-network-tester',
    navTarget: 'factory-network-tester',
    name: 'Factory ERP & Customs Latency Benchmark',
    shortName: 'Network Latency Test',
    category: 'diagnostics-lab',
    categoryLabel: 'Hardware Diagnostics',
    regionFocus: 'Global',
    description: 'Live premise latency benchmark for Sialkot export manufacturing factories. Measures ping jitter, SQL database sync responsiveness, and WeBOC customs gateway ping stability.',
    highlights: [
      'Tests latency bottlenecks between factory floor and central cloud',
      'Simulates dual-WAN failover switchover response times',
      'WeBOC customs portal response time simulator',
      'Packet jitter diagnosis for industrial IP CCTV cameras',
    ],
    techSpec: 'Client-Side Ping Engine · Millisecond Precision · WAN Jitter Analysis',
    icon: <Wifi className="w-6 h-6 text-teal-600" />,
    accentColor: 'border-teal-200 hover:border-teal-400 group-hover:bg-teal-50/50',
  },

  // 13. AI TRIP PLANNER
  {
    id: 'ai-trip-planner',
    navTarget: 'ai-trip-planner',
    name: 'Evonixtec AI Trip Planner',
    shortName: 'AI Trip Planner',
    category: 'business-export',
    isPopular: true,
    categoryLabel: 'AI Travel Tools',
    regionFocus: 'Global',
    description: 'Instant day-wise vacation itinerary generator. Automatically plans morning, afternoon, and evening sights, dining spots, and budgets for any global destination.',
    highlights: [
      'Generates 2 to 14 day schedules in 30 seconds',
      'Accurate daily expense estimates for budget, moderate, and luxury travel',
      'Transit advice and packing checklist tailored per destination',
      'One-click export to WhatsApp, clipboard, or printable PDF',
    ],
    techSpec: 'GenAI Planning Engine · Geo-Clustering Algorithm · 100% Client-Side',
    icon: <Plane className="w-6 h-6 text-teal-600" />,
    accentColor: 'border-teal-200 hover:border-teal-400 group-hover:bg-teal-50/50',
  },
];

const toolsGridVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.04,
    },
  },
};

const toolCardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 22,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

interface ToolsHubProps {
  onLaunchTool: (target: NavPageId | string) => void;
  onNavigateHome: () => void;
}

export type ToolFilterCategory =
  | 'all'
  | 'ecommerce'
  | 'export'
  | 'uk-eu'
  | 'usa'
  | 'diagnostics'
  | 'seo-ai';

export const ToolsHub: React.FC<ToolsHubProps> = ({ onLaunchTool, onNavigateHome }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolFilterCategory>('all');

  const handleLaunchWithTrack = (target: NavPageId | string, toolId: string) => {
    incrementToolUsage(toolId);
    onLaunchTool(target);
  };

  const isEcommerceTool = (tool: WebToolDefinition) => {
    return (
      tool.id === 'etsy-trend-finder' ||
      tool.id === 'etsy-fee-calculator' ||
      tool.id === 'depop-fee-calculator' ||
      tool.id === 'poshmark-fee-calculator' ||
      tool.id === 'mercari-fee-calculator' ||
      tool.id === 'ebay-uk-fee-calculator' ||
      tool.id === 'ebay-fee-calculator' ||
      tool.id === 'tiktok-shop-fee-calculator' ||
      tool.id === 'amazon-fba-calculator' ||
      tool.id === 'amazon-fbm-calculator' ||
      tool.id === 'shopify-fee-calculator' ||
      tool.id === 'stripe-fee-calculator' ||
      tool.id === 'temu-seller-calculator' ||
      tool.id === 'ecommerce-calculator'
    );
  };

  const isExportTool = (tool: WebToolDefinition) => {
    return (
      tool.id === 'invoice' ||
      tool.id === 'hs-code-lookup' ||
      tool.id === 'cbm-calculator' ||
      tool.id === 'export-barcode-studio' ||
      tool.id === 'developer-cost-calculator' ||
      tool.id === 'uk-vat-calculator' ||
      tool.id === 'eu-ioss-vat-calculator' ||
      tool.id === 'uae-einvoicing-2027-checker' ||
      tool.id === 'fbr-tier1-pos-checker'
    );
  };

  const isSeoAiTool = (tool: WebToolDefinition) => {
    return (
      tool.id === 'trend-intelligence-suite' ||
      tool.id === 'schema-generator' ||
      tool.id === 'ai-visibility-checker' ||
      tool.id === 'ai-trip-planner'
    );
  };

  const categoryCounts = useMemo(() => {
    return {
      all: TOOLS_COLLECTION.length,
      ecommerce: TOOLS_COLLECTION.filter(isEcommerceTool).length,
      export: TOOLS_COLLECTION.filter(isExportTool).length,
      ukEu: TOOLS_COLLECTION.filter((t) => t.regionFocus === 'UK/EU').length,
      usa: TOOLS_COLLECTION.filter((t) => t.regionFocus === 'USA').length,
      diagnostics: TOOLS_COLLECTION.filter((t) => t.category === 'diagnostics-lab').length,
      seoAi: TOOLS_COLLECTION.filter(isSeoAiTool).length,
    };
  }, []);

  const filteredTools = useMemo(() => {
    return TOOLS_COLLECTION.filter((tool) => {
      let matchesCategory = true;

      if (selectedCategory === 'ecommerce') {
        matchesCategory = isEcommerceTool(tool);
      } else if (selectedCategory === 'export') {
        matchesCategory = isExportTool(tool);
      } else if (selectedCategory === 'uk-eu') {
        matchesCategory = tool.regionFocus === 'UK/EU';
      } else if (selectedCategory === 'usa') {
        matchesCategory = tool.regionFocus === 'USA';
      } else if (selectedCategory === 'diagnostics') {
        matchesCategory = tool.category === 'diagnostics-lab';
      } else if (selectedCategory === 'seo-ai') {
        matchesCategory = isSeoAiTool(tool);
      }

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.shortName.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.categoryLabel.toLowerCase().includes(q) ||
        tool.highlights.some((h) => h.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <>
      <div className="w-full bg-slate-50 min-h-screen py-8 sm:py-14 text-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Special Launch Offer Banner */}
          <SpecialOfferBanner />

          {/* 1. Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
              <button
                onClick={onNavigateHome}
                className="hover:text-red-600 transition-colors cursor-pointer"
              >
                Home
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">evonixtec.com/tools</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 font-medium">Enterprise Business Workstations</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 border border-blue-200 text-xs font-bold text-blue-800">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>evonixtec.com/tools • Enterprise Tools Hub</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Free Business Tools &amp; Calculators
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Our dedicated workstation portal for sellers, exporters, and freelancers. 100% free browser tools with zero signup and complete client-side data privacy.
            </p>

            <div className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-500">
              <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Zero Cloud Latency &amp; Complete Client Privacy</span>
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="flex items-center gap-1.5 text-blue-700 font-medium">
                <Globe className="w-4 h-4 text-blue-600" />
                <span>Global Compliance &amp; Tariff Matrices</span>
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="flex items-center gap-1.5 text-purple-700 font-medium">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Enterprise Grade &amp; Instant PDF Export</span>
              </span>
            </div>
          </div>

          {/* ========================================================
              DYNAMIC 60FPS VIDEO BANNER CAROUSEL (4 TOOLS WORKSTATIONS)
              Trend Suite, Global Invoices, CBM Cargo & Barcode Label Studio
             ======================================================== */}
          <ToolsHeroVideoBanner onLaunchTool={onLaunchTool} />

          {/* 2. Interactive Filter Tabs */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="Search online tools portfolio"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tools (e.g. VAT, Section 321, invoice, CBM)..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                />
              </div>

              {/* Filter Buttons */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'all'
                      ? 'bg-slate-900 text-white shadow-2xs font-bold'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  All Tools ({categoryCounts.all})
                </button>

                {/* E-COMMERCE & MARKETPLACES */}
                <button
                  type="button"
                  onClick={() => setSelectedCategory('ecommerce')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                    selectedCategory === 'ecommerce'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100'
                  }`}
                >
                  <ShoppingCart className="w-3.5 h-3.5 text-amber-600" />
                  <span>🛒 E-Commerce &amp; Marketplaces ({categoryCounts.ecommerce})</span>
                </button>

                {/* EXPORT & B2B */}
                <button
                  type="button"
                  onClick={() => setSelectedCategory('export')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                    selectedCategory === 'export'
                      ? 'bg-slate-900 text-white shadow-2xs font-bold'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Boxes className="w-3.5 h-3.5 text-blue-600" />
                  <span>Export &amp; B2B ({categoryCounts.export})</span>
                </button>

                {/* UK & EU TOOLS */}
                <button
                  type="button"
                  onClick={() => setSelectedCategory('uk-eu')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                    selectedCategory === 'uk-eu'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  <span>🇬🇧 / 🇪🇺 UK &amp; Europe ({categoryCounts.ukEu})</span>
                </button>

                {/* USA TOOLS */}
                <button
                  type="button"
                  onClick={() => setSelectedCategory('usa')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                    selectedCategory === 'usa'
                      ? 'bg-blue-700 text-white shadow-xs'
                      : 'bg-blue-50 text-blue-800 border border-blue-300 hover:bg-blue-100'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  <span>🇺🇸 America (USA) ({categoryCounts.usa})</span>
                </button>

                {/* HARDWARE DIAGNOSTICS */}
                <button
                  type="button"
                  onClick={() => setSelectedCategory('diagnostics')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                    selectedCategory === 'diagnostics'
                      ? 'bg-slate-900 text-white shadow-2xs font-bold'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Wrench className="w-3.5 h-3.5 text-orange-600" />
                  <span>Hardware &amp; Lab ({categoryCounts.diagnostics})</span>
                </button>

                {/* SEO & AI */}
                <button
                  type="button"
                  onClick={() => setSelectedCategory('seo-ai')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                    selectedCategory === 'seo-ai'
                      ? 'bg-purple-700 text-white shadow-xs font-bold'
                      : 'bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>SEO &amp; AI Suite ({categoryCounts.seoAi})</span>
                </button>
              </div>
            </div>
          </div>

          {/* 3. Tools Grid with Framer Motion Staggered Animation */}
          {filteredTools.length === 0 ? (
            <div className="col-span-full py-16 px-4 text-center bg-white rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No matching business tools found</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                {searchQuery ? `We could not find any tools matching "${searchQuery}".` : 'No tools found in this category.'} Try a different keyword or reset your filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="px-5 py-2.5 bg-slate-900 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs inline-flex items-center gap-2"
              >
                <span>Reset Filters &amp; Show All {categoryCounts.all} Tools</span>
              </button>
            </div>
          ) : (
            <motion.div
              key={`${selectedCategory}-${searchQuery}`}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              variants={toolsGridVariants}
              initial="hidden"
              animate="visible"
            >
              {filteredTools.map((tool) => (
                <motion.div
                  key={tool.id}
                  variants={toolCardVariants}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className={`bg-white rounded-2xl border transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between group overflow-hidden ${tool.accentColor}`}
                >
                  <div className="p-5 sm:p-6 space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
                        {tool.icon}
                      </div>
                      <div className="text-right space-y-1">
                        <div className="flex items-center justify-end gap-1 flex-wrap">
                          {tool.regionFocus && (
                            <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                              {tool.regionFocus}
                            </span>
                          )}
                          <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                            {tool.categoryLabel}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Title */}
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 group-hover:text-red-600 transition-colors">
                        {tool.name}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2">
                        {tool.description}
                      </p>
                    </div>

                    {/* Highlights */}
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                        Capabilities &amp; Standard
                      </span>
                      <ul className="space-y-1 text-xs text-slate-600">
                        {tool.highlights.map((highlight, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <span className="leading-snug">{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-end">
                    <a
                      href={
                        tool.id === 'etsy-trend-finder'
                          ? 'https://tools.evonixtec.com/etsy-trend-finder'
                          : `/tools/${PAGE_TO_TOOL_SLUG[tool.navTarget as NavPageId] || tool.id}`
                      }
                      onClick={(e) => {
                        if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
                          e.preventDefault();
                          handleLaunchWithTrack(tool.navTarget, tool.id);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white text-xs font-bold transition-all shadow-2xs group-hover:shadow-xs cursor-pointer"
                    >
                      <span>Launch Tool</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Weekly Official Marketplace Fee Monitor */}
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1 text-left">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider">
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Weekly Official Fee Monitor</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Tracked Marketplace Fee Schedules &amp; Official Sources
                </h2>
                <p className="text-xs text-slate-600">
                  We run an automated weekly check every Monday against official marketplace fee pages to flag policy changes for review before updating live calculators.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {ALL_MONITORED_MARKETPLACES.map((mp) => (
                <div
                  key={mp.id}
                  className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-left space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{mp.name}</span>
                    <span className="text-[10px] font-mono text-emerald-700 font-semibold">
                      {mp.lastVerified}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <a
                      href={`/tools/${mp.toolSlug}`}
                      onClick={(e) => {
                        if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
                          e.preventDefault();
                          handleLaunchWithTrack(mp.toolSlug, mp.toolSlug);
                        }
                      }}
                      className="text-red-600 hover:underline font-semibold"
                    >
                      Open Calc
                    </a>
                    <a
                      href={mp.officialFeeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-600 hover:text-slate-900 inline-flex items-center gap-0.5"
                    >
                      <span>Official</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* B2B Conversion CTA Banner */}
          <B2BConversionBanner
            variant="banner"
            surface="light"
            contextLabel="Business Tools Hub Consultation"
            onNavigatePage={(page) => onLaunchTool(page)}
          />

          {/* Privacy & Standard Assurance */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-4">
            <span className="text-xs font-bold text-red-400 uppercase tracking-wider block">
              Global Compliance Standard · Kotli Behram, Sialkot, Pakistan
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Built for UK, US, European, and Global Cross-Border Enterprises
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-4xl">
              From HMRC 0% VAT Reverse Charge and US Section 321 de minimis tariff calculations to UKCA / CE Declarations of Conformity and zero-database commercial invoices, every tool runs completely offline on your device with localStorage telemetry that never leaks commercial secrets.
            </p>
            <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <Mail className="w-4 h-4 text-red-400 shrink-0" />
              <span className="font-semibold text-white">Tool Support:</span>
              <a
                href="mailto:support@evonixtec.com"
                className="text-red-300 hover:text-white underline underline-offset-2 font-medium transition-colors"
              >
                support@evonixtec.com
              </a>
            </div>
          </div>
        </div>
      </div>

    </>
  );
};

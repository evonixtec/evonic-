import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  MessageSquare,
  Phone,
  Mail,
  Clock,
  ShieldCheck,
  WifiOff,
  Printer,
  HardDrive,
  Barcode,
  Globe,
  Layers,
  MapPin,
  Calculator,
  BookOpen,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/content';
import { NavPageId } from '../../types';
import { PILLAR_CLUSTER_PAGES } from '../../data/topicalClusters';
import { SERVICE_SHOWCASE_ITEMS } from '../../data/serviceShowcase';
import { EvonixLogo } from '../EvonixLogo';
import posCounterImg from '../../assets/images/pos_counter_ui_1795293613062.jpg';
import posKhataImg from '../../assets/images/pos_khata_ui_1795293612761.jpg';
import posPharmacyImg from '../../assets/images/pos_pharmacy_ui_1795293612820.jpg';
import posGarmentsImg from '../../assets/images/pos_garments_ui_1795293612353.jpg';
import posWholesaleMobileImg from '../../assets/images/pos_wholesale_mobile_ui_1795293612468.jpg';

export type InternationalLandingId =
  | 'custom-software-development'
  | 'erp-pos-software'
  | 'web-ecommerce-development'
  | 'software-development-company-uae';

interface CapabilityCard {
  number: string;
  title: string;
  summary: string;
  deliverables: string[];
  featured?: boolean;
}

interface IndustryTrack {
  name: string;
  detail: string;
  highlight: string;
}

interface CaseStudyHighlight {
  region: string;
  clientType: string;
  title: string;
  metric: string;
  outcome: string;
}

interface FaqEntry {
  q: string;
  a: string;
}

interface RelatedServiceLink {
  pageId: NavPageId;
  subTarget?: string;
  href: string;
  label: string;
  note: string;
}

interface PosEditionItem {
  id: string;
  name: string;
  shortLabel: string;
  tagline: string;
  screenshot: string;
  screenshotAlt: string;
  highlights: string[];
}

export interface GeoRegionTemplateConfig {
  regionName: string;
  cities: string[];
  timezoneNote: string;
  complianceNote: string;
  localSectors: IndustryTrack[];
  directDeskNote: string;
}

interface LandingPageConfig {
  id: InternationalLandingId;
  canonicalPath: string;
  breadcrumbLabel: string;
  parentBreadcrumb?: { label: string; href: string; pageId: NavPageId };
  kicker: string;
  h1: string;
  lead: string;
  primaryCtaLabel: string;
  secondaryCta: { label: string; href: string; pageId: NavPageId; subTarget?: string };
  quoteSubject: string;
  whatsappMessage: string;
  keyStats: { value: string; label: string }[];
  capabilitiesTitle: string;
  capabilitiesLead: string;
  capabilities: CapabilityCard[];
  industriesTitle: string;
  industriesLead: string;
  industries: IndustryTrack[];
  caseStudiesTitle: string;
  caseStudies: CaseStudyHighlight[];
  faqs: FaqEntry[];
  relatedLinks: RelatedServiceLink[];
  geoConfig?: GeoRegionTemplateConfig;
}

const POS_EDITIONS: PosEditionItem[] = [
  {
    id: 'pharmacy',
    name: 'Pharmacy & Medical Stores',
    shortLabel: 'Pharmacy',
    tagline: 'Search by salt/formula, 35,500+ SKU catalog, FEFO expiry alerts, and box/strip/tablet conversion.',
    screenshot: posPharmacyImg,
    screenshotAlt: 'Evonix Hisaab Pro Pharmacy POS screen showing batch expiry alerts and strip pricing',
    highlights: [
      'FEFO batch & expiry alerts 90 days before expiry',
      'Instant search by generic salt or medicine formula',
      'Narcotic & controlled drug register with doctor log',
      'Split box, strip, and single tablet billing automatically',
    ],
  },
  {
    id: 'mobile',
    name: 'Mobile & Electronics Shops',
    shortLabel: 'Mobile & Electronics',
    tagline: 'Track every IMEI and serial number from supplier purchase to customer warranty slip.',
    screenshot: posWholesaleMobileImg,
    screenshotAlt: 'Evonix Hisaab Pro Mobile and Electronics POS screen with IMEI and serial number tracking',
    highlights: [
      'IMEI & serial number capture on purchase and sale',
      'PTA status notes, supplier warranty, and trade-in ledger',
      'Accessories barcode printing for chargers, cables, and covers',
      'Fast counter checkout with cash, bank transfer, and installment khata',
    ],
  },
  {
    id: 'garments',
    name: 'Garments & Footwear',
    shortLabel: 'Garments & Footwear',
    tagline: 'Size, color, and season barcode tags with fast return/exchange receipts.',
    screenshot: posGarmentsImg,
    screenshotAlt: 'Evonix Hisaab Pro Garments and Footwear POS interface with size and color matrix',
    highlights: [
      'Size, color, fabric, and article code variant matrix',
      'Thermal hang-tag barcode stickers printed in bulk',
      'Exchange vouchers and PIN-locked staff discounts',
      'Seasonal clearance stock and dead-stock aging reports',
    ],
  },
  {
    id: 'auto',
    name: 'Auto Spare Parts',
    shortLabel: 'Auto Spare Parts',
    tagline: 'OEM part numbers, compatible vehicle models, bin/rack locations, and workshop credit accounts.',
    screenshot: posCounterImg,
    screenshotAlt: 'Evonix Hisaab Pro Auto Spare Parts billing counter with OEM part search and multi-payment checkout',
    highlights: [
      'Search by OEM part number, alternate code, or vehicle model',
      'Shelf, rack, and bin location lookup for instant picking',
      'Mechanic and workshop monthly credit ledger (khata)',
      'Wholesale tier pricing for fleet and garage buyers',
    ],
  },
  {
    id: 'computer-it',
    name: 'Computer & IT Hardware',
    shortLabel: 'Computer & IT',
    tagline: 'Serial/warranty tracking, bulk container lot disaggregation, 80mm thermal billing, and unified Khata accounting.',
    screenshot: '/assets/aistudio/0000001_a8f9c796.png',
    screenshotAlt: 'Evonix Hisaab Pro Computer, IT and Printer Services real financial dashboard screenshot',
    highlights: [
      'Serial number & warranty lifecycle for laptops, PCs, and printers',
      'Bulk container & lot disaggregation with auto freight/unit-cost split',
      'Instant 80mm/58mm thermal POS receipts & 1-click WhatsApp PDF',
      'Unified Customer & Supplier Khata with daily cash closing reports',
    ],
  },
  {
    id: 'crockery',
    name: 'Crockery & Homeware',
    shortLabel: 'Crockery',
    tagline: 'Carton-to-piece stock conversion, gift set bundling, and breakage/damage adjustments.',
    screenshot: posKhataImg,
    screenshotAlt: 'Evonix Hisaab Pro Crockery and Retail ledger with digital khata and supplier balance view',
    highlights: [
      'Buy in master cartons and sell in sets, dozens, or single pieces',
      'Gift bundle and wedding set pricing with barcode stickers',
      'Breakage and transit damage adjustment ledger',
      'Supplier payable balance and payment schedule tracking',
    ],
  },
  {
    id: 'surgical-trade',
    name: 'Surgical & Trade Link',
    shortLabel: 'Surgical & Trade',
    tagline: 'Batch job cards, multi-currency proforma invoices, packing lists, and wholesale distribution ledgers.',
    screenshot: posKhataImg,
    screenshotAlt: 'Evonix Hisaab Pro Surgical and Wholesale Trade ledger screen',
    highlights: [
      'Export and wholesale multi-currency quotations (USD, GBP, EUR, AED)',
      'HS code mapping, carton packing lists, and batch traceability',
      'Party-wise ledger, partial shipments, and receivable aging',
      '100% offline Windows LAN database with encrypted daily backups',
    ],
  },
];

const DELIVERY_STEPS = [
  {
    step: '01',
    title: 'Scope & Planning',
    text: 'We map your daily workflows, team roles, and exact deliverables. You get a clear timeline and fixed budget before code starts.',
  },
  {
    step: '02',
    title: 'UI/UX Design',
    text: 'We design clean, fast screens for real operators and buyers. Every form, table, and checkout step is tested for zero friction.',
  },
  {
    step: '03',
    title: 'Agile Development',
    text: 'Weekly working builds you can click and test in your timezone. Clean TypeScript, .NET, or SQL code with automated backups.',
  },
  {
    step: '04',
    title: 'Deployment & Support',
    text: 'Full staff onboarding, data migration, and direct WhatsApp or phone support during business hours when you need help.',
  },
];

interface TimezoneCallRegion {
  id: 'uae' | 'uk' | 'usa' | 'pk';
  label: string;
  shortCode: string;
  utcOffset: string;
  overlapWindow: string;
  slots: { label: string; time: string }[];
}

const TIMEZONE_CALL_REGIONS: TimezoneCallRegion[] = [
  {
    id: 'uae',
    label: 'UAE & KSA',
    shortCode: 'GST',
    utcOffset: 'UTC+4',
    overlapWindow: '09:00 AM – 07:00 PM GST (Mon–Sat)',
    slots: [
      { label: 'Morning', time: '10:00 AM GST' },
      { label: 'Midday', time: '02:00 PM GST' },
      { label: 'Late Afternoon', time: '05:30 PM GST' },
    ],
  },
  {
    id: 'uk',
    label: 'United Kingdom',
    shortCode: 'GMT',
    utcOffset: 'UTC+0',
    overlapWindow: '08:00 AM – 03:30 PM GMT (Mon–Fri)',
    slots: [
      { label: 'Morning', time: '09:00 AM GMT' },
      { label: 'Midday', time: '11:30 AM GMT' },
      { label: 'Afternoon', time: '02:00 PM GMT' },
    ],
  },
  {
    id: 'usa',
    label: 'United States',
    shortCode: 'EST',
    utcOffset: 'UTC-5',
    overlapWindow: '08:00 AM – 12:30 PM EST (Mon–Fri)',
    slots: [
      { label: 'Early Desk', time: '08:30 AM EST' },
      { label: 'Mid-Morning', time: '10:00 AM EST' },
      { label: 'Noon Slot', time: '11:30 AM EST' },
    ],
  },
  {
    id: 'pk',
    label: 'Pakistan',
    shortCode: 'PKT',
    utcOffset: 'UTC+5',
    overlapWindow: '10:00 AM – 08:00 PM PKT (Mon–Sat)',
    slots: [
      { label: 'Morning', time: '11:00 AM PKT' },
      { label: 'Afternoon', time: '03:00 PM PKT' },
      { label: 'Evening', time: '06:30 PM PKT' },
    ],
  },
];

export const GEO_LANDING_CONFIGS: Record<'uae', GeoRegionTemplateConfig> = {
  uae: {
    regionName: 'United Arab Emirates (Dubai, Sharjah, Ajman & Abu Dhabi)',
    cities: ['Dubai', 'Sharjah', 'Ajman', 'Abu Dhabi'],
    timezoneNote: 'GST (UTC+4) daily overlap with direct WhatsApp, Zoom, and phone calls during UAE business hours.',
    complianceNote:
      'Built for UAE VAT 5% invoicing, bilingual English/Arabic receipts, and UAE Ministry of Finance 2027 PINT-AE Peppol E-Invoicing readiness.',
    directDeskNote:
      'Engineered by our Sialkot development team with full GCC timezone overlap—talk directly to engineers who understand UAE trading workflows.',
    localSectors: [
      {
        name: 'UAE Retail & General Trading',
        detail: 'Multi-branch offline-first POS, barcode inventory, UAE VAT 5% receipts, and supplier payable ledgers.',
        highlight: 'Dubai & Sharjah Retail',
      },
      {
        name: 'Auto Maintenance & Spare Parts',
        detail: 'OEM part lookup, garage job cards, vehicle history logs, and parts-counter thermal billing for Sharjah & Dubai workshops.',
        highlight: 'Automotive & Parts',
      },
      {
        name: 'Clinics, Pharmacies & Healthcare',
        detail: 'Patient appointment workflows, FEFO medicine batch tracking, insurance billing prep, and private on-premise records.',
        highlight: 'Healthcare & Clinics',
      },
      {
        name: 'UAE E-Commerce & B2B Portals',
        detail: 'Fast English/Arabic storefronts, COD + Stripe/Telr checkout, Aramex/Fetchr shipping feeds, and Google Search SEO.',
        highlight: 'E-Commerce Brands',
      },
    ],
  },
};

const LANDING_CONFIGS: Record<InternationalLandingId, LandingPageConfig> = {
  'custom-software-development': {
    id: 'custom-software-development',
    canonicalPath: '/services/custom-software-development',
    breadcrumbLabel: 'Custom Software Development',
    parentBreadcrumb: { label: 'Services', href: '/services', pageId: 'services' },
    kicker: 'Custom Software Engineering · UAE, UK, USA & Pakistan',
    h1: 'Custom Software Development for Growing Businesses Worldwide',
    lead: 'We build bespoke Windows desktop software, cloud SaaS platforms, and internal automation tools that fit your exact rules. No bloated templates and no monthly per-seat traps.',
    primaryCtaLabel: 'Get a Free Consultation',
    secondaryCta: {
      label: 'View Evonix Hisaab Pro ERP',
      href: '/services/erp-pos-software',
      pageId: 'erp-pos-software',
    },
    quoteSubject: 'Custom Software Development Inquiry',
    whatsappMessage:
      'Hello Evonix Technologies, I want to discuss a custom software project for my business.',
    keyStats: [
      { value: 'Sialkot HQ', label: 'Dedicated Engineering & ERP Team' },
      { value: '4 Regions', label: 'UAE, Saudi Arabia, UK & USA Delivery' },
      { value: '100% Owned', label: 'Clean Source Code & Data Ownership' },
      { value: '< 2 Hours', label: 'Direct Engineering Desk Response' },
    ],
    capabilitiesTitle: 'Tailored business software built around your workflow',
    capabilitiesLead:
      'Whether your team runs on Windows desktops, local factory networks, or multi-region cloud servers, we ship fast software that staff learn in one afternoon.',
    capabilities: [
      {
        number: '01',
        title: 'Bespoke Business Process Automation',
        summary:
          'Replace slow Excel sheets and WhatsApp chaos with one central system for orders, approvals, invoicing, and daily profit tracking.',
        deliverables: [
          'Custom role permissions and PIN-locked approvals',
          'Automated PDF invoicing, WhatsApp & email alerts',
          'Legacy Excel / Access database cleanup and import',
        ],
        featured: true,
      },
      {
        number: '02',
        title: 'Offline-First Windows Desktop Applications',
        summary:
          'Native Windows apps that run at zero latency on shop counters, clinics, and factory floors even when internet drops.',
        deliverables: [
          'Sub-second barcode, thermal printer & scale integration',
          'Local LAN multi-user sync with automated daily backups',
          'Zero forced cloud fees or vendor lock-in',
        ],
      },
      {
        number: '03',
        title: 'Cloud SaaS Platforms & B2B Portals',
        summary:
          'Scalable React, TypeScript, and Node/SQL web platforms built for multi-branch reporting, customer portals, and partner APIs.',
        deliverables: [
          'Multi-tenant dashboards and audit-ready activity logs',
          'REST APIs connecting ERPs, payment gateways, and couriers',
          'High-availability AWS / GCP deployment with CI/CD',
        ],
      },
      {
        number: '04',
        title: 'AI Tools & Document Workflow Systems',
        summary:
          'Practical AI automation for quote drafting, catalog search, invoice data extraction, and customer inquiry routing without leaking private data.',
        deliverables: [
          'Private company knowledge search across PDFs and catalogs',
          'WhatsApp Business API lead capture and CRM sync',
          'Automated packing list and compliance sheet generation',
        ],
      },
    ],
    industriesTitle: 'Industries we engineer software for',
    industriesLead:
      'Our engineers have built production systems across retail chains, clinics, distributors, and export factories across the GCC, UK, USA, and Pakistan.',
    industries: [
      {
        name: 'Retail & Multi-Branch Stores',
        detail: 'Fast barcode checkout, multi-unit stock conversion, branch transfers, and daily net profit ledgers.',
        highlight: 'Retail',
      },
      {
        name: 'Healthcare & Clinics',
        detail: 'Appointment desks, pharmacy FEFO expiry tracking, lab billing, and private patient record systems.',
        highlight: 'Healthcare',
      },
      {
        name: 'Wholesale & Distribution',
        detail: 'Party-wise credit limits, route salesman order apps, aging receivables, and supplier payable control.',
        highlight: 'Wholesale',
      },
      {
        name: 'Surgical & Manufacturing',
        detail: 'Raw material BOM tracking, artisan job cards, QC checks, HS codes, and export packing lists.',
        highlight: 'Manufacturing',
      },
      {
        name: 'Logistics & Supply Chain',
        detail: 'CBM carton calculators, shipment manifests, barcode carton labels, and real-time dispatch tracking.',
        highlight: 'Logistics',
      },
      {
        name: 'Timezone-Aligned Global Teams',
        detail: 'Daily overlap for UAE (GST), Saudi Arabia (AST), UK (GMT/BST), and US Eastern mornings with weekly live demos.',
        highlight: 'UAE · KSA · UK · USA',
      },
    ],
    caseStudiesTitle: 'Recent custom software outcomes',
    caseStudies: [
      {
        region: 'Dubai & Sharjah, UAE',
        clientType: 'Multi-Branch Auto Parts Distributor',
        title: 'Unified OEM Inventory & Counter Billing Engine',
        metric: '42% Faster Counter Checkout',
        outcome:
          'Replaced three disconnected spreadsheets with one LAN + branch-synced Windows ERP covering 28,000 OEM SKUs and workshop credit accounts.',
      },
      {
        region: 'Sialkot Export Hub',
        clientType: 'Surgical Instruments Manufacturer',
        title: 'Job-Card Production & Export Packing List ERP',
        metric: 'Zero Missing Batch Lots in 18 Months',
        outcome:
          'Tracked raw steel issuance, polishing stages, CE/UKCA lot numbers, and multi-currency commercial invoices in one offline-ready platform.',
      },
      {
        region: 'London, UK',
        clientType: 'B2B Apparel Wholesale Portal',
        title: 'Custom Trade Ordering & VAT Reverse Charge Portal',
        metric: '3.2x Faster Wholesale Reorders',
        outcome:
          'Built a fast trade portal with tiered buyer pricing, live stock feeds, and automated HMRC-compliant PDF invoices.',
      },
    ],
    faqs: [
      {
        q: 'Do we get full ownership of the custom software source code?',
        a: 'Yes. Once your project milestones are completed, you receive full intellectual property and source code ownership with zero ongoing license lock-in.',
      },
      {
        q: 'How do you handle timezone collaboration for UAE, Saudi Arabia, UK, and USA clients?',
        a: 'Our engineering team overlaps full UAE and Saudi business hours (UTC+4 / UTC+3), UK morning-to-afternoon hours, and US East Coast mornings for live sprint reviews and WhatsApp/Zoom support.',
      },
      {
        q: 'Can you build software that works offline and syncs later?',
        a: 'Yes. Offline-first architecture is our specialty. Your counters, clinics, or factory terminals keep running at full speed during internet drops and sync cleanly when online.',
      },
      {
        q: 'How long does a typical custom software build take?',
        a: 'Focused internal tools and MVP portals launch in 4 to 6 weeks. Larger multi-branch ERPs and SaaS platforms ship in phased 2-week milestones so your team starts testing early.',
      },
    ],
    relatedLinks: [
      {
        pageId: 'erp-pos-software',
        href: '/services/erp-pos-software',
        label: 'Evonix Hisaab Pro ERP & Offline POS',
        note: 'Ready-to-deploy offline ERP for 7 retail and trade editions',
      },
      {
        pageId: 'web-ecommerce-development',
        href: '/services/web-ecommerce-development',
        label: 'Custom Web & E-Commerce Development',
        note: 'Fast SEO-first corporate sites and online stores',
      },
      {
        pageId: 'software-development-company-uae',
        href: '/software-development-company-uae',
        label: 'UAE Software Development Partner',
        note: 'Dedicated support for Dubai, Sharjah, Ajman & Abu Dhabi',
      },
    ],
  },

  'erp-pos-software': {
    id: 'erp-pos-software',
    canonicalPath: '/services/erp-pos-software',
    breadcrumbLabel: 'ERP & Offline POS Software',
    parentBreadcrumb: { label: 'Services', href: '/services', pageId: 'services' },
    kicker: 'Flagship Product · Evonix Hisaab Pro',
    h1: 'Evonix Hisaab Pro — Offline-First ERP & Point of Sale (POS) Software',
    lead: 'Fast Windows ERP and POS software built for pharmacies, mobile shops, garments, auto spare parts, and retail chains. Zero internet freeze, instant thermal receipts, and complete multi-ledger accounting.',
    primaryCtaLabel: 'Book Live Demo & Free Trial',
    secondaryCta: {
      label: 'View Pakistan POS Pricing Plans',
      href: '#hisaab-pro-pricing',
      pageId: 'erp-pos-software',
    },
    quoteSubject: 'Evonix Hisaab Pro — Live Demo & Free Trial Request',
    whatsappMessage:
      'Hello Evonix Technologies, I want to book a live demo and 15-day free trial of Evonix Hisaab Pro ERP/POS software.',
    keyStats: [
      { value: '100% Offline', label: 'Works Without Internet Freeze' },
      { value: '7 Editions', label: 'Industry-Specific Workflows' },
      { value: '80mm / 4x6', label: 'Thermal Receipt & Barcode Print' },
      { value: 'Auto Backup', label: 'Daily Local & USB Data Safety' },
    ],
    capabilitiesTitle: 'Core advantages that keep counters moving',
    capabilitiesLead:
      'Cloud POS apps stall when Wi-Fi drops and charge monthly fees forever. Evonix Hisaab Pro runs natively on Windows PCs and local shop networks with instant speed.',
    capabilities: [
      {
        number: '01',
        title: '100% Offline Engine with Instant Thermal Printing',
        summary:
          'Scan barcodes, split cash/card/bank/khata payments, and print 80mm thermal receipts in under one second with zero internet required.',
        deliverables: [
          'Works with Epson, Xprinter, Black Copper & Rongta printers',
          'Auto cash-drawer (galla) kick and barcode label printing',
          'Multi-counter LAN sync inside your shop or warehouse',
        ],
        featured: true,
      },
      {
        number: '02',
        title: 'Batch, Expiry & IMEI Serial Tracking',
        summary:
          'Built-in controls for regulated pharmacies, mobile shops, and computer stores so no expired pack or untracked serial ever slips through.',
        deliverables: [
          'FEFO expiry warnings 90, 60, and 30 days ahead',
          'IMEI & serial verification on purchase, sale, and returns',
          'Multi-unit stock: cartons in, strips or pieces out',
        ],
      },
      {
        number: '03',
        title: 'Multi-Ledger Accounting & Digital Khata',
        summary:
          'Track customer credit (udhaar), supplier payables, daily shop expenses, and exact net profit every evening in one screen.',
        deliverables: [
          'One-click WhatsApp payment reminders for overdue accounts',
          'PIN-locked cashier refunds, discounts, and void logs',
          'Daily Galla closing report with cash vs. system reconciliation',
        ],
      },
      {
        number: '04',
        title: 'Automated Daily Backups & Tax Readiness',
        summary:
          'Your business database stays on your own hardware with silent daily backups and clean FBR / UAE VAT 5% tax invoice formatting.',
        deliverables: [
          'Automatic encrypted backup to secondary drive or USB',
          'Bulk Excel product & opening stock import during setup',
          'Optional FBR Tier-1 QR and UAE VAT 5% receipt templates',
        ],
      },
    ],
    industriesTitle: '7 dedicated editions inside Evonix Hisaab Pro',
    industriesLead:
      'Select your business type below to inspect the live interface and edition-specific modules.',
    industries: [],
    caseStudiesTitle: 'Verified retail & wholesale deployments',
    caseStudies: [
      {
        region: 'Sialkot & Gujranwala',
        clientType: 'High-Volume Retail Pharmacy',
        title: '35,500+ SKU Formula Search & FEFO Expiry Control',
        metric: '68% Drop in Expired Stock Loss',
        outcome:
          'Counter staff locate medicines by generic salt in 2 seconds and receive automated 90-day near-expiry alerts before stock turns dead.',
      },
      {
        region: 'Sharjah, UAE',
        clientType: 'Auto Spare Parts & Workshop Counter',
        title: 'Multi-Counter LAN Billing & Workshop Credit Ledger',
        metric: 'Zero Billing Downtime in 24 Months',
        outcome:
          'Connected three parts counters on local LAN with OEM alternate part lookup, bilingual VAT invoices, and monthly garage statements.',
      },
      {
        region: 'Lahore & Sialkot',
        clientType: 'Garments & Footwear Retail Outlet',
        title: 'Size/Color Barcode Tagging & PIN-Locked Returns',
        metric: '15 Min Evening Galla Closing',
        outcome:
          'Replaced manual receipt books with thermal hang-tags, instant size-stock checks, and daily net profit reports locked to the owner.',
      },
    ],
    faqs: [
      {
        q: 'Does Evonix Hisaab Pro require internet to bill customers?',
        a: 'No. Evonix Hisaab Pro is 100% offline-first. Barcode scanning, thermal receipt printing, inventory updates, and customer khata run directly on your Windows PC or shop LAN without internet.',
      },
      {
        q: 'What is included in the Rs 38,000 Business Lifetime License vs Rs 15,000 Yearly Plan?',
        a: 'The Yearly Plan (Rs 15,000/yr) covers 1 Windows PC, unlimited invoices & SKUs, offline POS billing, thermal receipt & barcode printing, daily auto-backup, and support. The Business Lifetime License (Rs 38,000 one-time) unlocks multi-counter LAN networking (up to 3 PCs), role-based staff audit logs, WhatsApp invoice PDF sharing, and zero recurring software fees.',
      },
      {
        q: 'Can you import our existing product list from Excel or another POS?',
        a: 'Yes. Our onboarding team imports your existing Excel sheets, barcodes, stock quantities, and opening customer/supplier balances so you go live quickly without re-typing.',
      },
      {
        q: 'Does it support multiple counters and staff permissions?',
        a: 'Yes. You can connect multiple Windows counters over your local shop LAN and assign strict roles for Cashier, Store Helper, Manager (PIN-locked refunds), and Owner.',
      },
      {
        q: 'Which thermal printers and barcode scanners work with Evonix Hisaab Pro?',
        a: 'All standard 80mm and 58mm thermal receipt printers (USB, LAN, Bluetooth — including Epson, Xprinter, Rongta, and Bixolon) plus 1D/2D USB or wireless barcode scanners and ZPL/TSPL label printers work out of the box.',
      },
      {
        q: 'Is there a free trial before purchasing a license?',
        a: 'Yes. We provide a live guided demo and a 15-day full evaluation trial on your shop computer before you commit to a yearly or one-time lifetime license.',
      },
    ],
    relatedLinks: [
      {
        pageId: 'topical-cluster',
        subTarget: 'evonix-hisaab-pro',
        href: '/evonix-hisaab-pro',
        label: 'Evonix Hisaab Pro — Product Tour & Windows Editions',
        note: 'Explore offline Windows billing, khata ledgers, and pharmacy/retail modules',
      },
      {
        pageId: 'fbr-tier1-pos-checker',
        href: '/tools/fbr-tier1-pos-checker',
        label: 'Free FBR Tier-1 POS Checker (Pakistan)',
        note: 'Check 1,000 sq ft, Rs 1.2M electricity & plaza rules in 30 seconds',
      },
      {
        pageId: 'software-development-company-uae',
        href: '/software-development-company-uae',
        label: 'UAE Software & POS Solutions',
        note: 'Dubai & Sharjah VAT-ready POS and PINT-AE ERP systems',
      },
    ],
  },

  'web-ecommerce-development': {
    id: 'web-ecommerce-development',
    canonicalPath: '/services/web-ecommerce-development',
    breadcrumbLabel: 'Web & E-Commerce Development',
    parentBreadcrumb: { label: 'Services', href: '/services', pageId: 'services' },
    kicker: 'Web & E-Commerce Agency · UAE, UK, USA & Pakistan',
    h1: 'High-Converting Web & E-Commerce Development',
    lead: 'We build fast corporate websites and custom e-commerce stores engineered for Core Web Vitals speed, clean Google Search rankings, and real sales inquiries.',
    primaryCtaLabel: 'Get a Free Consultation',
    secondaryCta: {
      label: 'View Client Portfolio',
      href: '/portfolio',
      pageId: 'portfolio',
    },
    quoteSubject: 'Web & E-Commerce Development Inquiry',
    whatsappMessage:
      'Hello Evonix Technologies, I want a quote for a custom business website or e-commerce store.',
    keyStats: [
      { value: '95+ Score', label: 'Core Web Vitals Speed Target' },
      { value: 'SEO-First', label: 'Semantic HTML & Clean Schema' },
      { value: 'Mobile 100%', label: 'Zero Overflow Vertical Grids' },
      { value: 'Multi-Currency', label: 'AED, SAR, GBP, USD & PKR Ready' },
    ],
    capabilitiesTitle: 'Web platforms engineered to rank and convert',
    capabilitiesLead:
      'Slow themes lose buyers before the hero loads. Every site we ship uses lean frontend bundles, clean URLs, and clear lead funnels.',
    capabilities: [
      {
        number: '01',
        title: 'Custom Corporate & B2B Websites',
        summary:
          'Authoritative business websites for exporters, agencies, clinics, and trading houses built to win international buyer trust on the first visit.',
        deliverables: [
          'Editorial typography and clean mobile-first grids',
          'Direct WhatsApp, quote modal, and CRM lead routing',
          'Multi-language ready (English & Arabic RTL support)',
        ],
        featured: true,
      },
      {
        number: '02',
        title: 'B2B & B2C E-Commerce Platforms',
        summary:
          'Custom online stores with fast product filtering, variant pricing, checkout optimization, and live ERP/POS stock sync.',
        deliverables: [
          'Stripe, Telr, PayFast, COD & bank transfer checkout',
          'Wholesale tiered pricing, MOQ rules & instant PDF quotes',
          'Automated inventory sync with Evonix Hisaab Pro POS',
        ],
      },
      {
        number: '03',
        title: 'Technical SEO Architecture',
        summary:
          'Clean canonical URLs, pre-rendered HTML pages, XML sitemaps, and valid Schema.org structured data built straight into the codebase.',
        deliverables: [
          'Unique meta titles, descriptions & single H1 per route',
          'Head-only Organization, Service, Product & FAQ JSON-LD',
          'Internal linking structure engineered for Google Sitelinks',
        ],
      },
      {
        number: '04',
        title: 'Core Web Vitals & Conversion UI/UX',
        summary:
          'Sub-second Largest Contentful Paint, zero layout shift, and clear buyer journeys that turn search clicks into phone calls and orders.',
        deliverables: [
          'Optimized WebP/JPEG assets and route-level code splitting',
          'Zero intrusive popups or bloated third-party scripts',
          'Analytics, Search Console & conversion event tracking',
        ],
      },
    ],
    industriesTitle: 'Web & e-commerce tracks we deliver',
    industriesLead:
      'Built for businesses targeting local GCC/Pakistan buyers as well as global UK, EU, and USA B2B procurement teams.',
    industries: [
      {
        name: 'Export & Manufacturing Catalogs',
        detail: 'High-resolution OEM product showcases with instant RFQ quote baskets and HS code details.',
        highlight: 'B2B Export',
      },
      {
        name: 'Direct-to-Consumer Online Stores',
        detail: 'Fast mobile shopping carts, promo codes, courier integration, and abandoned-cart recovery.',
        highlight: 'D2C Retail',
      },
      {
        name: 'UAE & GCC Corporate Portals',
        detail: 'Bilingual English/Arabic corporate sites engineered for Dubai, Sharjah, and Riyadh search visibility.',
        highlight: 'GCC Corporate',
      },
      {
        name: 'Service Agencies & Clinics',
        detail: 'Local SEO landing pages, transparent service pricing tables, and instant appointment booking.',
        highlight: 'Lead Generation',
      },
    ],
    caseStudiesTitle: 'Web speed and conversion benchmarks',
    caseStudies: [
      {
        region: 'Dubai, UAE',
        clientType: 'Commercial Contracting & Trading Firm',
        title: 'Bilingual Corporate Website & Technical SEO Overhaul',
        metric: '+140% Qualified Inbound Inquiries in 6 Months',
        outcome:
          'Rebuilt a slow legacy site into a clean editorial architecture with sub-1.5s mobile loads and structured local service landing pages.',
      },
      {
        region: 'Sialkot & UK',
        clientType: 'Custom Sportswear & Leather Exporter',
        title: 'B2B Catalog & Instant Sample Inquiry Portal',
        metric: 'Page-1 Google Rankings for 14 Export Terms',
        outcome:
          'Structured clean category URLs, fast product galleries, and direct WhatsApp RFQ capture for UK and EU wholesale buyers.',
      },
      {
        region: 'Karachi & Lahore',
        clientType: 'Specialty Retail Brand',
        title: 'Omnichannel E-Commerce Store + Offline POS Sync',
        metric: '38% Higher Mobile Checkout Completion',
        outcome:
          'Connected online orders directly to store inventory so sold-out sizes never get double-booked during weekend sales.',
      },
    ],
    faqs: [
      {
        q: 'Do you build custom React/Next.js websites or template WordPress sites?',
        a: 'We specialize in custom high-speed React, TypeScript, and modern headless/e-commerce architectures that pass Core Web Vitals out of the box and avoid bloated plugin security risks.',
      },
      {
        q: 'Will my website be ready for Google Search indexing on day one?',
        a: 'Yes. Every page ships with clean URLs, unique meta titles and descriptions, semantic headings, compressed images, XML sitemap support, and valid Schema.org JSON-LD inside the page head.',
      },
      {
        q: 'Can you connect my online store with offline POS inventory?',
        a: 'Yes. We can integrate your e-commerce store with Evonix Hisaab Pro or your existing ERP so stock levels and orders stay synced.',
      },
      {
        q: 'What is the turnaround time for a business website or e-commerce store?',
        a: 'Corporate websites typically launch in 2 to 3 weeks. Full custom e-commerce stores with payment gateways and catalog import launch in 4 to 6 weeks.',
      },
    ],
    relatedLinks: [
      {
        pageId: 'custom-software-development',
        href: '/services/custom-software-development',
        label: 'Custom Software Development',
        note: 'Bespoke web applications, portals, and workflow automation',
      },
      {
        pageId: 'erp-pos-software',
        href: '/services/erp-pos-software',
        label: 'Evonix Hisaab Pro ERP & POS',
        note: 'Connect your store with offline-first retail inventory',
      },
      {
        pageId: 'software-development-company-uae',
        href: '/software-development-company-uae',
        label: 'Software & Web Partner in UAE',
        note: 'Dedicated web & ERP delivery for Dubai and Sharjah firms',
      },
    ],
  },

  'software-development-company-uae': {
    id: 'software-development-company-uae',
    canonicalPath: '/software-development-company-uae',
    breadcrumbLabel: 'UAE Software Development',
    kicker: 'United Arab Emirates · Dubai, Sharjah, Ajman & Abu Dhabi',
    h1: 'Custom Software, ERP & Web Development Solutions for UAE Businesses',
    lead: 'Looking for a reliable software, POS, or web development partner in Dubai, Sharjah, or Abu Dhabi? Evonix Technologies delivers custom ERP, Evonix Hisaab Pro POS, and fast websites for UAE businesses.',
    primaryCtaLabel: 'Book UAE Consultation Call',
    secondaryCta: {
      label: 'View Evonix Hisaab Pro ERP',
      href: '/services/erp-pos-software',
      pageId: 'erp-pos-software',
    },
    quoteSubject: 'UAE Software / ERP / Web Project Inquiry (Dubai & Sharjah)',
    whatsappMessage:
      'Hello Evonix Technologies, I am contacting from the UAE and want to book a consultation call for software, ERP/POS, or web development.',
    keyStats: [
      { value: 'VAT 5%', label: 'UAE Tax & Bilingual Receipt Support' },
      { value: 'UTC+4', label: 'Full GCC Business Hours Overlap' },
      { value: 'PINT-AE', label: '2027 UAE E-Invoicing Readiness' },
      { value: '4 Emirates', label: 'Dubai, Sharjah, Ajman & Abu Dhabi' },
    ],
    capabilitiesTitle: 'Software & digital systems built for UAE operating standards',
    capabilitiesLead:
      'Clean custom architecture and responsive delivery—giving UAE trading companies, clinics, and brands reliable software without agency overhead.',
    capabilities: [
      {
        number: '01',
        title: 'Custom ERP & Offline-First POS for UAE Trading',
        summary:
          'Deploy Evonix Hisaab Pro or tailored multi-branch ERPs built for fast counter billing, warehouse transfers, and UAE VAT 5% tax invoicing.',
        deliverables: [
          'English & Arabic bilingual thermal receipts and A4 invoices',
          'UAE Ministry of Finance 2027 PINT-AE XML readiness roadmap',
          'Multi-currency AED / USD / SAR supplier and customer ledgers',
        ],
        featured: true,
      },
      {
        number: '02',
        title: 'High-Speed UAE Corporate & E-Commerce Websites',
        summary:
          'SEO-engineered websites and online stores designed to rank across Dubai, Sharjah, and Abu Dhabi search results.',
        deliverables: [
          'Fast mobile storefronts with Telr, Stripe, Tabby & COD flows',
          'Clean English/Arabic RTL support and local UAE schema',
          'Direct WhatsApp Business lead capture for instant sales calls',
        ],
      },
      {
        number: '03',
        title: 'Auto Maintenance, Spare Parts & Clinic Software',
        summary:
          'Purpose-built software for Sharjah and Dubai workshops, spare-parts counters, and private medical clinics.',
        deliverables: [
          'OEM part number cross-reference and bin location lookup',
          'Vehicle job cards, mechanic commissions & service history',
          'Clinic appointments, pharmacy FEFO expiry & billing records',
        ],
      },
      {
        number: '04',
        title: 'AI Workflow & WhatsApp Business Automation',
        summary:
          'Automate customer quote responses, invoice reminders, and internal catalog queries across your UAE sales team.',
        deliverables: [
          'Automated WhatsApp quote intake and CRM lead assignment',
          'Smart internal search over SKU catalogs and price lists',
          'Private hosting options with strict data security controls',
        ],
      },
    ],
    industriesTitle: 'Core UAE industries we serve across Dubai, Sharjah, Ajman & Abu Dhabi',
    industriesLead:
      'Every solution is built around real GCC payment, tax, and counter workflows.',
    industries: GEO_LANDING_CONFIGS.uae.localSectors,
    caseStudiesTitle: 'UAE project highlights',
    caseStudies: [
      {
        region: 'Dubai & Sharjah',
        clientType: 'General Trading & Spare Parts Group',
        title: 'Multi-Branch Offline POS + VAT 5% Accounting ERP',
        metric: '3 Branches Synced · Zero Counter Downtime',
        outcome:
          'Eliminated daily Excel consolidation across Dubai and Sharjah showrooms with real-time stock transfers and audit-ready VAT reports.',
      },
      {
        region: 'Dubai Marina & Business Bay',
        clientType: 'B2B Services & E-Commerce Brand',
        title: 'High-Speed Bilingual Website & WhatsApp Lead Funnel',
        metric: '+115% Organic UAE Inquiries in 5 Months',
        outcome:
          'Replaced a heavy template website with a 96+ Core Web Vitals architecture tailored for Dubai commercial search intent.',
      },
      {
        region: 'Ajman & Abu Dhabi',
        clientType: 'Specialty Medical & Pharmacy Operator',
        title: 'FEFO Batch Expiry & Supplier Reconciliation System',
        metric: 'Zero Compliance Audit Errors',
        outcome:
          'Automated batch expiry alerts, narcotic log tracking, and daily shift cash reconciliation across all counters.',
      },
    ],
    faqs: [
      {
        q: 'Do you support businesses in Dubai, Sharjah, Ajman, and Abu Dhabi directly?',
        a: 'Yes. Our engineering team operates in full GCC business hours (UTC+4) with direct WhatsApp, phone, and Zoom consultations for businesses across all UAE emirates.',
      },
      {
        q: 'Are your ERP and POS systems ready for UAE VAT 5% and 2027 E-Invoicing?',
        a: 'Yes. Our billing engines generate UAE VAT 5% compliant tax invoices with TRN fields and structured data exports engineered for the UAE Ministry of Finance 2027 Peppol PINT-AE e-invoicing rollout.',
      },
      {
        q: 'Can you migrate our existing data from Tally, QuickBooks, or Excel?',
        a: 'Yes. We handle structured data cleanup and migration for product catalogs, OEM part numbers, customer/supplier balances, and opening inventory before go-live.',
      },
      {
        q: 'How quickly can we start a consultation call for our UAE project?',
        a: 'Message us on WhatsApp or submit a consultation request—our engineering desk replies during business hours to schedule a technical call in UAE time.',
      },
    ],
    relatedLinks: [
      {
        pageId: 'uae-einvoicing-2027-checker',
        href: '/tools/uae-einvoicing-2027-checker',
        label: 'Free UAE E-Invoicing 2027 Readiness Checker',
        note: 'Check your Phase 1/2 deadline, PINT-AE XML gaps & AED fine risk',
      },
      {
        pageId: 'erp-pos-software',
        href: '/services/erp-pos-software',
        label: 'Evonix Hisaab Pro ERP & POS',
        note: '7 offline-first POS editions for retail and trading counters',
      },
      {
        pageId: 'web-ecommerce-development',
        href: '/services/web-ecommerce-development',
        label: 'Web & E-Commerce Development',
        note: 'SEO-first corporate sites and high-converting online stores',
      },
    ],
    geoConfig: GEO_LANDING_CONFIGS.uae,
  },
};

export interface InternationalServiceLandingPageProps {
  pageId: InternationalLandingId;
  onNavigatePage: (page: NavPageId, subTarget?: string) => void;
  onOpenQuote: (serviceName?: string) => void;
}

export const InternationalServiceLandingPage: React.FC<InternationalServiceLandingPageProps> = ({
  pageId,
  onNavigatePage,
  onOpenQuote,
}) => {
  const config = LANDING_CONFIGS[pageId];
  const [selectedEditionId, setSelectedEditionId] = useState<string>(POS_EDITIONS[0].id);
  const [selectedRegionId, setSelectedRegionId] = useState<TimezoneCallRegion['id']>('uae');
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number>(0);

  // Merged One-Time vs Monthly Cloud POS Savings Calculator state
  const [cloudMonthlyFee, setCloudMonthlyFee] = useState<number>(4000);
  const [counterCount, setCounterCount] = useState<number>(1);
  const [calcYears, setCalcYears] = useState<number>(3);

  const cloudTotalPkr = cloudMonthlyFee * counterCount * 12 * calcYears;
  const extraLanCounters = Math.max(0, counterCount - 2);
  const evonixLifetimePkr = 38000 + extraLanCounters * 8000;
  const evonixYearlyPkr = 15000 * counterCount * calcYears;
  const lifetimeSavingsPkr = Math.max(0, cloudTotalPkr - evonixLifetimePkr);
  const breakEvenMonths = Math.max(
    1,
    Math.ceil(evonixLifetimePkr / Math.max(1, cloudMonthlyFee * counterCount))
  );

  const activeEdition = POS_EDITIONS.find((ed) => ed.id === selectedEditionId) || POS_EDITIONS[0];
  const activeRegion =
    TIMEZONE_CALL_REGIONS.find((r) => r.id === selectedRegionId) || TIMEZONE_CALL_REGIONS[0];
  const activeSlot = activeRegion.slots[selectedSlotIdx] || activeRegion.slots[0];

  const whatsappHref = `https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(
    `${config.whatsappMessage} [Page: ${config.canonicalPath}]`
  )}`;

  const slotWhatsappHref = `https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(
    `Hello Evonix Technologies, I would like to book a 15-minute architecture call (${activeRegion.label} — ${activeSlot.time}) regarding ${config.breadcrumbLabel}. [Page: ${config.canonicalPath}]`
  )}`;

  return (
    <div className="bg-white text-slate-900 font-sans">
      {/* 1. Breadcrumb Bar */}
      <div className="bg-[#FAFAF9] border-b border-[#E5E7EB] pt-24 pb-4 px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="max-w-7xl mx-auto flex flex-wrap items-center gap-2 text-xs text-slate-500"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePage('home');
            }}
            className="hover:text-[#C81E1E] transition-colors cursor-pointer"
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          {config.parentBreadcrumb && (
            <>
              <a
                href={config.parentBreadcrumb.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage(config.parentBreadcrumb!.pageId);
                }}
                className="hover:text-[#C81E1E] transition-colors cursor-pointer"
              >
                {config.parentBreadcrumb.label}
              </a>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span className="font-semibold text-slate-900">{config.breadcrumbLabel}</span>
        </nav>
      </div>

      {/* 2. Hero Section */}
      <section className="bg-white border-b border-[#E5E7EB] py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-5 text-left">
              <p className="text-xs font-semibold text-[#C81E1E]">{config.kicker}</p>
              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-slate-900 tracking-tight leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                {config.h1}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {config.lead}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenQuote(config.quoteSubject)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{config.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-[#FAFAF9] text-slate-900 border border-[#E5E7EB] font-semibold text-sm transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-4 h-4 text-[#C81E1E]" />
                  <span>WhatsApp Desk</span>
                </a>

                <a
                  href={config.secondaryCta.href}
                  onClick={(e) => {
                    e.preventDefault();
                    if (config.secondaryCta.href.startsWith('#')) {
                      const targetEl = document.getElementById(config.secondaryCta.href.slice(1));
                      if (targetEl) {
                        targetEl.scrollIntoView({ behavior: 'smooth' });
                        return;
                      }
                    }
                    onNavigatePage(config.secondaryCta.pageId, config.secondaryCta.subTarget);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-semibold text-slate-700 hover:text-[#C81E1E] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{config.secondaryCta.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Right Brand & Trust Summary Card (Original Logo Preserved) */}
            <div className="lg:col-span-4 bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-6 space-y-5 text-left">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB]">
                <EvonixLogo size="sm" forceTheme="light" />
                <span className="font-mono text-[11px] text-slate-500">Sialkot · UAE</span>
              </div>

              <div className="space-y-2.5 text-xs text-slate-700">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                  <span>Direct senior engineers—no account-manager handoffs.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                  <span>Direct reply during UAE, UK &amp; PK business hours.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Globe className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                  <span>Serving UAE, Saudi Arabia, UK, USA &amp; Pakistan.</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E7EB] space-y-1">
                <p className="text-xs font-semibold text-slate-900">
                  Got a question? Call or WhatsApp our Sialkot desk during business hours.
                </p>
                <a
                  href={`tel:${COMPANY_INFO.contact.phoneRaw}`}
                  className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[#C81E1E] hover:underline"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{COMPANY_INFO.contact.phoneDisplay}</span>
                </a>
                <div>
                  <a
                    href={`mailto:${COMPANY_INFO.contact.emails.support}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-[#C81E1E] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#C81E1E]" />
                    <span>Support: {COMPANY_INFO.contact.emails.support}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Proof / KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-12 pt-10 border-t border-[#E5E7EB]">
            {config.keyStats.map((stat) => (
              <div
                key={stat.label}
                className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-4 sm:p-5 text-left"
              >
                <div className="font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-600 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Asymmetric Core Capabilities Grid */}
      <section className="bg-[#FAFAF9] border-b border-[#E5E7EB] py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-2xl space-y-2.5 text-left">
            <p className="text-xs font-semibold text-[#C81E1E]">01 · Core Capabilities</p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              {config.capabilitiesTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {config.capabilitiesLead}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {config.capabilities.map((cap, idx) => (
              <div
                key={cap.number}
                className={`bg-white border border-[#E5E7EB] rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-5 text-left ${
                  idx === 0 || idx === 3 ? 'lg:col-span-7' : 'lg:col-span-5'
                }`}
              >
                <div className="space-y-3">
                  <div className="font-mono text-xs text-slate-400 tabular-nums">
                    {cap.number}.
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
                    {cap.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{cap.summary}</p>
                </div>

                <ul className="space-y-2 pt-4 border-t border-[#E5E7EB]">
                  {cap.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                      <Check className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4A. ERP & POS Dedicated 7-Edition Interactive Showcase + Real UI Screenshots */}
      {pageId === 'erp-pos-software' && (
        <section className="bg-white border-b border-[#E5E7EB] py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 text-left">
              <div className="max-w-2xl space-y-2.5">
                <p className="text-xs font-semibold text-[#C81E1E]">
                  02 · 7 Industry Editions · Real Interface Previews
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                  {config.industriesTitle}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {config.industriesLead}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                  <WifiOff className="w-3.5 h-3.5 text-[#C81E1E]" />
                  <span>100% Offline</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                  <Printer className="w-3.5 h-3.5 text-[#C81E1E]" />
                  <span>80mm Thermal</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                  <HardDrive className="w-3.5 h-3.5 text-[#C81E1E]" />
                  <span>Daily Auto Backup</span>
                </span>
              </div>
            </div>

            {/* Interactive Segmented Edition Selector */}
            <div
              role="tablist"
              aria-label="Evonix Hisaab Pro Industry Editions"
              className="flex flex-wrap items-center gap-2 p-1.5 bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl"
            >
              {POS_EDITIONS.map((ed) => {
                const isActive = ed.id === activeEdition.id;
                return (
                  <button
                    key={ed.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedEditionId(ed.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[#C81E1E] text-white'
                        : 'text-slate-700 hover:text-slate-900 hover:bg-white'
                    }`}
                  >
                    {ed.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Active Edition Details + Real 16:9 Screenshot */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-6 sm:p-8">
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6 text-left">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                    <Barcode className="w-4 h-4 text-[#C81E1E]" />
                    <span>Evonix Hisaab Pro Edition</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
                    {activeEdition.name}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{activeEdition.tagline}</p>

                  <ul className="space-y-2.5 pt-3 border-t border-[#E5E7EB]">
                    {activeEdition.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800">
                        <Check className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {activeEdition.id === 'computer-it' ? (
                    <a
                      href="/services/erp-pos-software/computer-it-printers"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigatePage('hisaab-pro-computer-it');
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>View 5 Real Screens &amp; 15-Day Trial</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenQuote(`Evonix Hisaab Pro — ${activeEdition.name} Demo`)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Book {activeEdition.shortLabel} Demo</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                  <a
                    href="/services/erp-pos-software/computer-it-printers"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePage('hisaab-pro-computer-it');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#C81E1E] text-slate-800 hover:text-[#C81E1E] font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap"
                  >
                    <span>Computer &amp; IT Full Showcase</span>
                  </a>
                  <a
                    href="#hisaab-pro-pricing"
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById('hisaab-pro-pricing');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-slate-300 text-slate-800 font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap"
                  >
                    <span>See License Pricing</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-between gap-3">
                <div className="rounded-xl overflow-hidden border border-[#E5E7EB] bg-white aspect-video">
                  <img
                    src={activeEdition.screenshot}
                    alt={activeEdition.screenshotAlt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{activeEdition.screenshotAlt}</span>
                  <span className="font-mono">Windows 10 / 11 · LAN Ready</span>
                </div>
              </div>
            </div>

            {/* Consolidated Pakistan POS Pricing & One-Time vs Cloud Savings Calculator */}
            <div id="hisaab-pro-pricing" className="pt-8 border-t border-[#E5E7EB] space-y-8 text-left">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="max-w-2xl space-y-2">
                  <p className="text-xs font-semibold text-[#C81E1E]">
                    Transparent Licensing · No Monthly Per-Seat Traps
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                    Evonix Hisaab Pro POS Pricing &amp; Lifetime Plans
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Start with a 15-day free evaluation on your own shop PC, pick Starter Yearly for single counters, or own Business Lifetime outright with one-time licensing.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
                {[
                  {
                    tier: 'Free Trial',
                    subtitle: '15-Day Full Evaluation',
                    priceLabel: 'Rs 0',
                    priceNote: 'For 15 Days',
                    description: 'Test full offline POS billing, product search, and Digital Khata on your own shop PC before buying.',
                    features: ['100% Offline Windows POS', 'Up to 500 Products', '1 PC / 1 User', 'Digital Khata & Billing', 'Local Backup'],
                    ctaLabel: 'Download Free Trial',
                  },
                  {
                    tier: 'Starter Yearly',
                    subtitle: 'For Small Retail Shops',
                    priceLabel: 'Rs 15,000',
                    priceNote: 'year',
                    description: 'Built for daily Kiryana, cosmetic, and mobile shop counters needing unlimited billing and WhatsApp reminders.',
                    features: ['100% Offline Windows POS', 'Unlimited Products & Bills', '1 PC / 2 Users', 'Digital Khata + WhatsApp', '1 Year Updates & Support'],
                    ctaLabel: 'Start Yearly Plan',
                  },
                  {
                    tier: 'Business Lifetime',
                    subtitle: 'One-Time Payment, Forever Yours',
                    priceLabel: 'Rs 38,000',
                    priceNote: 'One-Time Key',
                    description: 'Own your Windows license outright with multi-PC counter networking, specialized industry modules, and free Excel setup.',
                    features: ['100% Offline Lifetime License', 'Unlimited Products & Sales', '2 PCs (LAN) / 3 Users', 'Pharmacy, Garments & Footwear', 'Free Excel Import + Auto Backup'],
                    featured: true,
                    ctaLabel: 'Get Lifetime Key',
                  },
                  {
                    tier: 'Multi-Branch & ERP',
                    subtitle: 'Wholesale, Chains & Factories',
                    priceLabel: 'Custom',
                    priceNote: 'Tailored Quote',
                    description: 'Unlimited counters, local branch sync, factory manufacturing BOM, FBR Tier-1 setup, and on-site staff training.',
                    features: ['Offline + Local Branch Sync', 'Unlimited Counters & Branches', 'Manufacturing BOM & Export', 'FBR Tier-1 POS Integration', 'Dedicated On-Site Onboarding'],
                    ctaLabel: 'Book Free Demo',
                  },
                ].map((plan) => (
                  <div
                    key={plan.tier}
                    className={`rounded-xl p-6 flex flex-col justify-between transition-colors ${
                      plan.featured
                        ? 'bg-[#FAFAF9] border-2 border-[#C81E1E]'
                        : 'bg-white border border-[#E5E7EB]'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-slate-500">{plan.subtitle}</span>
                          {plan.featured && (
                            <span className="font-mono text-[11px] font-semibold text-[#C81E1E]">
                              Recommended
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 leading-snug">{plan.tier}</h3>
                      </div>
                      <div className="py-3 border-y border-[#E5E7EB] flex items-baseline justify-between gap-2 flex-wrap">
                        <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                          {plan.priceLabel}
                        </div>
                        <div className="font-mono text-xs text-slate-500">/ {plan.priceNote}</div>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{plan.description}</p>
                      <ul className="space-y-2 text-xs text-slate-700 pt-1">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#C81E1E] shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="pt-6 mt-6 border-t border-[#E5E7EB]">
                      <button
                        type="button"
                        onClick={() => onOpenQuote(`Evonix Hisaab Pro — ${plan.tier}`)}
                        className={`w-full py-2.5 px-4 rounded-lg font-semibold text-xs sm:text-sm transition-colors cursor-pointer ${
                          plan.featured
                            ? 'bg-[#C81E1E] hover:bg-[#A6171E] text-white'
                            : 'bg-white hover:bg-slate-50 text-slate-900 border border-[#E5E7EB]'
                        }`}
                      >
                        {plan.ctaLabel}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Interactive One-Time vs Monthly Cloud POS Savings Calculator */}
              <div className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E5E7EB]">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#C81E1E]">
                      <Calculator className="w-4 h-4" />
                      <span>One-Time License vs. Monthly Cloud POS Savings</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
                      See How Much You Save Without Monthly POS Subscriptions
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Compare recurring monthly cloud POS fees against owning your Evonix Hisaab Pro offline Windows key outright.
                    </p>
                  </div>
                  <div className="font-mono text-xs text-slate-500 tabular-nums">
                    Break-even in{' '}
                    <span className="text-[#C81E1E] font-semibold">
                      {breakEvenMonths} {breakEvenMonths === 1 ? 'month' : 'months'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 space-y-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <label htmlFor="erp-cloud-pos-fee-range" className="font-semibold text-slate-800">
                          Typical Cloud POS Fee (Per Counter / Month)
                        </label>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          Rs {cloudMonthlyFee.toLocaleString()} / mo
                        </span>
                      </div>
                      <input
                        id="erp-cloud-pos-fee-range"
                        type="range"
                        min={2000}
                        max={12000}
                        step={500}
                        value={cloudMonthlyFee}
                        onChange={(e) => setCloudMonthlyFee(Number(e.target.value))}
                        className="w-full accent-[#C81E1E] cursor-pointer"
                      />
                      <div className="flex flex-wrap gap-2">
                        {[2500, 4000, 6000, 8500].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setCloudMonthlyFee(preset)}
                            className={`px-3 py-1.5 rounded-lg font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                              cloudMonthlyFee === preset
                                ? 'bg-[#C81E1E] text-white font-semibold'
                                : 'bg-white border border-[#E5E7EB] text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            Rs {preset.toLocaleString()}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-slate-800">Active Shop Counters</div>
                        <div className="grid grid-cols-5 gap-1.5">
                          {[1, 2, 3, 4, 5].map((cnt) => (
                            <button
                              key={cnt}
                              type="button"
                              onClick={() => setCounterCount(cnt)}
                              className={`py-2 rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                                counterCount === cnt
                                  ? 'bg-[#C81E1E] text-white'
                                  : 'bg-white border border-[#E5E7EB] text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {cnt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-slate-800">Ownership Horizon</div>
                        <div className="grid grid-cols-4 gap-1.5">
                          {[1, 2, 3, 5].map((yr) => (
                            <button
                              key={yr}
                              type="button"
                              onClick={() => setCalcYears(yr)}
                              className={`py-2 rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                                calcYears === yr
                                  ? 'bg-[#C81E1E] text-white'
                                  : 'bg-white border border-[#E5E7EB] text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {yr} Yr
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed">
                      Business Lifetime (Rs 38,000) covers up to 2 LAN PCs out of the box. Extra LAN counters add a one-time Rs 8,000 seat key with zero monthly bills.
                    </p>
                  </div>

                  <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-4">
                    <div className="space-y-2.5 text-xs sm:text-sm font-mono tabular-nums">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E7EB]">
                        <span className="text-slate-600 font-sans">
                          Cloud POS ({calcYears} yr · {counterCount} {counterCount === 1 ? 'PC' : 'PCs'})
                        </span>
                        <span className="font-semibold text-slate-900">Rs {cloudTotalPkr.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E7EB]">
                        <span className="text-slate-600 font-sans">Evonix Starter Yearly</span>
                        <span className="font-semibold text-slate-900">Rs {evonixYearlyPkr.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E7EB]">
                        <span className="text-slate-900 font-sans font-semibold">Evonix Business Lifetime</span>
                        <span className="font-semibold text-[#C81E1E]">Rs {evonixLifetimePkr.toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-lg p-4 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs text-slate-500">
                          Net Savings Over {calcYears} {calcYears === 1 ? 'Year' : 'Years'}
                        </div>
                        <div className="font-mono text-2xl font-semibold text-[#C81E1E] tabular-nums mt-0.5">
                          Rs {lifetimeSavingsPkr.toLocaleString()}
                        </div>
                      </div>
                      <div className="text-right font-mono text-xs text-slate-500 tabular-nums">
                        <div>Payback</div>
                        <div className="text-slate-900 font-semibold">{breakEvenMonths} mo</div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onOpenQuote(
                          `Evonix Hisaab Pro — Business Lifetime (${counterCount} PCs, Saving Rs ${lifetimeSavingsPkr.toLocaleString()} over ${calcYears} yrs)`
                        )
                      }
                      className="w-full py-2.5 px-4 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                    >
                      <span>Lock Lifetime Key (Rs {evonixLifetimePkr.toLocaleString()})</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4B. Industries / Geo Regional Section for Non-POS Pages */}
      {pageId !== 'erp-pos-software' && (
        <section className="bg-white border-b border-[#E5E7EB] py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="max-w-2xl space-y-2.5 text-left">
              <p className="text-xs font-semibold text-[#C81E1E]">
                {config.geoConfig ? '02 · Regional Coverage & Sectors' : '02 · Industries & Global Delivery'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                {config.industriesTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {config.industriesLead}
              </p>
            </div>

            {config.geoConfig && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-6 text-left">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C81E1E]">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Emirates Covered</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {config.geoConfig.cities.join(' · ')}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {config.geoConfig.directDeskNote}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C81E1E]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>GCC Timezone Alignment</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">Direct UAE Business Hours</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {config.geoConfig.timezoneNote}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C81E1E]">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Tax &amp; E-Invoicing Readiness</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">UAE VAT 5% &amp; 2027 PINT-AE</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {config.geoConfig.complianceNote}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {config.industries.map((ind) => (
                <div
                  key={ind.name}
                  className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-5 space-y-2 text-left"
                >
                  <div className="font-mono text-[11px] text-[#C81E1E] font-semibold">
                    {ind.highlight}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{ind.name}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{ind.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Case Study Highlights (Adjacent Proof) */}
      <section className="bg-[#FAFAF9] border-b border-[#E5E7EB] py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-2xl space-y-2.5 text-left">
            <p className="text-xs font-semibold text-[#C81E1E]">03 · Proof &amp; Outcomes</p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              {config.caseStudiesTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {config.caseStudies.map((cs) => (
              <article
                key={cs.title}
                className="bg-white border border-[#E5E7EB] rounded-xl p-6 flex flex-col justify-between gap-5 text-left"
              >
                <div className="space-y-3">
                  <div className="text-xs text-slate-500">
                    <span>{cs.region}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>{cs.clientType}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 tracking-tight leading-snug">
                    {cs.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{cs.outcome}</p>
                </div>

                <div className="pt-4 border-t border-[#E5E7EB]">
                  <div className="font-mono text-sm font-semibold text-[#C81E1E] tabular-nums">
                    {cs.metric}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. 4-Step Delivery Process */}
      <section className="bg-white border-b border-[#E5E7EB] py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-2xl space-y-2.5 text-left">
            <p className="text-xs font-semibold text-[#C81E1E]">04 · How We Work</p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              Simple 4-step delivery process
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Clear milestones, direct engineer communication, and weekly working builds from day one.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DELIVERY_STEPS.map((st) => (
              <div
                key={st.step}
                className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-5 space-y-2.5 text-left"
              >
                <div className="font-mono text-sm font-semibold text-[#C81E1E] tabular-nums">
                  {st.step}.
                </div>
                <h3 className="text-base font-semibold text-slate-900">{st.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{st.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Frequently Asked Questions */}
      <section className="bg-[#FAFAF9] border-b border-[#E5E7EB] py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8 text-left">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#C81E1E]">05 · Frequently Asked Questions</p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              Common technical &amp; pricing questions
            </h2>
          </div>

          <div className="space-y-3">
            {config.faqs.map((faq, idx) => (
              <details
                key={faq.q}
                open={idx === 0}
                className="group bg-white border border-[#E5E7EB] rounded-xl p-5"
              >
                <summary className="list-none cursor-pointer flex items-center justify-between gap-4 text-sm sm:text-base font-semibold text-slate-900">
                  <span>{faq.q}</span>
                  <span className="font-mono text-xs text-slate-400 group-open:rotate-45 transition-transform shrink-0">
                    +
                  </span>
                </summary>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-3 pt-3 border-t border-[#E5E7EB]">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Direct Consultation CTA + Timezone 15-Min Call Picker + Related Solutions */}
      <section className="bg-white py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold text-[#C81E1E]">
                Direct Engineering Desk · Live Timezone Overlap
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                Got a question? Call or WhatsApp our desk during business hours.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Pick a 15-minute technical call slot in your local timezone. Talk straight to a senior engineer and get an honest timeline and cost breakdown.
              </p>

              <div className="pt-2 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#C81E1E] shrink-0" />
                  <span className="font-mono text-slate-800 tabular-nums">
                    {activeRegion.overlapWindow}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#C81E1E] shrink-0" />
                  <a
                    href={`tel:${COMPANY_INFO.contact.phoneRaw}`}
                    className="font-mono font-semibold text-slate-900 hover:text-[#C81E1E] transition-colors"
                  >
                    {COMPANY_INFO.contact.phoneDisplay}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#C81E1E] shrink-0" />
                  <a
                    href={`mailto:${COMPANY_INFO.contact.emails.support}`}
                    className="font-medium text-slate-800 hover:text-[#C81E1E] transition-colors"
                  >
                    Support: {COMPANY_INFO.contact.emails.support}
                  </a>
                </div>
              </div>
            </div>

            {/* Interactive Timezone-Aware 15-Min Architecture Call Picker */}
            <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E5E7EB]">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Book a 15-Min Architecture Call
                  </h3>
                  <p className="text-xs text-slate-500">
                    Select your region and preferred daily call window
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#C81E1E] tabular-nums">
                  {activeRegion.shortCode} ({activeRegion.utcOffset})
                </span>
              </div>

              {/* Region Switcher */}
              <div
                role="tablist"
                aria-label="Select Client Timezone"
                className="grid grid-cols-2 sm:grid-cols-4 gap-2"
              >
                {TIMEZONE_CALL_REGIONS.map((region) => {
                  const isActive = region.id === activeRegion.id;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setSelectedRegionId(region.id);
                        setSelectedSlotIdx(0);
                      }}
                      className={`px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#C81E1E] border-[#C81E1E] text-white'
                          : 'bg-[#FAFAF9] border-[#E5E7EB] text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-semibold leading-tight">{region.label}</div>
                      <div
                        className={`font-mono text-[11px] tabular-nums mt-0.5 ${
                          isActive ? 'text-red-100' : 'text-slate-500'
                        }`}
                      >
                        {region.shortCode} · {region.utcOffset}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 15-Min Slot Selector */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-600">
                  Available 15-min call slots ({activeRegion.label}):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {activeRegion.slots.map((slot, idx) => {
                    const isPicked = idx === selectedSlotIdx;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => setSelectedSlotIdx(idx)}
                        className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          isPicked
                            ? 'bg-white border-[#C81E1E] ring-1 ring-[#C81E1E]'
                            : 'bg-[#FAFAF9] border-[#E5E7EB] hover:border-slate-300'
                        }`}
                      >
                        <div className="text-[11px] text-slate-500">{slot.label}</div>
                        <div className="font-mono text-xs sm:text-sm font-semibold text-slate-900 tabular-nums mt-0.5">
                          {slot.time}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onOpenQuote(
                      `${config.quoteSubject} — 15-Min Call: ${activeSlot.time} (${activeRegion.label})`
                    )
                  }
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C81E1E] hover:bg-[#A6171E] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  <span>Book {activeSlot.time} via Form</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <a
                  href={slotWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-[#FAFAF9] text-slate-900 border border-[#E5E7EB] font-semibold text-xs sm:text-sm transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-[#C81E1E] shrink-0" />
                  <span>Confirm Slot on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Matching Official Solution Banners */}
          {(() => {
            const bannerIdsByPage: Record<InternationalLandingId, string[]> = {
              'erp-pos-software': [
                'evonix-hisaab-pro-flagship',
                'retail-wholesale-pos-billing',
                'pharmacy-medical-store-pos',
              ],
              'custom-software-development': [
                'evonix-crm-workflow-automation',
                'ai-chatbots-whatsapp-automation',
                'surgical-export-business-erp',
              ],
              'web-ecommerce-development': [
                'b2b-export-catalogue-rfq-portal',
                'evonix-crm-workflow-automation',
                'ai-chatbots-whatsapp-automation',
              ],
              'software-development-company-uae': [
                'surgical-export-business-erp',
                'evonix-crm-workflow-automation',
                'b2b-export-catalogue-rfq-portal',
              ],
            };
            const matchingIds = bannerIdsByPage[pageId] || [];
            const matchingBanners = SERVICE_SHOWCASE_ITEMS.filter((item) =>
              matchingIds.includes(item.id)
            );
            if (matchingBanners.length === 0) return null;
            return (
              <div className="space-y-4 text-left pt-2">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#C81E1E]">
                      Solution Visual Specifications
                    </p>
                    <h3 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
                      Official Software &amp; Service Banners
                    </h3>
                  </div>
                  <a
                    href="/services"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePage('services');
                    }}
                    className="text-xs font-semibold text-[#C81E1E] hover:text-[#A6171E] inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>View All 9 Banners</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {matchingBanners.map((banner) => (
                    <div
                      key={banner.id}
                      className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <picture className="block w-full aspect-[16/10] bg-white border-b border-[#E5E7EB]">
                          <source srcSet={banner.webpUrl} type="image/webp" />
                          <img
                            src={banner.imageUrl}
                            alt={banner.imageAlt}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain bg-white"
                          />
                        </picture>
                        <div className="p-4 space-y-1.5">
                          <div className="font-mono text-[11px] font-semibold text-[#C81E1E]">
                            {banner.num} · {banner.categoryLabel}
                          </div>
                          <h4 className="text-sm font-semibold text-slate-900 leading-snug">
                            {banner.title}
                          </h4>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {banner.summary}
                          </p>
                        </div>
                      </div>
                      <div className="px-4 py-3 bg-[#FAFAF9] border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenQuote(banner.quoteSubject)}
                          className="text-xs font-semibold text-[#C81E1E] hover:text-[#A6171E] cursor-pointer whitespace-nowrap"
                        >
                          Request Demo
                        </button>
                        <a
                          href="/services"
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigatePage('services');
                          }}
                          className="text-xs font-medium text-slate-700 hover:text-slate-900 inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>Full Catalog</span>
                          <ArrowRight className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Contextual Internal Links */}
          <div className="space-y-4 text-left">
            <h3 className="text-sm font-semibold text-slate-900">
              Related Evonix Software &amp; Regional Solutions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {config.relatedLinks.map((rl) => (
                <a
                  key={rl.href}
                  href={rl.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage(rl.pageId, rl.subTarget);
                  }}
                  className="bg-white border border-[#E5E7EB] hover:border-[#C81E1E] rounded-xl p-5 flex items-center justify-between gap-4 transition-colors group"
                >
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-slate-900 group-hover:text-[#C81E1E] transition-colors">
                      {rl.label}
                    </div>
                    <div className="text-xs text-slate-500">{rl.note}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#C81E1E] shrink-0" />
                </a>
              ))}
            </div>
          </div>

          {/* Engineering Deep-Dive Guides (Bi-Directional Internal Links) */}
          {(pageId === 'custom-software-development' || pageId === 'web-ecommerce-development') && (
            <div className="bg-[#FAFAF9] border border-[#E5E7EB] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left">
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-[#C81E1E] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#C81E1E]">
                    Recommended Engineering Guide
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {pageId === 'custom-software-development'
                      ? 'Migrating Factory & Trading Spreadsheets to Structured SQL Databases'
                      : 'High-Performance B2B & Export Landing Pages: Structure, Speed & Core Web Vitals'}
                  </div>
                </div>
              </div>
              <a
                href={
                  pageId === 'custom-software-development'
                    ? '/blog/cloud-database-migration-spreadsheets-to-sql'
                    : '/blog/high-performance-landing-pages-structure-speed-seo'
                }
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage(
                    'guides',
                    pageId === 'custom-software-development'
                      ? 'blog/cloud-database-migration-spreadsheets-to-sql'
                      : 'blog/high-performance-landing-pages-structure-speed-seo'
                  );
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#C81E1E] text-slate-900 hover:text-[#C81E1E] font-semibold text-xs whitespace-nowrap transition-colors shrink-0"
              >
                <span>Read Step-by-Step Guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Dedicated Industry Topic Pillar Hubs (Internal Linking) */}
          <div className="space-y-4 text-left pt-6 border-t border-[#E5E7EB]">
            <h3 className="text-sm font-semibold text-slate-900">
              Industry Topic Hubs &amp; Specialized ERP Guides
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PILLAR_CLUSTER_PAGES.map((pillar) => (
                <a
                  key={pillar.slug}
                  href={`/${pillar.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('topical-cluster', pillar.slug);
                  }}
                  className="bg-[#FAFAF9] border border-[#E5E7EB] hover:border-[#C81E1E] rounded-xl p-4 flex items-center justify-between gap-3 transition-colors group"
                >
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-slate-900 group-hover:text-[#C81E1E] transition-colors">
                      {pillar.breadcrumbLabel}
                    </div>
                    <div className="text-xs text-slate-500 line-clamp-1">
                      {pillar.primaryKeyword}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#C81E1E] shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default InternationalServiceLandingPage;

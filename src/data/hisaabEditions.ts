export type HisaabEditionSlug = 'computer-it-printers';

export interface HisaabEditionHighlight {
  title: string;
  description: string;
}

export interface HisaabEditionScreenshot {
  id: string;
  number: string;
  src: string;
  moduleArea: string;
  shortTitle: string;
  caption: string;
  summary: string;
  keyDetails: string[];
  alt: string;
}

export interface UpcomingHisaabEdition {
  name: string;
  shortDesc: string;
  status: string;
}

export interface HisaabEditionConfig {
  slug: HisaabEditionSlug;
  canonicalPath: string;
  categoryBadge: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  overview: string;
  editionFieldValue: string;
  shopTypeOptions: string[];
  highlights: HisaabEditionHighlight[];
  screenshots: HisaabEditionScreenshot[];
  trialDurationLabel: string;
  seo: {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
    keywords: string[];
  };
}

export const UPCOMING_HISAAB_EDITIONS: UpcomingHisaabEdition[] = [
  {
    name: 'Evonix Hisaab Pro — Garments & Footwear',
    shortDesc: 'Size-color matrix, thermal hang-tag barcode stickers, exchanges & seasonal dead-stock alerts.',
    status: 'Showcase Coming Soon',
  },
  {
    name: 'Evonix Hisaab Pro — Mobile & Electronics',
    shortDesc: '15-digit IMEI tracking, PTA approval notes, trade-in records & installment khata.',
    status: 'Showcase Coming Soon',
  },
  {
    name: 'Evonix Hisaab Pro — Pharmacy & Medical Stores',
    shortDesc: '35,500+ medicines, generic salt/formula search, strip-to-box conversion & 90-day FEFO expiry.',
    status: 'Showcase Coming Soon',
  },
];

export const HISAAB_EDITIONS: Record<HisaabEditionSlug, HisaabEditionConfig> = {
  'computer-it-printers': {
    slug: 'computer-it-printers',
    canonicalPath: '/services/erp-pos-software/computer-it-printers',
    categoryBadge: '100% Offline-First Windows Desktop POS & ERP',
    title: 'Evonix Hisaab Pro — Computer, IT & Printer Services',
    shortTitle: 'Computer, IT & Printer Services',
    subtitle:
      'Complete Billing, Serial/Warranty Tracking, Bulk Lot Disaggregation, and Unified Khata Accounting Built for Computer Shops, IT Wholesalers & Printer Service Centers.',
    overview:
      'Evonix Hisaab Pro is a high-speed, 100% offline Windows desktop accounting and POS software engineered specifically for computer hardware retailers, laptop importers, spare parts dealers, and printer repair workshops. Manage barcode billing, track laptop/printer serial numbers and warranties, split bulk container lots into individual stock units with automatic cost allocation, print crisp 80mm/58mm thermal receipts, and maintain unified Customer & Supplier Statements (Khata) — all without relying on an active internet connection.',
    editionFieldValue: 'Evonix Hisaab Pro — Computer, IT & Printer Services',
    shopTypeOptions: [
      'Computer & Laptop Retail Shop',
      'Printer Sales & Repair Service Center',
      'IT Hardware Importer / Container Wholesaler',
      'Toner, Cartridges & Spare Parts Dealer',
      'Multi-Branch Computer & IT Store',
      'Other Computer / IT Business',
    ],
    highlights: [
      {
        title: '100% Offline-First Desktop Speed',
        description:
          'Zero internet dependency at the counter with automated daily local backups.',
      },
      {
        title: 'Serial Number & Warranty Lifecycle',
        description:
          'Instant lookup of supplier purchase history, customer sale invoice, repair jobs, and warranty status.',
      },
      {
        title: 'Bulk Container & Lot Disaggregation',
        description:
          'Split imported laptop/printer lots into individual SKUs with automatic freight and unit-cost distribution.',
      },
      {
        title: '80mm / 58mm Thermal POS & WhatsApp PDF',
        description:
          'Instant barcode checkout, crisp receipt printing, and 1-click WhatsApp invoice sharing.',
      },
      {
        title: 'Unified Customer & Supplier Khata',
        description:
          'Combined statements, lump-sum or invoice-wise settlements, and daily cash closing reports.',
      },
    ],
    screenshots: [
      {
        id: 'dashboard',
        number: '01',
        src: '/assets/aistudio/0000001_a8f9c796.png',
        moduleArea: 'Executive Overview',
        shortTitle: 'Real-Time Financial Dashboard',
        caption:
          'Real-Time Financial Dashboard — Cash-on-Hand, Net Profit, Sales, Due Invoices & Khata Snapshot',
        summary:
          'See exact daily cash-on-hand, net profit margin, stock valuation, and overdue customer invoices in one clean Windows cockpit.',
        keyDetails: [
          'Live Cash-on-Hand & Net Profit cards',
          'One-click F4 Daily Closing & F8 Khata',
          'Exact, K/M, and Lac/Cr figure modes',
        ],
        alt: 'Evonix Hisaab Pro Computer, IT and Printer Services real-time financial dashboard showing cash-on-hand, net profit, sales, purchases, due invoices, and daily closing shortcuts',
      },
      {
        id: 'express-pos',
        number: '02',
        src: '/assets/aistudio/0000003_07369215.png',
        moduleArea: 'Counter Checkout',
        shortTitle: 'Hisaab Express POS',
        caption:
          'Hisaab Express POS — Fast Barcode Counter Billing with Cash, Online, Split & Credit Checkout',
        summary:
          'Scan laptops, printers, or toners at top speed with keyboard shortcuts for Cash (F2), Online (F3), Split (F7), and Credit Khata (F4).',
        keyDetails: [
          'Instant barcode & SKU search bar',
          'F2 Cash, F3 Online, F7 Split & F4 Credit',
          'Hold orders & quick cash denomination keys',
        ],
        alt: 'Evonix Hisaab Express POS counter screen for computer and printer shops with barcode scan bar, speed keys, F2 cash, F3 online, F7 split, and F4 credit checkout',
      },
      {
        id: 'thermal-receipt',
        number: '03',
        src: '/assets/aistudio/0000004_aeafd2b4.png',
        moduleArea: 'Receipts & Sharing',
        shortTitle: '80mm / 58mm Thermal Receipt & WhatsApp PDF',
        caption:
          'Instant 80mm / 58mm Thermal POS Receipt Preview & 1-Click WhatsApp PDF Sharing',
        summary:
          'Print crisp branded receipts on 58mm, 80mm, A5, or A4 printers with QR verification — or share the invoice PDF straight to WhatsApp.',
        keyDetails: [
          '58mm, 80mm, A5 & A4 instant toggle',
          'Auto barcode & QR verification code',
          '1-click WhatsApp PDF & Enter-to-print',
        ],
        alt: 'Evonix Hisaab Pro sale completed receipt preview supporting 58mm, 80mm, A5, and A4 formats with barcode, QR verification code, and 1-click WhatsApp PDF sharing',
      },
      {
        id: 'inventory-serial-lot',
        number: '04',
        src: '/assets/aistudio/0000007_3d466d25.png',
        moduleArea: 'Stock & Importers',
        shortTitle: 'Serial, Warranty & Container Lot Pilot',
        caption:
          'Inventory, Serial/Warranty & Container Lot Pilot — Track S/N Specs, PC Bundles, Bulk Lots & Barcodes',
        summary:
          'Split imported laptop or printer container lots into individual SKUs, track serial numbers & warranty terms, and print thermal barcode labels.',
        keyDetails: [
          'Dedicated Container & Lot Pilot tool',
          'Serial number, specs & warranty columns',
          'PC Bundles & Urdu/English instant search',
        ],
        alt: 'Evonix Hisaab Pro Inventory and Catalog Suite showing Serial Number and Specs, Warranty column, Container and Lot Pilot, PC Bundles, and barcode label printing',
      },
      {
        id: 'regional-settings',
        number: '05',
        src: '/assets/aistudio/0000010_052f024a.png',
        moduleArea: 'Control & Security',
        shortTitle: 'Regional Tax, Multi-Branch & Backup Controls',
        caption:
          'Regional Standards, Multi-Branch & Backup Settings — PKR / FBR Tax, Bilingual Trade Name & Local Database Controls',
        summary:
          'Configure Pakistan PKR or Gulf currency rules, optional FBR tax, multi-branch profiles, staff access, and local database backups in minutes.',
        keyDetails: [
          'PKR / FBR optional tax & bilingual names',
          'Multi-branch & trade license settings',
          'Local database backup & restore controls',
        ],
        alt: 'Evonix Hisaab Pro Corporate Settings screen showing Pakistan PKR and FBR tax mode, bilingual trade name, multi-branch locations, universal data importer, and database backup controls',
      },
    ],
    trialDurationLabel: '15-Day Free Trial',
    seo: {
      title: 'Evonix Hisaab Pro — Computer & IT POS | Evonix',
      description:
        'Offline Windows POS & ERP for computer shops, laptop importers & printer repair centers. Serial/warranty tracking, container lot splitting, 80mm thermal billing & unified Khata.',
      ogTitle: 'Evonix Hisaab Pro — Computer, IT & Printer Services POS',
      ogDescription:
        'View 5 real desktop screenshots and request your 15-day free trial for Evonix Hisaab Pro Computer, IT & Printer Services edition.',
      keywords: [
        'computer shop pos software pakistan',
        'laptop serial number warranty software',
        'printer repair shop billing software',
        'evonix hisaab pro computer it edition',
        'offline windows pos software sialkot',
        'bulk laptop container lot accounting software',
      ],
    },
  },
};

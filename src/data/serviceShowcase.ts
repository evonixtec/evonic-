import { NavPageId } from '../types';

export type ServiceShowcaseCategoryId = 'all' | 'erp-pos' | 'automation-crm' | 'export-web';

export interface ServiceShowcaseCategory {
  id: ServiceShowcaseCategoryId;
  label: string;
}

export interface ServiceShowcaseItem {
  id: string;
  num: string;
  category: Exclude<ServiceShowcaseCategoryId, 'all'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  targetAudience: string;
  summary: string;
  highlights: string[];
  imageUrl: string;
  webpUrl: string;
  imageAlt: string;
  targetPage: NavPageId;
  subTarget?: string;
  targetHref: string;
  ctaLabel: string;
  quoteSubject: string;
}

export const SERVICE_SHOWCASE_CATEGORIES: ServiceShowcaseCategory[] = [
  { id: 'all', label: 'All Solutions (9)' },
  { id: 'erp-pos', label: 'ERP, POS & Accounting (6)' },
  { id: 'automation-crm', label: 'CRM & AI Automation (2)' },
  { id: 'export-web', label: 'B2B Export Portals (1)' },
];

export const SERVICE_SHOWCASE_ITEMS: ServiceShowcaseItem[] = [
  {
    id: 'evonix-hisaab-pro-flagship',
    num: '01',
    category: 'erp-pos',
    categoryLabel: 'Flagship ERP & POS',
    title: 'Evonix Hisaab Pro — Flagship ERP & POS',
    subtitle: 'Offline-First Billing, Inventory & Ledger Control',
    targetAudience: 'Retail Stores, Wholesale Traders & Growing Businesses',
    summary:
      'Complete billing, multi-branch stock tracking, party khata ledgers, and daily sales reporting with dedicated local support in Sialkot.',
    highlights: [
      'Fast Billing & POS',
      'Inventory Control',
      'Ledger Accounting',
      'Daily Sales Reporting',
    ],
    imageUrl: '/assets/aistudio/Evonix_Hisaab_Pro_is_the_a1eb40b6_92386285.jpg',
    webpUrl: '/assets/aistudio/Evonix_Hisaab_Pro_is_the_a1eb40b6_92386285.webp',
    imageAlt:
      'Evonix Hisaab Pro flagship ERP and Point of Sale software dashboard and retail counter hardware by Evonix Technologies Sialkot',
    targetPage: 'erp-pos-software',
    targetHref: '/services/erp-pos-software',
    ctaLabel: 'Explore ERP & POS Suite',
    quoteSubject: 'Evonix Hisaab Pro Flagship ERP & POS Demo',
  },
  {
    id: 'surgical-export-business-erp',
    num: '02',
    category: 'erp-pos',
    categoryLabel: 'Industrial Export ERP',
    title: 'Evonix ERP — Surgical & Export Business Software',
    subtitle: 'Production Stages, Raw Materials & Export Dispatch',
    targetAudience: 'Surgical Manufacturers & Export Businesses in Sialkot',
    summary:
      'Tailored ERP software for Sialkot surgical and export factories to organize buyer orders, production stages, raw material stock, and export dispatch.',
    highlights: [
      'Customer Order Management',
      'Production Stages Tracking',
      'Inventory & Raw Materials',
      'Dispatch & Export Logistics',
    ],
    imageUrl: '/assets/aistudio/Surgical___Export_Business_ERP_4a999925_040c6ab2.jpg',
    webpUrl: '/assets/aistudio/Surgical___Export_Business_ERP_4a999925_040c6ab2.webp',
    imageAlt:
      'Evonix ERP Surgical and Export Business Software built for Sialkot manufacturers by Evonix Technologies',
    targetPage: 'sialkot-industrial-export-erp',
    targetHref: '/sialkot-industrial-export-erp',
    ctaLabel: 'Explore Industrial Export ERP',
    quoteSubject: 'Surgical & Export Business ERP Live Demo',
  },
  {
    id: 'retail-wholesale-pos-billing',
    num: '03',
    category: 'erp-pos',
    categoryLabel: 'Retail & Wholesale POS',
    title: 'Evonix Hisaab Pro — Retail & Wholesale POS',
    subtitle: 'Barcode Checkout, Stock Control & Wholesale Ledgers',
    targetAudience: 'Retail Shops & Wholesale Distributors',
    summary:
      'Keep counter checkouts fast and warehouse stock accurate with instant barcode scanning, wholesale pricing tiers, and automated low-stock alerts.',
    highlights: [
      'Fast Counter Billing',
      'Barcode Scanning',
      'Stock & Inventory Tracking',
      'Daily Sales Summaries',
    ],
    imageUrl: '/assets/aistudio/Change_design_Retail___Wholesale_ccf86282_45899b58.jpg',
    webpUrl: '/assets/aistudio/Change_design_Retail___Wholesale_ccf86282_45899b58.webp',
    imageAlt:
      'Evonix Hisaab Pro Retail and Wholesale POS Billing Software showcase by Evonix Technologies Sialkot',
    targetPage: 'erp-pos-software',
    targetHref: '/services/erp-pos-software',
    ctaLabel: 'View Retail POS Features',
    quoteSubject: 'Retail & Wholesale POS Billing Software Demo',
  },
  {
    id: 'pharmacy-medical-store-pos',
    num: '04',
    category: 'erp-pos',
    categoryLabel: 'Pharmacy & Medical POS',
    title: 'Evonix Hisaab Pro — Pharmacy & Medical Store POS',
    subtitle: 'Batch & Expiry Alerts, Counter Billing & Supplier Ledgers',
    targetAudience: 'Pharmacies & Medical Stores',
    summary:
      'Track medicine batches and expiry dates accurately, speed up counter billing, manage distributor ledgers, and trigger automated reorder alerts.',
    highlights: [
      'Batch & Expiry Tracking',
      'Fast Counter Billing',
      'Supplier Ledger Management',
      'Automated Stock Alerts',
    ],
    imageUrl: '/assets/aistudio/Change_design_Pharmacy___Medical_150375e5_3c908af0.jpg',
    webpUrl: '/assets/aistudio/Change_design_Pharmacy___Medical_150375e5_3c908af0.webp',
    imageAlt:
      'Evonix Hisaab Pro Pharmacy and Medical Store POS Software with batch and expiry tracking',
    targetPage: 'erp-pos-software',
    targetHref: '/services/erp-pos-software',
    ctaLabel: 'View Pharmacy POS Edition',
    quoteSubject: 'Pharmacy & Medical Store POS Software Demo',
  },
  {
    id: 'mobile-electronics-shop-pos',
    num: '05',
    category: 'erp-pos',
    categoryLabel: 'Mobile & Electronics POS',
    title: 'Mobile & Electronics Shop POS Software',
    subtitle: 'IMEI & Serial Tracking, Warranty & Repair Records',
    targetAudience: 'Mobile, Laptop & Electronics Retailers',
    summary:
      'Track every handset IMEI and hardware serial number from purchase to sale while managing customer warranties, repairs, and daily cash counters.',
    highlights: [
      'IMEI & Serial No. Tracking',
      'Warranty & Repair Management',
      'Fast Counter Billing',
      'Real-Time Stock & Inventory',
    ],
    imageUrl: '/assets/aistudio/Mobile___Electronics_Shop_POS_054e50eb_8988c822.jpg',
    webpUrl: '/assets/aistudio/Mobile___Electronics_Shop_POS_054e50eb_8988c822.webp',
    imageAlt:
      'Mobile and Electronics Shop POS Software with IMEI and serial number tracking by Evonix Technologies',
    targetPage: 'erp-pos-software',
    targetHref: '/services/erp-pos-software',
    ctaLabel: 'View Electronics POS Edition',
    quoteSubject: 'Mobile & Electronics Shop POS Software Demo',
  },
  {
    id: 'business-accounting-ledger-software',
    num: '06',
    category: 'erp-pos',
    categoryLabel: 'Accounting & Ledger',
    title: 'Business Accounting & Ledger Software',
    subtitle: 'Party Khata, Expenses, Receivables & Cash Flow',
    targetAudience: 'Shops, Agencies & Trading Businesses',
    summary:
      'Simplify daily financial control with structured party khata ledgers, expense tracking, receivables/payables monitoring, and clear bank cash flow reports.',
    highlights: [
      'Party Ledgers & Khata Management',
      'Expense & Spending Tracking',
      'Receivables & Payables',
      'Cash Flow & Bank Ledger',
    ],
    imageUrl: '/assets/aistudio/Business_Accounting___Ledger_Software_53e7de6c.jpg',
    webpUrl: '/assets/aistudio/Business_Accounting___Ledger_Software_53e7de6c.webp',
    imageAlt:
      'Business Accounting and Ledger Software with Khata and cash flow management by Evonix Technologies',
    targetPage: 'products',
    targetHref: '/products',
    ctaLabel: 'Browse All Software Editions',
    quoteSubject: 'Business Accounting & Ledger Software Demo',
  },
  {
    id: 'evonix-crm-workflow-automation',
    num: '07',
    category: 'automation-crm',
    categoryLabel: 'CRM & Workflow',
    title: 'Evonix CRM — CRM Software & Workflow Automation',
    subtitle: 'Sales Pipelines, Client Follow-Ups & Internal Approvals',
    targetAudience: 'Manufacturers, Exporters & Service Teams',
    summary:
      'Capture international and local inquiries, track deal stages across sales pipelines, automate client follow-ups, and enforce internal approval steps.',
    highlights: [
      'Lead Management & Sales Pipelines',
      'Automated Client Follow-ups',
      'Workflow & Internal Approvals',
      'Customer History & Analytics',
    ],
    imageUrl: '/assets/aistudio/CRM_Software___Workflow_Automation_ac5af5e6.jpg',
    webpUrl: '/assets/aistudio/CRM_Software___Workflow_Automation_ac5af5e6.webp',
    imageAlt:
      'Evonix CRM Software and Workflow Automation suite built for Sialkot manufacturers and exporters',
    targetPage: 'custom-software-development',
    targetHref: '/services/custom-software-development',
    ctaLabel: 'Explore Custom CRM Builds',
    quoteSubject: 'Evonix CRM & Workflow Automation Live Demo',
  },
  {
    id: 'ai-chatbots-whatsapp-automation',
    num: '08',
    category: 'automation-crm',
    categoryLabel: 'AI & WhatsApp Suite',
    title: 'Evonix AI Chatbots & WhatsApp Automation Suite',
    subtitle: '24/7 Inquiry Routing, Lead Capture & Order Updates',
    targetAudience: 'Exporters, Retail Brands & High-Volume Teams',
    summary:
      'Automate customer responses around the clock with official WhatsApp Business workflows, structured lead capture, routing, and live order notifications.',
    highlights: [
      '24/7 AI Customer Chatbots',
      'WhatsApp Business Automation',
      'Lead Capture & Routing',
      'Order & Inquiry Updates',
    ],
    imageUrl: '/assets/aistudio/AI_Chatbots___WhatsApp_Automation_Suite_3c29584a.jpg',
    webpUrl: '/assets/aistudio/AI_Chatbots___WhatsApp_Automation_Suite_3c29584a.webp',
    imageAlt:
      'Evonix AI Chatbots and WhatsApp Business Automation Suite by Evonix Technologies',
    targetPage: 'custom-software-development',
    targetHref: '/services/custom-software-development',
    ctaLabel: 'Explore AI Automation Services',
    quoteSubject: 'AI Chatbots & WhatsApp Automation Suite Demo',
  },
  {
    id: 'b2b-export-catalogue-rfq-portal',
    num: '09',
    category: 'export-web',
    categoryLabel: 'B2B & Export Portals',
    title: 'B2B Export Catalogue & RFQ Portal',
    subtitle: 'Digital Product Catalogues, Sample Tracking & Quotes',
    targetAudience: 'Export Factories & International Suppliers',
    summary:
      'Showcase product lines professionally to global buyers with structured digital catalogues, instant RFQ quote workflows, and sample dispatch tracking.',
    highlights: [
      'Digital Export Catalogues',
      'RFQ & Quote Management',
      'Sample Tracking & Delivery',
      'International Buyer Portal',
    ],
    imageUrl: '/assets/aistudio/B2B_Export_Catalogue___RFQ_Portal_2d75f8a2.jpg',
    webpUrl: '/assets/aistudio/B2B_Export_Catalogue___RFQ_Portal_2d75f8a2.webp',
    imageAlt:
      'B2B Export Catalogue and RFQ Portal software engineered for Sialkot exporters by Evonix Technologies',
    targetPage: 'web-ecommerce-development',
    targetHref: '/services/web-ecommerce-development',
    ctaLabel: 'Explore Export Web Portals',
    quoteSubject: 'B2B Export Catalogue & RFQ Portal Demo',
  },
];

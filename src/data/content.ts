import { ServiceItem, ShopProduct, PortfolioCategory, FaqItem } from '../types';

export const COMPANY_INFO = {
  name: 'Evonix Technologies',
  legalName: 'Evonix Technologies (Sialkot)',
  tagline: 'Software House in Sialkot | ERP, POS & Custom Web Systems',
  tagline1: 'Custom Software, Evonix Hisaab Pro ERP/POS & Websites',
  urduTagline: 'سیالکوٹ اور عالمی کاروبار کے لیے جدید سافٹ ویئر، ای آر پی اور پی او ایس حل',
  about: {
    title: 'Software House in Sialkot Serving Pakistan, UAE & UK',
    story: 'Headquartered in Kotli Behram, Sialkot with 20+ years of software engineering experience across Pakistan and the UAE, Evonix Technologies builds custom software, Evonix Hisaab Pro ERP/POS, and websites for businesses in Pakistan, UAE, UK and USA.',
    mission: 'To provide exporters, retailers, and international enterprises with dependable offline-first ERP/POS systems, custom web architecture, and responsive local support.',
    vision: 'To equip Sialkot manufacturers and cross-border sellers with production-grade software, WeBOC automation, and practical digital workflows.',
  },
  contact: {
    email: 'info@evonixtec.com',
    emails: {
      info: 'info@evonixtec.com',
      support: 'support@evonixtec.com',
      privacy: 'privacy@evonixtec.com',
      security: 'security@evonixtec.com',
    },
    phoneDisplay: '+92 326 324 0002',
    phoneRaw: '+923263240002',
    whatsapp: '923263240002',
    whatsappDisplay: '+92 326 324 0002',
    address: 'Kotli Behram, Sialkot, Pakistan',
    city: 'Sialkot',
    region: 'Punjab, Pakistan',
    postalCode: '51310',
    hours: 'Monday – Saturday: 9:00 AM – 8:00 PM | Enterprise On-Call Support 24/7',
    socials: {
      linkedin: 'https://www.linkedin.com/company/evonix-technologies',
      facebook: 'https://www.facebook.com/profile.php?id=61595290703138',
      twitter: 'https://x.com/evonixtec',
      instagram: 'https://www.instagram.com/evonixtechnologies',
      whatsapp: 'https://wa.me/923263240002',
    },
  },
  stats: [
    { value: '20+', label: 'Years Engineering Experience' },
    { value: '100%', label: 'Client-Side Privacy Guarantee' },
    { value: '27', label: 'Free Business & Export Tools' },
    { value: '500+', label: 'Enterprises & Exporters Served' },
  ],
};

export interface HeroSlide {
  id: string;
  bgImage: string;
  headingPrefix: string;
  headingGradient: string;
  subHeading: string;
  paragraph: string;
  primaryCta: string;
  primaryAction: 'quote' | 'services' | 'portfolio' | 'shop';
  servicePrefill?: string;
  secondaryCta: string;
  secondaryAction: 'services' | 'portfolio' | 'shop' | 'whatsapp';
  pills: string[];
  floatingBadge: string;
  floatingText: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'hero-enterprise-b2b',
    bgImage: '/images/hero_dubai_tech_1790044690065.webp',
    headingPrefix: 'Enterprise Software &',
    headingGradient: 'B2B Engineering',
    subHeading: 'Custom Software, Offline ERP/POS & High-Speed Web Systems from Sialkot',
    paragraph:
      'Headquartered in Kotli Behram, Sialkot, we bring two decades of commercial engineering experience to growing companies across Pakistan, UAE, and the UK. From bespoke web platforms to high-capacity ERP backbones, we engineer systems with sub-second response times.',
    primaryCta: 'Request Enterprise Quote',
    primaryAction: 'quote',
    servicePrefill: 'Full Enterprise Software Consultancy',
    secondaryCta: 'View B2B Services',
    secondaryAction: 'services',
    pills: ['20+ Years Experience', 'Dedicated Engineering Team', 'Direct Architect Consultation'],
    floatingBadge: 'Sialkot ⟶ Global',
    floatingText: 'Evonix Technologies Software House',
  },
  {
    id: 'hero-ai-solutions',
    bgImage: '/images/portfolio/portfolio_corporate.webp',
    headingPrefix: 'Enterprise AI Solutions',
    headingGradient: '& Workflow Automation',
    subHeading: 'Private Machine Learning Pipelines & Autonomous Agent Workflows',
    paragraph:
      'Equip your organization with bespoke AI pipelines, automated operational routing, real-time data ingestion, and scalable cloud architectures engineered to international security standards.',
    primaryCta: 'Schedule AI Consultation',
    primaryAction: 'quote',
    servicePrefill: 'AI Solutions & Cloud Automation',
    secondaryCta: 'View Case Studies',
    secondaryAction: 'portfolio',
    pills: ['Autonomous AI Workflows', 'Private Cloud Architecture', 'Zero-Data-Leak Guarantees'],
    floatingBadge: 'Enterprise AI',
    floatingText: 'Modern Intelligence',
  },
  {
    id: 'hero-industrial-erp',
    bgImage: '/images/Compute_industrial_cargo.webp',
    headingPrefix: 'Sialkot Industrial ERP',
    headingGradient: '& Supply Chain Systems',
    subHeading: 'Engineered for Surgical, Leather & Sports Goods Exporters',
    paragraph:
      'Track complete factory lifecycles from raw material forge or tannery drums to finished carton dispatch. Enforce FDA/CE audit logs, piece-rate worker payroll, WeBOC customs declarations, and container stuffing.',
    primaryCta: 'View Sialkot Industrial ERP',
    primaryAction: 'services',
    servicePrefill: 'Sialkot Industrial Export ERP',
    secondaryCta: 'Review Industry Modules',
    secondaryAction: 'services',
    pills: ['FDA / ISO 13485 Audit Logs', 'WeBOC Customs & HS Codes', 'Offline-First LAN Sync'],
    floatingBadge: 'Sialkot Hub',
    floatingText: 'Industrial Export ERP',
  },
  {
    id: 'hero-web-development',
    bgImage: '/images/service_web_dev_1790044711551.webp',
    headingPrefix: 'Custom Web Platforms',
    headingGradient: 'Built for Global Scale',
    subHeading: 'High-Performance Web Applications & Export Portals',
    paragraph:
      'Present your enterprise offerings, export catalogs, and B2B services to international buyers with fast, search-optimized web platforms built on modern React and distributed cloud architecture.',
    primaryCta: 'Start Web Project',
    primaryAction: 'quote',
    servicePrefill: 'Custom Website Development',
    secondaryCta: 'View Case Studies',
    secondaryAction: 'portfolio',
    pills: ['Mobile-First Architecture', 'Global Cloud CDN', '99+ Core Web Vitals'],
    floatingBadge: 'Web Platforms',
    floatingText: 'Global Export Portals',
  },
];

export interface ServiceGalleryItem {
  id: string;
  title: string;
  category: string;
  description: string;
  technician: string;
  tags: string[];
  imageJpg: string;
  imageWebp: string;
  alt: string;
  badge: string;
  servicePrefill?: string;
}

export const VERIFIED_SERVICE_GALLERY: ServiceGalleryItem[] = [
  {
    id: 'hp-paper-jam',
    title: 'HP LaserJet Roller & Paper Feed Restoration',
    category: 'Printers & Imaging',
    description: 'Replaced worn pickup rollers and cleared gear assembly jams on enterprise HP LaserJet units for Paris Road offices.',
    technician: 'Engr. Hamza - Senior Hardware Lead',
    tags: ['HP LaserJet', 'Roller Kit', 'Paper Feed', 'Sialkot Tech'],
    imageJpg: '/images/hp_paper_jam_1791024057573.jpg',
    imageWebp: '/images/hp_paper_jam_1791024057573.webp',
    alt: 'HP LaserJet printer roller repair and paper jam fix at Sialkot diagnostic bench',
    badge: 'Printer Workshop',
    servicePrefill: 'HP Printer Roller Repair',
  },
  {
    id: 'canon-ink-leakage',
    title: 'Canon Continuous Ink System & Printhead Service',
    category: 'Printers & Imaging',
    description: 'Cleaned clogged ink delivery tubes, purged airlocks, and aligned precision printheads for high-volume photo printing.',
    technician: 'Faraz Reza - Imaging Technician',
    tags: ['Canon Pixma', 'Printhead Clean', 'Ink System', 'Kotli Behram'],
    imageJpg: '/images/canon_ink_repair_1791024077688.jpg',
    imageWebp: '/images/canon_ink_repair_1791024077688.webp',
    alt: 'Canon printer ink tube cleaning and printhead maintenance in Sialkot lab',
    badge: 'Imaging Bench',
    servicePrefill: 'Canon Printhead Service',
  },
  {
    id: 'laptop-motherboard-repair',
    title: 'Laptop Motherboard Power Rail Micro-Soldering',
    category: 'Circuit Board Lab',
    description: 'Traced shorted ceramic capacitors along the 19V primary power rail and replaced damaged MOSFETs under stereo microscope.',
    technician: 'Engr. Hamza - Micro-Electronics Specialist',
    tags: ['Laptop Motherboard', 'Power Rail', 'Micro-Soldering', 'Chip Level'],
    imageJpg: '/images/motherboard_repair_human_1791024094445.jpg',
    imageWebp: '/images/motherboard_repair_human_1791024094445.webp',
    alt: 'Laptop motherboard micro-soldering and capacitor replacement under microscope in Sialkot',
    badge: 'Chip-Level Lab',
    servicePrefill: 'Laptop Motherboard Repair',
  },
  {
    id: 'pos-thermal-printer-setup',
    title: 'Thermal POS Billing Terminal & Cash Drawer Setup',
    category: 'Retail Hardware',
    description: 'Configured high-speed 80mm thermal receipt printers, USB barcode scanners, and auto-kick cash drawers for retail counter checkout.',
    technician: 'Rabia Noor - Systems Specialist',
    tags: ['Thermal Printer', 'POS Terminal', 'Barcode Reader', 'Retail Setup'],
    imageJpg: '/images/pos_thermal_setup_1791024110070.jpg',
    imageWebp: '/images/pos_thermal_setup_1791024110070.webp',
    alt: 'POS billing terminal and thermal receipt printer setup for retail shop in Sialkot',
    badge: 'Retail Hardware',
    servicePrefill: 'POS Terminal Setup',
  },
  {
    id: 'onsite-it-support',
    title: 'On-Site Factory LAN Cabling & Router Configuration',
    category: 'Field Operations',
    description: 'Ran CAT6 cabling, terminated RJ45 patch panels, and deployed dual-band Wi-Fi access points across an industrial sports factory.',
    technician: 'Faraz Reza & Field Support Crew',
    tags: ['On-Site Visit', 'Network Cabling', 'Factory LAN', 'Daska Road'],
    imageJpg: '/images/onsite_technician_human_1791024124026.jpg',
    imageWebp: '/images/onsite_technician_human_1791024124026.webp',
    alt: 'On-site IT technician setting up network cabling at industrial factory near Sialkot',
    badge: 'Field Station',
    servicePrefill: 'On-Site Network Cabling',
  },
];

export const SERVICES: (ServiceItem & {
  number: string;
  summary: string;
  deliverables: string[];
  features: string[];
})[] = [
  {
    id: 'web-development',
    number: '01',
    title: 'Custom Website & Web Application Engineering',
    category: 'software',
    summary:
      'High-performance company websites, B2B export portals, and product catalogs built for international speed, clean SEO, and mobile devices.',
    description:
      'We build fast, secure websites tailored for businesses in Sialkot and overseas. Every page loads under 1 second, works on all phones, and helps you win international buyers.',
    deliverables: [
      'Responsive Mobile & Desktop Layout',
      'Export Catalog & RFQ Inquiry Forms',
      'Ultra-Fast CDN Hosting & SSL Security',
      'Google Search Console & SEO Foundation',
    ],
    features: [
      'Modern TypeScript & React Code',
      'Zero Bloat Architecture',
      'WhatsApp Click-to-Chat Button',
      'Automated Sitemap & Schema Markup',
    ],
    imageUrl: '/assets/aistudio/B2B_Export_Catalogue___RFQ_Portal_2d75f8a2.jpg',
    imageWebp: '/assets/aistudio/B2B_Export_Catalogue___RFQ_Portal_2d75f8a2.webp',
    imageAlt: 'B2B Export Catalogue and RFQ web portal engineered by Evonix Technologies in Sialkot',
  },
  {
    id: 'erp-pos-software',
    number: '02',
    title: 'Retail POS, Billing Software & Inventory Systems',
    category: 'software',
    summary:
      'Reliable point-of-sale software for retail stores, supermarkets, pharmacies, and restaurants with offline sales capability and inventory control.',
    description:
      'Say goodbye to register freezes. Our point-of-sale systems work without internet, sync stock across branches, and print clear receipts in less than a second.',
    deliverables: [
      'Offline-First Checkout Register',
      'Thermal Receipt & Barcode Printing',
      'Real-Time Stock & Low-Stock Alerts',
      'Multi-User Staff & Cashier Permissions',
    ],
    features: [
      'FBR POS Integration Compatibility',
      'Fast Barcode Scanning Flow',
      'Daily Sales Profit Reports',
      'Doorstep Training in Sialkot',
    ],
    imageUrl: '/assets/aistudio/Evonix_Hisaab_Pro_is_the_a1eb40b6_92386285.jpg',
    imageWebp: '/assets/aistudio/Evonix_Hisaab_Pro_is_the_a1eb40b6_92386285.webp',
    imageAlt: 'Evonix Hisaab Pro ERP and Point of Sale billing software in Sialkot',
  },
  {
    id: 'ai-automation',
    number: '03',
    title: 'AI & Enterprise Automation Solutions',
    category: 'software',
    summary:
      'Autonomous LLM agent pipelines, intelligent document parsing, customer workflow automation, and proprietary model integrations engineered to enterprise data security standards.',
    description:
      'Deploy production-ready artificial intelligence directly into your daily operational workflows. We construct secure Retrieval-Augmented Generation (RAG) pipelines, private vector stores, and automated decision engines with zero data leakage.',
    deliverables: [
      'Private RAG Pipelines with Vector Database Search',
      'Autonomous Task & Operations Ingestion Agents',
      'Enterprise LLM Fine-Tuning & Quantized Inference',
      'Client Data Privacy & Zero-Leakage Governance',
    ],
    features: [
      'Custom Gemini API & Open-Weights Model Tuning',
      'High-Accuracy Tool-Calling Pipelines',
      'Real-Time Semantic Knowledge Retrieval',
      'End-to-End Enterprise Role Security',
    ],
    imageUrl: '/assets/aistudio/AI_Chatbots___WhatsApp_Automation_Suite_3c29584a.jpg',
    imageWebp: '/assets/aistudio/AI_Chatbots___WhatsApp_Automation_Suite_3c29584a.webp',
    imageAlt: 'Evonix AI Chatbots and WhatsApp Business Automation Suite by Evonix Technologies',
  },
  {
    id: 'cloud-architecture',
    number: '04',
    title: 'Cloud & Scalable Architecture',
    category: 'software',
    summary:
      'High-availability distributed cloud infrastructure, microservices orchestration, automated CI/CD pipelines, and 99.9% uptime SLA engineering on AWS, Google Cloud, and Cloudflare.',
    description:
      'Ensure your mission-critical applications handle millions of requests without slowdowns. We engineer multi-region database failovers, event-driven streaming queues, and containerized Kubernetes clusters.',
    deliverables: [
      'Multi-Region Cloud Deployment (AWS / GCP / Cloudflare)',
      'Automated Zero-Downtime CI/CD Build Pipelines',
      'High-Throughput PostgreSQL & Redis Caching Layers',
      '99.9% Uptime SLA & Real-Time Telemetry Monitoring',
    ],
    features: [
      'Kubernetes & Docker Container Orchestration',
      'Edge CDN & Global Serverless Edge Computing',
      'DDoS Mitigation & SOC-2 Compliance Ready',
      '24/7 Dedicated Cloud Infrastructure Support',
    ],
    imageUrl: '/assets/aistudio/CRM_Software___Workflow_Automation_ac5af5e6.jpg',
    imageWebp: '/assets/aistudio/CRM_Software___Workflow_Automation_ac5af5e6.webp',
    imageAlt: 'Evonix CRM Software and Workflow Automation platform by Evonix Technologies',
  },
];

export const PORTFOLIO_DATA: {
  websiteClients: PortfolioCategory[];
  softwareClients: PortfolioCategory[];
} = {
  websiteClients: [
    {
      id: 'apex-capital-dubai',
      title: 'Aura Capital Institutional Trading Portal',
      description: 'High-speed institutional financial analytics portal built for a private trading desk in Dubai International Financial Centre.',
      industry: 'FinTech & Capital Markets (Dubai)',
      tags: ['Next.js', 'High Speed', 'Dubai FinTech', 'TypeScript'],
      deliverables: ['Fast Tick Telemetry', 'Secure Client Dashboard', 'Sub-Second Loading'],
      imageUrl: '/src/assets/images/portfolio_fintech_platform_1791375370830.jpg',
      imageWebp: '/src/assets/images/portfolio_fintech_platform_1791375370830.jpg',
      imageAlt: 'Aura Capital financial portal designed for Dubai trading desk',
    },
    {
      id: 'al-mansoor-sports',
      title: 'Shahzad Sports Global B2B Export Catalog',
      description: 'Digital export showroom and bulk RFQ quotation system for a premier Sialkot soccer ball and sports glove exporter.',
      industry: 'Sports Goods Manufacturing (Sialkot)',
      tags: ['Export Web', 'B2B Catalog', 'RFQ Engine', 'Sialkot Exporter'],
      deliverables: ['Digital Product Catalog', 'RFQ WhatsApp Gateway', 'Mobile Optimized'],
      imageUrl: '/src/assets/images/portfolio_ai_copilot_suite_1791375382774.jpg',
      imageWebp: '/src/assets/images/portfolio_ai_copilot_suite_1791375382774.jpg',
      imageAlt: 'Shahzad Sports export catalog website for international buyers',
    },
    {
      id: 'horizon-cargo-logistics',
      title: 'Horizon Cargo Shipping & Customs Portal',
      description: 'Container tracking and export paperwork platform serving cross-border sea freight shipments between Karachi and Dubai.',
      industry: 'International Logistics & Freight',
      tags: ['Freight SaaS', 'Tracking', 'Customs Docs', 'Cargo Portal'],
      deliverables: ['Container Status Lookups', 'CBM Calculator', 'Automated Paperwork'],
      imageUrl: '/src/assets/images/portfolio_logistics_cloud_1791375396392.jpg',
      imageWebp: '/src/assets/images/portfolio_logistics_cloud_1791375396392.jpg',
      imageAlt: 'Horizon Cargo shipping logistics platform for export tracking',
    },
  ],
  softwareClients: [
    {
      id: 'gourmet-mart-pos',
      title: 'Al-Mansoor Gourmet Mart Multi-Branch POS',
      description: 'Point-of-sale system managing 12,000+ grocery items with instant barcode lookups across 4 retail supermarket branches in the UAE.',
      industry: 'Supermarket & Retail Chain (UAE)',
      tags: ['Retail POS', 'Offline Mode', 'Barcode Scanning', 'Stock Sync'],
      deliverables: ['Multi-Branch Realtime Sync', 'Cash Register Failsafe', 'Inventory Forecasting'],
      imageUrl: '/src/assets/images/portfolio_mobile_app_mesh_1791375407563.jpg',
      imageWebp: '/src/assets/images/portfolio_mobile_app_mesh_1791375407563.jpg',
      imageAlt: 'Multi branch POS system for retail supermarkets in UAE',
    },
    {
      id: 'sialkot-surgical-erp',
      title: 'Precision Surgical Lot & Batch Tracking ERP',
      description: 'Factory floor production software tracking stainless steel surgical instruments from forging to ultrasonic cleaning and packaging.',
      industry: 'Surgical Instrument Exporters (Sialkot)',
      tags: ['Factory ERP', 'Batch Tracking', 'Export Quality', 'Sialkot Surgical'],
      deliverables: ['Production Stage Logs', 'Inspection Sign-Off', 'Shipping Carton Labels'],
      imageUrl: '/src/assets/images/portfolio_pos_retail.jpg',
      imageWebp: '/src/assets/images/portfolio_pos_retail.jpg',
      imageAlt: 'Surgical instrument production tracking software in Sialkot',
    },
  ],
};

import { COMPREHENSIVE_STORE_PRODUCTS } from './storeProducts';

export const SHOP_PRODUCTS: ShopProduct[] = COMPREHENSIVE_STORE_PRODUCTS;

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-dubai-transition-1',
    category: 'dubai-transition',
    highlightBadge: 'Enterprise Experience',
    question: 'How does your UAE & international project experience benefit clients in Sialkot?',
    answer:
      'Our senior engineers spent over 20 years delivering high-volume retail POS, ERP, and web portals across the UAE and Pakistan. We bring clean code architecture, written SLAs, and reliable hardware testing directly to Sialkot businesses.',
  },
  {
    id: 'faq-onsite-support-1',
    category: 'onsite-support',
    highlightBadge: 'Doorstep Visits',
    question: 'Do you visit factories and shops in Sialkot for on-site repairs?',
    answer:
      'Yes. Our technicians travel directly to your facility in Paris Road, Cantt, Daska Road, Sambrial, and surrounding industrial zones. We bring diagnostic tools and replacement parts to fix problems on the spot.',
  },
  {
    id: 'faq-pricing-1',
    category: 'pricing',
    highlightBadge: 'Transparent Pricing',
    question: 'How do you charge for IT services and hardware repair?',
    answer:
      'We provide straightforward quotes before touching any equipment. Simple diagnosis at our bench is free, and we only charge once you approve the fix. Software projects receive fixed-price milestone agreements.',
  },
  {
    id: 'faq-software-hardware-1',
    category: 'software-hardware',
    highlightBadge: 'POS Warranty',
    question: 'What warranty do you offer on POS systems and imported hardware?',
    answer:
      'All brand new POS terminals and thermal printers include a 1-year local replacement warranty. Our imported business laptops include a 3-month lab warranty and 10-day testing guarantee with full local support.',
  },
  {
    id: 'faq-software-hardware-2',
    category: 'software-hardware',
    highlightBadge: 'Offline Failsafe',
    question: 'Does your POS billing software continue working if the internet goes down?',
    answer:
      'Yes. Our point-of-sale systems run on an offline-first architecture. You can keep scanning barcodes, printing receipts, and taking cash. The system automatically syncs transactions to the cloud once internet reconnects.',
  },
  {
    id: 'faq-dubai-transition-2',
    category: 'dubai-transition',
    highlightBadge: 'Custom Builds',
    question: 'Can you build custom web software for export manufacturers?',
    answer:
      'Yes. We build custom B2B web catalogs, quotation request engines, and internal production tracking systems designed specifically for sports goods, surgical instruments, and leather exporters in Sialkot.',
  },
  {
    id: 'faq-free-calculators',
    category: 'pricing',
    highlightBadge: '100% Free Tools',
    question: 'Are all Evonix online calculators and eCommerce tools free to use?',
    answer:
      'Yes. All 27 Evonix Technologies fee calculators, export tools, and shipping workstations are 100% free with unlimited browser-based calculations. There are no payment requirements, credit card checks, or license locks.',
  },
  {
    id: 'faq-how-to-start-etsy-shop',
    category: 'ecommerce-etsy',
    highlightBadge: 'Etsy 2026 Guide',
    question: 'How to start an Etsy shop in 2026?',
    answer:
      'Starting an Etsy shop is simple. You first decide what handmade, vintage, or custom crafted goods you want to sell. Next, set up your payment account like Payoneer or a UK business bank, and create your first product listings with clear photos. Calculate seller fees beforehand with our free Etsy Fee Calculator.',
  },
  {
    id: 'faq-etsy-course',
    category: 'ecommerce-etsy',
    highlightBadge: 'Etsy Course Advice',
    question: 'Do I need to pay for an expensive Etsy course to make sales?',
    answer:
      'No, you do not need an expensive Etsy course. Most paid courses repeat basic information that is free in the Etsy Seller Handbook and YouTube. You learn faster by publishing test listings, researching real buyer search terms, and pricing items accurately.',
  },
  {
    id: 'faq-is-etsy-safe-to-buy-from',
    category: 'ecommerce-etsy',
    highlightBadge: 'Buyer Protection',
    question: 'Is Etsy safe to buy from for international customers?',
    answer:
      'Yes, Etsy is very safe to buy from worldwide. Etsy uses strong buyer protection that refunds your money if an order arrives damaged or fails to arrive. Payments go through secure encrypted gateways, so sellers never see your card or bank details.',
  },
  {
    id: 'faq-ali-express',
    category: 'ecommerce-etsy',
    highlightBadge: 'AliExpress Rules',
    question: 'Can I dropship products from Ali Express directly on Etsy?',
    answer:
      'No, direct dropshipping from Ali Express to Etsy is strictly against Etsy policy. Etsy requires goods to be handmade, unique craft supplies, or vintage items older than 20 years. If Etsy detects mass-produced factory items, they will close your shop permanently.',
  },
  {
    id: 'faq-etsy-uk-only',
    category: 'ecommerce-etsy',
    highlightBadge: 'UK Market Focus',
    question: 'What is Etsy UK only and why do sellers prefer the UK market?',
    answer:
      'Etsy UK only means selling specifically inside the United Kingdom market with domestic Royal Mail shipping and GBP currency. Many international sellers prefer the UK because it offers Etsy Payments support, lower return rates, and high buyer purchasing power.',
  },
  {
    id: 'faq-etsy-uk-only-account-open',
    category: 'ecommerce-etsy',
    highlightBadge: 'UK Account Setup',
    question: 'How does Etsy UK only account open work for non-UK residents?',
    answer:
      'For an Etsy UK only account open, overseas sellers register a legal UK Ltd company through UK Companies House. Next, open a verified UK business bank account with Wise or Payoneer, and submit genuine company paperwork to Etsy. Avoid fake details or VPNs.',
  },
  // Web Development & Custom Software (Query Fan-Out)
  {
    id: 'faq-web-dev-cost',
    category: 'web-software',
    highlightBadge: 'Web Development',
    question: 'How much does a custom business website or B2B export portal cost in Pakistan, UAE, or UK?',
    answer:
      'Project cost depends on scope, number of templates, and backend integrations. Brochure and B2B export sites typically cost far less than custom e-commerce stores or buyer portals with live RFQ workflows and ERP sync. We provide fixed-price milestone quotes after scoping your exact requirements, with no hidden license lock-in.',
  },
  {
    id: 'faq-custom-vs-shopify',
    category: 'web-software',
    highlightBadge: 'Platform Comparison',
    question: 'Custom website vs. WordPress or Shopify: which is better long term?',
    answer:
      'Shopify and WordPress are faster for launching simple catalogs, while custom React/Next.js builds excel when you need sub-second speed, complex B2B RFQ quotes, ERP integration, or zero recurring third-party plugin fees. On Shopify, external payment gateways also incur an extra 0.5% to 2.0% transaction surcharge depending on your plan tier.',
  },
  {
    id: 'faq-custom-software-vs-saas',
    category: 'web-software',
    highlightBadge: 'Code Ownership',
    question: 'Should a growing business build custom ERP software or pay monthly for off-the-shelf SaaS?',
    answer:
      'Off-the-shelf SaaS works well for standard teams of 1–5 users, but per-seat subscriptions and add-ons escalate quickly as branches grow. Custom software built with Evonix Technologies gives you 100% source code ownership, offline LAN capability, exact workflow matching, and zero per-user licensing penalties.',
  },
  {
    id: 'faq-erp-ecommerce-sync',
    category: 'web-software',
    highlightBadge: 'Integration',
    question: 'Can you integrate an existing ERP or retail POS system with an online e-commerce store?',
    answer:
      'Yes. We build bidirectional APIs and scheduled sync pipelines that connect offline desktop POS/ERP stock ledgers with Shopify, WooCommerce, or custom web storefronts so online orders automatically reserve warehouse stock and prevent overselling.',
  },
  {
    id: 'faq-google-ai-overviews-seo',
    category: 'web-software',
    highlightBadge: 'AI Search SEO',
    question: 'How can a business website rank in Google AI Overviews and Query Fan-Out results?',
    answer:
      'Google AI Mode splits broad prompts into concurrent sub-queries covering definitions, comparisons, costs, compliance, and how-to steps. Ranking relies on comprehensive topic pages, clear direct answers, accurate Schema.org structured data (Organization, Service, FAQPage, BlogPosting), fast Core Web Vitals, and verifiable experience—never spammy duplicate thin pages.',
  },
  // ERP, Restaurant POS & Leather Manufacturing ERP (Query Fan-Out)
  {
    id: 'faq-restaurant-pos-fbr-pra',
    category: 'erp-pos-leather',
    highlightBadge: 'Restaurant POS',
    question: 'What features should a restaurant POS software in Pakistan include (KDS, KOT, FBR & PRA)?',
    answer:
      'A complete restaurant POS handles table management, dine-in/takeaway/delivery tickets, multi-station KOT (Kitchen Order Tickets), digital Kitchen Display Systems (KDS), waiter tablet ordering, recipe/ingredient inventory deduction, offline-first billing during internet outages, and FBR/PRA/SRB tax invoicing readiness.',
  },
  {
    id: 'faq-restaurant-pos-offline',
    category: 'erp-pos-leather',
    highlightBadge: 'KDS & Offline Mode',
    question: 'Does Evonix restaurant and café POS keep working with kitchen printers if Wi-Fi internet drops?',
    answer:
      'Yes. Waiter tablets, cashier terminals, and thermal KOT/KDS stations communicate over your local router/LAN using an offline-first database, so orders continue firing to grill, fryer, and beverage counters even when external broadband goes down.',
  },
  {
    id: 'faq-leather-erp-hide-yield',
    category: 'erp-pos-leather',
    highlightBadge: 'Leather ERP',
    question: 'How does leather manufacturing ERP software track raw hides, grading, and cutting yield?',
    answer:
      'Evonix Leather ERP records every raw and finished skin by both piece count and exact square footage (sq.ft), hide grade, thickness, and drum lot. During cutting, it compares actual pattern consumption against standard BOM specs to report cutting yield and usable off-cuts for wallets, belts, or gloves.',
  },
  {
    id: 'faq-leather-erp-subcontracting',
    category: 'erp-pos-leather',
    highlightBadge: 'Karigar & BOM',
    question: 'Can leather goods and surgical export ERP manage outside contractor stitching and piece-rate wages?',
    answer:
      'Yes. It issues tracked gate passes for raw hides, hardware trims, or forged blanks sent to external karigars and stitching units, tracks multi-size/color BOMs (jackets, gloves, garments), reconciles returned finished pieces against wastage allowances, and calculates piece-rate payroll automatically.',
  },
  {
    id: 'faq-export-erp-weboc',
    category: 'erp-pos-leather',
    highlightBadge: 'Export Compliance',
    question: 'Does Sialkot industrial export ERP generate WeBOC packing lists, commercial invoices, and CBM reports?',
    answer:
      'Yes. Our export ERP automates buyer purchase orders, batch/lot traceability, master carton dimensions, CBM container fill calculations, multi-currency commercial invoices (USD, EUR, GBP), and WeBOC-ready packing list exports.',
  },
  // Free Online Tools & Marketplace Fee Calculators (Query Fan-Out)
  {
    id: 'faq-free-invoice-no-signup',
    category: 'free-tools',
    highlightBadge: 'Invoice Generator',
    question: 'How do I create a free PDF invoice online without signing up or watermarks?',
    answer:
      'Open the Evonix Free Invoice Generator, enter your business name/logo, client details, itemized products or services, optional sales tax and shipping, choose your currency (PKR, USD, GBP, EUR, AED), and click download/print for a clean watermark-free PDF or 80mm thermal receipt directly in your browser.',
  },
  {
    id: 'faq-amazon-fba-acos-profit',
    category: 'free-tools',
    highlightBadge: 'Amazon FBA',
    question: 'How do you calculate Amazon FBA net profit, Q4 storage fees, and break-even ACoS?',
    answer:
      'Net Profit equals Sale Price minus landed COGS, Amazon referral fee (typically 8%–15%), FBA fulfillment fee, monthly/Q4 peak storage, and estimated return cost. Break-even ACoS equals your pre-ad net profit margin percentage—any PPC campaign below that percentage stays profitable per unit.',
  },
  {
    id: 'faq-etsy-total-fees',
    category: 'free-tools',
    highlightBadge: 'Etsy Fees',
    question: 'How much does Etsy take per sale including Offsite Ads and Payoneer payouts?',
    answer:
      'Standard Etsy deductions include a $0.20 listing fee, a 6.5% transaction fee on item plus shipping, and regional Etsy Payments processing (typically 3%–4% + fixed fee). Offsite Ads add 15% (under $10,000/yr sales) or mandatory 12% (over $10,000/yr, capped at $100/order), plus Payoneer currency conversion spreads if withdrawing internationally.',
  },
  {
    id: 'faq-ebay-fees-promoted',
    category: 'free-tools',
    highlightBadge: 'eBay Fees',
    question: 'How are eBay Final Value Fees, Promoted Listings, and store tiers calculated?',
    answer:
      'eBay calculates Final Value Fees on the total buyer payment (item + shipping + applicable tax) plus a fixed per-order fee ($0.30–$0.40). Non-store accounts pay higher base percentages than Basic/Premium Store tiers, while Promoted Listings add your chosen ad rate only when a buyer purchases via an ad click.',
  },
  {
    id: 'faq-shopify-tiktok-temu-stripe',
    category: 'free-tools',
    highlightBadge: 'Multi-Channel Fees',
    question: 'How do Stripe, Shopify, TikTok Shop, and Temu seller fees compare?',
    answer:
      'Standard US Stripe card charges are 2.9% + $0.30 (+1.5% international, +1% FX). Shopify adds 0.5%–2.0% only when using third-party gateways instead of Shopify Payments. TikTok Shop charges category referral commissions (e.g., 9% UK VAT-inclusive, 6%–8% US) plus optional creator affiliate cuts, while Temu Semi-Managed focuses on lower category commissions with seller-managed local fulfillment.',
  },
];



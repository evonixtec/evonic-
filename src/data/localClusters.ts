// Automated Local SEO Landing Page Data Module
// Service-Location Matrices for Daska, Sambrial, and Wazirabad (Sialkot Industrial Corridor)

export interface IndustrialScenario {
  title: string;
  sector: string;
  serviceScope: string;
  workflowSummary: string;
}

export interface LocalCity {
  slug: 'daska' | 'sambrial' | 'wazirabad';
  name: string;
  urduName: string;
  district: string;
  tagline: string;
  postalCode: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  distanceFromHQLab: string;
  dispatchEtaMinutes: string;
  focusIndustries: string[];
  keyCommercialHubs: string[];
  infraChallenge: string;
  localSolutionNote: string;
  phoneContact: string;
  industrialScenarios: IndustrialScenario[];
}

export interface ClusterService {
  slug: 'it-consultancy' | 'hardware-maintenance' | 'web-development' | 'pos-systems' | 'laptop-repair';
  name: string;
  shortName: string;
  badge: string;
  summary: string;
  detailedSpecs: string[];
  equipmentUsed: string[];
  turnaroundTime: string;
  startingPrice: string;
  warranty: string;
}

export interface LocationServiceCluster {
  citySlug: LocalCity['slug'];
  serviceSlug: ClusterService['slug'];
  metaTitle: string;
  metaDescription: string;
  primaryKeywords: string[];
  headline: string;
  subheadline: string;
  heroPitch: string;
  industrialBenefit: string;
  localFaqs: {
    q: string;
    a: string;
  }[];
}

export const LOCAL_CITIES: Record<LocalCity['slug'], LocalCity> = {
  daska: {
    slug: 'daska',
    name: 'Daska',
    urduName: 'ڈسکہ - سرجیکل و زرعی مشینری کوریڈور',
    district: 'Sialkot District, Punjab, Pakistan',
    tagline: 'Surgical Instruments Forging, Veterinary Tools & Agri-Machinery Hub',
    postalCode: '51010',
    coordinates: {
      lat: 32.3242,
      lng: 74.3508,
    },
    distanceFromHQLab: '24.5 km via Daska Road',
    dispatchEtaMinutes: '35 - 45 Minutes (Est.)',
    focusIndustries: [
      'Surgical Instruments & Scissors Forging',
      'Veterinary Medical Tools Manufacturing',
      'Agricultural Implements & Harvesting Machinery',
      'Flour Mills & Grain Weighbridge Operations',
      'College Road & Nishtar Road Retail Commercial Bazars',
    ],
    keyCommercialHubs: [
      'Daska Road Industrial Belt',
      'College Road Commercial Market',
      'Nishtar Road Electronics & Hardware Market',
      'Gujranwala Road Engineering Zone',
      'Sambrial-Daska Bypass',
    ],
    infraChallenge:
      'Industrial feeder voltage fluctuations and generator transfer phase-shifts along Daska Road and Gujranwala Road that disrupt CNC workstation servers, trip SMPS units, and risk CAD/CAM project files.',
    localSolutionNote:
      'Evonix deploys online double-conversion UPS protection, segmented surge-protected network switches, and mobile motherboard repair technicians dispatched directly from Kotli Behram.',
    phoneContact: '+92 326 324 0002',
    industrialScenarios: [
      {
        title: 'CNC Controller & Factory Server Power Hardening (Daska Road)',
        sector: 'Surgical & Veterinary Instrument Forging',
        serviceScope: 'Industrial IT Infrastructure & Preventative AMC',
        workflowSummary:
          'Isolation of accounts servers and CNC design PCs behind double-conversion UPS lines, paired with scheduled Synology NAS snapshots so feeder switchovers do not corrupt batch production ledgers.',
      },
      {
        title: 'Wholesale Agri-Machinery & Bazaar Billing Deployment (College Road & Nishtar Road)',
        sector: 'Agricultural Spare Parts & Commercial Trading',
        serviceScope: 'Offline-First POS & Khata Billing',
        workflowSummary:
          'Windows LAN retail billing with 80mm thermal invoices, dealer udhaar ledgers, and multi-unit stock control designed to operate cleanly even when broadband connections drop.',
      },
    ],
  },
  sambrial: {
    slug: 'sambrial',
    name: 'Sambrial',
    urduName: 'سمبڑیال - ڈرائی پورٹ و ایئرپورٹ لاجسٹکس زون',
    district: 'Sialkot District, Punjab, Pakistan',
    tagline: 'Sialkot International Airport & Dry Port Trust Export Logistics Center',
    postalCode: '51030',
    coordinates: {
      lat: 32.4776,
      lng: 74.3524,
    },
    distanceFromHQLab: '16.8 km via Airport Corridor',
    dispatchEtaMinutes: '25 - 35 Minutes (Est.)',
    focusIndustries: [
      'Sialkot Dry Port Trust (SDPT) Customs Clearing Offices',
      'Sialkot International Airport (SIAL) Air Cargo Hub',
      'International Freight Forwarders & Bonded Warehousing',
      'Export Processing Zone (EPZ) Light Manufacturing Units',
      'Wazirabad-Sambrial Road Commercial Strip',
    ],
    keyCommercialHubs: [
      'Sialkot Dry Port Terminal Complex',
      'SIAL Airport Cargo City Road',
      'Sambrial Main Bazar & Court Road',
      'Export Processing Zone (EPZ) Corridor',
      'Airport Highway Logistics Park',
    ],
    infraChallenge:
      'Strict WeBOC and PSW customs filing deadlines where thermal shipping label printers, bonded-warehouse barcode scanners, and customs clearing workstations cannot stall before air or sea cargo cut-off windows.',
    localSolutionNote:
      'Evonix delivers dual-ISP failover routing for clearing offices, spare 203/300 DPI thermal label printheads, and priority field technician dispatch along the Airport Corridor.',
    phoneContact: '+92 326 324 0002',
    industrialScenarios: [
      {
        title: 'WeBOC & PSW Dual-WAN Clearing Desk Redundancy (SDPT & SIAL Cargo City)',
        sector: 'Customs Clearing & Air Cargo Forwarding',
        serviceScope: 'Dual-Fiber WAN Failover & Server AMC',
        workflowSummary:
          'Automated primary-to-secondary ISP switching via Mikrotik routing paired with daily off-site encrypted archiving of commercial invoices, packing lists, and Goods Declaration (GD) folders.',
      },
      {
        title: 'High-Volume Carton & Manifest Barcode Printing (EPZ Corridor)',
        sector: 'Bonded Export Warehousing',
        serviceScope: 'Thermal Label Printer Servicing & Spare Kits',
        workflowSummary:
          'Scheduled platen roller cleaning, 203/300 DPI printhead alignment, and hot-swap thermal printer support for GS1-128 and DHL/FedEx 4x6 shipping labels.',
      },
    ],
  },
  wazirabad: {
    slug: 'wazirabad',
    name: 'Wazirabad',
    urduName: 'وزیرآباد - کٹلری، چاقو سازی اور میٹل کرافٹ مرکز',
    district: 'Wazirabad District (Bordering Sialkot), Punjab, Pakistan',
    tagline: 'Cutlery, Hunting Knife Forging & Stainless Steel Fabrication Hub',
    postalCode: '52000',
    coordinates: {
      lat: 32.4419,
      lng: 74.1197,
    },
    distanceFromHQLab: '34.0 km via Sambrial-Wazirabad GT Road',
    dispatchEtaMinutes: '40 - 50 Minutes (Est.)',
    focusIndustries: [
      'Hunting & Damascus Steel Knife Workshops',
      'Commercial Culinary & Kitchen Cutlery Manufacturing',
      'Stainless Steel Tableware & Hospitality Supplies',
      'Nizamabad Metal Craft & Polishing Clusters',
      'GT Road Cutlery Showrooms & Wholesale Trading Centers',
    ],
    keyCommercialHubs: [
      'Nizamabad Industrial Cluster',
      'Wazirabad GT Road Cutlery Market',
      'Circular Road Commercial District',
      'Sialkot-Wazirabad Junction Road',
      'Allahabad & Railway Road Trading Zone',
    ],
    infraChallenge:
      'Conductive stainless-steel grinding and buffing dust in Nizamabad and GT Road workshops settles across intake fans, VRMs, and laser-engraver control boards, leading to thermal shutdowns and board shorts.',
    localSolutionNote:
      'Evonix implements positive-pressure enclosure filtration, periodic ESD chemical cleaning for workshop PCs, and offline showroom POS billing for busy GT Road cutlery wholesalers.',
    phoneContact: '+92 326 324 0002',
    industrialScenarios: [
      {
        title: 'Workshop Dust Protection for Laser Marking & CAD Units (Nizamabad)',
        sector: 'Cutlery Forging & Damascus Blade Production',
        serviceScope: 'Preventative Chemical Cleaning & Thermal Refit',
        workflowSummary:
          'Quarterly ESD vacuum extraction, Noctua thermal compound renewal, and mesh intake shielding for office and fiber-laser workstations exposed to metallic polishing particulate.',
      },
      {
        title: 'Showroom Wholesale Carton & Dozen POS Billing (GT Road & Circular Road)',
        sector: 'Cutlery & Kitchenware Wholesale Distribution',
        serviceScope: 'Multi-Counter Offline Retail & Wholesale POS',
        workflowSummary:
          'Carton/dozen/piece stock conversions, wholesale dealer rate tiers, barcode tagging, and Urdu/English 80mm thermal receipts for high-footfall GT Road showrooms.',
      },
    ],
  },
};

export const CLUSTER_SERVICES: Record<ClusterService['slug'], ClusterService> = {
  'it-consultancy': {
    slug: 'it-consultancy',
    name: 'Industrial IT Consultancy & Enterprise Systems Architecture',
    shortName: 'IT Consultancy',
    badge: 'Enterprise Architecture & Cloud',
    summary:
      'Strategic IT infrastructure planning, WeBOC customs network hardening, dual-fiber SD-WAN failover, automated Synology NAS data protection, and digital workflow architecture for manufacturing plants.',
    detailedSpecs: [
      'Dual-Fiber WAN Failover & Mikrotik Firewall Configuration',
      'WeBOC Customs & FBR Digital Sales Tax Server Hardening',
      'Synology Immutable NAS On-Site & Cloud Backup Mirror',
      'Cat6A Factory Backbone Cabling & Managed Switch VLANs',
      'Ransomware Recovery Planning & Endpoint Access Policies',
    ],
    equipmentUsed: ['Fluke Network Testers', 'Mikrotik Cloud Core Routers', 'Cisco Managed Switches', 'Synology RackStation NAS'],
    turnaroundTime: 'Same-Day Site Survey (Audit Report in 24 Hrs)',
    startingPrice: 'Custom Industrial Retainer Scope',
    warranty: 'Written SLA Response Terms & Documentation',
  },
  'hardware-maintenance': {
    slug: 'hardware-maintenance',
    name: 'Industrial Hardware Maintenance Services & Factory AMC',
    shortName: 'Hardware Maintenance (AMC)',
    badge: 'Scheduled Preventative Care',
    summary:
      'Preventative Annual Maintenance Contracts (AMC) for accounts servers, CAD workstations, thermal label printers, 2D barcode scanners, and office networks with scheduled field technician visits.',
    detailedSpecs: [
      'Bi-Monthly Scheduled Preventative ESD Chemical Cleaning',
      'Thermal Paste Refresh on Production & Accounts Workstations',
      'Hot-Swap Power Supply & SMPS Emergency Replacements',
      'Thermal Receipt & Shipping Label Printer Roller Servicing',
      'Priority On-Site Diagnostic Dispatch Across City Corridor',
    ],
    equipmentUsed: ['ESD Safe Vacuum & Blowers', 'Digital Multimeters', 'Thermal Imagers', 'Spare PSU & Printhead Stock'],
    turnaroundTime: '35 - 50 Min Estimated Field Dispatch',
    startingPrice: 'Monthly & Annual AMC Plans',
    warranty: '90-Day Written Warranty on Replaced Hardware',
  },
  'web-development': {
    slug: 'web-development',
    name: 'B2B Export Website Development & Custom Manufacturing Portals',
    shortName: 'Export Website Development',
    badge: 'High-Speed React / Next.js',
    summary:
      'Fast web applications, interactive product catalogs for surgical, leather, and cutlery exporters, wholesale RFQ workflows, and structured Schema.org architecture engineered to international standards.',
    detailedSpecs: [
      'Fast Static/Edge Rendering via React, Vite & Next.js',
      'Interactive OEM Product Showcase & Spec Filter Catalogs',
      'Automated RFQ & Wholesale Tiered Inquiry Forms',
      'International SEO & Schema.org Markup for US/EU Buyers',
      'Responsive Mobile-First Touch Optimized Layouts',
    ],
    equipmentUsed: ['React / TypeScript Stack', 'Tailwind CSS Design System', 'Edge CDN Hosting', 'Technical SEO Audits'],
    turnaroundTime: '7 - 14 Days Production Delivery',
    startingPrice: 'Written Milestone Quote',
    warranty: '1-Year Code Maintenance Support Included',
  },
  'pos-systems': {
    slug: 'pos-systems',
    name: 'Retail & Wholesale Point of Sale (POS) Software Solutions',
    shortName: 'Retail & Wholesale POS',
    badge: 'Offline-First Billing',
    summary:
      'Reliable offline-first POS software with 80mm thermal receipt printing, multi-unit wholesale billing, FBR Tier-1 readiness, local backup protection, and barcode scanning for retail & trading counters.',
    detailedSpecs: [
      'Offline-First Windows Architecture (Zero Internet Dependency)',
      'FBR Digital Invoicing & Fiscal Tier-1 Integration Ready',
      'Multi-Counter LAN Sync & Automated Daily Local Backups',
      'Barcode Label Generation for 1D/2D & Carton Formats',
      'Digital Khata, Udhaar Reminders & Dead-Stock Reporting',
    ],
    equipmentUsed: ['Thermal Receipt Printers (80mm Auto-Cutter)', '2D Handheld Barcode Scanners', 'Touch POS Terminals', 'Steel Cash Drawers'],
    turnaroundTime: 'On-Site Installation in 24 - 48 Hours',
    startingPrice: 'Single-Counter & Multi-Branch Licenses',
    warranty: 'Written Onboarding & Local Backup Protection',
  },
  'laptop-repair': {
    slug: 'laptop-repair',
    name: 'Doorstep Laptop Repair & Component-Level Motherboard Micro-Soldering',
    shortName: 'Laptop Motherboard Repair',
    badge: 'Chip-Level Lab & Pick-Up',
    summary:
      'Component-level SMD micro-soldering, 19V power rail short-circuit repair, hinge structural restoration, IPS/OLED display replacements, and bench diagnostics with transparent cost approval before repair.',
    detailedSpecs: [
      'Component-Level SMD & MOSFET Replacement under Microscope',
      '19V Charging Rail & Type-C Power IC Fault Diagnostics',
      'Damaged Laptop Hinge Reconstruction & Chassis Reinforcement',
      'Cracked LED/IPS Display Replacement for Business Laptops',
      'Original Batteries, Keyboards & NVMe SSD Upgrades',
    ],
    equipmentUsed: ['Quick 861DW Hot Air Rework Station', 'Stereo Zoom Microscope', 'FLIR Thermal Camera', 'BIOS EEPROM Programmer'],
    turnaroundTime: 'Same-Day Bench Assessment (Fast-Track Available)',
    startingPrice: 'Free Bench Diagnosis (Written Estimate First)',
    warranty: '90-Day Written Hardware Warranty',
  },
};

type CityServiceProfile = {
  metaTitle: string;
  metaDescription: string;
  headline: string;
  subheadline: string;
  heroPitch: string;
  industrialBenefit: string;
  localFaqs: { q: string; a: string }[];
};

const CITY_SERVICE_PROFILES: Record<
  LocalCity['slug'],
  Record<ClusterService['slug'], CityServiceProfile>
> = {
  daska: {
    'it-consultancy': {
      metaTitle: 'IT Consultancy in Daska – Surgical & Factory Systems | Evonix',
      metaDescription:
        'Enterprise IT consultancy in Daska for surgical forging plants and College Road offices. UPS power protection, NAS backups, and dual-WAN networking.',
      headline: 'Industrial IT Consultancy in Daska',
      subheadline: 'Resilient Server, UPS & Network Architecture for Daska Road Factories',
      heroPitch:
        'Purpose-built IT infrastructure planning for Daska surgical instrument exporters, veterinary tool workshops, and Gujranwala Road manufacturing plants.',
      industrialBenefit:
        'Daska Road industrial feeders often experience voltage swings during generator switchovers. We isolate servers behind online double-conversion UPS units, segment production VLANs, and automate daily Synology NAS backups.',
      localFaqs: [
        {
          q: 'How does Evonix protect CNC and accounting servers from Daska industrial feeder voltage drops?',
          a: 'We audit grounding and load profiles first, then deploy true online double-conversion UPS lines and surge-isolated network switches so generator transitions never reboot accounts or CAD servers.',
        },
        {
          q: 'Can you connect our Daska factory floor with a head office on Paris Road Sialkot?',
          a: 'Yes. We configure encrypted site-to-site VPN tunnels over dual-ISP failover routers so inventory, ERP ledgers, and order status stay synchronized across Daska and Sialkot.',
        },
        {
          q: 'How soon can an IT consultant visit our Daska Road or Gujranwala Road plant?',
          a: 'Our Kotli Behram team travels 24.5 km along Daska Road and typically reaches Daska industrial units within an estimated 35 to 45 minute dispatch window.',
        },
        {
          q: 'Do you support ISO batch documentation and automated backup retention for surgical exporters?',
          a: 'Yes. We set up immutable local NAS snapshots plus encrypted cloud copies tailored to surgical quality-audit record retention.',
        },
      ],
    },
    'hardware-maintenance': {
      metaTitle: 'Hardware Maintenance & Factory AMC in Daska | Evonix Technologies',
      metaDescription:
        'Scheduled factory hardware AMC and server maintenance in Daska. Preventative cleaning, SMPS replacement, and thermal printer upkeep for Daska Road units.',
      headline: 'Hardware Maintenance (AMC) in Daska',
      subheadline: 'Preventative Server, Workstation & Thermal Printer Care Across Daska',
      heroPitch:
        'Keep surgical forging offices, grain weighbridge computers, and College Road billing counters operational year-round with scheduled preventative maintenance.',
      industrialBenefit:
        'Machine-shop dust and voltage spikes shorten PC power-supply and motherboard lifespans. Our bi-monthly ESD chemical cleaning and spare-part stock prevent unplanned office halts.',
      localFaqs: [
        {
          q: 'What is covered under an Annual Maintenance Contract (AMC) in Daska?',
          a: 'Bi-monthly preventative dust removal, thermal compound replacement, HDD/SSD SMART health audits, network switch checks, and priority dispatch for server or printer breakdowns.',
        },
        {
          q: 'Do you repair weighbridge and flour-mill accounting computers on Gujranwala Road?',
          a: 'Yes. Our technicians service serial-port weighbridge PCs, dot-matrix printers, and accounts terminals right at your Daska premises.',
        },
        {
          q: 'Are replacement parts covered by written warranty?',
          a: 'Yes. Every new PSU, SSD, RAM module, or thermal printer cutter installed carries a 90-day written hardware warranty.',
        },
        {
          q: 'How do emergency hardware visits work in Daska?',
          a: 'Booked faults are dispatched from our Kotli Behram lab along Daska Road with an estimated arrival window of 35–45 minutes during working hours.',
        },
      ],
    },
    'web-development': {
      metaTitle: 'Export Website Development in Daska – Surgical & OEM Portals | Evonix',
      metaDescription:
        'B2B export websites and OEM catalogs for Daska surgical, veterinary, and agri-machinery manufacturers. Fast React portals with RFQ capture.',
      headline: 'Export Website Development in Daska',
      subheadline: 'B2B OEM Catalogs & RFQ Portals for Daska Surgical & Agri Exporters',
      heroPitch:
        'Present Daska surgical instruments, veterinary forceps, and harvesting machinery to German, UK, and US procurement teams through fast, structured B2B web portals.',
      industrialBenefit:
        'International medical and agricultural buyers compare technical specs and ISO readiness before sending RFQs. We build searchable SKU catalogs with downloadable PDF datasheets and instant WhatsApp/email RFQ routing.',
      localFaqs: [
        {
          q: 'Can you organize thousands of surgical or veterinary SKUs into a searchable catalog?',
          a: 'Yes. We structure instruments by category, steel grade, pattern code, and finish so overseas distributors can filter items and add quantities straight to an RFQ basket.',
        },
        {
          q: 'Do we keep full ownership of our domain and website source code?',
          a: 'Yes. Domains, hosting accounts, and code repositories stay in your company name with zero agency lock-in.',
        },
        {
          q: 'How long does it take to launch a Daska manufacturer B2B portal?',
          a: 'Standard multi-category B2B export websites typically move from specification and product photography review to launch within 7 to 14 days.',
        },
        {
          q: 'Do you include technical SEO and Schema.org setup for overseas searches?',
          a: 'Yes. Every page ships with clean headings, fast Core Web Vitals optimization, and structured Product/Organization schema.',
        },
      ],
    },
    'pos-systems': {
      metaTitle: 'POS Software in Daska – College Road & Wholesale Billing | Evonix',
      metaDescription:
        'Offline-first retail and wholesale POS software in Daska for hardware stores, pharmacies, and bazaars. 80mm thermal billing & Urdu/English Khata.',
      headline: 'Retail & Wholesale POS Systems in Daska',
      subheadline: 'Offline-First Billing, Digital Khata & Barcode Stock Control for Daska',
      heroPitch:
        'Deployed for College Road showrooms, Nishtar Road electronics dealers, Daska pharmacies, and agricultural spare-parts wholesalers.',
      industrialBenefit:
        'Busy wholesale and retail counters cannot pause for slow cloud dashboards. Evonix Hisaab Pro processes barcode scans, loose/carton conversions, and customer udhaar ledgers offline at full speed.',
      localFaqs: [
        {
          q: 'Does your POS software keep running when Daska internet or power fluctuates?',
          a: 'Yes. The software runs natively on your Windows counter PC or local LAN without internet dependency, and backs up automatically to a secondary drive.',
        },
        {
          q: 'Can Daska seed, fertilizer, and spare-parts wholesalers bill in cartons, bags, and pieces?',
          a: 'Yes. Purchase in bulk bags or cartons and sell in individual units or weights while stock automatically stays accurate.',
        },
        {
          q: 'Do you supply 80mm thermal printers and barcode scanners with on-site setup in Daska?',
          a: 'Yes. Our team delivers and configures thermal printers, cash drawers, and 1D/2D scanners directly at your Daska counter with staff training.',
        },
        {
          q: 'Can we send Khata balance reminders to wholesale buyers on WhatsApp?',
          a: 'Yes. Overdue 7/15/30-day party balances can be shared with itemized ledger summaries in one click.',
        },
      ],
    },
    'laptop-repair': {
      metaTitle: 'Laptop Repair in Daska – Chip-Level Motherboard Service | Evonix',
      metaDescription:
        'Business laptop motherboard repair, screen replacement, and SSD upgrades for Daska. Free bench assessment and 90-day written hardware warranty.',
      headline: 'Laptop & Motherboard Repair in Daska',
      subheadline: 'Component-Level Micro-Soldering & Fast Upgrades for Daska Users',
      heroPitch:
        'Serving Daska factory engineers, accountants, and College Road offices with microscope-assisted Dell, HP, and Lenovo motherboard diagnostics.',
      industrialBenefit:
        'Power-adapter surges along feeder lines often burn 19V MOSFETs or Type-C charging ICs without damaging the CPU. We replace faulty SMD components instead of forcing full board swaps.',
      localFaqs: [
        {
          q: 'Do I have to pay if my Daska laptop board cannot be repaired?',
          a: 'Bench diagnostics are free—we inspect the board, share a written repair quote, and you pay only upon approved repair.',
        },
        {
          q: 'Do you pick up dead laptops from Daska or should we visit Kotli Behram?',
          a: 'Both options are available: we can schedule a technician pick-up along Daska Road or receive your unit directly at our Kotli Behram Sialkot workbench.',
        },
        {
          q: 'What laptop brands and models do you service most often from Daska?',
          a: 'Dell Latitude/Precision, HP EliteBook/ProBook, Lenovo ThinkPad, and Acer/ASUS CAD workstations used by factory designers and accounts teams.',
        },
        {
          q: 'How long does SSD/RAM upgrading or screen replacement take?',
          a: 'Standard NVMe SSD cloning, RAM upgrades, and common IPS display swaps are typically completed the same day.',
        },
      ],
    },
  },
  sambrial: {
    'it-consultancy': {
      metaTitle: 'IT Consultancy in Sambrial – SDPT & WeBOC Clearing Networks | Evonix',
      metaDescription:
        'Dedicated IT consultancy for Sambrial Dry Port Trust (SDPT), SIAL Airport cargo agents, and EPZ units. Dual-ISP WeBOC failover and backup systems.',
      headline: 'Industrial IT Consultancy in Sambrial',
      subheadline: 'WeBOC Customs Uptime & Bonded Warehouse Networking for SDPT & SIAL',
      heroPitch:
        'Built specifically for customs clearing agents at Sialkot Dry Port Trust (SDPT), air-freight forwarders at SIAL Cargo City, and Export Processing Zone units.',
      industrialBenefit:
        'Air-cargo flight cut-offs leave zero margin for dropped portals or corrupted GD files. We engineer dual-ISP failover routers and automated NAS archives tailored to clearing workflows.',
      localFaqs: [
        {
          q: 'How does Evonix prevent internet drops during WeBOC or PSW filing at Sambrial Dry Port?',
          a: 'We configure dual-fiber/LTE failover gateways using Mikrotik routers so if your primary fiber line drops, traffic fails over seamlessly to the backup link.',
        },
        {
          q: 'Can you secure commercial invoices and shipping documents across multiple clearing desks?',
          a: 'Yes. We deploy role-based Synology NAS shares with versioned snapshots so accidental deletions or ransomware cannot lock out shipment files.',
        },
        {
          q: 'How quickly can an engineer reach SDPT or SIAL Cargo City Road from your hub?',
          a: 'Sambrial sits just 16.8 km along the Airport Corridor, giving us an estimated 25 to 35 minute dispatch window.',
        },
        {
          q: 'Do you set up structured Cat6A cabling and Wi-Fi for bonded warehouses in EPZ?',
          a: 'Yes. We survey warehouse shelving layouts and install industrial access points for uninterrupted handheld barcode scanner coverage.',
        },
      ],
    },
    'hardware-maintenance': {
      metaTitle: 'Hardware Maintenance & Thermal Printer AMC in Sambrial | Evonix',
      metaDescription:
        'Priority AMC and thermal shipping printer servicing for Sambrial Dry Port and SIAL Airport cargo offices. 25-35 min estimated dispatch.',
      headline: 'Hardware Maintenance (AMC) in Sambrial',
      subheadline: 'Rapid Thermal Label Printer & Clearing Workstation Care at SDPT & SIAL',
      heroPitch:
        'Keep 4x6 shipping label printers, cargo weighbridge PCs, and customs clearance terminals running smoothly through late-evening flight cut-offs.',
      industrialBenefit:
        'Continuous label printing wears thermal elements and rollers rapidly. Our Sambrial AMC keeps clean spare printheads, belts, and hot-swap PC power supplies ready for fast field dispatch.',
      localFaqs: [
        {
          q: 'Do you service Zebra, TSC, and Xprinter 4x6 barcode label printers in Sambrial?',
          a: 'Yes. We calibrate gap sensors, clean adhesive build-up from platen rollers, and replace worn 203/300 DPI thermal printheads on-site.',
        },
        {
          q: 'What happens if a clearing agent workstation fails right before cargo closing?',
          a: 'AMC clients in Sambrial receive priority dispatch along the Airport Corridor with hot-swap PSUs and spare storage drives carried in our mobile kit.',
        },
        {
          q: 'Do you maintain server racks and UPS batteries in EPZ Sambrial?',
          a: 'Yes. Scheduled visits test UPS battery hold-time, inspect rack airflow, and clean server heatsinks before thermal faults occur.',
        },
        {
          q: 'What warranty accompanies replaced hardware parts?',
          a: 'All newly installed SMPS units, SSDs, printheads, and network switches include a written 90-day replacement warranty.',
        },
      ],
    },
    'web-development': {
      metaTitle: 'Web Development in Sambrial – Freight & Export Portals | Evonix',
      metaDescription:
        'Custom B2B web portals for Sambrial freight forwarders, EPZ manufacturers, and cargo clearing agents. Shipment quote tools & fast React architecture.',
      headline: 'Web Development in Sambrial',
      subheadline: 'Freight Forwarding Portals & EPZ Manufacturer Websites',
      heroPitch:
        'Help overseas importers and Sialkot factories discover your Sambrial logistics, bonded warehousing, or EPZ manufacturing capabilities online.',
      industrialBenefit:
        'Global buyers and freight partners evaluate turnaround clarity and documentation discipline. We build shipment-quote calculators, HS/CBM lead forms, and crisp company profiles.',
      localFaqs: [
        {
          q: 'Can you add a freight rate inquiry or CBM volume estimator to our logistics website?',
          a: 'Yes. We can integrate container CBM calculators, port-pair RFQ forms, and direct WhatsApp dispatch routing for air and sea inquiries.',
        },
        {
          q: 'Are your B2B websites built cleanly for Google search and mobile browsers?',
          a: 'Yes. Every portal uses semantic HTML, structured Schema.org data, compressed WebP imagery, and fast responsive navigation.',
        },
        {
          q: 'Can EPZ units showcase private-label sports or surgical manufacturing lines?',
          a: 'Yes. We build multilingual export portals highlighting compliance certifications, MOQ tiers, and sample-dispatch workflows.',
        },
        {
          q: 'How long does custom website delivery take?',
          a: 'Most freight and export showcase websites launch within 7 to 14 days once copy and service lists are confirmed.',
        },
      ],
    },
    'pos-systems': {
      metaTitle: 'POS & Dispatch Billing Software in Sambrial | Evonix Technologies',
      metaDescription:
        'Offline-first POS billing, dispatch manifest printing, and barcode inventory for Sambrial Main Bazar, Airport Road, and EPZ traders.',
      headline: 'POS & Dispatch Billing Systems in Sambrial',
      subheadline: 'Barcode Packing Lists & Retail Billing for Sambrial Traders & Cargo Desks',
      heroPitch:
        'Equipping Sambrial Main Bazar stores, Airport Highway pharmacies, and export packing counters with fast offline Windows billing and barcode tagging.',
      industrialBenefit:
        'Whether billing retail receipts or printing carton dispatch manifests, local SQL storage ensures zero lag even during heavy cellular/broadband congestion near the airport.',
      localFaqs: [
        {
          q: 'Can your POS handle both retail cash sales and wholesale carton billing?',
          a: 'Yes. Evonix Hisaab Pro tracks base units alongside cartons/packs, supports customer price tiers, and prints 80mm thermal receipts or A4 invoices.',
        },
        {
          q: 'Is FBR Tier-1 POS digital invoicing supported if our business is registered?',
          a: 'Yes. Fiscal QR invoice formatting and reporting hooks can be enabled based on your FBR POS registration status.',
        },
        {
          q: 'Do you supply thermal receipt printers, cash drawers, and wireless barcode scanners in Sambrial?',
          a: 'Yes. Complete hardware + software bundles are delivered and configured on-site in Sambrial with staff training.',
        },
        {
          q: 'How safe is our stock and Khata data if a PC develops a Windows fault?',
          a: 'Automated daily backups copy your database to a secondary partition or USB drive so full restoration takes minutes.',
        },
      ],
    },
    'laptop-repair': {
      metaTitle: 'Laptop Repair in Sambrial – SDPT & Field Agent Devices | Evonix',
      metaDescription:
        'Fast business laptop repair, hinges, batteries, and charging IC micro-soldering for Sambrial clearing agents & SIAL staff. Free bench diagnosis.',
      headline: 'Laptop & Motherboard Repair in Sambrial',
      subheadline: 'Fast Turnaround for SDPT Customs Staff & SIAL Cargo Field Laptops',
      heroPitch:
        'Mobile clearing staff rely on ThinkPads, Latitudes, and EliteBooks across SDPT sheds and SIAL cargo aprons—we restore broken hinges, batteries, and charging rails fast.',
      industrialBenefit:
        'Daily travel between clearing counters causes loose Type-C ports, strained hinges, and worn batteries. Our lab handles chassis epoxy reinforcement and precision IC swaps without discarding good motherboards.',
      localFaqs: [
        {
          q: 'Can you reinforce broken laptop hinges cleanly instead of replacing full palmrests?',
          a: 'Yes. We rebuild brass anchor mounts with high-strength structural epoxy and adjust hinge torque so the lid opens smoothly again.',
        },
        {
          q: 'How do laptop drop-off and return work for Sambrial offices?',
          a: 'With Sambrial 16.8 km away along Airport Road, our courier can pick up or you can drop your unit directly at our Kotli Behram diagnostic bench.',
        },
        {
          q: 'Is BIOS password or corrupted firmware recovery supported for corporate laptops?',
          a: 'Yes, for verified device owners, using our hardware EEPROM programmer with full serial-number preservation.',
        },
        {
          q: 'What warranty applies to battery, display, or motherboard component replacements?',
          a: 'Every component-level repair and replacement screen carries a written 90-day hardware warranty.',
        },
      ],
    },
  },
  wazirabad: {
    'it-consultancy': {
      metaTitle: 'IT Consultancy in Wazirabad – Cutlery & Factory Networks | Evonix',
      metaDescription:
        'IT consultancy for Wazirabad & Nizamabad cutlery exporters and GT Road showrooms. Dust-sealed server setups, VPN showroom links, and NAS backups.',
      headline: 'Industrial IT Consultancy in Wazirabad',
      subheadline: 'Dust-Resilient Factory Networks & Design-File Backups for Cutlery Hubs',
      heroPitch:
        'Tailored systems engineering for Nizamabad forging clusters, GT Road cutlery exporters, and Circular Road manufacturing offices.',
      industrialBenefit:
        'Stainless-steel grinding dust damages unshielded office IT, while valuable laser-engraving vectors sit unprotected on single PCs. We build filtered enclosures and automated NAS mirrors.',
      localFaqs: [
        {
          q: 'How do you protect workshop servers and office PCs from metal dust in Nizamabad?',
          a: 'We specify filtered positive-pressure rack enclosures, relocate critical NAS backups away from grinding bays, and set quarterly chemical-clean schedules.',
        },
        {
          q: 'Can you link our Nizamabad workshop stock with our Wazirabad GT Road showroom?',
          a: 'Yes. Secure site-to-site VPN or cloud-sync replication keeps finished-goods counts and custom blade orders aligned between plant and showroom.',
        },
        {
          q: 'Do you back up CorelDRAW, AutoCAD, and fiber-laser engraving pattern libraries?',
          a: 'Yes. Automated daily NAS versioning ensures design files cannot be lost to accidental overwrites or ransom-locker attacks.',
        },
        {
          q: 'What is your technician travel time to Wazirabad?',
          a: 'Via the Sambrial–Wazirabad GT Road corridor (34 km), our field vehicle typically reaches Wazirabad within an estimated 40 to 50 minute window.',
        },
      ],
    },
    'hardware-maintenance': {
      metaTitle: 'Hardware Maintenance (AMC) in Wazirabad – Dust & Laser PC Care | Evonix',
      metaDescription:
        'Factory PC and laser-engraver controller maintenance in Wazirabad & Nizamabad. Metal dust cleanup, thermal repasting, and thermal printer AMC.',
      headline: 'Hardware Maintenance (AMC) in Wazirabad',
      subheadline: 'Conductive Dust Cleanup & Workstation Care for Cutlery & Metal Workshops',
      heroPitch:
        'Prevent motherboard shorts and overheating across Nizamabad, Circular Road, and GT Road offices caused by fine metallic grinding and polishing dust.',
      industrialBenefit:
        'Conductive steel particles bridge SMD pins on exposed motherboards and choke heatsink fins. Our ESD chemical wash, thermal paste refresh, and filtered fan setups keep equipment stable.',
      localFaqs: [
        {
          q: 'Why do factory computers fail faster near Wazirabad polishing and forging units?',
          a: 'Airborne stainless-steel dust conducts electricity and insulates heat when packed into CPU fans, triggering thermal throttling or VRM short circuits.',
        },
        {
          q: 'Do you service the control PCs connected to fiber-laser knife engravers?',
          a: 'Yes. We clean dust from controller PCs, inspect PCI/USB laser cards, and verify grounding without touching sensitive optical alignments.',
        },
        {
          q: 'How often do you schedule preventative visits under a Wazirabad AMC?',
          a: 'Most cutlery units opt for bi-monthly on-site cleaning and health checks paired with priority breakdown callouts.',
        },
        {
          q: 'Are replacement fans, power supplies, and thermal printers backed by warranty?',
          a: 'Yes, all newly supplied parts and repaired hardware carry our 90-day written warranty.',
        },
      ],
    },
    'web-development': {
      metaTitle: 'Export Website Development in Wazirabad – Cutlery & Knife Portals | Evonix',
      metaDescription:
        'B2B cutlery, Damascus knife, and kitchenware export websites in Wazirabad. High-res galleries, MOQ inquiry forms, and global SEO architecture.',
      headline: 'Export Website Development in Wazirabad',
      subheadline: 'B2B Damascus Steel & Culinary Cutlery Showcase Portals for Global Buyers',
      heroPitch:
        'Showcase Wazirabad craftsmanship—hunting knives, Damascus steel blades, chef sets, and hospitality tableware—to North American and European wholesale importers.',
      industrialBenefit:
        'Collectors and wholesale buyers look closely at Damascus fold patterns, Rockwell hardness specs, and MOQ packaging options. We pair fast image-optimized galleries with structured RFQ capture.',
      localFaqs: [
        {
          q: 'Can you display crisp macro blade photos without slowing down the website?',
          a: 'Yes. We convert galleries into responsive WebP sets with lazy loading so international buyers on mobile or desktop load high-res images quickly.',
        },
        {
          q: 'Can buyers filter cutlery sets by blade steel, handle material, and MOQ?',
          a: 'Yes. Custom taxonomy filters let wholesale buyers sort Damascus, 440C, or 420 stainless lines and submit multi-SKU quote requests.',
        },
        {
          q: 'Can we manage product updates ourselves after launch?',
          a: 'Yes. We provide clean admin workflows plus training so your Wazirabad sales team can add new patterns without developer dependency.',
        },
        {
          q: 'Do you assist with domain setup and international Schema.org SEO?',
          a: 'Yes. Structured Product and Organization JSON-LD, clean URLs, and fast mobile layouts come built in.',
        },
      ],
    },
    'pos-systems': {
      metaTitle: 'POS Software in Wazirabad – GT Road Cutlery & Wholesale Billing | Evonix',
      metaDescription:
        'Offline POS billing software in Wazirabad for GT Road cutlery showrooms and Circular Road wholesalers. Carton/dozen stock, Khata & 80mm thermal receipts.',
      headline: 'Retail & Wholesale POS Systems in Wazirabad',
      subheadline: 'Multi-Unit Stock & Showroom Billing for GT Road Cutlery & Retail Traders',
      heroPitch:
        'Built for GT Road wholesale cutlery showrooms, Circular Road kitchenware merchants, and retail stores needing reliable offline billing and Khata tracking.',
      industrialBenefit:
        'Showrooms frequently bill both single gift sets and wholesale dozens/cartons. Evonix Hisaab Pro manages mixed units, party udhaar ledgers, and barcode labels seamlessly offline.',
      localFaqs: [
        {
          q: 'Can the POS convert dozens, boxes, and individual knife pieces automatically?',
          a: 'Yes. Purchase in master cartons or dozens and sell by piece, set, or dozen—inventory updates in real time across every unit.',
        },
        {
          q: 'Will billing slow down or freeze if broadband goes out on GT Road?',
          a: 'Never. Invoices, barcode scans, and thermal receipt printing execute 100% locally on your Windows counter setup.',
        },
        {
          q: 'Can we print custom barcode price stickers for cutlery display boxes?',
          a: 'Yes. Connect any standard thermal barcode printer to output SKU, price, and pattern-code tags directly from stock entries.',
        },
        {
          q: 'Do you migrate existing Excel price lists or paper registers?',
          a: 'Yes. Our onboarding team helps structure your initial catalog and customer Khata balances during installation.',
        },
      ],
    },
    'laptop-repair': {
      metaTitle: 'Laptop Repair in Wazirabad – CAD & Showroom Workstation Care | Evonix',
      metaDescription:
        'Chip-level laptop motherboard repair, thermal cleaning, and SSD upgrades for Wazirabad & Nizamabad. Free bench diagnosis & 90-day warranty.',
      headline: 'Laptop & Motherboard Repair in Wazirabad',
      subheadline: 'Thermal Overhaul, Micro-Soldering & Upgrades for Wazirabad Professionals',
      heroPitch:
        'Restoring overheating CAD laptops, dead power rails, and cracked displays for Wazirabad exporters, laser-design operators, and GT Road business owners.',
      industrialBenefit:
        'Metallic dust and high summer heat clog ultra-book blowers quickly, throttling CPUs or shorting display rails. We strip, ultrasonic-clean, repaste, and repair boards at the SMD level.',
      localFaqs: [
        {
          q: 'Can a liquid-damaged or dust-shorted laptop motherboard be saved without full replacement?',
          a: 'In most cases yes. Under a stereo microscope we remove corroded or shorted MOSFETs and capacitors cleanly after ultrasonic board treatment.',
        },
        {
          q: 'Do you fix overheating and loud fan noise on design and accounts laptops?',
          a: 'Yes. Complete heatsink fin clearing, fan lubrication or replacement, and high-conductivity thermal compound drop CPU temperatures significantly.',
        },
        {
          q: 'Is bench diagnosis free before we approve repair charges?',
          a: 'Yes. Diagnostics are free on our Sialkot workbench and you only pay if you approve the written repair estimate.',
        },
        {
          q: 'What warranty comes with laptop motherboard or screen repairs?',
          a: 'Repaired components and replacement IPS displays carry a written 90-day hardware warranty.',
        },
      ],
    },
  },
};

// Generates distinct, city+service-specific cluster landing page data
export function getClusterData(
  citySlug: LocalCity['slug'],
  serviceSlug: ClusterService['slug']
): LocationServiceCluster {
  const city = LOCAL_CITIES[citySlug];
  const service = CLUSTER_SERVICES[serviceSlug];
  const profile = CITY_SERVICE_PROFILES[citySlug]?.[serviceSlug];

  const primaryKeywords = [
    `${service.shortName.toLowerCase()} ${city.name.toLowerCase()}`,
    `${service.name.toLowerCase()} in ${city.name.toLowerCase()}`,
    `${city.name.toLowerCase()} ${service.shortName.toLowerCase()}`,
    `on-site IT support ${city.name.toLowerCase()}`,
  ];

  return {
    citySlug,
    serviceSlug,
    metaTitle: profile.metaTitle,
    metaDescription: profile.metaDescription,
    primaryKeywords,
    headline: profile.headline,
    subheadline: profile.subheadline,
    heroPitch: profile.heroPitch,
    industrialBenefit: profile.industrialBenefit,
    localFaqs: profile.localFaqs,
  };
}

// Helper to get all 15 location-service combinations
export function getAllLocationServiceCombinations(): {
  citySlug: LocalCity['slug'];
  serviceSlug: ClusterService['slug'];
}[] {
  const cities: LocalCity['slug'][] = ['daska', 'sambrial', 'wazirabad'];
  const services: ClusterService['slug'][] = [
    'it-consultancy',
    'hardware-maintenance',
    'web-development',
    'pos-systems',
    'laptop-repair',
  ];

  const combos: { citySlug: LocalCity['slug']; serviceSlug: ClusterService['slug'] }[] = [];
  for (const city of cities) {
    for (const service of services) {
      combos.push({ citySlug: city, serviceSlug: service });
    }
  }
  return combos;
}

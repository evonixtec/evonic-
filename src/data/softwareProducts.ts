export type ProductCategoryId =
  | 'all'
  | 'signature-erps'
  | 'retail-pos'
  | 'industry-trade'
  | 'healthcare'
  | 'ecommerce'
  | 'education'
  | 'business-services'
  | 'fitness-beauty';

export interface ProductCategoryDef {
  id: Exclude<ProductCategoryId, 'all'>;
  label: string;
  shortLabel: string;
  tagline: string;
}

export interface SoftwareProduct {
  id: number;
  slug: string;
  name: string;
  categoryId: Exclude<ProductCategoryId, 'all'>;
  categoryLabel: string;
  description: string;
  modules: string[];
  printing: string;
  deployment: string;
  currencies: string;
}

export const PRODUCT_CATEGORIES: ProductCategoryDef[] = [
  {
    id: 'signature-erps',
    label: 'Evonix Signature ERPs',
    shortLabel: 'Signature ERPs',
    tagline: 'Flagship UAE & Pakistan industry editions built by Evonix',
  },
  {
    id: 'retail-pos',
    label: 'Retail & POS',
    shortLabel: 'Retail & POS',
    tagline: 'Fast offline billing, barcode checkout & khata ledgers',
  },
  {
    id: 'industry-trade',
    label: 'Industry & Trade',
    shortLabel: 'Industry & Trade',
    tagline: 'Factory BOM, warehouse stock, agriculture & workshops',
  },
  {
    id: 'healthcare',
    label: 'Healthcare',
    shortLabel: 'Healthcare',
    tagline: 'Pharmacies, clinics, hospitals, labs & dental practices',
  },
  {
    id: 'ecommerce',
    label: 'E-Commerce',
    shortLabel: 'E-Commerce',
    tagline: 'Branded stores, marketplaces, WhatsApp ordering & delivery',
  },
  {
    id: 'education',
    label: 'Education',
    shortLabel: 'Education',
    tagline: 'Schools, universities, academies, LMS & libraries',
  },
  {
    id: 'business-services',
    label: 'Business & Services',
    shortLabel: 'Business & Services',
    tagline: 'HR payroll, finance, CRM, hotels, travel & fleet control',
  },
  {
    id: 'fitness-beauty',
    label: 'Fitness & Beauty',
    shortLabel: 'Fitness & Beauty',
    tagline: 'Gyms, salons, spas & beauty parlour bookings',
  },
];

const DEFAULT_PRINTING = '80mm Thermal Receipts & A4/A5 Invoices';
const DEFAULT_DEPLOYMENT = '100% Offline-First Windows & LAN + Automated Daily Backup';
const DEFAULT_CURRENCIES = 'PKR / AED / USD / GBP / SAR';

export const SOFTWARE_PRODUCTS: SoftwareProduct[] = [
  // Category 1: Evonix Signature ERPs (7)
  {
    id: 1,
    slug: 'sialkot-export-manufacturing-erp',
    name: 'Sialkot Export & Manufacturing ERP',
    categoryId: 'signature-erps',
    categoryLabel: 'Evonix Signature ERPs',
    description:
      'Batch/lot tracking, raw material BOM, WebOC/customs export documentation, and costing for surgical, sports & leather factories.',
    modules: [
      'Raw material lot intake & multi-stage Bill of Materials (BOM)',
      'Order-wise production costing & stitching/forging labor sheets',
      'Commercial invoices, packing lists & WebOC export documents',
      'Multi-currency buyer & supplier ledgers with automated backups',
    ],
    printing: 'A4 Export Invoices, Packing Lists & 4x6 Carton Barcodes',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 2,
    slug: 'uae-printing-advertising-erp',
    name: 'UAE Printing & Advertising ERP',
    categoryId: 'signature-erps',
    categoryLabel: 'Evonix Signature ERPs',
    description:
      'FTA VAT 201 & PINT AE e-invoicing ready, Emirate place of supply, LPO/DO, A4/A5 bilingual quotes, workshop job sheets & PDC alerts.',
    modules: [
      'UAE FTA VAT 201 return summaries & PINT AE structured XML readiness',
      'Emirate place-of-supply rules, LPO/DO conversion & PDC cheque alerts',
      'A4/A5 English-Arabic bilingual quotations and tax invoices',
      'Print workshop job sheets with sq.ft / material wastage costing',
    ],
    printing: 'A4/A5 Bilingual Tax Invoices, Delivery Orders & Job Sheets',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 3,
    slug: 'mobile-shop-imei-management-erp',
    name: 'Mobile Shop & IMEI Management ERP',
    categoryId: 'signature-erps',
    categoryLabel: 'Evonix Signature ERPs',
    description:
      'IMEI serial inventory, new & used mobile trade-in workflows, repair job cards, and instant thermal receipts.',
    modules: [
      'Unique IMEI / serial number intake, warranty & PTA status records',
      'Used phone buy-back & trade-in CNIC verification sheets',
      'Mobile repair bench job cards with parts and technician tracking',
      'Accessories barcode billing & instant 80mm thermal receipts',
    ],
    printing: DEFAULT_PRINTING,
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 4,
    slug: 'computer-it-printer-service-erp',
    name: 'Computer, IT & Printer Service ERP',
    categoryId: 'signature-erps',
    categoryLabel: 'Evonix Signature ERPs',
    description:
      'Toner/model compatibility tracking, technician repair bench, AMC service contracts, and spare parts inventory.',
    modules: [
      'Serial & warranty tracking for laptops, desktops, and printers',
      'Toner, drum, and fuser model compatibility lookup',
      'Container lot splitting, AMC contracts & repair bench job tickets',
      'Unified customer & supplier Khata with WhatsApp reminders',
    ],
    printing: DEFAULT_PRINTING,
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 5,
    slug: 'surgical-dental-instruments-erp',
    name: 'Surgical & Dental Instruments ERP',
    categoryId: 'signature-erps',
    categoryLabel: 'Evonix Signature ERPs',
    description:
      'Instrument catalog, finish/grade tracking, sample management, export packing lists, and multi-currency invoicing.',
    modules: [
      'Photo-indexed surgical & dental instrument catalog by article code',
      'Stainless grade, satin/mirror finish & CE/lot batch tracking',
      'Buyer sample dispatch tracker and proforma-to-shipment workflow',
      'Export packing lists, HS code mapping & multi-currency invoicing',
    ],
    printing: 'A4 Export Proforma/Invoices, Packing Lists & Barcode Stickers',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 6,
    slug: 'garments-footwear-crockery-pos',
    name: 'Garments, Footwear & Crockery POS',
    categoryId: 'signature-erps',
    categoryLabel: 'Evonix Signature ERPs',
    description:
      'Size/color variant matrix, barcode label generation, wholesale/retail pricing tiers, and fast counter billing.',
    modules: [
      'Size, color, article & season variant matrix management',
      'In-house hang-tag and box barcode sticker printing',
      'Separate wholesale carton and retail piece rate lists',
      'Fast exchange/return counter billing and daily net profit reports',
    ],
    printing: '80mm Thermal Receipts, Hang-Tags & Barcode Labels',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 7,
    slug: 'whatsapp-ai-sales-support-agent',
    name: 'WhatsApp AI Sales & Support Agent',
    categoryId: 'signature-erps',
    categoryLabel: 'Evonix Signature ERPs',
    description:
      '24/7 multilingual AI assistant that qualifies website leads and routes pre-filled inquiries straight to WhatsApp.',
    modules: [
      'Instant English, Roman Urdu, Urdu & Arabic lead responses',
      'Page-aware opening hooks tailored to products or calculators',
      'Automated qualification for business type, city & volume',
      '1-click pre-filled WhatsApp handoff straight to your sales team',
    ],
    printing: 'Cloud/Web Widget + Structured Lead Summaries',
    deployment: 'Cloud-Hosted 24/7 AI Widget with Custom Business Guardrails',
    currencies: DEFAULT_CURRENCIES,
  },

  // Category 2: Retail & POS (5)
  {
    id: 8,
    slug: 'retail-pos-shop-erp',
    name: 'Retail POS & Shop ERP',
    categoryId: 'retail-pos',
    categoryLabel: 'Retail & POS',
    description:
      'Fast point of sale with inventory, barcode scanning, 80mm thermal receipts, customer credit khata & daily profit reports.',
    modules: [
      '1-second barcode scanning & keyboard-first cashier checkout',
      'Customer credit Khata (udhaar) with WhatsApp balance reminders',
      'Cash drawer (galla) closing, expenses & daily net profit summary',
      'Role-based cashier permissions and automatic local backups',
    ],
    printing: DEFAULT_PRINTING,
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 9,
    slug: 'supermarket-grocery-pos',
    name: 'Supermarket & Grocery POS',
    categoryId: 'retail-pos',
    categoryLabel: 'Retail & POS',
    description:
      'High-speed checkout, weight/piece barcode scale support, multi-counter billing, and low-stock alerts.',
    modules: [
      'Multi-counter LAN billing with zero internet freeze at rush hour',
      'Weighing-scale barcode parsing & loose/carton unit conversion',
      'Expiry warnings, bundle promotions & automatic reorder alerts',
      'Bulk Excel item import for 20,000+ grocery SKUs',
    ],
    printing: '80mm Thermal Receipts & Shelf Barcode Labels',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 10,
    slug: 'restaurant-pos-system',
    name: 'Restaurant POS System',
    categoryId: 'retail-pos',
    categoryLabel: 'Retail & POS',
    description:
      'Table management, kitchen order tickets (KOT), menu control, thermal receipts, and daily sales reporting.',
    modules: [
      'Visual floor & table layout with dine-in, takeaway & delivery modes',
      'Instant Kitchen Order Tickets (KOT) routed to station printers',
      'Split bills, waiter tracking, deals & recipe stock deduction',
      'Shift-wise cash closing and item profitability reports',
    ],
    printing: '80mm Kitchen KOT & Customer Thermal Receipts',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 11,
    slug: 'cafe-bakery-pos',
    name: 'Cafe & Bakery POS',
    categoryId: 'retail-pos',
    categoryLabel: 'Retail & POS',
    description:
      'Quick counter order taking, combo deals, batch expiry, discounts, and instant receipt printing.',
    modules: [
      'Touch-friendly counter screen for coffees, cakes & bakery trays',
      'Custom cake advance booking slips & pickup reminders',
      'Daily freshness/batch expiry tracking & wastage log',
      'Combo deals, loyalty discounts & instant shift cash reports',
    ],
    printing: DEFAULT_PRINTING,
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 12,
    slug: 'wholesale-distribution-erp',
    name: 'Wholesale & Distribution ERP',
    categoryId: 'retail-pos',
    categoryLabel: 'Retail & POS',
    description:
      'Bulk order billing, dealer accounts, credit recovery ledger, purchase management, and route sales reports.',
    modules: [
      'Carton, dozen & piece automatic stock conversion',
      'Area/route salesman booking, load sheets & recovery ledgers',
      'Dealer-wise price lists, credit limits & aging statements',
      'Supplier purchase bills, bonus schemes & margin analysis',
    ],
    printing: 'A4/A5 Wholesale Invoices, Load Sheets & Thermal Slips',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },

  // Category 3: Industry & Trade (5)
  {
    id: 13,
    slug: 'manufacturing-erp',
    name: 'Manufacturing ERP',
    categoryId: 'industry-trade',
    categoryLabel: 'Industry & Trade',
    description:
      'Production planning, Bill of Materials (BOM), raw material consumption, work orders, and finished goods control.',
    modules: [
      'Multi-level Bill of Materials (BOM) & recipe templates',
      'Departmental work orders and floor-level material issue notes',
      'Batch yield, scrap tracking & unit manufacturing cost analysis',
      'Finished goods dispatch and integrated factory accounting',
    ],
    printing: 'A4 Work Orders, Dispatch Notes & Carton Barcodes',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 14,
    slug: 'inventory-warehouse-management',
    name: 'Inventory & Warehouse Management',
    categoryId: 'industry-trade',
    categoryLabel: 'Industry & Trade',
    description:
      'Multi-branch/multi-godown stock transfers, barcode-based stock audits, and automated reorder alerts.',
    modules: [
      'Unlimited warehouses, racks & bin location tracking',
      'Inter-branch stock transfer notes with receive verification',
      'Fast barcode stock-take reconciliation and shrinkage reports',
      'Minimum stock alerts and dead-stock aging dashboards',
    ],
    printing: 'Barcode Labels, GRN Receipts & A4 Stock Valuation Sheets',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 15,
    slug: 'agriculture-fertilizer-erp',
    name: 'Agriculture & Fertilizer ERP',
    categoryId: 'industry-trade',
    categoryLabel: 'Industry & Trade',
    description:
      'Built for pesticide, seed & fertilizer dealers with batch tracking, dealer khata, and seasonal profit reports.',
    modules: [
      'Batch number, expiry & regulatory registration tracking',
      'Farmer & sub-dealer seasonal credit (crop-cycle) Khata',
      'Bag/bottle unit conversions and company scheme adjustments',
      'Seasonal collection, recovery & net profit statements',
    ],
    printing: DEFAULT_PRINTING,
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 16,
    slug: 'construction-real-estate-erp',
    name: 'Construction & Real Estate ERP',
    categoryId: 'industry-trade',
    categoryLabel: 'Industry & Trade',
    description:
      'Housing projects, plot/unit booking, installment schedules, customer ledgers, and contractor billing.',
    modules: [
      'Project blocks, plot/apartment inventory & booking maps',
      'Automated installment plans, transfer fees & overdue notices',
      'Site-wise material purchase & contractor running bills',
      'Real-time project cashflow and buyer payment ledgers',
    ],
    printing: 'A4 Allotment Letters, Payment Receipts & Ledger Statements',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 17,
    slug: 'automobile-workshop-management',
    name: 'Automobile Workshop Management',
    categoryId: 'industry-trade',
    categoryLabel: 'Industry & Trade',
    description:
      'Vehicle job cards, spare parts issue, mechanic labour billing, and complete service history by registration number.',
    modules: [
      'Vehicle registration & chassis-based service history lookup',
      'Mechanic job cards with bay assignment & labour charges',
      'Spare parts store issue directly onto active job cards',
      'Oil-change / next-service WhatsApp reminders & thermal bills',
    ],
    printing: 'A4/A5 Job Cards, Estimates & 80mm Service Receipts',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },

  // Category 4: Healthcare (5)
  {
    id: 18,
    slug: 'pharmacy-management-system',
    name: 'Pharmacy Management System',
    categoryId: 'healthcare',
    categoryLabel: 'Healthcare',
    description:
      'FEFO expiry tracking, salt/generic search, 3-tier unit conversion (box/strip/tablet), purchases, and supplier ledgers.',
    modules: [
      'FEFO (First-Expiry-First-Out) batch selection & expiry alerts',
      'Instant search by medicine brand name or generic salt formula',
      '3-tier stock unit conversion (Box -> Strip -> Tablet)',
      'Distributor purchase invoices, returns & narcotic register logs',
    ],
    printing: DEFAULT_PRINTING,
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 19,
    slug: 'clinic-management-system',
    name: 'Clinic Management System',
    categoryId: 'healthcare',
    categoryLabel: 'Healthcare',
    description:
      'Patient registration with auto MRN, token queue display, doctor appointments, digital prescriptions, and billing.',
    modules: [
      'Fast patient registration with automatic Medical Record Number (MRN)',
      'OPD token queue screen & doctor-wise appointment scheduling',
      'Printable digital prescriptions with past visit history',
      'Doctor fee splits, consultation slips & daily clinic accounts',
    ],
    printing: 'A4/A5 Prescriptions, 80mm Token Slips & Fee Receipts',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 20,
    slug: 'hospital-management-system-hms',
    name: 'Hospital Management System (HMS)',
    categoryId: 'healthcare',
    categoryLabel: 'Healthcare',
    description:
      'OPD/IPD admissions, ward management, doctors, lab, pharmacy, and unified hospital billing.',
    modules: [
      'OPD reception, IPD admissions, bed/ward & discharge summaries',
      'Connected in-house pharmacy & diagnostic lab billing',
      'Doctor/surgeon share calculations & panel corporate billing',
      'Complete hospital revenue, shift cash & expense reporting',
    ],
    printing: 'A4 Discharge Summaries, Lab Reports & 80mm OPD Tokens',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 21,
    slug: 'diagnostic-lab-system',
    name: 'Diagnostic Lab System',
    categoryId: 'healthcare',
    categoryLabel: 'Healthcare',
    description:
      'Test bookings, barcode sample tracking, customizable lab report templates, and automated result printing.',
    modules: [
      'Test catalog with normal reference ranges by age & gender',
      'Sample collection barcode labels & referring doctor tracking',
      'Customizable letterhead PDF & QR-verified lab reports',
      'One-click WhatsApp report sharing and daily collection tally',
    ],
    printing: 'A4 Diagnostic Reports, Sample Barcodes & 80mm Booking Slips',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 22,
    slug: 'dental-clinic-software',
    name: 'Dental Clinic Software',
    categoryId: 'healthcare',
    categoryLabel: 'Healthcare',
    description:
      'Dental tooth charts, multi-visit treatment plans, appointment reminders, and patient billing.',
    modules: [
      'Interactive adult & pediatric dental tooth charting',
      'Multi-visit treatment plans (orthodontics, implants, root canal)',
      'X-ray / clinical photo attachment per patient MRN',
      'Installment payment tracking & WhatsApp appointment reminders',
    ],
    printing: 'A4 Treatment Plans, Prescriptions & 80mm Receipts',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },

  // Category 5: E-Commerce (7)
  {
    id: 23,
    slug: 'custom-ecommerce-storefront',
    name: 'Custom E-Commerce Storefront',
    categoryId: 'ecommerce',
    categoryLabel: 'E-Commerce',
    description:
      'High-speed branded online store with catalog, cart, checkout, payment gateways, and order management.',
    modules: [
      'Mobile-first SEO storefront with instant search & variant filters',
      'Stripe, Payoneer, COD & UAE/UK/US card gateway checkout',
      'Order management admin panel & live inventory sync',
      'Automated order emails, coupons & pixel conversion tracking',
    ],
    printing: '4x6 Shipping Labels & A4/Thermal Order Invoices',
    deployment: 'Cloud Edge Deployment + Optional Offline POS Stock Sync',
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 24,
    slug: 'multi-vendor-marketplace',
    name: 'Multi-Vendor Marketplace',
    categoryId: 'ecommerce',
    categoryLabel: 'E-Commerce',
    description:
      'Multi-seller onboarding, automated commission splits, vendor dashboards, and admin control.',
    modules: [
      'Self-service seller registration, KYC approval & store pages',
      'Automated category commission splits & payout statements',
      'Seller inventory, order fulfillment & refund workflows',
      'Central marketplace admin moderation & analytics',
    ],
    printing: 'Vendor Packing Slips & Automated Payout Invoices',
    deployment: 'Scalable Cloud Architecture with Role-Based Dashboards',
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 25,
    slug: 'food-delivery-system',
    name: 'Food Delivery System',
    categoryId: 'ecommerce',
    categoryLabel: 'E-Commerce',
    description:
      'Restaurant menus, online ordering, rider assignment, and live delivery status tracking.',
    modules: [
      'Direct commission-free web & mobile ordering menu',
      'Add-ons, meal combos, delivery zones & minimum order rules',
      'Instant kitchen order alert & rider dispatch assignment',
      'Live order status updates for customers via web/WhatsApp',
    ],
    printing: '80mm Kitchen KOT & Delivery Rider Slips',
    deployment: 'Cloud Ordering Portal Synced with Restaurant POS',
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 26,
    slug: 'grocery-delivery-app-web',
    name: 'Grocery Delivery App & Web',
    categoryId: 'ecommerce',
    categoryLabel: 'E-Commerce',
    description:
      'Online mart with delivery time slots, area/zone charges, and order dispatch management.',
    modules: [
      'Fast category browsing with quick add-to-cart quantities',
      'Scheduled delivery time slots & zone-based delivery fees',
      'Picker packing lists with item substitution handling',
      'COD & online payment reconciliation with mart inventory',
    ],
    printing: '80mm Packing Lists & Delivery Invoices',
    deployment: 'Web & Mobile App Connected to Supermarket POS',
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 27,
    slug: 'whatsapp-catalog-ordering',
    name: 'WhatsApp Catalog & Ordering',
    categoryId: 'ecommerce',
    categoryLabel: 'E-Commerce',
    description:
      'Mobile-friendly product catalog with 1-click WhatsApp checkout so customers order directly on WhatsApp.',
    modules: [
      'Ultra-fast mobile product catalog with zero login friction',
      'Cart builder that formats itemized orders straight into WhatsApp',
      'Easy price/stock updates from a clean admin sheet',
      'Ideal for boutiques, wholesalers, bakeries & local brands',
    ],
    printing: 'Itemized WhatsApp Order Slips & 80mm Counter Receipts',
    deployment: 'Cloud Storefront with Direct WhatsApp Business Handoff',
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 28,
    slug: 'order-courier-tracking-portal',
    name: 'Order & Courier Tracking Portal',
    categoryId: 'ecommerce',
    categoryLabel: 'E-Commerce',
    description:
      'COD order status automation, courier API sync, tracking numbers, and customer notifications.',
    modules: [
      '1-click courier booking & bulk 4x6 airway bill printing',
      'Live COD shipment status sync & return (RTO) reconciliation',
      'Branded customer tracking page with WhatsApp status alerts',
      'Fake-order flagger & courier settlement ledger',
    ],
    printing: '4x6 Thermal Courier Labels & Bulk Load Sheets',
    deployment: 'Cloud Operations Portal + Local Thermal Label Printing',
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 29,
    slug: 'subscription-membership-store',
    name: 'Subscription & Membership Store',
    categoryId: 'ecommerce',
    categoryLabel: 'E-Commerce',
    description:
      'Recurring billing plans, automated renewals, and member-only digital/physical product access.',
    modules: [
      'Weekly, monthly & annual recurring subscription tiers',
      'Automated renewal invoices, trial periods & upgrade paths',
      'Gated member portal for digital downloads or recurring boxes',
      'Churn alerts, MRR metrics & payment retry handling',
    ],
    printing: 'Automated PDF Subscription Invoices & Receipts',
    deployment: 'Cloud SaaS Storefront with Stripe/Card Billing',
    currencies: DEFAULT_CURRENCIES,
  },

  // Category 6: Education (5)
  {
    id: 30,
    slug: 'school-management-system',
    name: 'School Management System',
    categoryId: 'education',
    categoryLabel: 'Education',
    description:
      'Admissions, student/staff attendance, exam results, fee vouchers, transport, and parent portal.',
    modules: [
      'Student admissions, class/section rosters & ID card printing',
      'Automated monthly fee challans, arrears & sibling discounts',
      'Exam marks entry, grade calculation & printable result cards',
      'Daily attendance SMS/WhatsApp alerts & staff payroll',
    ],
    printing: '3-Copy Fee Vouchers, Result Cards & Student ID Cards',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 31,
    slug: 'college-university-erp',
    name: 'College & University ERP',
    categoryId: 'education',
    categoryLabel: 'Education',
    description:
      'Departments, semester enrollment, GPA/result compilation, faculty workload, and student portals.',
    modules: [
      'Department, degree program & credit-hour course enrollment',
      'Semester exam tabulation, CGPA transcripts & merit lists',
      'Faculty timetable allocation & attendance compliance tracking',
      'Tuition installment ledgers, scholarships & student portal',
    ],
    printing: 'A4 Transcripts, Fee Challans & Admit Cards',
    deployment: 'On-Premise Campus LAN + Optional Cloud Student Portal',
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 32,
    slug: 'academy-coaching-center',
    name: 'Academy & Coaching Center',
    categoryId: 'education',
    categoryLabel: 'Education',
    description:
      'Batch scheduling, monthly fee tracking, test series marks, and attendance alerts.',
    modules: [
      'Subject & batch scheduling with teacher revenue share splits',
      'Monthly fee receipts with instant defaulter list alerts',
      'Weekly test series result sheets sent to parents on WhatsApp',
      'QR/manual attendance tracking per batch',
    ],
    printing: '80mm Fee Receipts & A4 Test Result Sheets',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 33,
    slug: 'online-lms-elearning-portal',
    name: 'Online LMS / E-Learning Portal',
    categoryId: 'education',
    categoryLabel: 'Education',
    description:
      'Video courses, quizzes, assignments, student progress tracking, and auto-generated certificates.',
    modules: [
      'Structured video lessons, downloadable notes & drip content',
      'Timed MCQs, graded assignments & student progress bars',
      'Auto-generated QR-verifiable completion certificates',
      'Course sales checkout & instructor analytics dashboard',
    ],
    printing: 'Verifiable PDF Certificates & Enrollment Receipts',
    deployment: 'Cloud Web Portal with Mobile-Responsive Player',
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 34,
    slug: 'library-management-system',
    name: 'Library Management System',
    categoryId: 'education',
    categoryLabel: 'Education',
    description:
      'Book cataloging, barcode issue/return, overdue fine calculation, and member cards.',
    modules: [
      'ISBN, author, shelf & category book cataloging',
      '1-scan barcode book issue, renewal & return desk',
      'Automatic overdue fine calculation and clearance slips',
      'Member barcode cards & complete borrowing history',
    ],
    printing: 'Book Spine Barcodes, Member Cards & 80mm Fine Receipts',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },

  // Category 7: Business & Services (8)
  {
    id: 35,
    slug: 'hr-payroll-system',
    name: 'HR & Payroll System',
    categoryId: 'business-services',
    categoryLabel: 'Business & Services',
    description:
      'Employee profiles, biometric/manual attendance, leaves, loans/advances, and automated payslip generation.',
    modules: [
      'Employee directory, contracts, shifts & ZKTeco biometric sync',
      'Overtime, late-deduction, leave & holiday calendar rules',
      'Staff loans, salary advances & installment recovery tracking',
      '1-click monthly salary sheet & printable/WhatsApp payslips',
    ],
    printing: 'A4/Thermal Salary Slips & Bank Transfer Sheets',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 36,
    slug: 'accounting-finance-suite',
    name: 'Accounting & Finance Suite',
    categoryId: 'business-services',
    categoryLabel: 'Business & Services',
    description:
      'General ledger, cash/bank vouchers, tax invoices, expense tracking, and balance sheet reporting.',
    modules: [
      'Double-entry Chart of Accounts with Cash, Bank & Journal vouchers',
      'Accounts Receivable/Payable aging & cheque PDC register',
      'Trial Balance, Profit & Loss (P&L) & Balance Sheet in 1 click',
      'Tax invoice support (Pakistan GST / UAE VAT 5%)',
    ],
    printing: 'A4 Vouchers, Tax Invoices & Audited Financial Statements',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 37,
    slug: 'crm-lead-management-system',
    name: 'CRM & Lead Management System',
    categoryId: 'business-services',
    categoryLabel: 'Business & Services',
    description:
      'Lead capture, sales pipeline stages, follow-up reminders, and WhatsApp/email customer tracking.',
    modules: [
      'Visual Kanban sales pipeline from inquiry to closed deal',
      'Auto lead capture from website forms & WhatsApp chats',
      'Sales rep assignment, follow-up alerts & call notes log',
      'Quotation generator and conversion rate dashboards',
    ],
    printing: 'Branded PDF Quotations & Pipeline Reports',
    deployment: 'Cloud or Local LAN Deployment with Role Permissions',
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 38,
    slug: 'project-task-management',
    name: 'Project & Task Management',
    categoryId: 'business-services',
    categoryLabel: 'Business & Services',
    description:
      'Team tasks, milestones, deadlines, time logs, and project progress dashboards.',
    modules: [
      'Client projects, milestone boards & task dependencies',
      'Staff time logs, billable hours & workload tracking',
      'File attachments, approval sign-offs & deadline reminders',
      'Project budget vs. actual cost profitability view',
    ],
    printing: 'A4 Project Status & Client Milestone Reports',
    deployment: 'Cloud & LAN Workspace with Team Permissions',
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 39,
    slug: 'hotel-management-system',
    name: 'Hotel Management System',
    categoryId: 'business-services',
    categoryLabel: 'Business & Services',
    description:
      'Room reservations, check-in/out, housekeeping status, guest folios, and POS billing.',
    modules: [
      'Live room calendar, walk-in & advance group reservations',
      'Fast guest check-in with CNIC/passport record storage',
      'Room service POS, laundry charges & unified guest folios',
      'Housekeeping status board & night-audit revenue summary',
    ],
    printing: 'A4 Guest Folios, Registration Cards & 80mm POS Bills',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 40,
    slug: 'travel-tours-booking-system',
    name: 'Travel & Tours Booking System',
    categoryId: 'business-services',
    categoryLabel: 'Business & Services',
    description:
      'Tour packages, ticket/hotel bookings, customer vouchers, and installment/payment tracking.',
    modules: [
      'Umrah, domestic & international tour package builder',
      'PNR/ticket, visa & hotel supplier voucher management',
      'Passport expiry alerts & passenger document tracking',
      'Agent commissions, installments & multi-currency ledgers',
    ],
    printing: 'A4 Travel Vouchers, Itineraries & Tax Invoices',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 41,
    slug: 'fleet-transport-management',
    name: 'Fleet & Transport Management',
    categoryId: 'business-services',
    categoryLabel: 'Business & Services',
    description:
      'Vehicle registry, driver logs, trip sheets, fuel consumption, and maintenance alerts.',
    modules: [
      'Vehicle registry with fitness, token tax & insurance expiry alerts',
      'Trip sheets, freight bilty billing & driver allowance logs',
      'Fuel average tracking & tire/oil maintenance schedules',
      'Vehicle-wise profit & expense statements',
    ],
    printing: 'A4 Trip Sheets, Freight Bilties & Expense Vouchers',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 42,
    slug: 'event-management-system',
    name: 'Event Management System',
    categoryId: 'business-services',
    categoryLabel: 'Business & Services',
    description:
      'Hall/event bookings, vendor coordination, guest lists, and event billing.',
    modules: [
      'Double-booking-proof marquee/hall calendar (day & night slots)',
      'Per-head catering menus, decor packages & vendor payables',
      'Advance token receipts & balance clearance before event day',
      'Event-wise net profit and catering cost reports',
    ],
    printing: 'A4 Event Contracts, Menu Sheets & Payment Receipts',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },

  // Category 8: Fitness & Beauty (3)
  {
    id: 43,
    slug: 'gym-management-system',
    name: 'Gym Management System',
    categoryId: 'fitness-beauty',
    categoryLabel: 'Fitness & Beauty',
    description:
      'Member subscriptions, biometric/QR attendance, trainer assignments, workout plans, and fee alerts.',
    modules: [
      'Monthly/quarterly membership plans & freeze options',
      'Biometric fingerprint or QR card check-in with expiry lock',
      'Personal trainer assignments, body stats & diet/workout sheets',
      'Automated WhatsApp fee-due reminders & supplement POS',
    ],
    printing: 'Member QR Cards & 80mm Fee Receipts',
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 44,
    slug: 'salon-spa-management',
    name: 'Salon & Spa Management',
    categoryId: 'fitness-beauty',
    categoryLabel: 'Fitness & Beauty',
    description:
      'Appointment calendar, stylist schedules, service packages, product stock, and daily revenue.',
    modules: [
      'Stylist chair booking calendar & walk-in queue screen',
      'Service packages, memberships & retail hair/skin product POS',
      'Automatic stylist commission calculation per service',
      'Client visit history, formulas & daily cash closing',
    ],
    printing: DEFAULT_PRINTING,
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
  {
    id: 45,
    slug: 'beauty-parlour-system',
    name: 'Beauty Parlour System',
    categoryId: 'fitness-beauty',
    categoryLabel: 'Fitness & Beauty',
    description:
      'Bridal/service package booking, staff commission tracking, and customer loyalty history.',
    modules: [
      'Bridal, party makeup & multi-session advance package bookings',
      'Token advance receipts with remaining balance due alerts',
      'Staff commission logs & cosmetic product consumption tracking',
      'Customer loyalty points & repeat booking WhatsApp reminders',
    ],
    printing: DEFAULT_PRINTING,
    deployment: DEFAULT_DEPLOYMENT,
    currencies: DEFAULT_CURRENCIES,
  },
];

export interface ExpandedServicePillar {
  id: string;
  num: string;
  title: string;
  summary: string;
  items: string[];
  ctaLabel: string;
  targetPage?: 'products' | 'custom-software-development' | 'erp-pos-software' | 'web-ecommerce-development' | 'software-development-company-uae' | 'contact';
  externalUrl?: string;
}

export const EXPANDED_SERVICE_PILLARS: ExpandedServicePillar[] = [
  {
    id: 'software-erp',
    num: '01',
    title: 'Software & ERP',
    summary: 'Offline-first Windows ERP, retail POS, and custom business systems built for zero-downtime daily operations.',
    items: [
      'Custom ERP Solutions',
      'Evonix Hisaab Pro POS & Inventory',
      'Custom CRM Development',
    ],
    ctaLabel: 'Start 15-Day ERP Trial',
    targetPage: 'erp-pos-software',
  },
  {
    id: 'web-app-dev',
    num: '02',
    title: 'Web & App Development',
    summary: 'Fast corporate websites, SaaS portals, and Android/iOS business apps engineered with clean TypeScript architectures.',
    items: [
      'Custom Web Applications',
      'SaaS Platforms',
      'Mobile App Development (Android/iOS)',
      'WordPress Development',
    ],
    ctaLabel: 'Discuss Web / App Project',
    targetPage: 'custom-software-development',
  },
  {
    id: 'ecommerce-solutions',
    num: '03',
    title: 'E-Commerce Solutions',
    summary: 'Branded storefronts with direct payment gateways and inventory sync so sellers keep more profit per order.',
    items: [
      'Custom Online Storefronts',
      'Shopify Development',
      'WooCommerce Stores',
      'Payment Gateway Integration (Stripe/Payoneer/UAE)',
    ],
    ctaLabel: 'Launch Online Store',
    targetPage: 'web-ecommerce-development',
  },
  {
    id: 'ai-automation',
    num: '04',
    title: 'AI & Business Automation',
    summary: 'Multilingual WhatsApp AI lead agents and automated workflows wired directly into your ERP, CRM, and billing desk.',
    items: [
      'WhatsApp AI Sales Chatbots',
      'Business Process Automation',
      'Custom AI API Integrations',
    ],
    ctaLabel: 'Automate With AI',
    targetPage: 'custom-software-development',
  },
  {
    id: 'design-branding',
    num: '05',
    title: 'Design & Branding',
    summary: 'Clean UI/UX product interfaces, company identities, and commercial packaging ready for retail and export buyers.',
    items: [
      'UI/UX Product Design',
      'Brand Identity & Logos',
      'Graphic Design & Packaging',
    ],
    ctaLabel: 'Request Design Proposal',
    targetPage: 'contact',
  },
  {
    id: 'digital-growth',
    num: '06',
    title: 'Digital Growth & Marketing',
    summary: 'Technical SEO, structured schema, and targeted ad funnels focused on high-intent B2B and local buyers.',
    items: [
      'Technical SEO Services',
      'Google & Meta Ads',
      'Social Media & WhatsApp Marketing',
    ],
    ctaLabel: 'Book Growth Audit',
    targetPage: 'contact',
  },
  {
    id: 'cloud-infrastructure',
    num: '07',
    title: 'Cloud & IT Infrastructure',
    summary: 'Zero-downtime cloud deployments paired with pre-tested POS hardware and Sialkot doorstep IT engineering.',
    items: [
      'Cloud Deployment (Vercel/AWS/Cloudflare)',
      'Domain & Hosting Setup',
      'POS Hardware & Doorstep IT Support (Sialkot)',
    ],
    ctaLabel: 'Visit Hardware Store',
    externalUrl: 'https://store.evonixtec.com/',
  },
];

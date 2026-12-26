export interface FaqEntry {
  question: string;
  answer: string;
}

/**
 * Explicit SEO <title> overrides (strictly <= 60 characters) for all pages
 * that previously exceeded 60 characters.
 */
export const SEO_TITLE_OVERRIDES: Record<string, string> = {
  'tools/etsy-trend-finder': 'Free Etsy Trend & Keyword Finder | Evonix Tools',
  'services/custom-software-development': 'Custom Software Development Company | Evonix',
  'software-development-company-uae': 'Software & Web Development in UAE | Evonix',
  'tools/invoice-generator': 'Free Online Invoice Generator (PDF) | Evonix',
  'software-house-in-sialkot': 'Software House in Sialkot Guide | Evonix',
  'locations/sialkot/pos-hardware': 'POS Hardware & Printers in Sialkot | Evonix',
  'locations/wazirabad/web-development': 'Web Development in Wazirabad | Evonix',
  'installation-guide': 'Evonix Hisaab Pro Installation Guide | Evonix',
  'locations/wazirabad/pos-systems': 'POS Software in Wazirabad | Evonix',
  'evonix-hisaab-pro': 'Evonix Hisaab Pro — Offline POS & ERP | Evonix',
  'locations/wazirabad/hardware-maintenance': 'Hardware Maintenance in Wazirabad | Evonix',
  'pharmacy-pos-expiry-alert': 'Pharmacy POS with Expiry Alert | Evonix',
  'locations/daska/web-development': 'Export Web Development in Daska | Evonix',
  'locations/wazirabad/laptop-repair': 'Laptop Repair in Wazirabad | Evonix',
  'services/erp-pos-software': 'ERP & Offline POS Software | Evonix',
  'locations/sambrial/it-consultancy': 'IT Consultancy in Sambrial | Evonix',
  'cow-goat-leather-types': 'Cow, Goat & Buffalo Leather ERP | Evonix',
  'tools/etsy-fee-calculator': 'Etsy Fee & Profit Calculator | Evonix Tools',
  'custom-software-development-sialkot': 'Custom Software Development Sialkot | Evonix',
  'khata-software-in-urdu': 'Khata Software in Urdu for PC | Evonix',
  'locations/daska/hardware-maintenance': 'Hardware Maintenance & AMC in Daska | Evonix',
  'locations/daska/pos-systems': 'POS Software in Daska | Evonix',
  'locations/sambrial/pos-systems': 'POS Software in Sambrial | Evonix',
  'locations/wazirabad/it-consultancy': 'IT Consultancy in Wazirabad | Evonix',
  'offline-pos-software-sialkot': 'Offline POS Software Sialkot | Evonix',
  'surgical-instruments-batch-software': 'Surgical Batch Software Sialkot | Evonix',
  'general-trading-software-pakistan': 'General Trading Software Pakistan | Evonix',
  'locations/daska/laptop-repair': 'Laptop Repair in Daska | Evonix',
  'piece-rate-worker-payroll-software': 'Piece Rate Payroll Software Sialkot | Evonix',
  'services/web-ecommerce-development': 'Web & E-Commerce Development | Evonix',
  'locations/sambrial/hardware-maintenance': 'Hardware Maintenance in Sambrial | Evonix',
  'locations/sambrial/laptop-repair': 'Laptop Repair in Sambrial | Evonix',
  'locations/sambrial/web-development': 'Web Development in Sambrial | Evonix',
  'products': '45 Offline ERP, POS & Business Apps | Evonix',
  'sports-goods-production-software': 'Sports Goods Production Software | Evonix',
  'fbr-digital-invoicing-software': 'FBR Digital Invoicing Software | Evonix',
  'leather-cutting-wastage-report': 'Leather Cutting Wastage Software | Evonix',
  'leather-goods-manufacturing-erp': 'Leather Manufacturing ERP Sialkot | Evonix',
  'leather-stock-sq-ft-management': 'Leather Stock Sq Ft Software | Evonix',
  'locations/daska/it-consultancy': 'IT Consultancy in Daska | Evonix',
  'offline-first-software-company': 'Offline-First Software Company | Evonix',
};

/**
 * Explicit SEO <meta name="description"> overrides (strictly 140–160 chars)
 * for all pages that previously exceeded 160 characters.
 */
export const SEO_DESCRIPTION_OVERRIDES: Record<string, string> = {
  'blog/pos-software-in-sialkot':
    'POS software in Sialkot for retail, leather, and wholesale shops. Offline billing, barcode, and inventory setup in Kotli Behram and Rangpura.',
  'tools/mercari-fee-calculator':
    'Free Mercari fee calculator using official US rates: 10% flat seller fee on item plus buyer-paid shipping, $0 seller processing fee, and profit.',
  'tools/etsy-trend-finder':
    'Discover rising Etsy trends, breakout buyer keywords, and low-competition niches with Google Trends data, competition scores, and 13-tag SEO tools.',
  'tools/ebay-uk-fee-calculator':
    'Free eBay UK fee calculator for ebay.co.uk. Compare business seller final value fees, per-order fees, 0.35% regulatory fees, and private seller rules.',
  'services':
    'Full-service software house covering ERP & POS, custom web and mobile apps, e-commerce, AI automation, branding, technical SEO, and cloud hardware.',
  'tools/depop-fee-calculator':
    'Free Depop fee calculator for US and UK sellers. Estimate 0% selling fee, payment processing rates, optional Boosted listing fee, and net profit.',
  'tools/eu-ioss-vat-calculator':
    'Free EU IOSS import VAT calculator covering all 27 EU countries (incl. Estonia 24%, Finland 25.5%, Slovakia 23%) and the €150 threshold check.',
  'services/erp-pos-software/computer-it-printers':
    'Offline Windows POS & ERP for computer shops, laptop importers, and repair labs. Track serial warranties, lot costs, thermal receipts, and Khata.',
  'services/erp-pos-software':
    'Fast, offline-first ERP and POS software for pharmacies, mobile shops, garments, spare parts, and retail chains with barcode billing and ledgers.',
  'tools/uk-vat-calculator':
    'Free UK VAT calculator using official GOV.UK / HMRC rates (20% standard, 5% reduced, 0% zero-rated). Add or remove VAT to see net and gross totals.',
  'tools/fbr-tier1-pos-checker':
    'Check in 30 seconds if your pharmacy, garment, or retail shop qualifies as an FBR Tier-1 Retailer under Section 2(43A) POS rules in Pakistan.',
  'blog/sialkot-export-factory-erp-customs-weboc-power-surge-protection':
    'Blueprint for Sialkot exporters to prevent WeBOC customs freezes, shield servers from generator surges, and stabilize factory LAN billing systems.',
  'custom-software-development-sialkot':
    'Custom software development company in Sialkot building factory ERPs, B2B export portals, and offline Windows apps with full source code ownership.',
  'tools/poshmark-fee-calculator':
    'Free Poshmark fee calculator for US sellers. Calculate the $2.95 flat fee under $15, 20% fee on $15+, shipping discounts, labels, and net payout.',
  'accounting-software-pakistan':
    'Practical accounting software in Pakistan with invoicing, inventory, udhaar/khata ledgers, profit reports, a 15-day free trial, and PKR pricing.',
  'blog/factory-to-retail-pos-sync-daska-road-sialkot':
    'Connect Daska Road factories with retail showrooms in Sialkot Cantt and Paris Road using cloud sync, automated transfer gatepasses, and audits.',
  'blog/modern-react-vite-web-development-sialkot-b2b-export-manufacturers':
    'Why Sialkot exporters choose fast React and Vite websites over heavy templates to win B2B wholesale contracts across the US, UK, and Europe.',
  'leather-erp-sialkot':
    'Leather ERP software in Sialkot for tanneries and garment exporters. Track sq-ft hides, cow and goat grades, drum yield, and cutting wastage.',
  'locations/sambrial':
    'IT support, offline POS billing, and custom export software for Sambrial Dry Port Trust and airport logistics teams from our Sialkot tech hub.',
  'blog/export-product-catalog-graphic-design-rangpura-sialkot':
    'Export PDF catalogs, vector logos, and cohesive brand identity design for Sialkot manufacturers in Rangpura and Paris Road meeting global standards.',
  'blog/industrial-cctv-lan-networking-daska-road-sialkot-factories':
    'Fiber optic LAN cabling, outdoor Wi-Fi, and 4K IP CCTV surveillance engineered for factories across Daska Road and Small Industrial Estate, Sialkot.',
  'tools/ai-visibility-checker':
    'Free client-side Query Fan-Out planner for Google AI Overviews. Map sub-queries across 7 intents, inspect trends, and export valid FAQPage JSON-LD.',
  'source-code-ownership':
    'Custom software with full source code ownership in Pakistan. Avoid vendor lock-in and surprise renewals with clean Git handover and full IP rights.',
  'khata-software-in-urdu':
    'Khata software in Urdu for PC and Pakistani shopkeepers. Print Urdu thermal receipts, manage udhaar bahi-khata, and track daily profit offline.',
  'sialkot-industrial-export-erp':
    'Sialkot industrial export ERP for surgical, leather, and sports factories. Manage batch lots, piece-rate payroll, BOM costing, and WeBOC sheets.',
  'software-development-company-uae':
    'Reliable software, POS, and web development partner in Dubai, Sharjah, and Abu Dhabi. Custom ERP, e-commerce, VAT billing, and business automation.',
  'software-house-in-sialkot':
    'Practical buyer checklist for choosing a software house in Sialkot: code ownership, offline reliability, local support, and real ERP/POS costs.',
  'blog/sialkot-export-barcode-shipping-label-compliance-tsc-zebra':
    'Guide for Sialkot export factories to print accurate Code 128, GS1, and Amazon FBA carton labels calibrated for TSC, Zebra, and Xprinter units.',
  'locations/wazirabad':
    'Offline POS billing, custom software, and hardware support for Wazirabad cutlery, hunting knife, and stainless steel hubs from our Sialkot team.',
  'services/custom-software-development':
    'Bespoke desktop, web, and cloud business software built by Evonix Technologies for growing enterprises in the UAE, Saudi Arabia, UK, USA & Pakistan.',
  'blog/custom-export-erp-software-daska-road-sialkot-surgical':
    'Custom export ERP for surgical instrument makers on Daska Road, Sialkot. Track steel forging, grinding, ultrasonic cleaning, and CE/FDA batches.',
  'locations/daska':
    'Offline POS billing, custom factory software, and IT hardware support for Daska surgical, foundry, and wholesale hubs from our Sialkot office.',
  'tools/uae-einvoicing-2027-checker':
    'Check your UAE 2027 e-invoicing deadline (Phase 1 Jan 2027, SME Phase 2 Jul 2027), Peppol PINT-AE XML readiness, and potential penalty risk.',
  'products':
    'Explore 45 ready-to-deploy offline-first ERP, POS, healthcare, e-commerce, and business software systems by Evonix Technologies with a free trial.',
  'blog/retail-pos-software-rangpura-bazar-sialkot-garments':
    'Fast touch POS billing and multi-store inventory software for Rangpura garment shops in Sialkot with offline checkout, cloud sync, and receipts.',
  'blog/sports-goods-b2b-ecommerce-portal-daska-road-sialkot':
    'Custom web development for Sialkot sports goods factories on Daska Road featuring B2B wholesale portals, 3D uniform builders, and global SEO.',
  'evonix-hisaab-pro':
    'Evonix Hisaab Pro offline POS and accounting software for shops, pharmacies, and wholesalers. Thermal billing, Urdu Khata, and FBR readiness.',
  'leather-cutting-wastage-report':
    'Leather cutting wastage report software for Sialkot jacket, glove, and bag factories. Compare BOM allowance vs. actual sq-ft hide usage easily.',
  'leather-stock-sq-ft-management':
    'Leather stock sq-ft management software for Sialkot tanneries and factories. Track bundles by area, pieces, thickness, shade, and A/B/C grade.',
  'tannery-drum-yield':
    'Tannery drum yield software for Sialkot and Kasur tanneries. Track wet-blue weight to finished sq-ft yield, chemical recipes, and batch costing.',
  'general-trading-software-pakistan':
    'General trading software in Pakistan for wholesalers and distributors. Manage multi-godown stock, dealer pricing, PDC cheques, and recoveries.',
  'uae-vat-pos-software':
    'Practical UAE VAT POS software for Dubai, Sharjah, and Abu Dhabi shops with 5% VAT tax invoices, live stock, Z-reports, and offline checkout.',
  'weboc-packing-list-software':
    'WeBOC packing list software for Sialkot exporters. Generate HS-coded commercial invoices, carton weights, CBM totals, and Excel or PDF sheets.',
  'blog/sambrial-dry-port-edi-ransomware-proof-nas-backup-sialkot':
    'Secure Synology NAS backup and ransomware protection for Sialkot export factories safeguarding WeBOC data, CAD patterns, and accounting ledgers.',
  'offline-first-software-company':
    'Offline-first software company in Pakistan building resilient Windows LAN ERPs, POS counters, and factory systems that run without internet.',
  'blog/5-new-calculators-coming-soon':
    'All Evonix e-commerce calculators—eBay, TikTok Shop, Amazon FBA, Shopify, Stripe, Temu, Etsy, and FBM—are now 100% free with no signup needed.',
  'piece-rate-worker-payroll-software':
    'Piece-rate worker payroll software in Sialkot for weekly karigar wages, Peshgi advances, barcode job tickets, and contractor rate cards offline.',
};

/**
 * Curated, page-specific FAQs (3–5 items each) for all 19 non-blog pages
 * that previously lacked a visible FAQ section and FAQPage schema.
 */
export const CORE_PAGE_FAQS: Record<string, FaqEntry[]> = {
  'tools': [
    {
      question: 'Are all Evonix business calculators and seller tools free to use?',
      answer: 'Yes. Every calculator, invoice generator, VAT checker, barcode studio, and compliance tool listed on evonixtec.com/tools is 100% free with no account signup or payment required.',
    },
    {
      question: 'Do my business numbers or invoices get uploaded to a server?',
      answer: 'No. Our calculators, fee estimators, and invoice tools run client-side inside your browser so your sale prices, costs, margins, and invoice details stay on your device.',
    },
    {
      question: 'Which marketplaces and tax systems are covered?',
      answer: 'We cover eBay US and UK, Etsy, Amazon FBA and FBM, TikTok Shop, Shopify, Stripe, Depop, Poshmark, Mercari, Temu, UK HMRC VAT, EU IOSS VAT, UAE e-invoicing readiness, and FBR Tier-1 POS checks.',
    },
    {
      question: 'How often are marketplace fee and VAT rates reviewed?',
      answer: 'Official fee and tax schedules are monitored weekly against published government and marketplace help centers, and any detected rate changes are reviewed before updating live formulas.',
    },
  ],
  'services': [
    {
      question: 'What software and IT services does Evonix Technologies provide?',
      answer: 'We deliver custom software development, offline-first ERP and POS systems, web and e-commerce platforms, mobile apps, UI/UX branding, technical SEO, AI automation, and hardware support.',
    },
    {
      question: 'Which countries and regions do you serve?',
      answer: 'Our engineering desk is based in Sialkot, Pakistan (Registered with Sialkot Chamber of Commerce) and serves clients across Pakistan, the UAE, Saudi Arabia, the UK, Europe, and the USA.',
    },
    {
      question: 'Do clients receive source code ownership for custom projects?',
      answer: 'Yes. For bespoke software and web development engagements, we provide documented Git handover and clear IP ownership terms outlined in your project agreement.',
    },
    {
      question: 'How can I request a quote or book a project consultation?',
      answer: 'Visit our contact page, email info@evonixtec.com or support@evonixtec.com, or call/WhatsApp +92 326 324 0002 to share your requirements and receive an itemized estimate.',
    },
  ],
  'products': [
    {
      question: 'How many ready-to-deploy software products does Evonix offer?',
      answer: 'We offer 45 pre-built configurations across 7 industry editions including retail POS, pharmacy, wholesale distribution, leather and export ERP, healthcare, education, and services.',
    },
    {
      question: 'Is there a free trial available before purchasing?',
      answer: 'Yes. Qualifying products include a 15-day free trial so you can test invoicing, inventory, customer ledgers, and thermal receipt printing on your own workflow before buying.',
    },
    {
      question: 'Does Evonix Hisaab Pro work without an active internet connection?',
      answer: 'Yes. Evonix Hisaab Pro is built offline-first for Windows LAN setups so billing, stock deductions, and shift reports continue uninterrupted even when internet drops.',
    },
    {
      question: 'Can a ready-made system be customized for my business?',
      answer: 'Yes. Our engineering team can customize receipt templates, tax rules, barcode formats, approval workflows, and reporting modules to match your exact operations.',
    },
  ],
  'portfolio': [
    {
      question: 'What types of projects are featured in the Evonix portfolio?',
      answer: 'Our portfolio highlights custom export ERPs, offline retail POS systems, pharmacy billing deployments, B2B manufacturer websites, e-commerce stores, and UI/UX identity systems.',
    },
    {
      question: 'Can I request a live demo of a similar software or website project?',
      answer: 'Yes. Contact us via info@evonixtec.com or WhatsApp +92 326 324 0002 and we will schedule a live walkthrough tailored to your industry.',
    },
    {
      question: 'Do you build both local Pakistani and international projects?',
      answer: 'Yes. We deliver projects for factories and retailers across Sialkot, Daska, Sambrial, Wazirabad, and nationwide Pakistan as well as B2B clients in the UAE, UK, and USA.',
    },
    {
      question: 'How long does a typical software or website project take?',
      answer: 'Timelines depend on scope: ready-made POS deployments can go live quickly, while bespoke web portals and factory ERPs are delivered in clear milestone phases agreed before kickoff.',
    },
  ],
  'portfolio/software': [
    {
      question: 'What industries do your custom software deployments serve?',
      answer: 'We build software for surgical instrument makers, leather tanneries, sports goods factories, pharmacies, garment retailers, wholesale distributors, and service businesses.',
    },
    {
      question: 'Are your desktop ERP and POS systems offline-capable?',
      answer: 'Yes. Most Windows LAN deployments keep full billing, stock, and ledger speed locally without relying on continuous internet connectivity.',
    },
    {
      question: 'Can you migrate our existing Excel or legacy accounting records?',
      answer: 'Yes. During onboarding we help map and import item catalogs, customer balances, supplier ledgers, and opening stock counts so you do not start from scratch.',
    },
    {
      question: 'How do I book a walkthrough of a software case study?',
      answer: 'Email info@evonixtec.com or message +92 326 324 0002 on WhatsApp with the industry module you want to see in action.',
    },
  ],
  'portfolio/websites': [
    {
      question: 'What web technologies does Evonix use for client websites?',
      answer: 'We build modern, fast-loading websites using React, Vite, Next.js, TypeScript, and clean SEO-first architecture tailored for mobile buyers and international B2B trade.',
    },
    {
      question: 'Are portfolio websites optimized for Google SEO and speed?',
      answer: 'Yes. Every build prioritizes semantic HTML, structured Schema.org data, responsive mobile layouts, compressed imagery, and clean canonical URLs.',
    },
    {
      question: 'Do you build B2B export catalogs and wholesale inquiry portals?',
      answer: 'Yes. We design product showcases, quote baskets, PDF spec sheets, and direct WhatsApp/email RFQ workflows for exporters targeting US, UK, EU, and UAE buyers.',
    },
    {
      question: 'Can you redesign an existing slow WordPress or template site?',
      answer: 'Yes. We audit your existing URLs, preserve SEO rankings with proper 301 redirects, and migrate your catalog onto a faster custom web stack.',
    },
  ],
  'about': [
    {
      question: 'Who is Evonix Technologies?',
      answer: 'M/s. Evonix Technologies (Registered with Sialkot Chamber of Commerce) is a software engineering, ERP/POS, web development, and IT solutions company headquartered at Kotli Behram, Khadim Ali Road, Street No. 3, Sialkot, Pakistan.',
    },
    {
      question: 'What markets does Evonix Technologies serve?',
      answer: 'We support retailers, wholesalers, and export factories across Pakistan alongside international clients in the UAE, Saudi Arabia, UK, Europe, and the USA.',
    },
    {
      question: 'What makes Evonix different from generic software vendors?',
      answer: 'We focus on practical offline-first reliability, direct engineering support, clean documentation, and transparent project terms without hidden lock-in traps.',
    },
    {
      question: 'How can I verify or contact Evonix Technologies directly?',
      answer: 'You can reach our desk via info@evonixtec.com, support@evonixtec.com, or phone/WhatsApp at +92 326 324 0002 during business hours.',
    },
  ],
  'contact': [
    {
      question: 'How can I contact Evonix Technologies for sales or support?',
      answer: 'For sales and project inquiries email info@evonixtec.com. For technical support email support@evonixtec.com, or call/WhatsApp +92 326 324 0002.',
    },
    {
      question: 'Where is the Evonix Technologies office located?',
      answer: 'Our engineering desk is located at Kotli Behram, Khadim Ali Road, Street No. 3, Sialkot, Pakistan (Registered with Sialkot Chamber of Commerce).',
    },
    {
      question: 'Do you provide remote consultations for UAE, UK, and US clients?',
      answer: 'Yes. We handle discovery calls, live software demos, and ongoing project support remotely for international clients via video call, email, and WhatsApp.',
    },
    {
      question: 'What details should I include when requesting a quote?',
      answer: 'Share your business type, number of branches or users, required modules (POS, ERP, website, or mobile app), and preferred launch timeline so we can prepare an accurate estimate.',
    },
  ],
  'guides': [
    {
      question: 'What topics are covered in Evonix Retail & Tech Guides?',
      answer: 'Our guides cover offline-first POS architecture, Sialkot export ERP workflows, WeBOC packing compliance, custom web development, UI/UX design, cybersecurity backups, and e-commerce calculators.',
    },
    {
      question: 'Where are hardware and laptop repair guides hosted?',
      answer: 'Chip-level motherboard, thermal printer, and laptop repair articles are published separately on our hardware portal at store.evonixtec.com.',
    },
    {
      question: 'Are the guides written for Pakistani and international businesses?',
      answer: 'Yes. Many guides address Sialkot manufacturing, FBR retail invoicing, and Pakistani wholesale workflows alongside global topics like UAE VAT, UK HMRC VAT, and EU IOSS.',
    },
    {
      question: 'Can I request a custom guide or consult your engineers on a topic?',
      answer: 'Yes. Email info@evonixtec.com or support@evonixtec.com if you need practical guidance for your POS, ERP, or export website setup.',
    },
  ],
  'installation-guide': [
    {
      question: 'What systems are required to install Evonix Hisaab Pro?',
      answer: 'Evonix Hisaab Pro runs on standard Windows PCs and LAN counter setups with support for 80mm thermal receipt printers and USB barcode scanners.',
    },
    {
      question: 'Does installation require continuous high-speed internet?',
      answer: 'No. Once installed and configured, daily billing, inventory management, and customer ledgers run offline on your local PC or office LAN.',
    },
    {
      question: 'Do you assist with printer calibration and opening stock import?',
      answer: 'Yes. Our onboarding team guides thermal printer setup, receipt layout configuration, barcode testing, and opening balance/product imports.',
    },
    {
      question: 'What should I do if I run into a setup issue?',
      answer: 'Contact our support desk at support@evonixtec.com or WhatsApp +92 326 324 0002 with a screenshot of the message for step-by-step assistance.',
    },
  ],
  'locations': [
    {
      question: 'Which cities around Sialkot does Evonix Technologies serve on-site?',
      answer: 'We provide on-site deployment, POS setup, and IT support across Sialkot, Daska, Sambrial, and Wazirabad from our Kotli Behram, Sialkot engineering hub.',
    },
    {
      question: 'Do you also serve clients outside Punjab and internationally?',
      answer: 'Yes. We provide remote software delivery, demos, and ongoing support across all of Pakistan as well as the UAE, Saudi Arabia, UK, and USA.',
    },
    {
      question: 'What services are available at each local hub?',
      answer: 'Local businesses can book POS software installation, custom ERP and export web development, IT consultancy, laptop repair, and hardware maintenance.',
    },
    {
      question: 'How do I schedule an on-site visit in Sialkot, Daska, Sambrial, or Wazirabad?',
      answer: 'Call or WhatsApp +92 326 324 0002 or email info@evonixtec.com with your business address and service requirement to arrange a slot.',
    },
  ],
  'locations/sialkot/pos-hardware': [
    {
      question: 'What POS hardware is supplied by Evonix in Sialkot?',
      answer: 'We supply touch POS terminals, 80mm thermal receipt printers, barcode scanners, cash drawers, and commercial-grade billing accessories through store.evonixtec.com.',
    },
    {
      question: 'Do you offer doorstep setup with Evonix Hisaab Pro?',
      answer: 'Yes. Businesses in Sialkot can request hardware delivery paired with POS software installation, printer testing, and basic staff walkthroughs.',
    },
    {
      question: 'Are thermal printers compatible with both Windows POS and online tools?',
      answer: 'Yes. Standard ESC/POS 80mm thermal printers work seamlessly with Evonix Hisaab Pro as well as our free browser-based invoice and barcode tools.',
    },
    {
      question: 'How can I check current hardware stock and quotes?',
      answer: 'Browse store.evonixtec.com or contact +92 326 324 0002 / info@evonixtec.com for current availability and corporate bundle pricing.',
    },
  ],
  'tools/ai-trip-planner': [
    {
      question: 'Is the Evonix AI Trip Planner free to use?',
      answer: 'Yes. You can organize destinations, day-by-day travel stops, and budget estimates free of charge inside the tool workspace.',
    },
    {
      question: 'Do I need to create an account to build a travel itinerary?',
      answer: 'No account registration is required to start planning and customizing your sample day-by-day trip schedule.',
    },
    {
      question: 'Should I double-check live flight prices and visa rules?',
      answer: 'Yes. Always confirm current visa requirements, transit regulations, flight availability, and hotel pricing directly with official airlines and government portals.',
    },
    {
      question: 'Where can I find other Evonix free web tools?',
      answer: 'Visit evonixtec.com/tools to access all e-commerce fee calculators, UK/EU VAT tools, invoice generators, and export utilities.',
    },
  ],
  'privacy-policy': [
    {
      question: 'Do Evonix free browser calculators store my financial inputs?',
      answer: 'No. Client-side calculators, invoice generators, and fee tools run inside your browser without uploading your product prices, margins, or draft invoices to external databases.',
    },
    {
      question: 'Does this website use cookies for analytics or advertising?',
      answer: 'Functional browser storage saves local preferences such as currency or drafts, and third-party ad vendors including Google may use cookies to serve ads. You can manage preferences via Google Ads Settings.',
    },
    {
      question: 'How can I request deletion of my contact or quote records?',
      answer: 'Email privacy@evonixtec.com or contact our desk via +92 326 324 0002 to request access, correction, or permanent deletion of submitted service or quotation records.',
    },
    {
      question: 'Does this privacy policy apply to store.evonixtec.com as well?',
      answer: 'Yes. M/s. Evonix Technologies (Registered with Sialkot Chamber of Commerce) applies this single unified privacy policy across www.evonixtec.com, tools, and store.evonixtec.com.',
    },
  ],
  'terms-and-conditions': [
    {
      question: 'What services are covered under these Terms of Service?',
      answer: 'These terms govern the use of Evonix web tools, software products, mobile applications, hardware store orders, repair services, and custom development engagements.',
    },
    {
      question: 'Are fee calculator results considered binding financial advice?',
      answer: 'No. Calculator figures are informational estimates based on publicly documented fee and tax schedules and should always be verified against official platform statements.',
    },
    {
      question: 'How is ownership handled for custom software projects?',
      answer: 'Source code licensing and intellectual property handover follow the signed project proposal and payment terms agreed between the client and M/s. Evonix Technologies.',
    },
    {
      question: 'Where can I send legal or contract inquiries?',
      answer: 'Send questions regarding commercial terms or agreements to info@evonixtec.com or support@evonixtec.com.',
    },
  ],
  'disclaimer': [
    {
      question: 'Is Evonix Technologies affiliated with eBay, Etsy, Amazon, Stripe, or TikTok?',
      answer: 'No. M/s. Evonix Technologies is an independent software company (Registered with Sialkot Chamber of Commerce) with no official affiliation or endorsement from any third-party marketplace or payment processor.',
    },
    {
      question: 'Why should I verify calculated fees on official dashboards?',
      answer: 'Marketplaces and tax authorities periodically update rates, surcharges, and exemptions. Always confirm final payouts and tax filings on official seller dashboards or with your accountant.',
    },
    {
      question: 'Do calculator outputs constitute tax, legal, or investment advice?',
      answer: 'No. All calculator results and editorial guides are provided strictly for planning and educational purposes and do not replace licensed professional advice.',
    },
    {
      question: 'How do I report a fee or tax rate change on a calculator?',
      answer: 'Please email support@evonixtec.com with the official government or marketplace help-center link so our team can verify and update the tool.',
    },
  ],
  'warranty-policy': [
    {
      question: 'How are software bugs and hardware warranties handled?',
      answer: 'Warranty coverage depends on the specific product, hardware unit, or service contract listed on your official invoice or deployment agreement.',
    },
    {
      question: 'What is typically excluded from standard hardware warranty?',
      answer: 'Physical impact damage, liquid spills, power surge damage without surge protection, unauthorized third-party opening, and consumable wear items are generally excluded.',
    },
    {
      question: 'How do I start a warranty or RMA check?',
      answer: 'Contact support@evonixtec.com or WhatsApp +92 326 324 0002 with your invoice reference, product serial number, and a brief description of the issue.',
    },
    {
      question: 'Do you back up data before servicing a computer or POS machine?',
      answer: 'Customers should maintain their own backups prior to hardware service whenever possible; our team advises on safe backup steps before any storage or OS work.',
    },
  ],
  'mobile-policy': [
    {
      question: 'What device permissions may Evonix mobile or PWA apps request?',
      answer: 'Only essential permissions for requested features—such as camera access for barcode scanning, storage access to export PDFs or labels, and network access for live status checks.',
    },
    {
      question: 'Are camera frames saved or uploaded when scanning a barcode?',
      answer: 'No. Barcode and QR scanning runs locally in device memory without saving or sending raw camera frames to external servers.',
    },
    {
      question: 'Can I turn off optional notifications at any time?',
      answer: 'Yes. Push notifications for repair or service updates are optional and can be disabled anytime inside your device system settings.',
    },
    {
      question: 'How can I ask about mobile app data practices?',
      answer: 'Email privacy@evonixtec.com or support@evonixtec.com with the app name and your question.',
    },
  ],
  'data-safety': [
    {
      question: 'Is personal data sold or shared with third-party data brokers?',
      answer: 'No. Evonix Technologies does not sell, rent, or trade personal contact details, quotation requests, or client calculation inputs to data brokers.',
    },
    {
      question: 'How is data protected in transit when I submit a quote form?',
      answer: 'Form submissions and API requests travel over encrypted HTTPS/TLS connections to protect information between your browser and our endpoints.',
    },
    {
      question: 'Where are temporary tool drafts stored?',
      answer: 'Draft invoice items, currency preferences, and calculator inputs are kept locally in your browser storage on your own device and can be cleared anytime.',
    },
    {
      question: 'Who handles security or privacy deletion requests?',
      answer: 'Reach our privacy and security desk at privacy@evonixtec.com or security@evonixtec.com for data access or deletion requests.',
    },
  ],
};

function cleanBlogTopic(title: string): string {
  return (title || '')
    .replace(/\s*\|\s*Evonix.*$/i, '')
    .replace(/\s*[-–—]\s*Price,\s*Features.*$/i, '')
    .replace(/\s*:\s*Complete Guide.*$/i, '')
    .replace(/\s*\(\d{4}[^)]*\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function summarizeSentence(text: string | undefined, maxLen = 185): string {
  const clean = (text || '')
    .replace(/\s+/g, ' ')
    .replace(/\bNTN\b[^,.]*/gi, '')
    .trim();
  if (!clean) return '';
  if (clean.length <= maxLen) return clean.endsWith('.') ? clean : `${clean}.`;
  const cut = clean.slice(0, maxLen).replace(/\s+\S*$/, '').trim();
  return `${cut.replace(/[,;:—–-]+$/, '')}.`;
}

/**
 * Generates 4 genuinely helpful, topic-specific FAQ items for any blog post
 * that doesn't already define `blog.faqs`, so every guide carries both visible
 * FAQs and matching FAQPage structured data.
 */
export function buildBlogFallbackFaqs(blog: {
  slug: string;
  title: string;
  category?: string;
  categoryLabel?: string;
  excerpt?: string;
  targetKeywords?: string[];
}): FaqEntry[] {
  const topic = cleanBlogTopic(blog.title);
  const kw = Array.isArray(blog.targetKeywords) && blog.targetKeywords.length > 0
    ? blog.targetKeywords[0]
    : topic;
  const catLabel = blog.categoryLabel || 'software & digital systems';
  const summary = summarizeSentence(blog.excerpt);
  const isLocal = /sialkot|daska|rangpura|sambrial|wazirabad|pakistan/i.test(`${blog.slug} ${blog.title}`);
  const isDesignOrWeb = /design|ui|ux|figma|typography|color|logo|catalog|web|react|vite|nextjs|responsive|wcag|seo|animation|ecommerce/i.test(
    `${blog.slug} ${catLabel}`
  );
  const isSecurityOrInfra = /security|encrypt|rbac|ransomware|backup|nas|cctv|lan|audit|database|api|microservice/i.test(
    `${blog.slug} ${catLabel}`
  );
  const isCalculatorOrAi = /calculator|ai-tools|ai-trip|niche/i.test(blog.slug);

  const q1: FaqEntry = {
    question: `What does this guide on ${topic} cover?`,
    answer: summary
      ? `${summary} It breaks down practical workflows, key trade-offs, and implementation steps teams can apply right away.`
      : `This guide explains practical approaches, architecture choices, and step-by-step best practices for ${topic} within ${catLabel}.`,
  };

  if (isCalculatorOrAi) {
    return [
      q1,
      {
        question: `Who benefits most from ${kw}?`,
        answer: `Online sellers, e-commerce founders, digital planners, and operations teams evaluating ${topic} benefit most from clear comparisons and repeatable checklists.`,
      },
      {
        question: 'Are the related Evonix tools free to use without signup?',
        answer: 'Yes. All calculators and planning tools hosted at evonixtec.com/tools run directly in your browser with no account creation or license key required.',
      },
      {
        question: 'Where can I get help building a custom workflow around this?',
        answer: 'Contact Evonix Technologies at info@evonixtec.com or support@evonixtec.com if you need a tailored web tool, automation, or reporting dashboard.',
      },
    ];
  }

  if (isDesignOrWeb) {
    return [
      q1,
      {
        question: `Why does ${kw} matter for business conversions and trust?`,
        answer: `Strong execution on ${topic} improves usability, page speed, readability, and buyer confidence across mobile and desktop screens—directly supporting higher-quality inquiries.`,
      },
      {
        question: isLocal
          ? 'Does Evonix build these websites and design systems for Sialkot exporters?'
          : 'Can Evonix Technologies implement this on an existing website or app?',
        answer: isLocal
          ? 'Yes. From our Sialkot engineering desk, we build fast B2B export sites, product catalogs, and custom web apps tailored for international buyers in the US, UK, EU, and UAE.'
          : 'Yes. Our engineering and design team can audit your current interface, optimize performance and SEO structure, or build a custom modern web platform.',
      },
      {
        question: 'How do I start a consultation or request an estimate?',
        answer: 'Email info@evonixtec.com or WhatsApp +92 326 324 0002 with your website URL or project goals to receive a practical scope review.',
      },
    ];
  }

  if (isSecurityOrInfra) {
    return [
      q1,
      {
        question: `What business risks does strong ${kw} help reduce?`,
        answer: `A disciplined setup reduces unplanned downtime, accidental data loss, unauthorized access, and slow recovery times when internet or power interruptions occur.`,
      },
      {
        question: 'Can these safeguards work alongside offline-first ERP or POS systems?',
        answer: 'Yes. Local backups, role-based access rules, encrypted connections, and structured audit trails integrate cleanly with Windows LAN ERP and POS environments.',
      },
      {
        question: 'Can Evonix assess our current factory or office setup?',
        answer: 'Yes. Reach our engineering team at support@evonixtec.com or +92 326 324 0002 to discuss software security, backups, or infrastructure planning.',
      },
    ];
  }

  return [
    q1,
    {
      question: `Who should consider implementing ${kw}?`,
      answer: isLocal
        ? 'Retailers, wholesalers, pharmacies, and export manufacturers across Sialkot, Daska, Sambrial, Wazirabad, and Pakistan looking for reliable billing, inventory, and reporting workflows.'
        : 'Growing businesses, multi-branch teams, and operations managers looking to replace manual spreadsheets with structured, auditable software workflows.',
    },
    {
      question: 'Does Evonix support offline operation and local thermal printing?',
      answer: 'Yes. Our ERP and POS systems are built offline-first for uninterrupted counter billing with 80mm thermal receipts, barcode scanning, and local backup support.',
    },
    {
      question: 'How can I request a demo, pricing, or 15-day trial?',
      answer: 'Contact Evonix Technologies at info@evonixtec.com or call/WhatsApp +92 326 324 0002 to arrange a tailored walkthrough and quote.',
    },
  ];
}

export function renderFaqSectionHtml(faqs: FaqEntry[]): string {
  if (!faqs || faqs.length === 0) return '';
  const esc = (s: string) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  return `
    <section id="faq" aria-label="Frequently Asked Questions" class="mt-10 pt-8 border-t border-[#E5E7EB] space-y-4 text-left">
      <h2 class="text-2xl font-bold text-slate-900">Frequently Asked Questions</h2>
      <div class="space-y-3">
        ${faqs
          .map(
            (faq) => `
          <details class="p-4 rounded-xl bg-[#FAFAF9] border border-[#E5E7EB]">
            <summary class="text-sm sm:text-base font-bold text-slate-900 cursor-pointer">${esc(faq.question)}</summary>
            <p class="text-sm text-slate-600 mt-2 leading-relaxed">${esc(faq.answer)}</p>
          </details>`
          )
          .join('')}
      </div>
    </section>
  `;
}

export function buildFaqJsonLdNode(faqs: FaqEntry[], pageCanonical?: string) {
  return {
    '@type': 'FAQPage',
    ...(pageCanonical ? { '@id': `${pageCanonical}#faq` } : {}),
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/** Safety trimmer if any title still exceeds 60 characters. */
export function ensureTitleMax60(raw: string): string {
  const clean = (raw || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= 60) return clean;
  const withoutBrand = clean.replace(/\s*[|\-–—]\s*Evonix(?:\s+(?:Technologies|Tools|Store))?\s*$/i, '').trim();
  const suffix = ' | Evonix';
  if (withoutBrand.length + suffix.length <= 60) return `${withoutBrand}${suffix}`;
  const budget = 60 - suffix.length;
  const cut = withoutBrand.slice(0, budget).replace(/\s+\S*$/, '').replace(/[&\-–—:,|/(\[]+$/, '').trim();
  return `${cut || withoutBrand.slice(0, budget)}${suffix}`;
}

/** Safety trimmer if any description still exceeds 160 characters. */
export function ensureDescMax160(raw: string): string {
  const clean = (raw || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= 160) return clean;
  const cut = clean.slice(0, 159).replace(/\s+\S*$/, '').replace(/[,;:—–\-(&]+$/, '').trim();
  return cut.endsWith('.') ? cut : `${cut}.`;
}

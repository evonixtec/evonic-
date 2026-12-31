import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'en' | 'ur' | 'ar';

export interface LanguageStrings {
  label: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
  requestQuote: string;
  products: string;
  services: string;
  tools: string;
  contact: string;
  bannerTitle: string;
  bannerBody: string;
  switchToEnglish: string;
  hero: {
    eyebrowLocation: string;
    eyebrowRegions: string;
    h1Start: string;
    h1Accent: string;
    subtitle: string;
    ctaDemo: string;
    ctaWhatsapp: string;
    ctaLeatherErp: string;
    ctaSearch: string;
    commit1: string;
    commit2: string;
    commit3: string;
    emailPrefix: string;
    tabErp: string;
    tabCalc: string;
    metrics: Array<{ label: string; note: string }>;
  };
  homeGateway: {
    kicker: string;
    heading: string;
    subheading: string;
    div1Eyebrow: string;
    div1Title: string;
    div1Desc: string;
    div1CtaPrimary: string;
    div1CtaSecondary: string;
    div2Eyebrow: string;
    div2Title: string;
    div2Desc: string;
    div2CtaPrimary: string;
    div2CtaSecondary: string;
  };
  homeServices: {
    kicker: string;
    heading: string;
    subheading: string;
    ctaQuote: string;
    ctaAll: string;
    deliverables: string;
    requestScope: string;
    whyHeading: string;
    whyBody: string;
  };
  homePortfolio: {
    kicker: string;
    heading: string;
    subheading: string;
    viewAll: string;
    requestSimilar: string;
    caseStudy: string;
  };
  productsPage: {
    eyebrow: string;
    heading: string;
    subheading: string;
    searchPlaceholder: string;
    showing: string;
    of: string;
    resetFilters: string;
    allTab: string;
    startTrial: string;
    details: string;
    bottomKicker: string;
    bottomHeading: string;
    bottomBody: string;
    bottomWhatsappCta: string;
    bottomCustomCta: string;
    modalKicker: string;
    modalTitle: string;
    labelSoftware: string;
    labelFullName: string;
    labelWhatsapp: string;
    labelBusiness: string;
    labelCityCountry: string;
    submitTrial: string;
  };
  servicesPage: {
    bannerBadge: string;
    bannerTitle: string;
    bannerSubtitle: string;
    offlineKicker: string;
    offlineHeading: string;
    offlineDesc: string;
    bookDemo: string;
    pillars: Array<{ title: string; desc: string }>;
  };
  quoteModal: {
    title: string;
    badgeGlobal: string;
    subtitle: string;
    tabInternational: string;
    tabPakistan: string;
    labelCountry: string;
    labelService: string;
    labelName: string;
    labelOrg: string;
    labelPhone: string;
    labelEmail: string;
    labelCity: string;
    labelTimezone: string;
    labelBudget: string;
    labelMethod: string;
    labelDetails: string;
    trustNda: string;
    trustSpeed: string;
    submitBtn: string;
    submittingBtn: string;
    doneBtn: string;
  };
  pricing: {
    kicker: string;
    heading: string;
    subheading: string;
    popularBadge: string;
    ctaLabel: string;
    note: string;
    tiers: Array<{
      name: string;
      price: string;
      cadence: string;
      audience: string;
      features: string[];
      servicePrefill: string;
    }>;
  };
  footer: {
    deskEyebrow: string;
    deskSubtitle: string;
    ctaConsult: string;
    brandSummary: string;
    hqLine: string;
    opsLine: string;
  };
  contactPage: {
    badge: string;
    heading: string;
    subtitle: string;
    hotlineTitle: string;
    whatsappTitle: string;
    liveCall: string;
    replyWindow: string;
  };
  aboutPage: {
    badge: string;
    subtitle: string;
    storyHeading: string;
    missionTitle: string;
    visionTitle: string;
    integrityTitle: string;
    integrityBody: string;
    statExp: string;
    statDeploy: string;
    statFirm: string;
  };
  toolsHub: {
    homeCrumb: string;
    hubBadge: string;
    heading: string;
    subtitle: string;
    privacyPill: string;
    globalPill: string;
    pdfPill: string;
  };
}

export const LANGUAGE_COPY: Record<AppLanguage, LanguageStrings> = {
  en: {
    label: 'EN',
    nativeLabel: 'English',
    dir: 'ltr',
    requestQuote: 'Request Quote',
    products: 'Products',
    services: 'Services',
    tools: 'Business Tools',
    contact: 'Contact',
    bannerTitle: 'Evonix Technologies — Sialkot, Pakistan',
    bannerBody: 'Custom software, offline-first ERP & POS systems, web platforms, and free seller calculators.',
    switchToEnglish: 'English',
    hero: {
      eyebrowLocation: 'Kotli Behram, Sialkot',
      eyebrowRegions: 'Pakistan, UAE & UK',
      h1Start: 'Software House in Sialkot:',
      h1Accent: 'Custom Software, POS & ERP Systems',
      subtitle:
        'We build custom software, Evonix Hisaab Pro ERP/POS (7 industry editions, available in 45 configurations), and high-speed websites for businesses in Sialkot, Pakistan, UAE & UK.',
      ctaDemo: 'Get Free Demo',
      ctaWhatsapp: 'WhatsApp Demo',
      ctaLeatherErp: 'Leather ERP',
      ctaSearch: 'Search',
      commit1: '100% Source Code Ownership',
      commit2: 'Fixed Milestone Pricing',
      commit3: 'Offline-First Factory & POS Sync',
      emailPrefix: 'Sales/Info: info@evonixtec.com',
      tabErp: 'Export ERP',
      tabCalc: 'Fee Engine',
      metrics: [
        {
          label: 'Evonix Hisaab Pro ERP & POS',
          note: 'Available in 45 retail, pharmacy, restaurant & export configs',
        },
        {
          label: 'Free Evaluation Trial',
          note: 'Test offline POS & Khata on your own Windows PC before buying',
        },
        {
          label: 'Free Browser Calculators',
          note: 'Invoice, CBM, Etsy, Amazon, eBay & tax utilities with zero signup',
        },
        {
          label: 'Offline-First Billing Mode',
          note: 'Keeps running on counter PCs & factory LAN without internet',
        },
      ],
    },
    homeGateway: {
      kicker: '01 · Practice Areas',
      heading: 'Two specialized engineering divisions',
      subheading:
        'Work with our corporate software architecture team or deploy an offline-first ERP built specifically for Sialkot manufacturing plants.',
      div1Eyebrow: 'Pakistan, UAE & UK Enterprises',
      div1Title: 'Enterprise Software & AI Systems',
      div1Desc:
        'Custom web platforms, multi-branch cloud POS systems, and private workflow automation for corporate directors and B2B exporters.',
      div1CtaPrimary: 'Schedule Architecture Review',
      div1CtaSecondary: 'View B2B Services',
      div2Eyebrow: 'Sialkot Industrial Belt',
      div2Title: 'Sialkot Industrial Export ERP',
      div2Desc:
        'Floor-level batch traceability, piece-rate worker payroll, and WeBOC customs packing lists for surgical, sports, and leather exporters.',
      div2CtaPrimary: 'Open Sialkot Industrial Export ERP',
      div2CtaSecondary: 'Request Factory Demo',
    },
    homeServices: {
      kicker: '02 · Core Engineering Capabilities',
      heading: 'Offline-first software & enterprise engineering',
      subheading:
        'Desktop and local-network systems powered by Evonix Hisaab Pro—running 100% offline with local backups, full data privacy, and zero internet dependency.',
      ctaQuote: 'Request Quote',
      ctaAll: 'All Services',
      deliverables: 'Deliverables',
      requestScope: 'Request Scope',
      whyHeading: 'Why Local & International Businesses Choose Evonix Technologies',
      whyBody:
        'From single retail outlets and pharmacies in Sialkot to growing enterprises across the Middle East, Europe, and North America, we bridge the gap between custom engineering and practical business usability.',
    },
    homePortfolio: {
      kicker: '03 · Client Deployments & Proof',
      heading: 'Proven work in Sialkot and the UAE',
      subheading:
        'Representative enterprise web portals, export ERPs, and retail POS systems deployed for commercial teams.',
      viewAll: 'View Full Portfolio',
      requestSimilar: 'Request Similar Scope',
      caseStudy: 'Case Study',
    },
    productsPage: {
      eyebrow: 'Our Products · 7 Industry Editions · 45 Configurations',
      heading: 'Every Business, One Software Partner',
      subheading:
        'Evonix Hisaab Pro spans 7 dedicated industry editions configured into 45 ready-to-deploy offline-first ERP, POS, and management systems for retail shops, pharmacies, factories, and exporters.',
      searchPlaceholder: 'Search by industry, software, or feature...',
      showing: 'Showing',
      of: 'of',
      resetFilters: 'Reset filters',
      allTab: 'All',
      startTrial: 'Start 15-Day Free Trial',
      details: 'Details',
      bottomKicker: 'Zero-Risk 15-Day Evaluation',
      bottomHeading: 'Ready to automate your business?',
      bottomBody:
        'We configure your 15-day free trial specifically around your business type, tax rules, and billing/invoice format—not a generic one-size-fits-all file.',
      bottomWhatsappCta: 'Request Custom 15-Day Trial on WhatsApp',
      bottomCustomCta: 'Request Custom Workflow',
      modalKicker: 'Tailored 15-Day Free Trial',
      modalTitle: 'Request Your Custom-Configured Trial',
      labelSoftware: 'Selected Software',
      labelFullName: 'Full Name *',
      labelWhatsapp: 'WhatsApp Number *',
      labelBusiness: 'Business Name',
      labelCityCountry: 'City & Country *',
      submitTrial: 'Continue on WhatsApp — Request Custom Trial',
    },
    servicesPage: {
      bannerBadge: 'Offline-First POS & Enterprise Software',
      bannerTitle: 'Software Development Services',
      bannerSubtitle:
        'Offline-first Windows & LAN business software powered by Evonix Hisaab Pro, alongside enterprise web, cloud, and FBR POS deployment for Sialkot and UAE.',
      offlineKicker: '01 · Solutions by Business Type',
      offlineHeading: 'Offline-First Business Software Built for Every Industry',
      offlineDesc:
        'Fast, reliable desktop and local-network systems powered by Evonix Hisaab Pro—engineered to run without internet interruptions while keeping 100% of your business data on your own machine.',
      bookDemo: 'Book Free Software Demo',
      pillars: [
        {
          title: '100% Offline Execution',
          desc: 'Zero internet dependency for billing, stock updates, and Khata ledgers.',
        },
        {
          title: 'On-Premise Machine Speed',
          desc: 'Sub-second local Windows & LAN queries with zero cloud loading lag.',
        },
        {
          title: 'Automated Local Backups',
          desc: 'Scheduled encrypted backups to local drives and external USB storage.',
        },
        {
          title: 'Full Data Privacy',
          desc: '100% of sales, buyer lists, and accounting stays on your own hardware.',
        },
      ],
    },
    quoteModal: {
      title: 'International Quotation & Proposal',
      badgeGlobal: 'Global',
      subtitle: 'Evonix Technologies • Kotli Behram, Sialkot • Pakistan, UAE, UK & USA Delivery',
      tabInternational: 'International & Global Client (UAE, USA, UK, Europe)',
      tabPakistan: 'Pakistan & Sialkot Direct',
      labelCountry: 'Your Country / Region *',
      labelService: 'Required Service / Architecture *',
      labelName: 'Your Name *',
      labelOrg: 'Company / Organization (Optional)',
      labelPhone: 'Phone / WhatsApp Number *',
      labelEmail: 'Email Address *',
      labelCity: 'City & Country *',
      labelTimezone: 'Timezone / Preferred Meeting Time',
      labelBudget: 'Currency & Estimated Budget',
      labelMethod: 'Preferred Consultation Method',
      labelDetails: 'Project Scope & Technical Specifications',
      trustNda: 'Strict NDA Protected & 100% IP Code Ownership',
      trustSpeed: '2-Hour Rapid Technical Response',
      submitBtn: 'Submit International Quote Request',
      submittingBtn: 'Dispatching to info@evonixtec.com...',
      doneBtn: 'Done & Close Window',
    },
    pricing: {
      kicker: 'Transparent Packages · Fixed Milestones',
      heading: 'Clear Engagement Tiers for Shops, Brands & Exporters',
      subheading:
        'Start with a 15-day tailored trial or pick a fixed-scope package with full ownership and dedicated support.',
      popularBadge: 'Most Requested',
      ctaLabel: 'Request This Scope',
      note: 'Final pricing is confirmed in writing based on modules, branches, and tax integrations.',
      tiers: [
        {
          name: 'Retail POS & Khata Starter',
          price: 'Custom PKR / AED',
          cadence: 'One-time setup · Offline Windows PC',
          audience: 'Single-counter retail shops, pharmacies & mobile stores',
          features: [
            'Evonix Hisaab Pro offline billing & barcode scanning',
            'Digital customer Khata (udhaar) & supplier ledger',
            '80mm thermal & A4/A5 invoice formatting',
            '15-day tailored trial & on-site/remote training',
          ],
          servicePrefill: 'Retail POS & Khata Starter Package',
        },
        {
          name: 'Growth Web & E-Commerce',
          price: '$1,500 – $3,500',
          cadence: 'Fixed milestone delivery (4–6 weeks)',
          audience: 'Exporters, UAE trading firms & growing B2B/B2C brands',
          features: [
            'High-speed React/Next.js site tuned for Core Web Vitals',
            'Technical SEO, FAQ schema & conversion landing pages',
            'Multi-currency catalog, inquiry forms & WhatsApp routing',
            '100% source code ownership & deployment handover',
          ],
          servicePrefill: 'Growth Web & E-Commerce Package ($1,500 - $3,500)',
        },
        {
          name: 'Industrial Export ERP & Multi-Branch',
          price: '$4,500+',
          cadence: 'Custom architecture · LAN + Cloud sync',
          audience: 'Surgical, sports, leather factories & UAE multi-branch teams',
          features: [
            'Bill of Materials, batch traceability & karigar payroll',
            'WeBOC packing lists, CBM planning & VAT 201 / FBR readiness',
            'Multi-branch inventory, role permissions & automated backups',
            'Dedicated onboarding engineer & SLA maintenance option',
          ],
          servicePrefill: 'Industrial Export ERP & Multi-Branch Architecture',
        },
      ],
    },
    footer: {
      deskEyebrow: 'Engineering Desk · Kotli Behram, Khadim Ali Road, St. 3, Sialkot · Registered with Sialkot Chamber of Commerce',
      deskSubtitle: 'Got a question? Call or WhatsApp our Sialkot engineering desk during business hours for ERP, POS, and web consultations.',
      ctaConsult: 'Get Free Consultation',
      brandSummary: 'Evonix Technologies builds enterprise software, Evonix Hisaab Pro POS, and industrial export ERP systems from Sialkot, Pakistan to Dubai, UAE and global markets.',
      hqLine: 'Sialkot HQ · Local On-Site & Remote Support',
      opsLine: 'Pakistan & UAE Operations',
    },
    contactPage: {
      badge: 'Direct Sialkot Engineering Desk',
      heading: 'Contact Us & Sialkot Office',
      subtitle: 'Got a question? Call or WhatsApp our desk during business hours.',
      hotlineTitle: 'Direct Hotline',
      whatsappTitle: 'Instant WhatsApp Chat',
      liveCall: 'Live Call',
      replyWindow: '5-15 Min Reply',
    },
    aboutPage: {
      badge: '20+ Years Proven Excellence',
      subtitle: 'Headquartered in Kotli Behram, Sialkot — delivering custom software, Evonix Hisaab Pro ERP/POS, and web systems across Pakistan, UAE, and the UK.',
      storyHeading: 'Our Story & International Journey',
      missionTitle: 'Our Mission',
      visionTitle: 'Our Vision',
      integrityTitle: 'Enterprise Integrity',
      integrityBody: 'Written warranties on all hardware repairs, clean non-proprietary codebase delivery for software clients, and zero vendor lock-in.',
      statExp: 'IT Engineering Experience',
      statDeploy: 'Delivered Deployments',
      statFirm: 'Registered Sialkot Firm',
    },
    toolsHub: {
      homeCrumb: 'Home',
      hubBadge: 'evonixtec.com/tools • Enterprise Tools Hub',
      heading: 'Free Business Tools & Calculators',
      subtitle: 'Our dedicated workstation portal for sellers, exporters, and freelancers. 100% free browser tools with zero signup and complete client-side data privacy.',
      privacyPill: 'Zero Cloud Latency & Complete Client Privacy',
      globalPill: 'Global Compliance & Tariff Matrices',
      pdfPill: 'Enterprise Grade & Instant PDF Export',
    },
  },
  ur: {
    label: 'اردو',
    nativeLabel: 'اردو',
    dir: 'rtl',
    requestQuote: 'کوٹ لیں',
    products: 'پروڈکٹس',
    services: 'سروسز',
    tools: 'فری ٹولز',
    contact: 'رابطہ',
    bannerTitle: 'ایونیکس ٹیکنالوجیز — سیالکوٹ، پاکستان',
    bannerBody:
      'کسٹم سافٹ ویئر، آف لائن ERP اور POS سسٹمز، تیز رفتار ویب سائٹس اور ای کامرس سیلر کیلکولیٹرز۔ سیالکوٹ چیمبر آف کامرس سے رجسٹرڈ۔',
    switchToEnglish: 'English',
    hero: {
      eyebrowLocation: 'کوٹلی بہرام، سیالکوٹ',
      eyebrowRegions: 'پاکستان، یو اے ای اور برطانیہ',
      h1Start: 'سیالکوٹ کا سافٹ ویئر ہاؤس:',
      h1Accent: 'کسٹم سافٹ ویئر، POS اور ERP سسٹمز',
      subtitle:
        'ہم ایونیکس حساب پرو ERP/POS (7 انڈسٹری ایڈیشنز، 45 کانفیگریشنز)، کسٹم سافٹ ویئر اور تیز رفتار ویب سائٹس پاکستان، یو اے ای اور برطانیہ کے کاروباروں کے لیے تیار کرتے ہیں۔',
      ctaDemo: 'فری ڈیمو لیں',
      ctaWhatsapp: 'واٹس ایپ ڈیمو',
      ctaLeatherErp: 'لیدر ERP',
      ctaSearch: 'تلاش کریں',
      commit1: '100% سورس کوڈ کی ملکیت',
      commit2: 'فکسڈ مائل اسٹون قیمت',
      commit3: 'آف لائن فیکٹری اور POS سنک',
      emailPrefix: 'رابطہ: info@evonixtec.com',
      tabErp: 'ایکسپورٹ ERP',
      tabCalc: 'فیس کیلکولیٹر',
      metrics: [
        {
          label: 'ایونیکس حساب پرو ERP اور POS',
          note: 'ریٹیل، فارمیسی، ریسٹورنٹ اور ایکسپورٹ کے لیے 45 سیٹ اپس',
        },
        {
          label: 'مفت آزمائشی ٹرائل',
          note: 'خریدنے سے پہلے اپنے ونڈوز پی سی پر آف لائن POS اور کھاتہ چیک کریں',
        },
        {
          label: 'مفت براؤزر کیلکولیٹرز',
          note: 'انوائس، CBM، Etsy، Amazon، eBay اور ٹیکس ٹولز بغیر سائن اپ کے',
        },
        {
          label: 'آف لائن بلنگ موڈ',
          note: 'انٹرنیٹ کے بغیر بھی کاؤنٹر پی سی اور فیکٹری LAN پر رواں دواں',
        },
      ],
    },
    homeGateway: {
      kicker: '01 · خصوصی شعبے',
      heading: 'دو مخصوص انجینئرنگ ڈویژنز',
      subheading:
        'ہماری کارپوریٹ سافٹ ویئر ٹیم کے ساتھ کام کریں یا سیالکوٹ فیکٹریوں کے لیے خصوصی آف لائن ایکسپورٹ ERP استعمال کریں۔',
      div1Eyebrow: 'پاکستان، یو اے ای اور برطانیہ',
      div1Title: 'انٹرپرائز سافٹ ویئر اور AI سسٹمز',
      div1Desc:
        'کسٹم ویب پلیٹ فارمز، ملٹی برانچ کلاؤڈ POS سسٹمز اور کاروباری ورک فلو آٹومیشن۔',
      div1CtaPrimary: 'آرکیٹیکچر ریویو شیڈول کریں',
      div1CtaSecondary: 'سروسز دیکھیں',
      div2Eyebrow: 'سیالکوٹ انڈسٹریل بیلٹ',
      div2Title: 'سیالکوٹ انڈسٹریل ایکسپورٹ ERP',
      div2Desc:
        'سرجیکل، اسپورٹس اور لیدر برآمد کنندگان کے لیے بیچ ٹریکنگ، کاریگر پے رول اور WeBOC پیکنگ لسٹ۔',
      div2CtaPrimary: 'ایکسپورٹ ERP کھولیں',
      div2CtaSecondary: 'فیکٹری ڈیمو لیں',
    },
    homeServices: {
      kicker: '02 · بنیادی صلاحیتیں',
      heading: 'آف لائن سافٹ ویئر اور انٹرپرائز انجینئرنگ',
      subheading:
        'ایونیکس حساب پرو کے تحت چلنے والے ڈیسک ٹاپ اور لوکل نیٹ ورک سسٹمز — مکمل ڈیٹا پرائیویسی اور لوکل بیک اپ کے ساتھ۔',
      ctaQuote: 'کوٹ حاصل کریں',
      ctaAll: 'تمام سروسز',
      deliverables: 'شامل فیچرز',
      requestScope: 'تفصیلات مانگیں',
      whyHeading: 'مقامی اور بین الاقوامی کاروبار ایونیکس کو کیوں منتخب کرتے ہیں؟',
      whyBody:
        'سیالکوٹ کی دکانوں اور فارمیسیوں سے لے کر مشرق وسطیٰ، یورپ اور شمالی امریکہ کے کاروباروں تک، ہم قابل اعتماد اور استعمال میں آسان سافٹ ویئر فراہم کرتے ہیں۔',
    },
    homePortfolio: {
      kicker: '03 · کامیاب پروجیکٹس',
      heading: 'سیالکوٹ اور یو اے ای میں تصدیق شدہ کام',
      subheading:
        'کاروباری ٹیموں کے لیے تیار کردہ ویب پورٹلز، ایکسپورٹ ERPs اور ریٹیل POS سسٹمز۔',
      viewAll: 'مکمل پورٹ فولیو دیکھیں',
      requestSimilar: 'ایسا پروجیکٹ بنوائیں',
      caseStudy: 'کیس اسٹڈی',
    },
    productsPage: {
      eyebrow: 'ہمارے پروڈکٹس · 7 انڈسٹری ایڈیشنز · 45 سیٹ اپس',
      heading: 'ہر کاروبار کے لیے ایک سافٹ ویئر پارٹنر',
      subheading:
        'ایونیکس حساب پرو 7 انڈسٹری ایڈیشنز اور 45 تیار آف لائن ERP اور POS سسٹمز پر مشتمل ہے جو ریٹیل دکانوں، فارمیسیوں اور فیکٹریوں کے لیے بنائے گئے ہیں۔',
      searchPlaceholder: 'انڈسٹری، سافٹ ویئر یا فیچر تلاش کریں...',
      showing: 'دکھایا جا رہا ہے',
      of: 'از',
      resetFilters: 'فلٹر صاف کریں',
      allTab: 'سب',
      startTrial: '15 دن کا فری ٹرائل شروع کریں',
      details: 'تفصیلات',
      bottomKicker: 'بغیر کسی خطرے کے 15 دن آزمائیں',
      bottomHeading: 'کیا آپ اپنے کاروبار کو آٹومیٹ کرنے کے لیے تیار ہیں؟',
      bottomBody:
        'ہم آپ کے کاروبار کی قسم، ٹیکس قوانین اور انوائس فارمیٹ کے مطابق آپ کا 15 دن کا فری ٹرائل سیٹ اپ کرتے ہیں۔',
      bottomWhatsappCta: 'واٹس ایپ پر 15 دن کا ٹرائل مانگیں',
      bottomCustomCta: 'کسٹم ورک فلو مانگیں',
      modalKicker: 'مخصوص 15 دن کا فری ٹرائل',
      modalTitle: 'اپنا کسٹم ٹرائل حاصل کریں',
      labelSoftware: 'منتخب سافٹ ویئر',
      labelFullName: 'مکمل نام *',
      labelWhatsapp: 'واٹس ایپ نمبر *',
      labelBusiness: 'کاروبار کا نام',
      labelCityCountry: 'شہر اور ملک *',
      submitTrial: 'واٹس ایپ پر جاری رکھیں — ٹرائل مانگیں',
    },
    servicesPage: {
      bannerBadge: 'آف لائن POS اور انٹرپرائز سافٹ ویئر',
      bannerTitle: 'سافٹ ویئر ڈویلپمنٹ سروسز',
      bannerSubtitle:
        'ایونیکس حساب پرو کے تحت آف لائن ونڈوز اور LAN بزنس سافٹ ویئر، ساتھ ہی سیالکوٹ اور یو اے ای کے لیے ویب، کلاؤڈ اور FBR POS سسٹمز۔',
      offlineKicker: '01 · کاروبار کے لحاظ سے حل',
      offlineHeading: 'ہر انڈسٹری کے لیے آف لائن بزنس سافٹ ویئر',
      offlineDesc:
        'تیز اور قابل اعتماد ڈیسک ٹاپ سسٹمز جو انٹرنیٹ بند ہونے پر بھی چلتے ہیں اور آپ کا 100% ڈیٹا آپ کے اپنے کمپیوٹر میں محفوظ رکھتے ہیں۔',
      bookDemo: 'مفت سافٹ ویئر ڈیمو بک کریں',
      pillars: [
        {
          title: '100% آف لائن کارکردگی',
          desc: 'بلنگ، اسٹاک اپ ڈیٹ اور کھاتہ لیجر کے لیے انٹرنیٹ کی ضرورت نہیں۔',
        },
        {
          title: 'لوکل مشین کی تیز رفتار',
          desc: 'بغیر کسی کلاؤڈ انتظار کے فوری ونڈوز اور LAN رپورٹس۔',
        },
        {
          title: 'خودکار لوکل بیک اپس',
          desc: 'لوکل ڈرائیو اور USB پر محفوظ انکرپٹڈ بیک اپ۔',
        },
        {
          title: 'مکمل ڈیٹا پرائیویسی',
          desc: 'فروخت، خریدار اور حساب کتاب مکمل طور پر آپ کے ہارڈویئر پر محفوظ۔',
        },
      ],
    },
    quoteModal: {
      title: 'بین الاقوامی کوٹیشن اور تجویز',
      badgeGlobal: 'عالمی',
      subtitle: 'ایونیکس ٹیکنالوجیز • کوٹلی بہرام، سیالکوٹ • پاکستان، یو اے ای، برطانیہ اور امریکہ',
      tabInternational: 'انٹرنیشنل کلائنٹ (یو اے ای، امریکہ، برطانیہ، یورپ)',
      tabPakistan: 'پاکستان اور سیالکوٹ ڈائریکٹ',
      labelCountry: 'آپ کا ملک / علاقہ *',
      labelService: 'مطلوبہ سروس / سسٹم *',
      labelName: 'آپ کا نام *',
      labelOrg: 'کمپنی / ادارہ (اختیاری)',
      labelPhone: 'فون / واٹس ایپ نمبر *',
      labelEmail: 'ای میل ایڈریس *',
      labelCity: 'شہر اور ملک *',
      labelTimezone: 'ٹائم زون / میٹنگ کا وقت',
      labelBudget: 'کرنسی اور متوقع بجٹ',
      labelMethod: 'رابطے کا پسندیدہ طریقہ',
      labelDetails: 'پروجیکٹ کی تفصیل اور ضروریات',
      trustNda: 'مکمل رازداری (NDA) اور 100% کوڈ ملکیت',
      trustSpeed: '2 گھنٹے کے اندر تیز تکنیکی جواب',
      submitBtn: 'کوٹیشن درخواست جمع کروائیں',
      submittingBtn: 'info@evonixtec.com پر بھیجا جا رہا ہے...',
      doneBtn: 'مکمل کریں اور بند کریں',
    },
    pricing: {
      kicker: 'شفاف پیکجز · فکسڈ مائل اسٹونز',
      heading: 'دکانوں، برانڈز اور برآمد کنندگان کے لیے واضح پیکجز',
      subheading:
        '15 دن کے فری ٹرائل سے شروع کریں یا مکمل ملکیت اور سپورٹ کے ساتھ فکسڈ پیکج منتخب کریں۔',
      popularBadge: 'سب سے مقبول',
      ctaLabel: 'یہ پیکج حاصل کریں',
      note: 'حتمی قیمت ماڈیولز، برانچوں اور ٹیکس سیٹ اپ کے مطابق تحریری طور پر طے کی جاتی ہے۔',
      tiers: [
        {
          name: 'ریٹیل POS اور کھاتہ اسٹارٹر',
          price: 'مناسب PKR / AED',
          cadence: 'یکمشت سیٹ اپ · آف لائن ونڈوز پی سی',
          audience: 'سنگل کاؤنٹر دکانوں، فارمیسیوں اور موبائل شاپس کے لیے',
          features: [
            'ایونیکس حساب پرو آف لائن بلنگ اور بارکوڈ اسکیننگ',
            'ڈیجیٹل کسٹمر کھاتہ (ادھار) اور سپلائر لیجر',
            '80mm تھرمل اور A4/A5 انوائس پرنٹنگ',
            '15 دن کا مخصوص ٹرائل اور ریموٹ/آن سائٹ ٹریننگ',
          ],
          servicePrefill: 'Retail POS & Khata Starter Package',
        },
        {
          name: 'گروتھ ویب اور ای کامرس',
          price: '$1,500 – $3,500',
          cadence: 'فکسڈ ڈیلیوری (4 سے 6 ہفتے)',
          audience: 'برآمد کنندگان، یو اے ای فرمز اور بڑھتے ہوئے برانڈز کے لیے',
          features: [
            'تیز رفتار React/Next.js ویب سائٹ (Core Web Vitals)',
            'ٹیکنیکل SEO، FAQ اسکیما اور لینڈنگ پیجز',
            'ملٹی کرنسی کیٹلاگ، فارمز اور واٹس ایپ ہینڈ آف',
            '100% سورس کوڈ ملکیت اور ہینڈ اوور',
          ],
          servicePrefill: 'Growth Web & E-Commerce Package ($1,500 - $3,500)',
        },
        {
          name: 'انڈسٹریل ایکسپورٹ ERP اور ملٹی برانچ',
          price: '$4,500+',
          cadence: 'کسٹم آرکیٹیکچر · LAN + کلاؤڈ سنک',
          audience: 'سرجیکل، اسپورٹس، لیدر فیکٹریوں اور یو اے ای ملٹی برانچ کے لیے',
          features: [
            'BOM، بیچ ٹریس ایبلٹی اور کاریگر پے رول',
            'WeBOC پیکنگ لسٹ، CBM اور VAT 201 / FBR سپورٹ',
            'ملٹی برانچ اسٹاک، یوزر رولز اور خودکار بیک اپ',
            'مخصوص انجینئر آن بورڈنگ اور سپورٹ آپشن',
          ],
          servicePrefill: 'Industrial Export ERP & Multi-Branch Architecture',
        },
      ],
    },
    footer: {
      deskEyebrow: 'انجینئرنگ ڈیسک · کوٹلی بہرام، خادم علی روڈ، گلی 3، سیالکوٹ · سیالکوٹ چیمبر آف کامرس سے رجسٹرڈ',
      deskSubtitle: 'کوئی سوال ہے؟ ERP، POS اور ویب پراجیکٹ مشاورت کے لیے دفتری اوقات میں کال یا واٹس ایپ کریں۔',
      ctaConsult: 'مفت مشاورت حاصل کریں',
      brandSummary: 'ایوونکس ٹیکنالوجیز سیالکوٹ سے پاکستان، دبئی (یو اے ای) اور عالمی مارکیٹس کے لیے انٹرپرائز سافٹ ویئر، حساب پرو POS اور ایکسپورٹ ERP تیار کرتا ہے۔',
      hqLine: 'سیالکوٹ ہیڈ آفس · آن سائٹ اور ریموٹ سپورٹ',
      opsLine: 'پاکستان اور متحدہ عرب امارات آپریشنز',
    },
    contactPage: {
      badge: 'ڈائریکٹ سیالکوٹ انجینئرنگ ڈیسک',
      heading: 'ہم سے رابطہ کریں · سیالکوٹ آفس',
      subtitle: 'کوئی بھی سوال ہو تو دفتری اوقات میں کال یا واٹس ایپ پر فوری رابطہ کریں۔',
      hotlineTitle: 'براہ راست ہاٹ لائن',
      whatsappTitle: 'فوری واٹس ایپ چیٹ',
      liveCall: 'براہ راست کال',
      replyWindow: '5 سے 15 منٹ جواب',
    },
    aboutPage: {
      badge: '20+ سال کا ثابت شدہ تجربہ',
      subtitle: 'کوٹلی بہرام، سیالکوٹ سے پاکستان، یو اے ای اور برطانیہ کے لیے کسٹم سافٹ ویئر، حساب پرو ERP/POS اور ویب سسٹمز کی فراہمی۔',
      storyHeading: 'ہمارا سفر اور بین الاقوامی تجربہ',
      missionTitle: 'ہمارا مشن',
      visionTitle: 'ہمارا وژن',
      integrityTitle: 'کاروباری دیانت اور معیار',
      integrityBody: 'تمام ہارڈویئر مرمت پر تحریری وارنٹی، صاف اور قابلِ توسیع سورس کوڈ اور کسی پابندی کے بغیر مکمل ملکیت۔',
      statExp: 'آئی ٹی انجینئرنگ کا تجربہ',
      statDeploy: 'مکمل شدہ سسٹمز',
      statFirm: 'رجسٹرڈ سیالکوٹ فرم',
    },
    toolsHub: {
      homeCrumb: 'ہوم',
      hubBadge: 'evonixtec.com/tools • فری بزنس ٹولز حب',
      heading: 'مفت بزنس ٹولز اور کیلکولیٹرز',
      subtitle: 'آن لائن سیلرز، ایکسپورٹرز اور فری لانسرز کے لیے 100% مفت براؤزر ٹولز، بغیر سائن اپ اور مکمل پرائیویسی کے ساتھ۔',
      privacyPill: 'مکمل کلائنٹ سائیڈ پرائیویسی',
      globalPill: 'عالمی ٹیکس اور ٹیرف ڈیٹا',
      pdfPill: 'فوری برانڈڈ PDF اور QR ایکسپورٹ',
    },
  },
  ar: {
    label: 'العربية',
    nativeLabel: 'العربية',
    dir: 'rtl',
    requestQuote: 'اطلب عرض سعر',
    products: 'المنتجات',
    services: 'الخدمات',
    tools: 'أدوات الأعمال',
    contact: 'تواصل معنا',
    bannerTitle: 'إيفونيكس تكنولوجيز — أنظمة ERP ونقاط البيع وتطوير المواقع',
    bannerBody:
      'حلول برمجية مخصصة وأنظمة محاسبة ونقاط بيع متوافقة مع ضريبة القيمة المضافة في الإمارات ومتاجر إلكترونية سريعة وحاسبات مجانية للبائعين.',
    switchToEnglish: 'English',
    hero: {
      eyebrowLocation: 'سيالكوت، باكستان',
      eyebrowRegions: 'باكستان، الإمارات والمملكة المتحدة',
      h1Start: 'شركة برمجيات متخصصة:',
      h1Accent: 'برمجيات مخصصة وأنظمة POS وERP',
      subtitle:
        'نبني البرمجيات المخصصة ونظام إيفونيكس حساب برو (7 إصدارات صناعية و45 إعداداً جاهزاً) ومواقع عالية السرعة للشركات في الإمارات وباكستان والمملكة المتحدة.',
      ctaDemo: 'احجز عرضاً مجانياً',
      ctaWhatsapp: 'عرض عبر واتساب',
      ctaLeatherErp: 'نظام مصانع الجلود',
      ctaSearch: 'بحث',
      commit1: 'ملكية كاملة للكود المصدري',
      commit2: 'أسعار ثابتة بمراحل واضحة',
      commit3: 'مزامنة بدون إنترنت للمصانع ونقاط البيع',
      emailPrefix: 'المبيعات: info@evonixtec.com',
      tabErp: 'نظام ERP للتصدير',
      tabCalc: 'حاسبة الرسوم',
      metrics: [
        {
          label: 'إيفونيكس حساب برو ERP & POS',
          note: '45 إعداداً جاهزاً للتجزئة والصيدليات والمطاعم والتصدير',
        },
        {
          label: 'تجربة مجانية للتقييم',
          note: 'اختبر نظام نقاط البيع والحسابات على جهاز ويندوز قبل الشراء',
        },
        {
          label: 'حاسبات أعمال مجانية',
          note: 'أدوات الفواتير والشحن وAmazon وEtsy وVAT بدون تسجيل',
        },
        {
          label: 'عمل كامل بدون إنترنت',
          note: 'يستمر في العمل على أجهزة الكاشير والشبكة المحلية دون انقطاع',
        },
      ],
    },
    homeGateway: {
      kicker: '01 · مجالات التخصص',
      heading: 'قسمان هندسيان متخصصان',
      subheading:
        'تعاون مع فريق هندسة البرمجيات للمؤسسات أو اعتمد نظام ERP يعمل بدون إنترنت مصمماً للمصانع والمصدرين.',
      div1Eyebrow: 'مؤسسات الإمارات والمملكة المتحدة وباكستان',
      div1Title: 'برمجيات المؤسسات وأنظمة الذكاء الاصطناعي',
      div1Desc:
        'منصات ويب مخصصة وأنظمة نقاط بيع سحابية متعددة الفروع وأتمتة سير العمل للشركات والمصدرين.',
      div1CtaPrimary: 'احجز مراجعة تقنية',
      div1CtaSecondary: 'عرض الخدمات',
      div2Eyebrow: 'الحزام الصناعي في سيالكوت',
      div2Title: 'نظام ERP الصناعي للتصدير',
      div2Desc:
        'تتبع الدفعات الإنتاجية ورواتب العمال وقوائم التعبئة الجمركية لمصدري الأدوات الجراحية والرياضية والجلود.',
      div2CtaPrimary: 'افتح نظام ERP الصناعي',
      div2CtaSecondary: 'اطلب عرضاً للمصنع',
    },
    homeServices: {
      kicker: '02 · القدرات الهندسية الأساسية',
      heading: 'برمجيات تعمل بدون إنترنت وهندسة مؤسسات',
      subheading:
        'أنظمة سطح مكتب وشبكة محلية مدعومة بإيفونيكس حساب برو مع نسخ احتياطي محلي وخصوصية كاملة للبيانات.',
      ctaQuote: 'اطلب عرض سعر',
      ctaAll: 'جميع الخدمات',
      deliverables: 'المخرجات',
      requestScope: 'اطلب النطاق',
      whyHeading: 'لماذا تختار الشركات المحلية والدولية إيفونيكس تكنولوجيز؟',
      whyBody:
        'من متاجر التجزئة والصيدليات إلى الشركات النامية في الخليج وأوروبا وأمريكا الشمالية، نقدم تقنيات عملية سريعة ومدعومة.',
    },
    homePortfolio: {
      kicker: '03 · أعمال ومشاريع منجزة',
      heading: 'نتائج موثقة في الإمارات وسيالكوت',
      subheading:
        'بوابات ويب وأنظمة ERP للتصدير ونقاط بيع تم تنفيذها لفرق تجارية وصناعية.',
      viewAll: 'عرض كامل الأعمال',
      requestSimilar: 'اطلب مشروعاً مشابهاً',
      caseStudy: 'دراسة حالة',
    },
    productsPage: {
      eyebrow: 'منتجاتنا · 7 إصدارات صناعية · 45 إعداداً',
      heading: 'شريك برمجي واحد لكل نشاط تجاري',
      subheading:
        'يضم إيفونيكس حساب برو 7 إصدارات صناعية في 45 نظام ERP ونقاط بيع جاهز للعمل بدون إنترنت للتجزئة والصيدليات والمصانع.',
      searchPlaceholder: 'ابحث حسب القطاع أو البرنامج أو الميزة...',
      showing: 'عرض',
      of: 'من',
      resetFilters: 'إعادة تعيين الفلاتر',
      allTab: 'الكل',
      startTrial: 'ابدأ تجربة مجانية لمدة 15 يوماً',
      details: 'التفاصيل',
      bottomKicker: 'تقييم مجاني لمدة 15 يوماً بدون مخاطر',
      bottomHeading: 'هل أنت مستعد لأتمتة عملك؟',
      bottomBody:
        'نقوم بتهيئة النسخة التجريبية لمدة 15 يوماً خصيصاً حسب نوع عملك وقواعد الضرائب وصيغة الفواتير لديك.',
      bottomWhatsappCta: 'اطلب تجربة مخصصة عبر واتساب',
      bottomCustomCta: 'اطلب حلاً مخصصاً',
      modalKicker: 'تجربة مجانية مخصصة لمدة 15 يوماً',
      modalTitle: 'اطلب نسختك التجريبية المخصصة',
      labelSoftware: 'البرنامج المختار',
      labelFullName: 'الاسم الكامل *',
      labelWhatsapp: 'رقم واتساب *',
      labelBusiness: 'اسم الشركة / النشاط',
      labelCityCountry: 'المدينة والدولة *',
      submitTrial: 'المتابعة عبر واتساب لطلب التجربة',
    },
    servicesPage: {
      bannerBadge: 'أنظمة POS بدون إنترنت وبرمجيات مؤسسات',
      bannerTitle: 'خدمات تطوير البرمجيات',
      bannerSubtitle:
        'أنظمة أعمال ويندوز وشبكة محلية بدون إنترنت عبر إيفونيكس حساب برو، بالإضافة إلى تطوير الويب والسحابة والفوترة الإلكترونية للإمارات وباكستان.',
      offlineKicker: '01 · حلول حسب نوع النشاط',
      offlineHeading: 'برمجيات أعمال تعمل بدون إنترنت لكل قطاع',
      offlineDesc:
        'أنظمة سريعة وموثوقة تعمل دون انقطاع الإنترنت مع إبقاء 100% من بياناتك على أجهزتك الخاصة.',
      bookDemo: 'احجز عرضاً مجانياً للبرنامج',
      pillars: [
        {
          title: 'تشغيل 100% بدون إنترنت',
          desc: 'إصدار الفواتير وتحديث المخزون ودفاتر العملاء بدون اعتماد على الإنترنت.',
        },
        {
          title: 'سرعة محلية فائقة',
          desc: 'استعلامات وتقارير فورية عبر ويندوز والشبكة المحلية دون تأخير سحابي.',
        },
        {
          title: 'نسخ احتياطي محلي تلقائي',
          desc: 'نسخ مشفرة ومجدولة إلى الأقراص المحلية ووسائط التخزين الخارجية.',
        },
        {
          title: 'خصوصية كاملة للبيانات',
          desc: 'تبقى جميع المبيعات وقوائم العملاء والمحاسبة داخل أجهزتك.',
        },
      ],
    },
    quoteModal: {
      title: 'عرض سعر ومقترح فني دولي',
      badgeGlobal: 'عالمي',
      subtitle: 'إيفونيكس تكنولوجيز • الإمارات، المملكة المتحدة، الولايات المتحدة وباكستان',
      tabInternational: 'عميل دولي (الإمارات، الخليج، أوروبا، أمريكا)',
      tabPakistan: 'باكستان وسيالكوت مباشر',
      labelCountry: 'الدولة / المنطقة *',
      labelService: 'الخدمة أو النظام المطلوب *',
      labelName: 'الاسم الكامل *',
      labelOrg: 'الشركة / المؤسسة (اختياري)',
      labelPhone: 'رقم الهاتف / واتساب *',
      labelEmail: 'البريد الإلكتروني *',
      labelCity: 'المدينة والدولة *',
      labelTimezone: 'المنطقة الزمنية / وقت الاجتماع المفضل',
      labelBudget: 'العملة والميزانية التقديرية',
      labelMethod: 'طريقة التواصل المفضلة',
      labelDetails: 'نطاق المشروع والمتطلبات التقنية',
      trustNda: 'سرية تامة (NDA) وملكية كاملة للكود 100%',
      trustSpeed: 'استجابة تقنية سريعة خلال ساعتين',
      submitBtn: 'إرسال طلب عرض السعر الدولي',
      submittingBtn: 'جاري الإرسال إلى info@evonixtec.com...',
      doneBtn: 'إنهاء وإغلاق النافذة',
    },
    pricing: {
      kicker: 'باقات واضحة · مراحل تسليم محددة',
      heading: 'باقات شفافة للمتاجر والعلامات التجارية والمصدرين',
      subheading:
        'ابدأ بتجربة مجانية مخصصة لمدة 15 يوماً أو اختر باقة محددة النطاق مع ملكية كاملة ودعم فني.',
      popularBadge: 'الأكثر طلباً',
      ctaLabel: 'اطلب هذه الباقة',
      note: 'يتم تأكيد السعر النهائي كتابياً حسب الوحدات وعدد الفروع ومتطلبات الضرائب.',
      tiers: [
        {
          name: 'باقة نقاط البيع والحسابات الأساسية',
          price: 'سعر مخصص AED / PKR',
          cadence: 'إعداد لمرة واحدة · جهاز ويندوز بدون إنترنت',
          audience: 'لمتاجر التجزئة والصيدليات ومتاجر الإلكترونيات',
          features: [
            'نظام إيفونيكس حساب برو للفوترة وقارئ الباركود بدون إنترنت',
            'دفتر حسابات العملاء والموردين (الآجل)',
            'دعم الطابعات الحرارية 80mm وفواتير A4/A5',
            'تجربة مخصصة لمدة 15 يوماً وتدريب عن بُعد أو ميداني',
          ],
          servicePrefill: 'Retail POS & Khata Starter Package',
        },
        {
          name: 'باقة المواقع والتجارة الإلكترونية',
          price: '$1,500 – $3,500',
          cadence: 'تسليم بمراحل ثابتة (4–6 أسابيع)',
          audience: 'لشركات التصدير والتجارة في الإمارات والعلامات النامية',
          features: [
            'موقع React/Next.js فائق السرعة ومهيأ لمؤشرات الأداء',
            'تحسين محركات البحث (SEO) وبيانات الأسئلة الشائعة',
            'كتالوج متعدد العملات ونماذج طلبات وربط واتساب',
            'ملكية كاملة للكود المصدري وتسليم كامل',
          ],
          servicePrefill: 'Growth Web & E-Commerce Package ($1,500 - $3,500)',
        },
        {
          name: 'نظام ERP الصناعي ومتعدد الفروع',
          price: '$4,500+',
          cadence: 'بنية مخصصة · شبكة محلية + مزامنة سحابية',
          audience: 'للمصانع وفرق التصدير والشركات متعددة الفروع في الإمارات',
          features: [
            'قائمة المواد (BOM) وتتبع الدفعات ورواتب الإنتاج',
            'جاهزية الفوترة الضريبية UAE VAT 201 وFBR وقوائم الشحن',
            'إدارة مخزون متعددة الفروع وصلاحيات ونسخ احتياطي تلقائي',
            'مهندس مخصص للتشغيل وخيار اتفاقية صيانة SLA',
          ],
          servicePrefill: 'Industrial Export ERP & Multi-Branch Architecture',
        },
      ],
    },
    footer: {
      deskEyebrow: 'مكتب الهندسة · كوتلي بهرام، طريق خادم علي، سيالكوت · مسجلة لدى غرفة تجارة سيالكوت',
      deskSubtitle: 'هل لديك سؤال؟ اتصل أو راسل مكتبنا عبر واتساب خلال ساعات العمل لاستشارات ERP وPOS والويب.',
      ctaConsult: 'احصل على استشارة مجانية',
      brandSummary: 'تطور إيفونيكس تكنولوجيز أنظمة الأعمال وEvonix Hisaab Pro POS وحلول ERP للتصدير من سيالكوت إلى الإمارات والأسواق العالمية.',
      hqLine: 'المقر الرئيسي بسيالكوت · دعم ميداني وعن بُعد',
      opsLine: 'عمليات باكستان والإمارات العربية المتحدة',
    },
    contactPage: {
      badge: 'مكتب الهندسة المباشر في سيالكوت',
      heading: 'تواصل معنا ومكتب سيالكوت',
      subtitle: 'هل لديك استفسار؟ اتصل بنا أو تواصل عبر واتساب خلال ساعات العمل.',
      hotlineTitle: 'الخط الساخن المباشر',
      whatsappTitle: 'دردشة واتساب الفورية',
      liveCall: 'اتصال مباشر',
      replyWindow: 'رد خلال 5-15 دقيقة',
    },
    aboutPage: {
      badge: 'أكثر من 20 عاماً من الخبرة المثبتة',
      subtitle: 'مقرنا في سيالكوت — نقدم البرمجيات المخصصة وأنظمة Evonix Hisaab Pro ERP/POS ومنصات الويب عبر باكستان والإمارات والمملكة المتحدة.',
      storyHeading: 'قصتنا ومسيرتنا الدولية',
      missionTitle: 'رسالتنا',
      visionTitle: 'رؤيتنا',
      integrityTitle: 'المصداقية وجودة التنفيذ',
      integrityBody: 'ضمانات مكتوبة لجميع إصلاحات الأجهزة، وتسليم شيفرة برمجية نظيفة وقابلة للتطوير دون أي احتكار تقني.',
      statExp: 'خبرة في هندسة تقنية المعلومات',
      statDeploy: 'مشاريع تم تسليمها',
      statFirm: 'شركة مسجلة في سيالكوت',
    },
    toolsHub: {
      homeCrumb: 'الرئيسية',
      hubBadge: 'evonixtec.com/tools • مركز أدوات الأعمال',
      heading: 'أدوات وحاسبات الأعمال المجانية',
      subtitle: 'بوابة أدوات متخصصة للبائعين والمصدرين والمستقلين. أدوات مجانية بالكامل في المتصفح دون تسجيل وبخصوصية تامة.',
      privacyPill: 'خصوصية كاملة على جهازك',
      globalPill: 'مصفوفات الضرائب والتعريفات العالمية',
      pdfPill: 'تصدير PDF بعلامتك التجارية ورمز QR',
    },
  },
};

interface LanguageContextValue {
  lang: AppLanguage;
  dir: 'ltr' | 'rtl';
  copy: LanguageStrings;
  setLang: (next: AppLanguage) => void;
}

const STORAGE_KEY = 'evonix_ui_lang';

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  dir: 'ltr',
  copy: LANGUAGE_COPY.en,
  setLang: () => {},
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'en' || stored === 'ur' || stored === 'ar') return stored;
    } catch {
      // Ignore storage access errors
    }
    return 'en';
  });

  useEffect(() => {
    const dir = LANGUAGE_COPY[lang].dir;
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const setLang = (next: AppLanguage) => {
    setLangState(next);
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        dir: LANGUAGE_COPY[lang].dir,
        copy: LANGUAGE_COPY[lang],
        setLang,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
